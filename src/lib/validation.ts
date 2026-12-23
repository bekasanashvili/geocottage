import { z } from "zod";
import { regions } from "./regions.ts";

export const amenities = [
  "wifi",
  "parking",
  "kitchen",
  "heating",
  "fireplace",
  "airConditioning",
  "washingMachine",
  "barbecue",
  "pool",
  "hotTub",
  "mountainView",
  "petsAllowed",
] as const;

export const maxPhotos = 12;
export const maxFileBytes = 4_000_000;

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const whole = (min: number, max: number) =>
  z.coerce.number().int().min(min).max(max);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

// Accepts "555 12 34 56" and "+995 555-12-34-56", and stores "+995555123456".
const phone = z
  .string()
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .transform((value) => (/^5\d{8}$/.test(value) ? `+995${value}` : value))
  .pipe(z.string().regex(/^\+\d{9,15}$/));

export const ownerSchema = z.object({
  firstName: text(1, 60),
  lastName: text(1, 60),
  personalId: z.string().trim().regex(/^\d{11}$/),
  phone,
});

export const cottageSchema = z
  .object({
    title: text(3, 80),
    description: text(20, 3000),
    photos: z
      .array(z.uuid())
      .min(1)
      .max(maxPhotos)
      .refine((ids) => new Set(ids).size === ids.length),
    region: z.enum(regions),
    address: text(5, 200),
    // The pin must be inside Georgia.
    lat: z.coerce.number().min(41).max(43.6),
    lng: z.coerce.number().min(39.9).max(46.8),
    maxGuests: whole(1, 50),
    amenities: z.array(z.enum(amenities)),
    basePrice: whole(1, 100_000),
    weekendPrice: z.preprocess(
      (value) => value || null,
      whole(1, 100_000).nullable(),
    ),
    includedGuests: whole(1, 50),
    extraGuestFee: whole(0, 10_000),
    minNights: whole(1, 30),
    checkInTime: time,
    checkOutTime: time,
    houseRules: text(0, 2000),
    documentId: z.uuid(),
  })
  .refine((cottage) => cottage.includedGuests <= cottage.maxGuests, {
    path: ["includedGuests"],
    when: ({ value }) =>
      z
        .object({ includedGuests: whole(1, 50), maxGuests: whole(1, 50) })
        .safeParse(value).success,
  });

export type CottageInput = z.output<typeof cottageSchema>;

export const readForm = (form: FormData) => ({
  ...Object.fromEntries(form),
  photos: form.getAll("photos"),
  amenities: form.getAll("amenities"),
});

export const invalidFields = (error: z.ZodError) => [
  ...new Set(error.issues.map((issue) => String(issue.path[0]))),
];

const reviewed = [
  "title",
  "description",
  "photos",
  "region",
  "address",
  "lat",
  "lng",
  "documentId",
] as const;

// Prices and rules can change freely. What the administrator checked cannot.
export const needsReview = (before: CottageInput, after: CottageInput) =>
  reviewed.some(
    (field) => JSON.stringify(before[field]) !== JSON.stringify(after[field]),
  );

export function fileType(bytes: Uint8Array) {
  const starts = (...signature: number[]) =>
    signature.every((byte, index) => bytes[index] === byte);
  if (starts(0xff, 0xd8, 0xff)) return "image/jpeg";
  if (starts(0x89, 0x50, 0x4e, 0x47)) return "image/png";
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return "application/pdf";
  return null;
}
