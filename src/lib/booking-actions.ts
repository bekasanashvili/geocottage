"use server";

import { randomInt } from "node:crypto";
import { type Filter, ObjectId } from "mongodb";
import type { FormResult } from "./actions";
import {
  answerHours,
  bookableNights,
  canCancel,
  inHours,
  isRefunded,
  maxOpenRequests,
  payHours,
} from "./booking-rules";
import {
  changeBooking,
  getBank,
  getTakenDates,
  inTime,
  refundDue,
} from "./bookings";
import {
  type Booking,
  bookings,
  cottages,
  renters,
  settings,
} from "./collections";
import { encryptText } from "./crypto";
import { getAdmin, getUser } from "./session";
import { commissionPercent, quote, today } from "./stay";
import {
  bankSchema,
  ibanSchema,
  invalidFields,
  requestSchema,
} from "./validation";

const refused: FormResult = { errors: ["form"] };
const changed: FormResult = { errors: ["bookingChanged"] };

// Without letters and digits that look alike.
const newCode = () =>
  `GC-${Array.from({ length: 6 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[randomInt(31)]).join("")}`;

function readId(form: FormData) {
  const id = form.get("id");
  return typeof id === "string" && ObjectId.isValid(id)
    ? new ObjectId(id)
    : null;
}

export async function requestBooking(form: FormData): Promise<FormResult> {
  const user = await getUser();
  if (!user) return refused;
  const { data, error } = requestSchema.safeParse(Object.fromEntries(form));
  if (error) return { errors: invalidFields(error) };
  const { cottageId, checkIn, checkOut, guests, total, message, ...renter } =
    data;

  const _id = new ObjectId(cottageId);
  const [cottage, bank, taken, open] = await Promise.all([
    cottages.findOne({ _id, status: "approved" }),
    getBank(),
    getTakenDates(cottageId),
    bookings
      .find({
        renterId: user.id,
        status: { $in: ["requested", "accepted", "paid"] },
        ...inTime(),
      })
      .toArray(),
  ]);
  if (!cottage || !bank) return refused;
  if (cottage.ownerId === user.id) return { errors: ["ownCottage"] };
  const nights = bookableNights(checkIn, checkOut, cottage.minNights);
  if (!nights.length || guests > cottage.maxGuests) return { errors: ["stay"] };
  if (nights.some((night) => taken.includes(night))) {
    return { errors: ["taken"] };
  }
  const price = quote(cottage, nights, guests);
  if (price.total !== total) return { errors: ["price"] };
  if (open.length >= maxOpenRequests) return { errors: ["tooManyRequests"] };
  if (
    open.some(
      (other) => other.cottageId.equals(_id) && other.checkIn === checkIn,
    )
  ) {
    return { errors: ["alreadyRequested"] };
  }

  await renters.updateOne(
    { _id: user.id },
    { $set: { ...renter, idNumber: encryptText(renter.idNumber) } },
    { upsert: true },
  );
  const now = new Date();
  await bookings.insertOne({
    _id: new ObjectId(),
    code: newCode(),
    cottageId: _id,
    ownerId: cottage.ownerId,
    renterId: user.id,
    checkIn,
    checkOut,
    guests,
    message,
    total: price.total,
    deposit: price.deposit,
    commissionPercent,
    status: "requested",
    expiresAt: inHours(answerHours),
    receivedAt: null,
    cancelledBy: null,
    refund: null,
    createdAt: now,
    updatedAt: now,
  });
  return { saved: true };
}

export async function answerRequest(form: FormData): Promise<FormResult> {
  const user = await getUser();
  const _id = readId(form);
  if (!user || !_id) return refused;
  const filter: Filter<Booking> = {
    _id,
    ownerId: user.id,
    status: "requested",
    expiresAt: { $gt: new Date() },
  };
  if (form.get("answer") !== "accept") {
    return changeBooking(
      filter,
      { status: "declined", expiresAt: null },
      "release",
    );
  }
  const expiresAt = inHours(payHours);
  return changeBooking(filter, { status: "accepted", expiresAt }, expiresAt);
}

