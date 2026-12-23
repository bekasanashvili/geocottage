import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ActionForm } from "@/components/action-form";
import { Cancel, Facts, useBookingFormat } from "@/components/booking";
import { Page } from "@/components/page";
import { SignInLinks } from "@/components/sign-in-links";
import { Status } from "@/components/status";
import { answerRequest } from "@/lib/booking-actions";
import { statusOf } from "@/lib/booking-rules";
import { countStays, getOwnerBookings } from "@/lib/bookings";
import { getUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("booking");
  return { title: t("requests") };
}

export default async function Requests() {
  const t = await getTranslations("booking");
  return (
    <Page title={t("requests")}>
      <Suspense>
        <Lists />
      </Suspense>
    </Page>
  );
}

type Found = Awaited<ReturnType<typeof getOwnerBookings>>[number];

async function Lists() {
  const t = await getTranslations("booking");
  const user = await getUser();
  if (!user) {
    return (
      <>
        <p className="mb-6 text-lg">{t("mineSignedOut")}</p>
        <SignInLinks />
      </>
    );
  }
  const found = await getOwnerBookings(user.id);
  const stays = await countStays(found.map(({ renterId }) => renterId));
  const lists = {
    toAnswer: found.filter((booking) => statusOf(booking) === "requested"),
    upcoming: found
      .filter((booking) =>
        ["accepted", "paid", "confirmed"].includes(statusOf(booking)),
      )
      .sort((a, b) => a.checkIn.localeCompare(b.checkIn)),
    past: found.filter((booking) =>
      ["completed", "declined", "expired", "cancelled"].includes(
        statusOf(booking),
      ),
    ),
  };

  return (["toAnswer", "upcoming", "past"] as const).map(
    (name) =>
      (name === "toAnswer" || lists[name].length > 0) && (
        <section key={name} className="mb-14">
          <h2 className="mb-5 text-2xl">{t(name)}</h2>
          {lists[name].length === 0 && (
            <p className="text-lg text-ink-soft">{t("noneToAnswer")}</p>
          )}
          <ul className="grid gap-6">
            {lists[name].map((booking) => (
              <Card
                key={booking._id.toString()}
                booking={booking}
                stays={stays.get(booking.renterId) ?? 0}
              />
            ))}
          </ul>
        </section>
      ),
  );
}

const cancelledText = {
  renter: "booking.cancelledGuest",
  owner: "booking.cancelledYou",
  admin: "booking.cancelledUnpaid",
} as const;

function Card({ booking, stays }: { booking: Found; stays: number }) {
  const t = useTranslations();
  const show = useBookingFormat();
  const state = statusOf(booking);
  const { contact } = booking;

  return (
    <li className="rounded-lg bg-frost p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h3 className="text-xl font-bold wrap-anywhere">
            {booking.renterName}
          </h3>
          <p className="mt-1 text-ink-soft wrap-anywhere">
            {booking.title}. {t("booking.stays", { count: stays })}
          </p>
        </div>
        <Status status={state} />
      </div>
      <Facts
        rows={[
          [t("booking.dates"), show.stay(booking)],
          [t("booking.guests"), booking.guests],
          [t("booking.youReceive"), show.gel(booking.total - booking.deposit)],
          ...(contact
            ? ([
                [
                  t("fields.phone"),
                  <a
                    key="phone"
                    href={`tel:${contact.phone}`}
                    className="underline"
                  >
                    {contact.phone}
                  </a>,
                ],
                [t("fields.idNumber"), contact.idNumber],
              ] as [string, React.ReactNode][])
            : []),
        ]}
      />
      {booking.message && (
        <p className="mt-3 max-w-[65ch] border-t border-ink/15 pt-4 whitespace-pre-line wrap-anywhere">
          {booking.message}
        </p>
      )}
      {booking.status === "cancelled" && (
        <p className="mt-3">
          {t(cancelledText[booking.cancelledBy ?? "renter"])}
        </p>
      )}
      {state === "requested" && booking.expiresAt && (
        <div className="mt-5">
          <p className="font-semibold">
            {t("booking.answerBy", { time: show.moment(booking.expiresAt) })}
          </p>
          <p className="mt-1 mb-5 max-w-[65ch] text-ink-soft">
            {t("booking.acceptNote")}
          </p>
          <ActionForm
            action={answerRequest}
            values={{ id: booking._id.toString() }}
          >
            <button name="answer" value="accept" className="button">
              {t("booking.accept")}
            </button>
            <button
              name="answer"
              value="decline"
              className="button bg-[#a3261b]! text-frost! hover:bg-[#8a1f15]!"
            >
              {t("booking.decline")}
            </button>
          </ActionForm>
        </div>
      )}
      <div className="mt-3">
        <Cancel booking={booking} by="owner" />
      </div>
    </li>
  );
}
