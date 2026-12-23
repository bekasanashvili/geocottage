import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin-nav";
import { Page } from "@/components/page";
import { Status } from "@/components/status";
import { Link } from "@/i18n/navigation";
import { cottages } from "@/lib/collections";
import { getAdmin } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin");
  return { title: t("title") };
}

export default async function Admin() {
  const t = await getTranslations("admin");
  return (
    <Page title={t("title")}>
      <Suspense>
        <Lists />
      </Suspense>
    </Page>
  );
}

async function Lists() {
  const t = await getTranslations();
  if (!(await getAdmin()))
    return <p className="text-lg">{t("admin.denied")}</p>;

  // shortcut: loads every cottage, add paging when there are several hundred
  const all = await cottages.find().sort({ updatedAt: 1 }).toArray();
  const lists = {
    pending: all.filter(({ status }) => status === "pending"),
    reviewed: all.filter(({ status }) => status !== "pending").reverse(),
  };

  const sections = (["pending", "reviewed"] as const).map((name) => (
    <section key={name} className="mb-14">
      <h2 className="mb-3 text-2xl">{t(`admin.${name}`)}</h2>
      {lists[name].length === 0 && <p>{t("admin.empty")}</p>}
      <ul className="divide-y divide-ink/15">
        {lists[name].map((cottage) => (
          <li
            key={cottage._id.toString()}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4"
          >
            <Link
              href={`/admin/cottages/${cottage._id}`}
              className="grow basis-60 text-lg font-semibold underline underline-offset-4 wrap-anywhere"
            >
              {cottage.title}
            </Link>
            <span className="text-ink-soft">
              {t(`regions.${cottage.region}`)}
            </span>
            <Status status={cottage.status} />
          </li>
        ))}
      </ul>
    </section>
  ));
  return (
    <>
      <AdminNav current="/admin" />
      {sections}
    </>
  );
}
