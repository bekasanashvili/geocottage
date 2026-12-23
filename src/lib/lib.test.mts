import assert from "node:assert/strict";
import { test } from "node:test";
import { decryptText, encryptText } from "./crypto.ts";
import {
  cottageSchema,
  fileType,
  invalidFields,
  needsReview,
  ownerSchema,
  readForm,
} from "./validation.ts";

const id = "7b0c7c0e-52a5-4a8e-9d8e-0d6f3a3f1c11";
const fields = {
  title: "Pine house",
  description: "A warm wooden house by the forest.",
  photos: id,
  region: "borjomi",
  address: "Example street 1",
  lat: "41.84",
  lng: "43.38",
  maxGuests: "6",
  amenities: "wifi",
  basePrice: "200",
  weekendPrice: "",
  includedGuests: "4",
  extraGuestFee: "20",
  minNights: "2",
  checkInTime: "14:00",
  checkOutTime: "12:00",
  houseRules: "",
  documentId: id,
};
const parse = (changes = {}) => {
  const form = new FormData();
  for (const [name, value] of Object.entries({ ...fields, ...changes })) {
    form.append(name, value as string);
  }
  return cottageSchema.safeParse(readForm(form));
};
const errors = (changes: object) => {
  const { error } = parse(changes);
  return error ? invalidFields(error) : [];
};

test("a complete cottage is accepted", () => {
  const { data } = parse();
  assert.equal(data?.basePrice, 200);
  assert.equal(data?.weekendPrice, null);
  assert.deepEqual(data?.photos, [id]);
});

test("wrong cottage fields are named", () => {
  assert.deepEqual(errors({ includedGuests: "7" }), ["includedGuests"]);
  assert.deepEqual(errors({ lat: "", lng: "" }), ["lat", "lng"]);
  assert.deepEqual(errors({ basePrice: "" }), ["basePrice"]);
  assert.deepEqual(errors({ basePrice: "10.5" }), ["basePrice"]);
  assert.deepEqual(errors({ region: "paris" }), ["region"]);
  assert.deepEqual(errors({ includedGuests: "9", title: "" }), [
    "title",
    "includedGuests",
  ]);
});

test("only content changes need a new review", () => {
  const before = parse().data!;
  assert.equal(needsReview(before, parse({ basePrice: "250" }).data!), false);
  assert.equal(needsReview(before, parse({ address: "Other street 2" }).data!), true);
});

test("owner phone and personal number", () => {
  const owner = { firstName: "Test", lastName: "Owner", personalId: "01234567890" };
  const phone = (value: string) =>
    ownerSchema.safeParse({ ...owner, phone: value }).data?.phone;
  assert.equal(phone("555 12 34 56"), "+995555123456");
  assert.equal(phone("+995 (555) 12-34-56"), "+995555123456");
  assert.equal(phone("12345"), undefined);
  assert.equal(
    ownerSchema.safeParse({ ...owner, personalId: "123", phone: "555123456" }).success,
    false,
  );
});

test("file types come from content", () => {
  assert.equal(fileType(new TextEncoder().encode("%PDF-1.7")), "application/pdf");
  assert.equal(fileType(new TextEncoder().encode("<html>")), null);
});

test("encryption round trip, and tampering is refused", () => {
  process.env.ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
  const secret = encryptText("01234567890");
  assert.equal(decryptText(secret), "01234567890");
  assert.notEqual(secret, encryptText("01234567890"));
  const bytes = Buffer.from(secret, "base64");
  bytes[bytes.length - 1] ^= 1;
  assert.throws(() => decryptText(bytes.toString("base64")));
});
