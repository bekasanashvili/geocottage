"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import {
  commissionPercent,
  nextDay,
  nightsOf,
  type Prices,
  quote,
} from "@/lib/stay";
import { bookableNights, firstCheckIn, lastCheckIn } from "@/lib/booking-rules";
import { cottageHref, type Stay } from "./cottage-card";
import { Link } from "@/i18n/navigation";

export function PriceBox({
  cottageId,
  open,
  taken,
  prices,
  minNights,
  maxGuests,
  initial,
}: {
  cottageId: string;
  /** Whether the site can take deposits yet. */
  open: boolean;
  taken: string[];
  prices: Prices;
  minNights: number;
  maxGuests: number;
  initial: Stay;
}) {
  const t = useTranslations();
  const format = useFormatter();
  const [checkIn, setCheckIn] = useState(initial.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(initial.checkOut ?? "");
  const [guestText, setGuests] = useState(String(initial.guests ?? 1));

  const gel = (amount: number) => `${format.number(amount)} ₾`;
  const guests = Math.max(1, Math.floor(Number(guestText)) || 1);
  const nights = nightsOf(checkIn, checkOut);
  const problem =
    guests > maxGuests
      ? t("cottage.tooMany", { guests: maxGuests })
      : checkIn && checkOut && !nights.length
        ? t("cottage.badDates")
        : nights.length && nights.length < minNights
          ? t("cottage.tooShort", { nights: minNights })
          : nights.some((night) => taken.includes(night))
            ? t("errors.taken")
            : open &&
                nights.length &&
                !bookableNights(checkIn, checkOut, minNights).length
              ? t("cottage.window")
              : null;
  const { nightly, extra, total, deposit } = quote(prices, nights, guests);

  return (
    <div className="rounded-lg bg-deep p-6 text-frost">
      <p className="text-2xl font-bold">
        {t("admin.perNight", { price: format.number(prices.basePrice) })}
      </p>
      <div className="mt-1 text-sm leading-relaxed text-haze">
        {prices.weekendPrice !== null && (
          <p>
            {t("cottage.weekend", {
              price: format.number(prices.weekendPrice),
            })}
          </p>
        )}
        {prices.extraGuestFee > 0 && prices.includedGuests < maxGuests && (
          <p>
            {t("cottage.extraGuest", {
              included: prices.includedGuests,
              price: format.number(prices.extraGuestFee),
            })}
          </p>
        )}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
        <label>
          {t("search.checkIn")}
          <input
            type="date"
            value={checkIn}
            onChange={(event) => setCheckIn(event.target.value)}
            onFocus={(event) => {
              event.target.min = firstCheckIn();
              event.target.max = lastCheckIn();
            }}
            className="input mt-1 text-ink"
          />
        </label>
        <label>
          {t("search.checkOut")}
          <input
            type="date"
            value={checkOut}
            min={checkIn ? nextDay(checkIn) : undefined}
            onChange={(event) => setCheckOut(event.target.value)}
            className="input mt-1 text-ink"
          />
        </label>
        <label className="col-span-2">
          {t("search.guests")}
          <input
            type="number"
            min={1}
            max={maxGuests}
            value={guestText}
            onChange={(event) => setGuests(event.target.value)}
            className="input mt-1 text-ink"
          />
        </label>
      </div>
      <div aria-live="polite" className="mt-5">
        {problem ? (
          <p className="font-semibold text-coral">{problem}</p>
        ) : nights.length ? (
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 [&_dd]:text-right">
            <dt>{t("cottage.nights", { nights: nights.length })}</dt>
            <dd>{gel(nightly)}</dd>
            {extra > 0 && (
              <>
                <dt>{t("cottage.extraGuests")}</dt>
                <dd>{gel(extra)}</dd>
              </>
            )}
            <dt className="text-lg font-bold">{t("cottage.total")}</dt>
            <dd className="text-lg font-bold">{gel(total)}</dd>
            <dt className="text-coral">
              {t("cottage.deposit", { percent: commissionPercent })}
            </dt>
            <dd className="text-coral">{gel(deposit)}</dd>
            <dt>{t("cottage.rest")}</dt>
            <dd>{gel(total - deposit)}</dd>
          </dl>
        ) : (
          <p>{t("cottage.pickDates")}</p>
        )}
      </div>
      {open && !problem && nights.length > 0 && (
        <Link
          href={{
            ...cottageHref(cottageId, { checkIn, checkOut, guests }),
            pathname: `/cottages/${cottageId}/book`,
          }}
          className="button mt-5 w-full"
        >
          {t("cottage.book")}
        </Link>
      )}
      <p className="mt-5 border-t border-frost/20 pt-4 text-sm text-haze">
        {t(open ? "cottage.free" : "cottage.soon")}
      </p>
    </div>
  );
}
