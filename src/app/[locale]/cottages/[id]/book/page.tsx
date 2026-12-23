import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { Suspense } from "react";
import { RefundTerms, Summary } from "@/components/booking";
import { BookingForm } from "@/components/booking-form";
import { cottageHref } from "@/components/cottage-card";
import { Page } from "@/components/page";
import { SignInLinks } from "@/components/sign-in-links";
import { Link } from "@/i18n/navigation";
import { bookableNights } from "@/lib/booking-rules";
import { getBank, getTakenDates } from "@/lib/bookings";
import { renters } from "@/lib/collections";
import { decryptText } from "@/lib/crypto";
import { getListing } from "@/lib/listings";
import { getUser } from "@/lib/session";
import { commissionPercent, quote } from "@/lib/stay";
import { readSearch } from "@/lib/validation";

type Props = PageProps<"/[locale]/cottages/[id]/book">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("booking");
  return { title: t("requestTitle") };
}

export default async function Book(props: Props) {
  const t = await getTranslations("booking");
  return (
    <Page title={t("requestTitle")}>
      <Suspense>
        <Request {...props} />
      </Suspense>
    </Page>
  );
}

async function Request({ params, searchParams }: Props) {
  const t = await getTranslations();
  const [user, bank, cottage] = await Promise.all([
    getUser(),
    getBank(),
    params.then(({ id }) => getListing(id)),
  ]);
  if (!cottage || !bank) notFound();
  await io(); // The booking window depends on the current time.
  const search = readSearch(await searchParams);
  const { checkIn = "", checkOut = "", guests = 1 } = search;
  const nights = bookableNights(checkIn, checkOut, cottage.minNights);
  const taken = await getTakenDates(cottage.id);
  const problem =
    !nights.length || guests > cottage.maxGuests
      ? "errors.stay"
      : nights.some((night) => taken.includes(night))
        ? "errors.taken"
        : null;

  if (problem) {
    return (
      <>
        <p className="mb-6 text-lg">{t(problem)}</p>
        <Link href={cottageHref(cottage.id)} className="button">
          {t("booking.chooseAgain")}
        </Link>
      </>
    );
  }

  const { total, deposit } = quote(cottage, nights, guests);
  const stay = { checkIn, checkOut, guests, total, deposit, commissionPercent };
  const renter = user && (await renters.findOne({ _id: user.id }));
  const query = new URLSearchParams({
    checkIn,
    checkOut,
    guests: String(guests),
  });
  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_24rem]">
      <div className="min-w-0">
        {user ? (
          <>
            <h2 className="mb-3 text-2xl">{t("booking.yourDetails")}</h2>
            <p className="mb-8 max-w-[65ch] text-ink-soft">
              {t("booking.detailsText")}
            </p>
            <BookingForm
              stay={{
                cottageId: cottage.id,
                checkIn,
                checkOut,
                guests: String(guests),
                total: String(total),
              }}
              renter={
                renter
                  ? {
                      firstName: renter.firstName,
                      lastName: renter.lastName,
                      idNumber: decryptText(renter.idNumber),
                      phone: renter.phone,
                    }
                  : undefined
              }
            />
          </>
        ) : (
          <>
            <p className="mb-6 text-lg">{t("booking.signedOut")}</p>
            <SignInLinks
              query={`?to=${encodeURIComponent(`/cottages/${cottage.id}/book?${query}`)}`}
            />
          </>
        )}
        <div className="mt-10">
          <RefundTerms checkIn={checkIn} />
        </div>
      </div>
      <Summary stay={stay} title={cottage.title} />
    </div>
  );
}
