import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { headers } from "next/headers";
import { Suspense } from "react";
import { SignInButton, SignOutButton } from "@/components/account";
import { auth } from "@/lib/auth";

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
  const t = await getTranslations("profile");
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return (
      <>
        <p className="mb-6 text-lg">{t("signedOut")}</p>
        <SignInButton />
      </>
    );
  }
  return (
    <>
      <p className="text-xl font-bold">{session.user.name}</p>
      <p className="mb-8 text-ink-soft">{session.user.email}</p>
      <SignOutButton />
    </>
  );
}
