"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { saveBank } from "@/lib/booking-actions";
import { ErrorText, Field, useSave } from "./form";

type Bank = { bankName: string; accountName: string; iban: string };

export function BankForm({ bank }: { bank: Bank | null }) {
  const t = useTranslations("adminBookings");
  const [saved, setSaved] = useState(false);
  const { errors, pending, form, onSubmit } = useSave(saveBank, () =>
    setSaved(true),
  );

  return (
    <form
      ref={form}
      onSubmit={onSubmit}
      onChange={() => setSaved(false)}
      className="grid max-w-xl gap-6"
    >
      {(["bankName", "accountName", "iban"] as const).map((name) => (
        <Field
          key={name}
          name={name}
          errors={errors}
          defaultValue={bank?.[name]}
          maxLength={120}
          autoComplete="off"
        />
      ))}
      <div>
        <button disabled={pending} className="button">
          {t("save")}
        </button>
        {errors.includes("form") && <ErrorText name="form" />}
        <p role="status" className="mt-2">
          {saved && t("saved")}
        </p>
      </div>
    </form>
  );
}
