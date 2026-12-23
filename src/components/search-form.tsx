"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { getPathname } from "@/i18n/navigation";
import { amenities } from "@/lib/amenities";
import { regions } from "@/lib/regions";
import { nextDay, today } from "@/lib/stay";
import type { Search } from "@/lib/validation";

const box =
  "block rounded-md bg-frost px-3 pt-1.5 text-xs text-ink-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-coral";
const field =
  "block h-7 w-full bg-transparent text-base text-ink outline-none lg:text-sm";

/**
 * Sits on the bottom edge of the photo before it, and stays at the top of the
 * page once that edge has scrolled past. It takes no height. Shows the price and amenity filters only when a
 * current search is given.
 */
export function SearchForm({ search }: { search?: Search }) {
  const t = useTranslations();
  const locale = useLocale();
  const [checkIn, setCheckIn] = useState(search?.checkIn ?? "");
  const [open, setOpen] = useState(false); // Only matters on small screens.
  const filters = search
    ? search.amenities.length +
      Number(Boolean(search.minPrice)) +
      Number(Boolean(search.maxPrice))
    : 0;

  return (
    <search className="sticky top-2 z-20 -mt-8 mb-8 block h-0">
      <div className="wrap relative rounded-lg bg-deep p-2 text-frost shadow-[0_18px_40px_-12px_rgb(15_40_48/0.55)]">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="search"
          onClick={(event) => {
            setOpen(!open);
            // Opened low on the screen, the form would be out of sight.
            const { top } = event.currentTarget.getBoundingClientRect();
            if (!open && top > window.innerHeight / 3)
              window.scrollBy({ top: top - 16 });
          }}
          className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-left font-semibold lg:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
          {t("search.submit")}
          <span className="ml-auto truncate text-sm font-normal">
            {t(
              search?.region ? `regions.${search.region}` : "search.anyRegion",
            )}
          </span>
        </button>
        <form
          id="search"
          action={getPathname({ href: "/cottages", locale })}
          className={`grid grid-cols-2 gap-2 max-lg:mt-2 max-lg:max-h-[calc(100dvh-6rem)] max-lg:overflow-y-auto ${open ? "" : "max-lg:hidden"} ${search ? "lg:grid-cols-[1.4fr_1fr_1fr_0.6fr_auto_auto]" : "lg:grid-cols-[1.4fr_1fr_1fr_0.7fr_auto]"}`}
        >
          <label className={`${box} col-span-2 lg:col-span-1`}>
            {t("search.region")}
            <select
              name="region"
              defaultValue={search?.region ?? ""}
              className={`${field} -ml-1`}
            >
              <option value="">{t("search.anyRegion")}</option>
              {regions.map((region) => (
                <option key={region} value={region}>
                  {t(`regions.${region}`)}
                </option>
              ))}
            </select>
          </label>
          <label className={box}>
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
          <label className={box}>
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
          <label className={box}>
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
          {search && (
            <details className="text-sm max-lg:order-last max-lg:col-span-2">
              <summary className="flex min-h-12 cursor-pointer items-center rounded-md px-3 font-semibold hover:text-coral">
                {t("search.filters")}
                {filters > 0 && ` (${filters})`}
                <svg
                  viewBox="0 0 24 24"
                  className="ml-1.5 size-4 shrink-0 in-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <div className="grid gap-x-8 gap-y-5 p-3 lg:absolute lg:inset-x-0 lg:top-full lg:mt-1 lg:grid-cols-[18rem_1fr] lg:rounded-lg lg:bg-deep lg:p-5">
                <div className="grid grid-cols-2 gap-2 self-start">
                  {(["minPrice", "maxPrice"] as const).map((name) => (
                    <label key={name} className={box}>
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
                      <label
                        key={name}
                        className="flex items-center gap-2 py-1.5"
                      >
                        <input
                          type="checkbox"
                          name="amenities"
                          value={name}
                          defaultChecked={search.amenities.includes(name)}
                          className="size-4 shrink-0 accent-coral"
                        />
                        {t(`amenities.${name}`)}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            </details>
          )}
          <button className="button min-h-12 max-lg:self-stretch lg:px-8">
            {t("search.submit")}
          </button>
        </form>
      </div>
    </search>
  );
}
