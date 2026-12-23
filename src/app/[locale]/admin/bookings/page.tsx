import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { type ReactNode, Suspense } from "react";
import { ActionForm } from "@/components/action-form";
import { AdminNav } from "@/components/admin-nav";
import { Facts, useBookingFormat } from "@/components/booking";
import { Page } from "@/components/page";
import { Link } from "@/i18n/navigation";
import { reviewDeposit, reviewRefund } from "@/lib/booking-actions";
import { findBookings, getBank, refundDue } from "@/lib/bookings";
import { bookings } from "@/lib/collections";
import { decryptText } from "@/lib/crypto";
import { getAdmin } from "@/lib/session";
import { today } from "@/lib/stay";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("adminBookings");
  return { title: t("title") };
}

export default async function Deposits() {
  const t = await getTranslations("adminBookings");
  return (
    <Page title={t("title")}>
      <Suspense>
        <Lists />
      </Suspense>
    </Page>
  );
}

type Found = Awaited<ReturnType<typeof findBookings>>[number];

async function Lists() {
  const t = await getTranslations();
  if (!(await getAdmin()))
    return <p className="text-lg">{t("admin.denied")}</p>;

  const [bank, paid, unreported, refunds] = await Promise.all([
    getBank(),
    findBookings({ status: "paid" }),
    findBookings({ status: "accepted", checkIn: { $gte: today() } }),
    findBookings(refundDue),
  ]);
  const cancellations = new Map(
    await Promise.all(
      refunds.map(
        async ({ ownerId }) =>
          [
            ownerId,
            await bookings.countDocuments({
              ownerId,
              cancelledBy: "owner",
            }),
          ] as const,
      ),
    ),
  );

  return (
    <>
      <AdminNav current="/admin/bookings" />
      {!bank && (
        <div className="mb-12 rounded-lg bg-coral p-5">
          <p className="font-semibold">{t("adminBookings.off")}</p>
          <Link
            href="/admin/settings"
            className="mt-2 inline-block font-semibold underline underline-offset-4"
          >
            {t("adminBookings.enter")}
          </Link>
        </div>
      )}
      <Group
        title={t("adminBookings.check")}
        text={t("adminBookings.checkText")}
        empty={!paid.length}
      >
        {paid.map((booking) => (
          <Item key={booking._id.toString()} booking={booking}>
            <ActionForm
              action={reviewDeposit}
              values={{ id: booking._id.toString() }}
            >
              <Received />
              <NotReceived />
            </ActionForm>
          </Item>
        ))}
      </Group>
      <Group title={t("adminBookings.refunds")} empty={!refunds.length}>
        {refunds.map((booking) => {
          const { refund, receivedAt, cancelledBy, ownerId } = booking;
          return (
            <Item
              key={booking._id.toString()}
              booking={booking}
              iban={refund?.iban ? decryptText(refund.iban) : undefined}
            >
              {cancelledBy === "owner" && (
                <p className="mb-3">
                  {t("adminBookings.ownerCancelled", {
                    count: cancellations.get(ownerId) ?? 0,
                  })}
                </p>
              )}
              {!receivedAt && (
                <p className="mb-3 font-semibold">
                  {t("adminBookings.unchecked")}
                </p>
              )}
              {!refund?.iban && (
                <p className="mb-3">{t("adminBookings.noIban")}</p>
              )}
              <ActionForm
                action={reviewRefund}
                values={{ id: booking._id.toString() }}
              >
                {refund?.iban && (
                  <button name="decision" value="paid" className="button">
                    {t("adminBookings.refunded")}
                  </button>
                )}
                {!receivedAt && <NotReceived />}
              </ActionForm>
            </Item>
          );
        })}
      </Group>
      <Group
        title={t("adminBookings.unreported")}
        text={t("adminBookings.unreportedText")}
        empty={!unreported.length}
      >
        {unreported.map((booking) => (
          <Item key={booking._id.toString()} booking={booking}>
            <ActionForm
              action={reviewDeposit}
              values={{ id: booking._id.toString() }}
            >
              <Received />
            </ActionForm>
          </Item>
        ))}
      </Group>
    </>
  );
}

function Received() {
  const t = useTranslations("adminBookings");
  return (
    <button name="decision" value="received" className="button">
      {t("received")}
    </button>
  );
}

function NotReceived() {
  const t = useTranslations("adminBookings");
  return (
    <button
      name="decision"
      value="missing"
      className="button bg-[#a3261b]! text-frost! hover:bg-[#8a1f15]!"
    >
      {t("notReceived")}
    </button>
  );
}

function Group({
  title,
  text,
  empty,
  children,
}: {
  title: string;
  text?: string;
  empty: boolean;
  children: ReactNode;
}) {
  const t = useTranslations("admin");
  return (
    <section className="mb-14">
      <h2 className="mb-2 text-2xl">{title}</h2>
      {text && <p className="mb-5 max-w-[65ch] text-ink-soft">{text}</p>}
      {empty ? <p>{t("empty")}</p> : <ul className="grid gap-6">{children}</ul>}
    </section>
  );
}

function Item({
  booking,
  iban,
  children,
}: {
  booking: Found;
  iban?: string;
  children: ReactNode;
}) {
  const t = useTranslations();
  const show = useBookingFormat();
  return (
    <li className="rounded-lg bg-frost p-5 sm:p-6">
      <h3 className="mb-2 text-xl font-bold wrap-anywhere">{booking.title}</h3>
      <div className="mb-5">
        <Facts
          rows={[
            [t("booking.code"), booking.code],
            [t("booking.amount"), show.gel(booking.deposit)],
            [t("booking.dates"), show.stay(booking)],
            ...(iban ? ([[t("fields.iban"), iban]] as [string, string][]) : []),
          ]}
        />
      </div>
      {children}
    </li>
  );
}
