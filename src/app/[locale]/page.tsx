import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { SearchForm } from "@/components/search-form";
import { Link } from "@/i18n/navigation";
import { featuredRegions, photos } from "@/lib/regions";

const highest = Math.max(...featuredRegions.map(({ metres }) => metres));

export default function Home() {
  const t = useTranslations();
  const format = useFormatter();
  const gel = (amount: number) => `${format.number(amount)} ₾`;

  return (
    <>
      <section className="relative isolate flex min-h-[min(44rem,86svh)] flex-col justify-end overflow-hidden bg-spruce pt-40 text-frost">
        <Image
          src={photos.hero}
          alt=""
          fill
          preload
          quality={60}
          sizes="100vw"
          className="settle -z-10 object-cover object-[50%_60%]"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-spruce via-spruce/60 via-45% to-transparent" />
        <div className="wrap pb-28 lg:pb-24">
          <h1 className="max-w-[17ch] text-[clamp(2.25rem,5.6vw,4.5rem)]">
            {t("hero.title")}
          </h1>
          <p className="mt-5 max-w-[46ch] text-lg leading-relaxed">
            {t("hero.text")}
          </p>
        </div>
      </section>
      <div className="wrap relative z-10 -mt-20 lg:-mt-14">
        <SearchForm />
      </div>

      <section className="wrap py-24 lg:pb-32">
        <h2 className="text-[clamp(1.9rem,4vw,3.25rem)]">
          {t("altitude.title")}
        </h2>
        <p className="mt-3 max-w-[40ch] text-lg text-ink-soft">
          {t("altitude.text")}
        </p>
        {/* On wide screens each region stands as high as its real altitude. */}
        <ul className="mt-10 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:mt-0 lg:grid-cols-4">
          {featuredRegions.map(({ region, metres, photo }) => (
            <li
              key={region}
              className="lg:mt-(--drop)"
              style={{ "--drop": `${(highest - metres) / 100}rem` } as React.CSSProperties}
            >
              <Link href={`/cottages?region=${region}`} className="group block">
                <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-moss lg:aspect-3/4">
                  <Image
                    src={photo}
                    alt=""
                    fill
                    sizes="(min-width: 64rem) 19rem, (min-width: 40rem) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-settle group-hover:scale-105 motion-reduce:transition-none"
                  />
                </div>
                <p className="mt-3 flex items-baseline justify-between gap-3">
                  <span className="text-xl font-bold underline-offset-4 group-hover:underline">
                    {t(`regions.${region}`)}
                  </span>
                  <span className="text-lg tabular-nums text-ink-soft">
                    {t("altitude.metres", { metres })}
                  </span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="how" className="bg-spruce py-24 text-frost lg:py-28">
        <div className="wrap">
          <h2 className="max-w-[20ch] text-[clamp(1.9rem,4vw,3.25rem)]">
            {t("how.title")}
          </h2>
          <p className="mt-10 text-lg">{t("how.example", { total: gel(300) })}</p>
          <dl className="mt-3 flex gap-1.5">
            <div className="flex w-[10%] min-w-13 flex-col-reverse justify-end">
              <dt className="mt-3 w-36 leading-snug">{t("how.deposit")}</dt>
              <dd className="grid h-24 place-items-center rounded-l-lg bg-pine text-sm font-bold text-ink sm:text-xl">
                {gel(30)}
              </dd>
            </div>
            <div className="flex grow flex-col-reverse justify-end">
              <dt className="mt-3 ml-auto w-44 text-right leading-snug">
                {t("how.rest")}
              </dt>
              <dd className="flex h-24 items-center justify-end rounded-r-lg bg-moss px-6 text-3xl font-bold">
                {gel(270)}
              </dd>
            </div>
          </dl>
          <ol className="mt-16 grid gap-x-12 gap-y-10 md:grid-cols-3">
            {(["request", "deposit", "address"] as const).map((step, index) => (
              <li key={step}>
                <h3 className="text-xl font-bold">
                  <span className="text-pine">{index + 1}. </span>
                  {t(`how.${step}Title`)}
                </h3>
                <p className="mt-2 max-w-[38ch] leading-relaxed text-lichen">
                  {t(`how.${step}Text`)}
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-12 max-w-[65ch] leading-relaxed text-pine">
            {t("how.refund")}
          </p>
        </div>
      </section>

      <section id="owners" className="grid bg-pine lg:grid-cols-2">
        <div className="relative min-h-80 lg:min-h-[36rem]">
          <Image
            src={photos.owners}
            alt=""
            fill
            sizes="(min-width: 64rem) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center px-5 py-16 lg:px-16">
          <h2 className="max-w-[16ch] text-[clamp(1.9rem,4vw,3.25rem)]">
            {t("owners.title")}
          </h2>
          <p className="mt-5 mb-8 max-w-[44ch] text-lg leading-relaxed">
            {t("owners.text")}
          </p>
          <Link
            href="/owner"
            className="button w-fit bg-spruce! text-frost! hover:bg-moss!"
          >
            {t("owner.listYours")}
          </Link>
        </div>
      </section>
    </>
  );
}
