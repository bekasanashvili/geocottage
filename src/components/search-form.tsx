"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { getPathname } from "@/i18n/navigation";
import { regions } from "@/lib/regions";

export type Search = {
  region?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
};

const field =
  "mt-1 block h-11 w-full rounded-md border border-frost/25 bg-frost px-3 text-ink";

const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tbilisi" }).format();

const nextDay = (date: string) => {
  const day = new Date(date);
  day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
};

export function SearchForm({ search = {} }: { search?: Search }) {
  const t = useTranslations();
  const locale = useLocale();
  const [checkIn, setCheckIn] = useState(search.checkIn ?? "");

  return (
    <form
      action={getPathname({ href: "/cottages", locale })}
      className="grid grid-cols-2 items-end gap-4 rounded-lg bg-walnut p-5 text-sm text-frost shadow-[0_18px_40px_-12px_rgb(18_35_29/0.55)] lg:grid-cols-[1.4fr_1fr_1fr_0.7fr_auto]"
    >
      <label className="col-span-2 lg:col-span-1">
        {t("search.region")}
        <select
          name="region"
          defaultValue={search.region ?? ""}
          className={field}
        >
          <option value="">{t("search.anyRegion")}</option>
          {regions.map((region) => (
            <option key={region} value={region}>
              {t(`regions.${region}`)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("search.checkIn")}
        <input
          type="date"
          name="checkIn"
          value={checkIn}
          onChange={(event) => setCheckIn(event.target.value)}
          onFocus={(event) => (event.target.min = today())}
          className={field}
        />
      </label>
      <label>
        {t("search.checkOut")}
        <input
          type="date"
          name="checkOut"
          defaultValue={search.checkOut}
          min={checkIn ? nextDay(checkIn) : undefined}
          required={checkIn !== ""}
          className={field}
        />
      </label>
      <label>
        {t("search.guests")}
        <input
          type="number"
          name="guests"
          min={1}
          max={50}
          defaultValue={search.guests ?? 2}
          className={field}
        />
      </label>
      <button className="button h-11 lg:px-8">{t("search.submit")}</button>
    </form>
  );
}
