import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { SignOutButton } from "@/components/account";
import { Page } from "@/components/page";
import { SignInLinks } from "@/components/sign-in-links";
import { Link } from "@/i18n/navigation";
import { cottages, profiles } from "@/lib/collections";
import { getFavouriteIds, getFavourites } from "@/lib/listings";
import { getAdmin, getUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("profile");
  return { title: t("title") };
}

export default async function Profile() {
  const t = await getTranslations("profile");

  return (
    <Page title={t("title")}>
      <Suspense>
        <Account />
      </Suspense>
    </Page>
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

  const [profile, saved, own, waiting] = await Promise.all([
    profiles.findOne({ _id: user.id }),
    getFavouriteIds().then((ids) => (ids ? getFavourites(ids) : [])),
    cottages.countDocuments({ ownerId: user.id }),
    getAdmin().then(
      (admin) => admin && cottages.countDocuments({ status: "pending" }),
    ),
  ]);

  return (
    <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[20rem_1fr]">
      <section>
        <div className="mb-8 flex items-center gap-4">
          <span
            aria-hidden
            className="grid size-16 shrink-0 place-items-center rounded-full bg-dusk text-2xl font-bold text-coral"
          >
            {[...user.name][0]?.toUpperCase()}
          </span>
          <div className="min-w-0">
            <h2 className="text-xl wrap-anywhere">{user.name}</h2>
            <p className="mt-1 text-ink-soft wrap-anywhere">{user.email}</p>
          </div>
        </div>
        {profile && (
          <>
            <h2 className="text-xl">{t("profile.details")}</h2>
            <dl className="mt-3 mb-4 grid gap-3">
              <div>
                <dt className="text-sm text-ink-soft">{t("profile.name")}</dt>
                <dd className="font-medium wrap-anywhere">
                  {profile.firstName} {profile.lastName}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-soft">{t("profile.phone")}</dt>
                <dd className="font-medium">{profile.phone}</dd>
              </div>
            </dl>
            <p className="mb-8">
              <Link
                href="/owner/details"
                className="font-semibold underline underline-offset-4"
              >
                {t("profile.edit")}
              </Link>
            </p>
          </>
        )}
        <SignOutButton />
      </section>
      <ul className="divide-y divide-ink/15 self-start border-y border-ink/15">
        <Row
          href="/favourites"
          title={t("favourites.title")}
          text={t("profile.favouritesText")}
          count={saved.length}
        />
        {profile ? (
          <Row
            href="/owner"
            title={t("owner.title")}
            text={t("profile.ownerText")}
            count={own}
          />
        ) : (
          <Row
            href="/owner"
            title={t("profile.becomeOwner")}
            text={t("profile.becomeOwnerText")}
          />
        )}
        {waiting !== null && (
          <Row
            href="/admin"
            title={t("admin.title")}
            text={t("profile.adminText")}
            count={waiting}
          />
        )}
      </ul>
    </div>
  );
}

function Row({
  href,
  title,
  text,
  count,
}: {
  href: string;
  title: string;
  text: string;
  count?: number;
}) {
  return (
    <li>
      <Link href={href} className="group flex items-center gap-6 py-5">
        <span className="min-w-0 grow">
          <span className="block text-xl font-bold underline-offset-4 group-hover:underline">
            {title}
          </span>
          <span className="mt-1 block text-ink-soft">{text}</span>
        </span>
        {count !== undefined && (
          <span className="text-2xl font-bold tabular-nums">{count}</span>
        )}
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="size-5 shrink-0 fill-none stroke-current stroke-2"
        >
          <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </li>
  );
}
