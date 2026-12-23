import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { type Search, SearchForm } from "@/components/search-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("cottages");
  return { title: t("title") };
}

export default async function Cottages({
  searchParams,
}: PageProps<"/[locale]/cottages">) {
  const t = await getTranslations("cottages");

  return (
    <div className="wrap py-12">
      <h1 className="mb-8 text-[clamp(1.9rem,4vw,3.25rem)]">{t("title")}</h1>
      <Suspense fallback={<div className="h-28 rounded-lg bg-walnut" />}>
        <CurrentSearch searchParams={searchParams} />
      </Suspense>
      <div className="py-24 text-center">
        <h2 className="text-2xl">{t("empty")}</h2>
        <p className="mt-2 text-ink-soft">{t("emptyText")}</p>
      </div>
    </div>
  );
}

async function CurrentSearch({
  searchParams,
}: Pick<PageProps<"/[locale]/cottages">, "searchParams">) {
  const params = await searchParams;
  // A repeated parameter arrives as an array, so only plain values are kept.
  const search: Search = Object.fromEntries(
    Object.entries(params).filter(([, value]) => typeof value === "string"),
  );
  return <SearchForm key={JSON.stringify(search)} search={search} />;
}
