"use server";

import { ObjectId } from "mongodb";
import { z } from "zod";
import { cottages, favourites, files, profiles } from "./collections";
import { encryptText } from "./crypto";
import { getAdmin, getUser } from "./session";
import {
  cottageSchema,
  invalidFields,
  needsReview,
  ownerSchema,
  readForm,
} from "./validation";

/** Names of the fields to correct. "form" means the whole form was refused. */
export type FormResult = { saved: true } | { errors: string[] };

const refused: FormResult = { errors: ["form"] };

export async function saveOwner(form: FormData): Promise<FormResult> {
  const user = await getUser();
  if (!user) return refused;
  const { data, error } = ownerSchema.safeParse(Object.fromEntries(form));
  if (error) return { errors: invalidFields(error) };

  await profiles.updateOne(
    { _id: user.id },
    { $set: { ...data, personalId: encryptText(data.personalId) } },
    { upsert: true },
  );
  return { saved: true };
}

export async function saveCottage(
  id: string | null,
  form: FormData,
): Promise<FormResult> {
  const user = await getUser();
  if (!user || !(await profiles.findOne({ _id: user.id }))) return refused;
  if (id !== null && !ObjectId.isValid(id)) return refused;
  const { data, error } = cottageSchema.safeParse(readForm(form));
  if (error) return { errors: invalidFields(error) };

  const _id = new ObjectId(id ?? undefined);
  const ownerId = user.id;
  const existing = id ? await cottages.findOne({ _id, ownerId }) : null;
  if (id && !existing) return refused;

  // Uploaded files must be this owner's, and not used by another cottage.
  const usable = { ownerId, cottageId: { $in: [null, _id] } };
  const [photoCount, documentCount] = await Promise.all([
    files.countDocuments({ ...usable, kind: "photo", _id: { $in: data.photos } }),
    files.countDocuments({ ...usable, kind: "document", _id: data.documentId }),
  ]);
  if (photoCount !== data.photos.length) return { errors: ["photos"] };
  if (documentCount !== 1) return { errors: ["documentId"] };

  // Files are claimed before the cottage is saved and removed after, so a
  // failure in between never leaves a cottage without its files.
  const used = [...data.photos, data.documentId];
  await files.updateMany(
    { ...usable, _id: { $in: used } },
    { $set: { cottageId: _id } },
  );
  const now = new Date();
  if (existing) {
    const keepApproval =
      existing.status === "approved" && !needsReview(existing, data);
    // An administrator may have decided since the cottage was read.
    const { matchedCount } = await cottages.updateOne(
      { _id, ownerId, status: existing.status, updatedAt: existing.updatedAt },
      {
        $set: {
          ...data,
          status: keepApproval ? "approved" : "pending",
          rejectionReason: null,
          updatedAt: now,
        },
      },
    );
    if (!matchedCount) return refused;
  } else {
    await cottages.insertOne({
      ...data,
      _id,
      ownerId,
      status: "pending",
      rejectionReason: null,
      createdAt: now,
      updatedAt: now,
    });
  }
  await files.deleteMany({ ownerId, cottageId: _id, _id: { $nin: used } });
  return { saved: true };
}

const reviewSchema = z.object({
  id: z.string().refine((id) => ObjectId.isValid(id)),
  version: z.coerce.date(),
  decision: z.enum(["approved", "rejected"]),
  reason: z.string().trim().max(500),
});

export async function reviewCottage(form: FormData): Promise<FormResult> {
  if (!(await getAdmin())) return refused;
  const { data } = reviewSchema.safeParse(Object.fromEntries(form));
  if (!data) return refused;
  const rejected = data.decision === "rejected";
  if (rejected && !data.reason) return { errors: ["reason"] };

  // The version makes sure the decision is about what the administrator saw.
  const { matchedCount } = await cottages.updateOne(
    {
      _id: new ObjectId(data.id),
      status: "pending",
      updatedAt: data.version,
    },
    {
      $set: {
        status: data.decision,
        rejectionReason: rejected ? data.reason : null,
      },
    },
  );
  return matchedCount ? { saved: true } : { errors: ["changed"] };
}

export async function setFavourite(id: string, saved: boolean) {
  const user = await getUser();
  if (!user || !ObjectId.isValid(id)) return false;
  const _id = new ObjectId(id);
  if (!saved) {
    await favourites.updateOne({ _id: user.id }, { $pull: { cottageIds: _id } });
    return true;
  }
  if (!(await cottages.findOne({ _id, status: "approved" }))) return false;
  await favourites.updateOne(
    { _id: user.id },
    { $addToSet: { cottageIds: _id } },
    { upsert: true },
  );
  return true;
}
