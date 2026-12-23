"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { saveOwner } from "@/lib/actions";
import { ErrorText, Field, useSave } from "./form";

export type OwnerDetails = {
  firstName: string;
  lastName: string;
  personalId: string;
  phone: string;
};

export function OwnerForm({ owner }: { owner?: OwnerDetails }) {
  const t = useTranslations("owner");
  const router = useRouter();
  const { errors, pending, form, onSubmit } = useSave(saveOwner, () => {
    router.push("/owner");
    router.refresh();
  });

  return (
    <form ref={form} onSubmit={onSubmit} className="grid max-w-xl gap-6">
      <Field
        name="firstName"
        errors={errors}
        defaultValue={owner?.firstName}
        maxLength={60}
        autoComplete="given-name"
      />
      <Field
        name="lastName"
        errors={errors}
        defaultValue={owner?.lastName}
        maxLength={60}
        autoComplete="family-name"
      />
      <Field
        name="personalId"
        errors={errors}
        defaultValue={owner?.personalId}
        inputMode="numeric"
        maxLength={11}
        autoComplete="off"
      />
      <Field
        name="phone"
        errors={errors}
        defaultValue={owner?.phone}
        type="tel"
        autoComplete="tel"
      />
      {errors.includes("form") && <ErrorText name="form" />}
      <button disabled={pending} className="button justify-self-start">
        {t(pending ? "saving" : owner ? "saveDetails" : "continue")}
      </button>
    </form>
  );
}
