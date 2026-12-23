import "server-only";
import type { Binary, ObjectId } from "mongodb";
import { db } from "./db";
import type { CottageInput } from "./validation";

export type Profile = {
  /** The user id from sign-in. */
  _id: string;
  firstName: string;
  lastName: string;
  /** Encrypted with ENCRYPTION_KEY. */
  personalId: string;
  phone: string;
};

export type Cottage = CottageInput & {
  _id: ObjectId;
  ownerId: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type StoredFile = {
  _id: string;
  ownerId: string;
  kind: "photo" | "document";
  type: string;
  /** Documents are encrypted with ENCRYPTION_KEY. */
  data: Binary;
  /** Null until the cottage form is saved. */
  cottageId: ObjectId | null;
  createdAt: Date;
};

export type Favourites = {
  /** The user id from sign-in. */
  _id: string;
  cottageIds: ObjectId[];
};

/** Asked for at the first booking and reused after that. */
export type Renter = {
  /** The user id from sign-in. */
  _id: string;
  firstName: string;
  lastName: string;
  /** A personal or passport number, encrypted with ENCRYPTION_KEY. */
  idNumber: string;
  phone: string;
};

export type Booking = {
  _id: ObjectId;
  /** The renter writes it in the transfer description. */
  code: string;
  cottageId: ObjectId;
  ownerId: string;
  renterId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  message: string;
  // Saved with the booking, so later price changes do not affect it.
  total: number;
  deposit: number;
  commissionPercent: number;
  /** Read it with statusOf, which also knows "expired" and "completed". */
  status:
    | "requested"
    | "accepted"
    | "paid"
    | "confirmed"
    | "declined"
    | "cancelled";
  /** When the owner's answer or the renter's payment is due. */
  expiresAt: Date | null;
  /** When the administrator found the deposit in the bank account. */
  receivedAt: Date | null;
  cancelledBy: "renter" | "owner" | "admin" | null;
  /** The IBAN is encrypted with ENCRYPTION_KEY, and null until the renter gives it. */
  refund: { iban: string | null; paidAt: Date | null } | null;
  createdAt: Date;
  updatedAt: Date;
};

/** One taken night of one cottage. The unique _id makes double booking impossible. */
export type Night = {
  /** Cottage id and date, for example "65f0…:2027-01-31". */
  _id: string;
  cottageId: ObjectId;
  date: string;
  bookingId: ObjectId;
  /** The night is free again after this time. Null means it stays taken. */
  until: Date | null;
};

export type Settings = {
  _id: "site";
  bank?: { bankName: string; accountName: string; iban: string };
};

export const profiles = db.collection<Profile>("profiles");
export const cottages = db.collection<Cottage>("cottages");
// shortcut: files live in MongoDB, move to object storage before the Atlas plan's size limit
export const files = db.collection<StoredFile>("files");
export const favourites = db.collection<Favourites>("favourites");
export const renters = db.collection<Renter>("renters");
// shortcut: no indexes besides _id, add some for renterId and ownerId when there are thousands of bookings
export const bookings = db.collection<Booking>("bookings");
export const nights = db.collection<Night>("nights");
export const settings = db.collection<Settings>("settings");
