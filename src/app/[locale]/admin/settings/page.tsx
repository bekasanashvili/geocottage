import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin-nav";
import { BankForm } from "@/components/bank-form";
import { Page } from "@/components/page";
import { getBank } from "@/lib/bookings";
import { getAdmin } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("adminBookings");
  return { title: t("settings") };
}

export default async function SettingsPage() {
  const t = await getTranslations("adminBookings");
  return (
    <Page title={t("settings")}>
      <Suspense>
        <Forms />
      </Suspense>
    </Page>
  );
}

async function Forms() {
  const t = await getTranslations();
  if (!(await getAdmin()))
    return <p className="text-lg">{t("admin.denied")}</p>;
  return (
    <>
      <AdminNav current="/admin/settings" />
      <h2 className="mb-2 text-2xl">{t("adminBookings.bank")}</h2>
      <p className="mb-8 max-w-[65ch] text-ink-soft">
        {t("adminBookings.bankText")}
      </p>
      <BankForm bank={await getBank()} />
    </>
  );
}
