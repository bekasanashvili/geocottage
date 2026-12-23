import type { Booking } from "./collections";
import { addDays, nightsOf, today } from "./stay.ts";

export const answerHours = 24;
export const payHours = 24;
export const refundDays = 14;
export const maxOpenRequests = 3;
const leadDays = 3;
const windowDays = 365;

export const inHours = (hours: number) =>
  new Date(Date.now() + hours * 3_600_000);

export const firstCheckIn = () => addDays(today(), leadDays);
export const lastCheckIn = () => addDays(today(), windowDays);

type Dates = Pick<Booking, "status" | "checkIn" | "checkOut" | "expiresAt">;

/** Time ends some bookings without anybody changing them in the database. */
export function statusOf({ status, checkOut, expiresAt }: Dates) {
  if (expiresAt && expiresAt <= new Date()) return "expired";
  if (status === "confirmed" && checkOut <= today()) return "completed";
  return status;
}

export type BookingState = ReturnType<typeof statusOf>;

export function canCancel(booking: Dates, by: "renter" | "owner") {
  const state = statusOf(booking);
  if (state === "requested") return by === "renter";
  return (
    ["accepted", "paid", "confirmed"].includes(state) &&
    booking.checkIn > today()
  );
}

/** Whether cancelling now gives the deposit back. */
export function isRefunded(booking: Dates, by: "renter" | "owner") {
  if (booking.status === "paid") return true;
  return (
    booking.status === "confirmed" &&
    (by === "owner" || booking.checkIn >= addDays(today(), refundDays))
  );
}

/** The nights of a stay that may be requested, or an empty list. */
export function bookableNights(
  checkIn: string,
  checkOut: string,
  minNights: number,
) {
  const nights = nightsOf(checkIn, checkOut);
  return checkIn >= firstCheckIn() &&
    checkIn <= lastCheckIn() &&
    nights.length >= minNights
    ? nights
    : [];
}

/** Contact details in a message would let people avoid the deposit. */
export const hasContact = (message: string) =>
  /(\d[\s().-]*){9}|@|https?:|www\.|\b[\w-]+\.(com|ge|ru|net|org|me)\b/i.test(
    message,
  );