/** The renter says that the deposit was sent. The nights wait for the administrator. */
export async function reportPayment(form: FormData): Promise<FormResult> {
  const user = await getUser();
  const _id = readId(form);
  if (!user || !_id) return refused;
  return changeBooking(
    {
      _id,
      renterId: user.id,
      status: "accepted",
      expiresAt: { $gt: new Date() },
    },
    { status: "paid", expiresAt: null },
    null,
  );
}

export async function cancelBooking(form: FormData): Promise<FormResult> {
  const user = await getUser();
  const _id = readId(form);
  const by = form.get("by") === "owner" ? "owner" : "renter";
  if (!user || !_id) return refused;
  const mine: Filter<Booking> =
    by === "owner" ? { _id, ownerId: user.id } : { _id, renterId: user.id };
  const booking = await bookings.findOne(mine);
  if (!booking || !canCancel(booking, by)) return changed;

  // The page promised a refund, or warned that there is none.
  const refunded = isRefunded(booking, by);
  if (String(refunded) !== form.get("refunded")) return changed;
  let iban: string | null = null;
  if (refunded && by === "renter") {
    const { data } = ibanSchema.safeParse(Object.fromEntries(form));
    if (!data) return { errors: ["iban"] };
    iban = encryptText(data.iban);
  }
  return changeBooking(
    { ...mine, status: booking.status },
    {
      status: "cancelled",
      expiresAt: null,
      cancelledBy: by,
      refund: refunded ? { iban, paidAt: null } : null,
    },
    "release",
  );
}

/** For a renter whose owner cancelled. */
export async function saveRefundIban(form: FormData): Promise<FormResult> {
  const user = await getUser();
  const _id = readId(form);
  if (!user || !_id) return refused;
  const { data } = ibanSchema.safeParse(Object.fromEntries(form));
  if (!data) return { errors: ["iban"] };
  const { matchedCount } = await bookings.updateOne(
    { _id, renterId: user.id, ...refundDue, "refund.iban": null },
    { $set: { "refund.iban": encryptText(data.iban), updatedAt: new Date() } },
  );
  return matchedCount ? { saved: true } : changed;
}

export async function reviewDeposit(form: FormData): Promise<FormResult> {
  const _id = readId(form);
  if (!(await getAdmin()) || !_id) return refused;
  if (form.get("decision") === "received") {
    // Also for money that came late: the nights are taken again if still free.
    return changeBooking(
      {
        _id,
        status: { $in: ["accepted", "paid"] },
        checkIn: { $gte: today() },
      },
      { status: "confirmed", expiresAt: null, receivedAt: new Date() },
      null,
    );
  }
  return changeBooking(
    { _id, status: "paid" },
    { status: "cancelled", cancelledBy: "admin" },
    "release",
  );
}

export async function reviewRefund(form: FormData): Promise<FormResult> {
  const _id = readId(form);
  if (!(await getAdmin()) || !_id) return refused;
  const paid = form.get("decision") === "paid";
  const { matchedCount } = await bookings.updateOne(
    paid
      ? { _id, ...refundDue, "refund.iban": { $ne: null } }
      : // Only a deposit that was never confirmed can turn out to be missing.
        { _id, ...refundDue, receivedAt: null },
    {
      $set: paid
        ? { "refund.paidAt": new Date(), updatedAt: new Date() }
        : { refund: null, updatedAt: new Date() },
    },
  );
  return matchedCount ? { saved: true } : changed;
}

export async function saveBank(form: FormData): Promise<FormResult> {
  if (!(await getAdmin())) return refused;
  const { data, error } = bankSchema.safeParse(Object.fromEntries(form));
  if (error) return { errors: invalidFields(error) };
  await settings.updateOne(
    { _id: "site" },
    { $set: { bank: data } },
    { upsert: true },
  );
  return { saved: true };
}
