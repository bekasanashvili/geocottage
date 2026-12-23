import { getFormatter, getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { type ReactNode, Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { getNewestListing } from "@/lib/listings";
import { featuredRegions, photos } from "@/lib/regions";
import { commissionPercent } from "@/lib/stay";

const kazbegi = featuredRegions.find(({ region }) => region === "kazbegi")!;

export function Hero() {
  const t = useTranslations();
  const photo = (
    <Image
      src={photos.hero}
      alt=""
      fill
      preload
      sizes="max(100vw, 134svh)"
      className="brightness-80"
    />
  );

  return (
    <section className="@container-size relative isolate -mt-16 h-[calc(100svh-3rem)] min-h-[52rem] lg:min-h-[46rem] overflow-hidden bg-[#2f5f7c] text-frost">
      {/* Always 4:3 like the photo, so the name and the mountain stay together. */}
      <div className="settle absolute top-0 left-1/2 -z-10 aspect-4/3 w-[max(100cqw,133.4cqh)] -translate-x-1/2">
        {photo}
        <p
          aria-hidden
          className="sink absolute inset-x-0 top-[33%] -mt-[0.7em] text-center text-[16cqw] leading-none font-bold tracking-[-0.02em] whitespace-nowrap"
        >
          {t("nav.brand")}
        </p>
        {/* The same photo without its sky, in front of the name. */}
        <div className="absolute inset-0 mask-[url(/ridge.webp)] mask-size-[100%_100%]">
          {photo}
        </div>
      </div>

      <div className="wrap flex h-full flex-col justify-between pt-20 pb-14 lg:pb-16">
        <div className="flex justify-between gap-4 text-sm font-medium tabular-nums">
          <p>42.699° N, 44.518° E</p>
          <p>{t("hero.peak", { metres: 5054 })}</p>
        </div>
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_21rem]">
          <div>
            <h1 className="arrive [--delay:350ms] max-w-[22ch] text-[clamp(1.75rem,3.4vw,3rem)]">
              {t("hero.title")}
            </h1>
            <Link
              href="/cottages"
              className="button arrive mt-5 [--delay:470ms] lg:min-h-12 lg:px-7"
            >
              {t("hero.action")}
            </Link>
          </div>
          <div className="arrive rounded-xl bg-dusk/60 [--delay:590ms] p-5 backdrop-blur-md">
            <Suspense fallback={<RegionCard />}>
              <NewestCard />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The newest cottage, or facts about the place in the photo until there is one. */
async function NewestCard() {
  const t = await getTranslations();
  const format = await getFormatter();
  // The home page must open even when the database does not answer.
  const cottage = await getNewestListing().catch(() => null);
  if (!cottage) return <RegionCard />;
  return (
    <Link href={`/cottages/${cottage.id}`} className="group block">
      <Card
        place={t(`regions.${cottage.region}`)}
        note={t("cottages.count", { count: cottage.total })}
        title={cottage.title}
        rows={[
          [t("hero.price"), `${format.number(cottage.basePrice)} ₾`],
          [t("hero.guests"), format.number(cottage.maxGuests)],
          [t("hero.minNights"), format.number(cottage.minNights)],
          [t("how.deposit"), `${commissionPercent}%`],
        ]}
      />
    </Link>
  );
}

function RegionCard() {
  const t = useTranslations();
  return (
    <Card
      title={t("regions.kazbegi")}
      rows={[
        [t("hero.altitude"), t("altitude.metres", { metres: kazbegi.metres })],
        [t("how.deposit"), `${commissionPercent}%`],
        [t("hero.reply"), t("hero.replyTime")],
      ]}
    />
  );
}

function Card({
  place,
  note,
  title,
  rows,
}: {
  place?: string;
  note?: string;
  title: string;
  rows: [string, ReactNode][];
}) {
  return (
    <>
      {place && (
        <p className="mb-1 flex justify-between gap-4 text-sm">
          <span>{place}</span>
          <span>{note}</span>
        </p>
      )}
      <h2 className="line-clamp-2 text-xl underline-offset-4 wrap-anywhere group-hover:underline">
        {title}
      </h2>
      <dl className="mt-3 divide-y divide-frost/25 text-sm">
        {rows.map(([name, value]) => (
          <div key={name} className="flex justify-between gap-4 py-2 last:pb-0">
            <dt>{name}</dt>
            <dd className="font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
