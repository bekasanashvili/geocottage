"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { getPathname } from "@/i18n/navigation";
import { amenities } from "@/lib/amenities";
import { regions } from "@/lib/regions";
import { nextDay, today } from "@/lib/stay";
import type { Search } from "@/lib/validation";

const field =
  "mt-1 block h-11 w-full rounded-md border border-frost/25 bg-frost px-3 text-ink";

/** Shows the price and amenity filters only when a current search is given. */
export function SearchForm({ search }: { search?: Search }) {
  const t = useTranslations();
  const locale = useLocale();
  const [checkIn, setCheckIn] = useState(search?.checkIn ?? "");
  const filtered =
    search && (search.minPrice || search.maxPrice || search.amenities.length);

  return (
    <form
      action={getPathname({ href: "/cottages", locale })}
      className="grid grid-cols-2 items-end gap-4 rounded-lg bg-walnut p-5 text-sm text-frost shadow-[0_18px_40px_-12px_rgb(18_35_29/0.55)] lg:grid-cols-[1.4fr_1fr_1fr_0.7fr_auto]"
    >
      <label className="col-span-2 lg:col-span-1">
        {t("search.region")}
        <select
          name="region"
          defaultValue={search?.region ?? ""}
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
          defaultValue={search?.checkOut}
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
          defaultValue={search ? search.guests : 2}
          className={field}
        />
      </label>
      <button className="button h-11 lg:px-8">{t("search.submit")}</button>
      {search && (
        <details open={Boolean(filtered)} className="col-span-full">
          <summary className="w-fit cursor-pointer py-2 font-semibold">
            {t("search.filters")}
          </summary>
          <div className="mt-3 grid gap-x-8 gap-y-5 lg:grid-cols-[18rem_1fr]">
            <div className="grid grid-cols-2 items-end gap-4 self-start">
              {(["minPrice", "maxPrice"] as const).map((name) => (
                <label key={name}>
                  {t(`search.${name}`)}
                  <input
                    type="number"
                    name={name}
                    min={1}
                    max={100000}
                    defaultValue={search[name]}
                    className={field}
                  />
                </label>
              ))}
            </div>
            <fieldset>
              <legend className="mb-1">{t("search.amenities")}</legend>
              <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
                {amenities.map((name) => (
                  <label key={name} className="flex items-center gap-2 py-1.5">
                    <input
                      type="checkbox"
                      name="amenities"
                      value={name}
                      defaultChecked={search.amenities.includes(name)}
                      className="size-4 shrink-0 accent-pine"
                    />
                    {t(`amenities.${name}`)}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </details>
      )}
    </form>
  );
}
