import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionForm } from "@/components/action-form";
import {
  Cancel,
  Facts,
  RefundTerms,
  Summary,
  useBookingFormat,
} from "@/components/booking";
import { Page } from "@/components/page";
import { Status } from "@/components/status";
import { Link } from "@/i18n/navigation";
import { reportPayment, saveRefundIban } from "@/lib/booking-actions";
import { statusOf } from "@/lib/booking-rules";
import { getBank, getRenterBooking } from "@/lib/bookings";
import { getUser } from "@/lib/session";

type Props = PageProps<"/[locale]/bookings/[id]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("booking");
  return { title: t("title") };
}

export default async function BookingPage(props: Props) {
  const t = await getTranslations("booking");
  return (
    <Page title={t("title")}>
      <Suspense>
        <Details {...props} />
      </Suspense>
    </Page>
  );
}

type Found = NonNullable<Awaited<ReturnType<typeof getRenterBooking>>>;

async function Details({ params }: Props) {
  const t = await getTranslations();
  const user = await getUser();
  const booking = user && (await getRenterBooking((await params).id, user.id));
  if (!booking) notFound();
  const state = statusOf(booking);
  const bank = state === "accepted" ? await getBank() : null;

  return (
    <>
      <Link
        href="/bookings"
        className="mb-8 inline-block font-semibold underline underline-offset-4"
      >
        {t("booking.mine")}
      </Link>
      <div className="grid gap-12 lg:grid-cols-[1fr_24rem]">
        <div className="grid min-w-0 content-start gap-10">
          <section>
            <Status status={state} />
            <h2 className="mt-4 mb-3 text-2xl">
              {t(state === "accepted" ? "booking.payTitle" : "booking.next")}
            </h2>
            <Next booking={booking} bank={bank} />
          </section>
          {booking.contact && (
            <Contact booking={booking} contact={booking.contact} />
          )}
          {["requested", "accepted"].includes(state) && (
            <RefundTerms checkIn={booking.checkIn} />
          )}
          <Cancel booking={booking} by="renter" />
        </div>
        <Summary stay={booking} title={booking.title} code={booking.code} />
      </div>
    </>
  );
}

function Next({
  booking,
  bank,
}: {
  booking: Found;
  bank: Awaited<ReturnType<typeof getBank>>;
}) {
  const t = useTranslations();
  const show = useBookingFormat();
  const state = statusOf(booking);
  const time = booking.expiresAt ? show.moment(booking.expiresAt) : "";
  const amount = show.gel(booking.deposit);
  const id = booking._id.toString();

  if (state === "accepted") {
    return (
      <>
        <p className="mb-5 max-w-[65ch]">{t("booking.payText", { time })}</p>
        {bank && (
          <div className="mb-6 max-w-xl rounded-lg bg-frost px-5 py-2">
            <Facts
              rows={[
                [t("fields.bankName"), bank.bankName],
                [t("fields.accountName"), bank.accountName],
                [t("fields.iban"), bank.iban],
                [t("booking.amount"), amount],
                [t("booking.codeHint"), booking.code],
              ]}
            />
          </div>
        )}
        <ActionForm action={reportPayment} values={{ id }}>
          <button className="button">{t("booking.havePaid")}</button>
        </ActionForm>
      </>
    );
  }
  if (state === "cancelled") {
    const { refund, cancelledBy } = booking;
    return (
      <>
        <p>{t(`booking.cancelledBy${cancelledBy ?? "renter"}`)}</p>
        {refund && (
          <p className="mt-2 mb-5 font-semibold">
            {t(
              refund.paidAt
                ? "booking.refundPaid"
                : refund.iban
                  ? "booking.refundWaiting"
                  : "booking.refundNeedsIban",
              { amount },
            )}
          </p>
        )}
        {refund && !refund.paidAt && !refund.iban && (
          <ActionForm action={saveRefundIban} values={{ id }} askIban>
            <button className="button">{t("booking.saveIban")}</button>
          </ActionForm>
        )}
      </>
    );
  }
  return <p className="max-w-[65ch]">{t(`booking.${state}Text`, { time })}</p>;
}

function Contact({
  booking,
  contact,
}: {
  booking: Found;
  contact: NonNullable<Found["contact"]>;
}) {
  const t = useTranslations();
  const show = useBookingFormat();
  return (
    <section>
      <h2 className="mb-3 text-2xl">{t("booking.ownerContact")}</h2>
      <div className="max-w-xl">
        <Facts
          rows={[
            [t("admin.owner"), contact.name],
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
            [t("fields.address"), contact.address],
            [
              t("search.checkIn"),
              `${show.day(booking.checkIn)}, ${contact.checkInTime}`,
            ],
            [
              t("search.checkOut"),
              `${show.day(booking.checkOut)}, ${contact.checkOutTime}`,
            ],
          ]}
        />
      </div>
      <a
        href={`https://www.openstreetmap.org/?mlat=${contact.lat}&mlon=${contact.lng}#map=16/${contact.lat}/${contact.lng}`}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-block font-semibold underline underline-offset-4"
      >
        {t("admin.map")}
      </a>
    </section>
  );
}
