import "server-only";
import { type Filter, ObjectId } from "mongodb";
import { io } from "next/cache";
import { cache } from "react";
import { getTakenCottages } from "./bookings";
import { type Cottage, cottages, favourites } from "./collections";
import { approximate } from "./regions";
import { getUser } from "./session";
import { nightsOf } from "./stay";
import type { Search } from "./validation";

// Only these fields leave the database for public pages. The exact address,
// the owner and the document are never read.
const publicFields = [
  "title",
  "description",
  "photos",
  "region",
  "maxGuests",
  "amenities",
  "basePrice",
  "weekendPrice",
  "includedGuests",
  "extraGuestFee",
  "minNights",
  "checkInTime",
  "checkOutTime",
  "houseRules",
] as const;

export type Listing = Pick<Cottage, (typeof publicFields)[number]> & {
  id: string;
  /** The approximate place. The exact one is shown only after the deposit. */
  place: { lat: number; lng: number };
};

async function findListings(
  filter: Filter<Cottage>,
  limit = 100,
): Promise<Listing[]> {
  await io();
  const found = await cottages
    .find({ ...filter, status: "approved" })
    .project<
      Pick<Cottage, (typeof publicFields)[number] | "_id" | "lat" | "lng">
    >(
      Object.fromEntries(
        [...publicFields, "lat", "lng"].map((name) => [name, 1]),
      ),
    )
    .sort({ createdAt: -1 })
    // shortcut: only the newest 100 are shown, add pages before there are more
    .limit(limit)
    .toArray();
  return found.map(({ _id, lat, lng, ...cottage }) => ({
    ...cottage,
    id: _id.toString(),
    place: approximate(lat, lng),
  }));
}

export async function searchListings(search: Search) {
  const { region, guests, minPrice, maxPrice, amenities } = search;
  const dates = nightsOf(search.checkIn, search.checkOut);
  const nights = dates.length;
  await io();
  return findListings({
    ...(region && { region }),
    ...(guests && { maxGuests: { $gte: guests } }),
    ...(nights && {
      minNights: { $lte: nights },
      _id: { $nin: await getTakenCottages(dates) },
    }),
    ...(amenities.length && { amenities: { $all: amenities } }),
    basePrice: { $gte: minPrice ?? 0, $lte: maxPrice ?? Infinity },
  });
}

/** For the home page, with the number of all public cottages. */
export async function getNewestListing() {
  await io();
  const [[newest], total] = await Promise.all([
    findListings({}, 1),
    cottages.countDocuments({ status: "approved" }),
  ]);
  return newest ? { ...newest, total } : null;
}

export const getListing = cache(async (id: string) => {
  if (!ObjectId.isValid(id)) return null;
  const [listing] = await findListings({ _id: new ObjectId(id) });
  return listing ?? null;
});

/** The ids the visitor saved, or null when nobody is signed in. */
export const getFavouriteIds = cache(async () => {
  const user = await getUser();
  if (!user) return null;
  const saved = await favourites.findOne({ _id: user.id });
  return (saved?.cottageIds ?? []).map(String);
});

export async function getFavourites(ids: string[]) {
  const found = await findListings({
    _id: { $in: ids.map((id) => new ObjectId(id)) },
  });
  return found.sort((a, b) => ids.indexOf(b.id) - ids.indexOf(a.id));
}
