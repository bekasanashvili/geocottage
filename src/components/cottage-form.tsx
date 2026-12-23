"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { saveCottage } from "@/lib/actions";
import { type Region, regions } from "@/lib/regions";
import { amenities } from "@/lib/amenities";
import type { CottageInput } from "@/lib/validation";
import { ErrorText, Field, useSave } from "./form";
import { MapPicker } from "./map-picker";
import { OwnershipDocument, Photos } from "./upload";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-6 rounded-lg bg-frost p-5 sm:p-8">
      <legend className="contents">
        <span className="text-xl font-bold">{title}</span>
      </legend>
      {children}
    </fieldset>
  );
}

export function CottageForm({
  id = null,
  cottage,
}: {
  id?: string | null;
  cottage?: CottageInput;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [region, setRegion] = useState<Region | undefined>(cottage?.region);
  const [photosBusy, setPhotosBusy] = useState(false);
  const [documentBusy, setDocumentBusy] = useState(false);
  const { errors, pending, form, onSubmit } = useSave(
    (data) => saveCottage(id, data),
    () => {
      router.push("/owner");
      router.refresh();
    },
  );
  const number = (name: keyof CottageInput, min: number, max: number) => ({
    name,
    errors,
    min,
    max,
    type: "number",
    defaultValue: (cottage?.[name] as number | null) ?? undefined,
  });

  return (
    <form ref={form} onSubmit={onSubmit} className="grid max-w-3xl gap-8">
      <Group title={t("groups.about")}>
        <Field
          name="title"
          errors={errors}
          minLength={3}
          maxLength={80}
          defaultValue={cottage?.title}
        />
        <Field
          name="description"
          errors={errors}
          multiline
          minLength={20}
          maxLength={3000}
          defaultValue={cottage?.description}
        />
        <Photos
          initial={cottage?.photos ?? []}
          invalid={errors.includes("photos")}
          busy={photosBusy}
          setBusy={setPhotosBusy}
        />
        <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {amenities.map((amenity) => (
            <label key={amenity} className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                name="amenities"
                value={amenity}
                defaultChecked={cottage?.amenities.includes(amenity)}
                className="size-5"
              />
              {t(`amenities.${amenity}`)}
            </label>
          ))}
        </div>
      </Group>

      <Group title={t("groups.place")}>
        <div onChange={(event) => {
          const { name, value } = event.target as unknown as HTMLSelectElement;
          if (name === "region") setRegion(value as Region);
        }}>
          <Field name="region" errors={errors} defaultValue={cottage?.region ?? ""}>
            <option value="" disabled>
              {t("upload.selectRegion")}
            </option>
            {regions.map((name) => (
              <option key={name} value={name}>
                {t(`regions.${name}`)}
              </option>
            ))}
          </Field>
        </div>
        <Field
          name="address"
          errors={errors}
          minLength={5}
          maxLength={200}
          defaultValue={cottage?.address}
        />
        <MapPicker
          key={region}
          initial={
            cottage && cottage.region === region
              ? { lat: cottage.lat, lng: cottage.lng }
              : undefined
          }
          region={region}
          invalid={errors.includes("lat") || errors.includes("lng")}
        />
      </Group>

      <Group title={t("groups.guestsPrices")}>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field {...number("basePrice", 1, 100_000)} />
          <Field {...number("weekendPrice", 1, 100_000)} optional />
          <Field {...number("maxGuests", 1, 50)} />
          <Field {...number("includedGuests", 1, 50)} />
          <Field {...number("extraGuestFee", 0, 10_000)} />
        </div>
      </Group>

      <Group title={t("groups.stay")}>
        <div className="grid gap-6 sm:grid-cols-3">
          <Field
            {...number("minNights", 1, 30)}
            defaultValue={cottage?.minNights ?? 1}
          />
          <Field
            name="checkInTime"
            errors={errors}
            type="time"
            defaultValue={cottage?.checkInTime ?? "14:00"}
          />
          <Field
            name="checkOutTime"
            errors={errors}
            type="time"
            defaultValue={cottage?.checkOutTime ?? "12:00"}
          />
        </div>
        <Field
          name="houseRules"
          errors={errors}
          multiline
          optional
          maxLength={2000}
          defaultValue={cottage?.houseRules}
        />
      </Group>

      <Group title={t("groups.proof")}>
        <OwnershipDocument
          initial={cottage?.documentId}
          invalid={errors.includes("documentId")}
          busy={documentBusy}
          setBusy={setDocumentBusy}
        />
      </Group>

      <div>
        {cottage && (
          <p className="mb-4 max-w-[65ch] text-ink-soft">
            {t("owner.reviewNote")}
          </p>
        )}
        {errors.length > 0 && (
          <ErrorText name={errors.includes("form") ? "form" : "check"} />
        )}
        <button
          disabled={pending || photosBusy || documentBusy}
          className="button mt-3"
        >
          {t(
            pending
              ? "owner.saving"
              : cottage
                ? "owner.saveDetails"
                : "owner.submit",
          )}
        </button>
      </div>
    </form>
  );
}
