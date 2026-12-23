import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { io } from "next/cache";
import { Suspense } from "react";
import { CottageCard, cottageHref } from "@/components/cottage-card";
import { CottageMap, type MapCottage } from "@/components/cottage-map";
import { Page } from "@/components/page";
import { SearchForm } from "@/components/search-form";
import { getPathname, Link } from "@/i18n/navigation";
import { getFavouriteIds, type Listing, searchListings } from "@/lib/listings";
import { readSearch, type Search } from "@/lib/validation";

type Props = PageProps<"/[locale]/cottages">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("cottages");
  return { title: t("title") };
}

export default async function Cottages({ searchParams }: Props) {
  const t = await getTranslations("cottages");

  return (
    <Page
      title={t("title")}
      search={
        <Suspense
          fallback={
            <div className="wrap relative -mt-8 mb-8 h-0">
              <div className="h-16 rounded-lg bg-deep" />
            </div>
          }
        >
          <Bar searchParams={searchParams} />
        </Suspense>
      }
    >
      <Suspense>
        <Results searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}

async function Bar({ searchParams }: Pick<Props, "searchParams">) {
  await io(); // Past dates are ignored, so the current time is needed.
  const search = readSearch(await searchParams);
  return <SearchForm key={JSON.stringify(search)} search={search} />;
}

async function Results({ searchParams }: Pick<Props, "searchParams">) {
  await io();
  const search = readSearch(await searchParams);
  return (
    <Suspense key={JSON.stringify(search)}>
      <Found search={search} />
    </Suspense>
  );
}

async function Found({ search }: { search: Search }) {
  const t = await getTranslations("cottages");
  const [found, favouriteIds] = await Promise.all([
    searchListings(search),
    getFavouriteIds(),
  ]);

  if (!found.length) {
    const { amenities, ...rest } = search;
    const searching = amenities.length > 0 || Object.values(rest).some(Boolean);
    return (
      <div className="py-24 text-center">
        <h2 className="text-2xl">{t(searching ? "noMatch" : "empty")}</h2>
        <p className="mt-2 text-ink-soft">
          {t(searching ? "noMatchText" : "emptyText")}
        </p>
        {searching && (
          <Link href="/cottages" className="button mt-6">
            {t("showAll")}
          </Link>
        )}
      </div>
    );
  }
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem]">
      <div>
        <p className="mb-5 text-lg" role="status">
          {t("count", { count: found.length })}
        </p>
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
          {found.map((cottage) => (
            <CottageCard
              key={cottage.id}
              cottage={cottage}
              favouriteIds={favouriteIds}
              search={search}
            />
          ))}
        </ul>
      </div>
      <div className="isolate self-start lg:sticky lg:top-24">
        <CottageMap
          areas={await toAreas(found, search)}
          className="h-96 lg:h-[36rem]"
        />
      </div>
    </div>
  );
}

async function toAreas(found: Listing[], search: Search) {
  const format = await getFormatter();
  const locale = await getLocale();
  const areas = new Map<
    string,
    { place: Listing["place"]; cottages: MapCottage[] }
  >();
  for (const { id, title, basePrice, place } of found) {
    const key = `${place.lat},${place.lng}`;
    const area = areas.get(key) ?? { place, cottages: [] };
    area.cottages.push({
      title,
      price: `${format.number(basePrice)} ₾`,
      href: getPathname({ href: cottageHref(id, search), locale }),
    });
    areas.set(key, area);
  }
  return [...areas.values()];
}
