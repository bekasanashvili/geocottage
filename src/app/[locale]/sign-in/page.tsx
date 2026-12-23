import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthPage } from "@/components/auth-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("signInTitle") };
}

export default function Page({
  searchParams,
}: PageProps<"/[locale]/sign-in">) {
  return <AuthPage mode="in" searchParams={searchParams} />;
}
