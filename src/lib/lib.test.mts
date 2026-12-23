import assert from "node:assert/strict";
import { test } from "node:test";
import { countAttempt } from "./attempts.ts";
import { decryptText, encryptText } from "./crypto.ts";
import { approximate, areaRadius } from "./regions.ts";
import { nextDay, nightsOf, quote, today } from "./stay.ts";
import {
  cottageSchema,
  fileType,
  invalidFields,
  needsReview,
  ownerSchema,
  readForm,
  readSearch,
  searchQuery,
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

test("a stay is priced by night, weekend and extra guests", () => {
  const prices = { basePrice: 200, weekendPrice: 300, includedGuests: 2, extraGuestFee: 20 };
  // Thursday to Sunday: one weekday night and two weekend nights.
  const nights = nightsOf("2027-01-07", "2027-01-10");
  assert.deepEqual(nights, ["2027-01-07", "2027-01-08", "2027-01-09"]);
  assert.deepEqual(quote(prices, nights, 3), {
    nightly: 800,
    extra: 60,
    total: 860,
    deposit: 86,
  });
  assert.equal(quote({ ...prices, weekendPrice: null }, nights, 1).total, 600);
  assert.deepEqual(nightsOf("2027-01-10", "2027-01-10"), []);
  assert.deepEqual(nightsOf("2027-01-10", ""), []);
  assert.deepEqual(nightsOf("2027-01-01", "2028-01-01"), []);
});

test("nonsense in the address bar is ignored", () => {
  const checkIn = today();
  const good = { region: "borjomi", checkIn, checkOut: nextDay(checkIn), guests: "3", amenities: "wifi" };
  assert.deepEqual(readSearch(good), { ...good, guests: 3, amenities: ["wifi"] });
  assert.deepEqual(readSearch(searchQuery(readSearch(good))), readSearch(good));
  assert.deepEqual(searchQuery(readSearch({})), {});
  const bad = readSearch({
    region: { $ne: "" },
    checkIn: "2020-01-01",
    checkOut: "2020-01-05",
    guests: "-1",
    minPrice: ["1", "2"],
    amenities: ["pool", "gold"],
  });
  assert.deepEqual(JSON.parse(JSON.stringify(bad)), { amenities: ["pool"] });
});

test("the approximate area hides the exact place but contains it", () => {
  const metres = (a: { lat: number; lng: number }, lat: number, lng: number) =>
    Math.hypot((a.lat - lat) * 111_200, (a.lng - lng) * 111_320 * Math.cos((lat * Math.PI) / 180));
  for (let index = 0; index < 2000; index++) {
    const lat = 41 + (index * 0.001303);
    const lng = 39.9 + (index * 0.003447);
    assert.ok(metres(approximate(lat, lng), lat, lng) < areaRadius);
  }
  assert.deepEqual(approximate(41.8412, 43.3812), approximate(41.8588, 43.3988));
});

test("a sixth attempt within a minute blocks the visitor for 15 minutes", () => {
  const minute = 60_000;
  for (let i = 0; i < 5; i++) assert.equal(countAttempt("a", i * 500), 0);
  assert.equal(countAttempt("a", 3000), 15 * minute);
  assert.equal(countAttempt("b", 3000), 0);
  assert.equal(countAttempt("a", 3000 + 15 * minute - 1), 1);
  assert.equal(countAttempt("a", 3000 + 15 * minute), 0);
});

test("five attempts a minute never block", () => {
  for (let i = 0; i < 20; i++) assert.equal(countAttempt("slow", i * 12_000), 0);
});
