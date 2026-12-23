import "server-only";
import { type Filter, MongoServerError, ObjectId } from "mongodb";
import { io } from "next/cache";
import type { FormResult } from "./actions";
import {
  type Booking,
  bookings,
  cottages,
  nights,
  profiles,
  renters,
  settings,
} from "./collections";
import { decryptText } from "./crypto";
import { client } from "./db";
import { nightsOf, today } from "./stay";

/** Bookings whose answer or payment is not late. */
export const inTime = (): Filter<Booking> => ({
  $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
});

/** Nights that nobody else can take now. */
const taken = () => ({
  $or: [{ until: null }, { until: { $gt: new Date() } }],
});

class Refusal extends Error {}

/**
 * Changes a booking and its nights together, or neither. The filter says what the
 * booking must still be. The nights are held until a time, held for good with
 * null, or released.
 */
export async function changeBooking(
  filter: Filter<Booking>,
  change: Partial<Booking>,
  hold: Date | null | "release",
): Promise<FormResult> {
  try {
    await client.withSession((session) =>
      session.withTransaction(async () => {
        const now = new Date();
        const booking = await bookings.findOneAndUpdate(
          filter,
          { $set: { ...change, updatedAt: now } },
          { session },
        );
        if (!booking) throw new Refusal("bookingChanged");
        const { _id: bookingId, cottageId, checkIn, checkOut } = booking;
        if (hold === "release") {
          await nights.deleteMany({ bookingId }, { session });
          return;
        }
        const wanted = nightsOf(checkIn, checkOut).map((date) => ({
          _id: `${cottageId}:${date}`,
          cottageId,
          date,
          bookingId,
          until: hold,
        }));
        await nights.deleteMany(
          {
            _id: { $in: wanted.map(({ _id }) => _id) },
            $or: [{ bookingId }, { until: { $lte: now } }],
          },
          { session },
        );
        // Fails when another booking holds one of the nights.
        await nights.insertMany(wanted, { session });
      }),
    );
  } catch (error) {
    if (error instanceof Refusal) return { errors: [error.message] };
    if (error instanceof MongoServerError && error.code === 11000) {
      return { errors: ["taken"] };
    }
    throw error;
  }
  return { saved: true };
}

/** The dates of a cottage that cannot be booked. */
export async function getTakenDates(cottageId: string) {
  await io();
  const found = await nights
    .find({
      cottageId: new ObjectId(cottageId),
      date: { $gte: today() },
      ...taken(),
    })
    .toArray();
  return found.map(({ date }) => date).sort();
}

/** The cottages that are not free on every one of these dates. */
export const getTakenCottages = (dates: string[]) =>
  nights.distinct("cottageId", { date: { $in: dates }, ...taken() });

export async function getBank() {
  await io();
  return (await settings.findOne({ _id: "site" }))?.bank ?? null;
}

/** Adds the cottage to each booking. */
async function withCottages(found: Booking[]) {
  const places = await cottages
    .find({ _id: { $in: found.map(({ cottageId }) => cottageId) } })
    .project<{ _id: ObjectId; title: string; photos: string[] }>({
      title: 1,
      photos: 1,
    })
    .toArray();
  return found.map((booking) => {
    const cottage = places.find(({ _id }) => _id.equals(booking.cottageId));
    return {
      ...booking,
      title: cottage?.title ?? "",
      photo: cottage?.photos[0] ?? "",
    };
  });
}

export const findBookings = async (filter: Filter<Booking>) =>
  withCottages(await bookings.find(filter).sort({ createdAt: -1 }).toArray());

/** One booking of this renter, with contacts and the address once it is confirmed. */
export async function getRenterBooking(id: string, renterId: string) {
  if (!ObjectId.isValid(id)) return null;
  const [booking] = await findBookings({ _id: new ObjectId(id), renterId });
  if (!booking) return null;
  if (booking.status !== "confirmed") return { ...booking, contact: null };
  const [cottage, owner] = await Promise.all([
    cottages.findOne({ _id: booking.cottageId }),
    profiles.findOne({ _id: booking.ownerId }),
  ]);
  return {
    ...booking,
    contact: cottage &&
      owner && {
        name: `${owner.firstName} ${owner.lastName}`,
        phone: owner.phone,
        address: cottage.address,
        lat: cottage.lat,
        lng: cottage.lng,
        checkInTime: cottage.checkInTime,
        checkOutTime: cottage.checkOutTime,
      },
  };
}

/** The owner's bookings. Phone and ID number are read only for confirmed ones. */
export async function getOwnerBookings(ownerId: string) {
  const found = await findBookings({ ownerId });
  const people = await renters
    .find({ _id: { $in: found.map(({ renterId }) => renterId) } })
    .toArray();
  return found.map((booking) => {
    const renter = people.find(({ _id }) => _id === booking.renterId);
    return {
      ...booking,
      renterName: renter ? `${renter.firstName} ${renter.lastName}` : "",
      contact:
        renter && booking.status === "confirmed"
          ? { phone: renter.phone, idNumber: decryptText(renter.idNumber) }
          : null,
    };
  });
}

/** How many stays each of these renters has completed on the site. */
export async function countStays(renterIds: string[]) {
  const counts = await bookings
    .aggregate<{ _id: string; stays: number }>([
      {
        $match: {
          renterId: { $in: renterIds },
          status: "confirmed",
          checkOut: { $lte: today() },
        },
      },
      { $group: { _id: "$renterId", stays: { $sum: 1 } } },
    ])
    .toArray();
  return new Map(counts.map(({ _id, stays }) => [_id, stays]));
}

export const refundDue: Filter<Booking> = {
  refund: { $ne: null },
  "refund.paidAt": null,
};

/** What waits for this user, for the numbers in the header and the profile. */
export async function countWaiting(userId: string, admin: boolean) {
  const [renter, owner, deposits] = await Promise.all([
    bookings.countDocuments({
      renterId: userId,
      $or: [
        { status: "accepted", expiresAt: { $gt: new Date() } },
        { ...refundDue, "refund.iban": null },
      ],
    }),
    bookings.countDocuments({
      ownerId: userId,
      status: "requested",
      expiresAt: { $gt: new Date() },
    }),
    admin
      ? bookings.countDocuments({
          $or: [
            { status: "paid" },
            { ...refundDue, "refund.iban": { $ne: null } },
          ],
        })
      : 0,
  ]);
  return { renter, owner, deposits };
}
