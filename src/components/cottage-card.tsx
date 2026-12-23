import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Listing } from "@/lib/listings";
import { nightsOf, quote } from "@/lib/stay";
import { FavouriteButton } from "./favourite-button";

export type Stay = { checkIn?: string; checkOut?: string; guests?: number };

/** Keeps the chosen dates when a visitor opens a cottage. */
export const cottageHref = (id: string, stay: Stay = {}) => ({
  pathname: `/cottages/${id}`,
  query: Object.fromEntries(
    (["checkIn", "checkOut", "guests"] as const).flatMap((name) =>
      stay[name] ? [[name, String(stay[name])]] : [],
    ),
  ),
});

export function CottageCard({
  cottage,
  favouriteIds,
  stay,
}: {
  cottage: Listing;
  favouriteIds: string[] | null;
  stay?: Stay;
}) {
  const t = useTranslations();
  const format = useFormatter();
  const nights = nightsOf(stay?.checkIn, stay?.checkOut);

  return (
    <li className="group relative">
      {/* eslint-disable-next-line @next/next/no-img-element -- already resized */}
      <img
        src={`/api/files/${cottage.photos[0]}`}
        alt=""
        loading="lazy"
        className="aspect-4/3 w-full rounded-lg bg-moss object-cover"
      />
      <h2 className="mt-3 text-xl wrap-anywhere">
        <Link
          href={cottageHref(cottage.id, stay)}
          className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
        >
          {cottage.title}
        </Link>
      </h2>
      <p className="mt-1 text-ink-soft">
        {t(`regions.${cottage.region}`)},{" "}
        {t("cottage.upTo", { guests: cottage.maxGuests })}
      </p>
      <p className="mt-1 font-semibold">
        {t("admin.perNight", { price: format.number(cottage.basePrice) })}
      </p>
      {nights.length > 0 && (
        <p>
          {t("cottage.totalFor", {
            nights: nights.length,
            total: format.number(
              quote(cottage, nights, stay?.guests ?? 1).total,
            ),
          })}
        </p>
      )}
      <div className="absolute top-3 right-3">
        <FavouriteButton
          id={cottage.id}
          title={cottage.title}
          favouriteIds={favouriteIds}
        />
      </div>
    </li>
  );
}
