import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cancelBooking } from "@/lib/booking-actions";
import {
  canCancel,
  isRefunded,
  refundDays,
  statusOf,
} from "@/lib/booking-rules";
import type { Booking } from "@/lib/collections";
import { addDays, today } from "@/lib/stay";
import { ActionForm } from "./action-form";

export function useBookingFormat() {
  const format = useFormatter();
  const day = (date: string) =>
    format.dateTime(new Date(date), {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  return {
    day,
    gel: (amount: number) => `${format.number(amount)} ₾`,
    stay: ({ checkIn, checkOut }: Pick<Booking, "checkIn" | "checkOut">) =>
      `${day(checkIn)} – ${day(checkOut)}`,
    moment: (time: Date) =>
      format.dateTime(time, {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
  };
}

export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-current/15">
      {rows.map(([name, value]) => (
        <div key={name} className="flex justify-between gap-6 py-2.5">
          <dt>{name}</dt>
          <dd className="text-right font-semibold wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

type Stay = Pick<
  Booking,
  "checkIn" | "checkOut" | "guests" | "total" | "deposit" | "commissionPercent"
>;

/** What a renter books and pays. */
export function Summary({
  stay,
  title,
  code,
}: {
  stay: Stay;
  title: string;
  code?: string;
}) {
  const t = useTranslations();
  const show = useBookingFormat();
  return (
    <aside className="self-start rounded-lg bg-deep p-6 text-frost max-lg:order-first">
      <h2 className="mb-3 text-xl wrap-anywhere">{title}</h2>
      <Facts
        rows={[
          ...(code ? ([[t("booking.code"), code]] as [string, string][]) : []),
          [t("booking.dates"), show.stay(stay)],
          [t("booking.guests"), stay.guests],
          [t("cottage.total"), show.gel(stay.total)],
          [
            t("cottage.deposit", { percent: stay.commissionPercent }),
            show.gel(stay.deposit),
          ],
          [t("cottage.rest"), show.gel(stay.total - stay.deposit)],
        ]}
      />
    </aside>
  );
}

/** The refund terms, which must be clear before anybody pays. */
export function RefundTerms({ checkIn }: { checkIn: string }) {
  const t = useTranslations("booking");
  const show = useBookingFormat();
  const last = addDays(checkIn, -refundDays);
  const refundable = last >= today();
  return (
    <div className="max-w-[65ch]">
      <p className={refundable ? "" : "rounded-md bg-coral p-4 font-semibold"}>
        {refundable
          ? t("refundUntil", { date: show.day(last) })
          : t("noRefund")}
      </p>
      <p className="mt-2 text-ink-soft">{t("ownerCancels")}</p>
    </div>
  );
}

/** Opens to show what cancelling means before it happens. */
export function Cancel({
  booking,
  by,
}: {
  booking: Booking;
  by: "renter" | "owner";
}) {
  const t = useTranslations("booking");
  const show = useBookingFormat();
  if (!canCancel(booking, by)) return null;
  const refunded = isRefunded(booking, by);
  const amount = show.gel(booking.deposit);
  const paid = ["paid", "confirmed"].includes(booking.status);

  return (
    <details>
      <summary className="w-fit cursor-pointer py-2 font-semibold underline underline-offset-4">
        {t(statusOf(booking) === "requested" ? "cancelRequest" : "cancel")}
      </summary>
      <div className="mt-3 rounded-lg border border-ink/20 p-5">
        <p className="mb-5 max-w-[60ch]">
          {!paid
            ? t("cancelFree")
            : by === "owner"
              ? t("ownerCancelText")
              : t(refunded ? "cancelRefund" : "cancelNoRefund", { amount })}
        </p>
        <ActionForm
          action={cancelBooking}
          values={{
            id: booking._id.toString(),
            by,
            refunded: String(refunded),
          }}
          askIban={refunded && by === "renter"}
        >
          <button className="button bg-[#a3261b]! text-frost! hover:bg-[#8a1f15]!">
            {t("cancelConfirm")}
          </button>
        </ActionForm>
      </div>
    </details>
  );
}
