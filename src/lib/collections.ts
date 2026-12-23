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

export const profiles = db.collection<Profile>("profiles");
export const cottages = db.collection<Cottage>("cottages");
// shortcut: files live in MongoDB, move to object storage before the Atlas plan's size limit
export const files = db.collection<StoredFile>("files");
export const favourites = db.collection<Favourites>("favourites");
