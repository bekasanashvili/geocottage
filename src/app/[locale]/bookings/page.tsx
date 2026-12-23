import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { useBookingFormat } from "@/components/booking";
import { Page } from "@/components/page";
import { SignInLinks } from "@/components/sign-in-links";
import { Status } from "@/components/status";
import { Link } from "@/i18n/navigation";
import { statusOf } from "@/lib/booking-rules";
import { findBookings } from "@/lib/bookings";
import { getUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("booking");
  return { title: t("mine") };
}

export default async function Bookings() {
  const t = await getTranslations("booking");
  return (
    <Page title={t("mine")}>
      <Suspense>
        <Lists />
      </Suspense>
    </Page>
  );
}

type Found = Awaited<ReturnType<typeof findBookings>>[number];

async function Lists() {
  const t = await getTranslations();
  const user = await getUser();
  if (!user) {
    return (
      <>
        <p className="mb-6 text-lg">{t("booking.mineSignedOut")}</p>
        <SignInLinks />
      </>
    );
  }
  const found = await findBookings({ renterId: user.id });
  if (!found.length) {
    return (
      <>
        <h2 className="mb-2 text-2xl">{t("booking.none")}</h2>
        <p className="mb-6 text-lg text-ink-soft">{t("booking.noneText")}</p>
        <Link href="/cottages" className="button">
          {t("favourites.browse")}
        </Link>
      </>
    );
  }

  // A refund that is still open keeps a cancelled booking in sight.
  const isCurrent = (booking: Found) =>
    ["requested", "accepted", "paid", "confirmed"].includes(
      statusOf(booking),
    ) || Boolean(booking.refund && !booking.refund.paidAt);
  const lists = {
    current: found.filter(isCurrent),
    past: found.filter((booking) => !isCurrent(booking)),
  };
  return (["current", "past"] as const).map(
    (name) =>
      lists[name].length > 0 && (
        <section key={name} className="mb-14">
          <h2 className="mb-3 text-2xl">{t(`booking.${name}`)}</h2>
          <ul className="divide-y divide-ink/15">
            {lists[name].map((booking) => (
              <Row key={booking._id.toString()} booking={booking} />
            ))}
          </ul>
        </section>
      ),
  );
}

function Row({ booking }: { booking: Found }) {
  const show = useBookingFormat();
  return (
    <li className="group relative flex flex-wrap items-center gap-x-6 gap-y-3 py-5">
      {/* eslint-disable-next-line @next/next/no-img-element -- already resized */}
      <img
        src={`/api/files/${booking.photo}`}
        alt=""
        className="aspect-4/3 w-32 rounded-md bg-ridge object-cover"
      />
      <div className="min-w-0 grow basis-60">
        <h3 className="text-xl font-bold wrap-anywhere">
          <Link
            href={`/bookings/${booking._id}`}
            className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
          >
            {booking.title}
          </Link>
        </h3>
        <p className="mt-1 text-ink-soft">{show.stay(booking)}</p>
      </div>
      <p className="font-semibold">{show.gel(booking.total)}</p>
      <Status status={statusOf(booking)} />
    </li>
  );
}
