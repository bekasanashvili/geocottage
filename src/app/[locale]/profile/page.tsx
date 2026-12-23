import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { SignOutButton } from "@/components/account";
import { SignInLinks } from "@/components/sign-in-links";
import { Link } from "@/i18n/navigation";
import { getAdmin, getUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("profile");
  return { title: t("title") };
}

export default async function Profile() {
  const t = await getTranslations("profile");

  return (
    <div className="wrap py-16">
      <h1 className="mb-8 text-[clamp(1.9rem,4vw,3.25rem)]">{t("title")}</h1>
      <Suspense>
        <Account />
      </Suspense>
    </div>
  );
}

async function Account() {
  const t = await getTranslations();
  const user = await getUser();

  if (!user) {
    return (
      <>
        <p className="mb-6 text-lg">{t("profile.signedOut")}</p>
        <SignInLinks />
      </>
    );
  }
  return (
    <>
      <p className="text-xl font-bold">{user.name}</p>
      <p className="mb-8 text-ink-soft">{user.email}</p>
      <nav className="mb-10 flex flex-wrap gap-x-7 gap-y-3 font-semibold underline underline-offset-4">
        <Link href="/favourites">{t("favourites.title")}</Link>
        <Link href="/owner">{t("owner.title")}</Link>
        {(await getAdmin()) && <Link href="/admin">{t("admin.title")}</Link>}
      </nav>
      <SignOutButton />
    </>
  );
}
