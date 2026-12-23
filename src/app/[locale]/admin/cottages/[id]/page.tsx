import { ObjectId } from "mongodb";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { ReviewForm } from "@/components/review-form";
import { Status } from "@/components/status";
import { cottages, profiles } from "@/lib/collections";
import { decryptText } from "@/lib/crypto";
import { getAdmin } from "@/lib/session";

type Props = PageProps<"/[locale]/admin/cottages/[id]">;

export default function Review({ params }: Props) {
  return (
    <>
      <div className="-mt-16 h-16 bg-dusk" />
      <div className="wrap max-w-4xl py-12 lg:py-16">
        <Suspense>
          <Details params={params} />
        </Suspense>
      </div>
    </>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[16rem_1fr] sm:gap-6">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="whitespace-pre-line wrap-anywhere">{children}</dd>
    </div>
  );
}

async function Details({ params }: Pick<Props, "params">) {
  const t = await getTranslations();
  const { id } = await params;
  if (!(await getAdmin()) || !ObjectId.isValid(id)) notFound();
  const cottage = await cottages.findOne({ _id: new ObjectId(id) });
  if (!cottage) notFound();
  const owner = await profiles.findOne({ _id: cottage.ownerId });
  const link = "font-semibold underline underline-offset-4";

  return (
    <>
      <Status status={cottage.status} />
      <h1 className="page-title mt-4 mb-8 wrap-anywhere">{cottage.title}</h1>
      <ul className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {cottage.photos.map((photo, index) => (
          <li key={photo}>
            <a href={`/api/files/${photo}`} target="_blank">
              {/* eslint-disable-next-line @next/next/no-img-element -- already resized */}
              <img
                src={`/api/files/${photo}`}
                alt={`${t("fields.photos")} ${index + 1}`}
                className="aspect-4/3 w-full rounded-md bg-ridge object-cover"
              />
            </a>
          </li>
        ))}
      </ul>
      <dl className="mb-10 divide-y divide-ink/15">
        {owner && (
          <>
            <Row label={t("admin.owner")}>
              {owner.firstName} {owner.lastName}
            </Row>
            <Row label={t("fields.personalId")}>
              {decryptText(owner.personalId)}
            </Row>
            <Row label={t("fields.phone")}>{owner.phone}</Row>
          </>
        )}
        <Row label={t("admin.document")}>
          <a
            href={`/api/files/${cottage.documentId}`}
            target="_blank"
            className={link}
          >
            {t("admin.openDocument")}
          </a>
        </Row>
        <Row label={t("fields.region")}>{t(`regions.${cottage.region}`)}</Row>
        <Row label={t("fields.address")}>{cottage.address}</Row>
        <Row label={t("fields.location")}>
          <a
            href={`https://www.openstreetmap.org/?mlat=${cottage.lat}&mlon=${cottage.lng}#map=16/${cottage.lat}/${cottage.lng}`}
            target="_blank"
            rel="noreferrer"
            className={link}
          >
            {t("admin.map")}
          </a>
        </Row>
        <Row label={t("fields.description")}>{cottage.description}</Row>
        <Row label={t("groups.about")}>
          {cottage.amenities.map((name) => t(`amenities.${name}`)).join(", ")}
        </Row>
        {(
          [
            "basePrice",
            "weekendPrice",
            "maxGuests",
            "includedGuests",
            "extraGuestFee",
            "minNights",
            "checkInTime",
            "checkOutTime",
            "houseRules",
          ] as const
        ).map((name) => (
          <Row key={name} label={t(`fields.${name}`)}>
            {cottage[name] ?? ""}
          </Row>
        ))}
        {cottage.rejectionReason && (
          <Row label={t("admin.reason")}>{cottage.rejectionReason}</Row>
        )}
      </dl>
      {cottage.status === "pending" && (
        <ReviewForm id={id} version={cottage.updatedAt.toISOString()} />
      )}
    </>
  );
}
