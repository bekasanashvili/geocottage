import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { type ReactNode, Suspense } from "react";
import { CottageMap } from "@/components/cottage-map";
import { FavouriteButton } from "@/components/favourite-button";
import { PriceBox } from "@/components/price-box";
import { Link } from "@/i18n/navigation";
import { getBank, getTakenDates } from "@/lib/bookings";
import { getFavouriteIds, getListing } from "@/lib/listings";
import { readSearch, searchQuery } from "@/lib/validation";

type Props = PageProps<"/[locale]/cottages/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cottage = await getListing((await params).id);
  return cottage
    ? { title: cottage.title, description: cottage.description.slice(0, 160) }
    : {};
}

export default function CottagePage(props: Props) {
  return (
    <>
      <div className="-mt-16 h-16 bg-dusk" />
      <div className="wrap py-10 lg:py-14">
        <Suspense>
          <Details {...props} />
        </Suspense>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-2xl">{title}</h2>
      {children}
    </section>
  );
}

async function Details({ params, searchParams }: Props) {
  const t = await getTranslations();
  const [cottage, favouriteIds] = await Promise.all([
    params.then(({ id }) => getListing(id)),
    getFavouriteIds(),
  ]);
  if (!cottage) notFound();
  await io(); // Past dates are ignored, so the current time is needed.
  const search = readSearch(await searchParams);
  const { checkIn, checkOut, guests } = search;
  const [bank, taken] = await Promise.all([
    getBank(),
    getTakenDates(cottage.id),
  ]);
  const query = searchQuery(search);

  return (
    <>
      <Link
        href={{ pathname: "/cottages", query }}
        className="mb-4 -ml-1 inline-flex min-h-11 items-center gap-1.5 font-semibold underline-offset-4 hover:underline"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="m15 5-7 7 7 7" />
        </svg>
        {t(Object.keys(query).length ? "cottage.back" : "cottages.showAll")}
      </Link>
      <div className="mb-6 flex items-start gap-6">
        <div className="min-w-0 grow">
          <h1 className="page-title wrap-anywhere">{cottage.title}</h1>
          <p className="mt-2 text-lg text-ink-soft">
            {t(`regions.${cottage.region}`)},{" "}
            {t("cottage.upTo", { guests: cottage.maxGuests })}
          </p>
        </div>
        <FavouriteButton
          id={cottage.id}
          title={cottage.title}
          favouriteIds={favouriteIds}
        />
      </div>
      <ul className="flex snap-x gap-3 overflow-x-auto pb-3">
        {cottage.photos.map((photo, index) => (
          <li
            key={photo}
            className="h-64 shrink-0 snap-start only:w-full sm:h-96 lg:h-[30rem]"
          >
            <a href={`/api/files/${photo}`} target="_blank">
              {/* eslint-disable-next-line @next/next/no-img-element -- already resized */}
              <img
                src={`/api/files/${photo}`}
                alt={t("cottage.photo", {
                  number: index + 1,
                  title: cottage.title,
                })}
                className="aspect-4/3 h-full max-w-[85vw] rounded-lg bg-ridge object-cover in-[li:only-child]:aspect-auto in-[li:only-child]:w-full in-[li:only-child]:max-w-none"
              />
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem]">
        <div className="grid min-w-0 gap-10">
          <Section title={t("cottage.about")}>
            <p className="max-w-[65ch] leading-relaxed whitespace-pre-line wrap-anywhere">
              {cottage.description}
            </p>
          </Section>
          {cottage.amenities.length > 0 && (
            <Section title={t("cottage.amenities")}>
              <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {cottage.amenities.map((name) => (
                  <li key={name} className="border-b border-ink/15 pb-2">
                    {t(`amenities.${name}`)}
                  </li>
                ))}
              </ul>
            </Section>
          )}
          <Section title={t("cottage.rules")}>
            <ul className="grid gap-1.5">
              <li>{t("cottage.checkIn", { time: cottage.checkInTime })}</li>
              <li>{t("cottage.checkOut", { time: cottage.checkOutTime })}</li>
              <li>{t("cottage.minNights", { nights: cottage.minNights })}</li>
            </ul>
            {cottage.houseRules && (
              <p className="mt-4 max-w-[65ch] leading-relaxed whitespace-pre-line wrap-anywhere">
                {cottage.houseRules}
              </p>
            )}
          </Section>
          <Section title={t("cottage.place")}>
            <CottageMap
              areas={[{ place: cottage.place, cottages: [] }]}
              className="h-80"
            />
          </Section>
        </div>
        <div className="self-start max-lg:order-first lg:sticky lg:top-6">
          <PriceBox
            cottageId={cottage.id}
            open={Boolean(bank)}
            taken={taken}
            prices={{
              basePrice: cottage.basePrice,
              weekendPrice: cottage.weekendPrice,
              includedGuests: cottage.includedGuests,
              extraGuestFee: cottage.extraGuestFee,
            }}
            minNights={cottage.minNights}
            maxGuests={cottage.maxGuests}
            initial={{ checkIn, checkOut, guests }}
          />
        </div>
      </div>
    </>
  );
}
