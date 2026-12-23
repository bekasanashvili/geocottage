import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Page } from "@/components/page";
import { SignInLinks } from "@/components/sign-in-links";
import { OwnerForm } from "@/components/owner-form";
import { Status } from "@/components/status";
import { Link } from "@/i18n/navigation";
import { cottages, profiles } from "@/lib/collections";
import { getUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("owner");
  return { title: t("title") };
}

export default async function Owner() {
  const t = await getTranslations("owner");
  return (
    <Page title={t("title")}>
      <Suspense>
        <Dashboard />
      </Suspense>
    </Page>
  );
}

async function Dashboard() {
  const t = await getTranslations();
  const user = await getUser();

  if (!user) {
    return (
      <>
        <p className="mb-6 text-lg">{t("owner.signedOut")}</p>
        <SignInLinks query="?to=owner" />
      </>
    );
  }
  if (!(await profiles.findOne({ _id: user.id }))) {
    return (
      <>
        <h2 className="mb-3 text-2xl">{t("owner.registerTitle")}</h2>
        <p className="mb-8 max-w-[60ch] text-ink-soft">
          {t("owner.registerText")}
        </p>
        <OwnerForm />
      </>
    );
  }

  const own = await cottages
    .find({ ownerId: user.id })
    .sort({ createdAt: -1 })
    .toArray();
  return (
    <>
      <div className="mb-10 flex flex-wrap items-center gap-x-8 gap-y-4">
        <Link href="/owner/cottages/new" className="button">
          {t("owner.add")}
        </Link>
        <Link
          href="/owner/bookings"
          className="font-semibold underline underline-offset-4"
        >
          {t("booking.requests")}
        </Link>
        <Link
          href="/owner/details"
          className="font-semibold underline underline-offset-4"
        >
          {t("owner.details")}
        </Link>
      </div>
      {own.length === 0 && <p className="text-lg">{t("owner.empty")}</p>}
      <ul className="divide-y divide-ink/15">
        {own.map((cottage) => (
          <li
            key={cottage._id.toString()}
            className="flex flex-wrap items-center gap-x-6 gap-y-3 py-5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- already resized */}
            <img
              src={`/api/files/${cottage.photos[0]}`}
              alt=""
              className="aspect-4/3 w-32 rounded-md bg-ridge object-cover"
            />
            <div className="min-w-0 grow basis-60">
              <h2 className="text-xl wrap-anywhere">{cottage.title}</h2>
              <p className="mt-1 text-ink-soft">
                {t(`regions.${cottage.region}`)},{" "}
                {t("admin.perNight", { price: cottage.basePrice })}
              </p>
              {cottage.rejectionReason && (
                <p className="mt-1 wrap-anywhere">
                  {t("owner.reason", { reason: cottage.rejectionReason })}
                </p>
              )}
            </div>
            <Status status={cottage.status} />
            <Link
              href={`/owner/cottages/${cottage._id}`}
              className="font-semibold underline underline-offset-4"
            >
              {t("owner.edit")}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
