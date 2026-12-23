"use client";

import type { ReactNode } from "react";
import { useRouter } from "@/i18n/navigation";
import type { FormResult } from "@/lib/actions";
import { ErrorText, Field, useSave } from "./form";

/** Buttons that change a booking. Shows the reason when the server refuses. */
export function ActionForm({
  action,
  values,
  askIban,
  children,
}: {
  action: (form: FormData) => Promise<FormResult>;
  values: Record<string, string>;
  askIban?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const { errors, pending, form, onSubmit } = useSave(action, () =>
    router.refresh(),
  );
  const general = errors.filter((name) => name !== "iban");

  return (
    <form ref={form} onSubmit={onSubmit}>
      {Object.entries(values).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {askIban && (
        <Field
          name="iban"
          errors={errors}
          maxLength={42}
          autoComplete="off"
          className="mb-5 max-w-md"
        />
      )}
      <fieldset disabled={pending} className="flex flex-wrap gap-4">
        {children}
      </fieldset>
      {general.map((name) => (
        <ErrorText key={name} name={name} />
      ))}
    </form>
  );
}
