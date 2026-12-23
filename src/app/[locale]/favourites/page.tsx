import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { CottageCard } from "@/components/cottage-card";
import { SignInLinks } from "@/components/sign-in-links";
import { Link } from "@/i18n/navigation";
import { getFavouriteIds, getFavourites } from "@/lib/listings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("favourites");
  return { title: t("title") };
}

export default async function Favourites() {
  const t = await getTranslations("favourites");
  return (
    <div className="wrap py-12 lg:py-16">
      <h1 className="page-title mb-8">{t("title")}</h1>
      <Suspense>
        <Saved />
      </Suspense>
    </div>
  );
}

async function Saved() {
  const t = await getTranslations("favourites");
  const ids = await getFavouriteIds();
  if (!ids) {
    return (
      <>
        <p className="mb-6 text-lg">{t("signedOut")}</p>
        <SignInLinks />
      </>
    );
  }
  const saved = await getFavourites(ids);
  if (!saved.length) {
    return (
      <>
        <h2 className="text-2xl">{t("empty")}</h2>
        <p className="mt-2 mb-6 text-ink-soft">{t("emptyText")}</p>
        <Link href="/cottages" className="button">
          {t("browse")}
        </Link>
      </>
    );
  }
  return (
    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {saved.map((cottage) => (
        <CottageCard key={cottage.id} cottage={cottage} favouriteIds={ids} />
      ))}
    </ul>
  );
}
