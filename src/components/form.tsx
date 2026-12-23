"use client";

import { useTranslations } from "next-intl";
import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import type { FormResult } from "@/lib/actions";

/** Submits without React's automatic reset, so a refused form keeps its values. */
export function useSave(
  action: (form: FormData) => Promise<FormResult>,
  onSaved: () => void,
) {
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [errors]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { nativeEvent, currentTarget } = event;
    const data = new FormData(
      currentTarget,
      (nativeEvent as SubmitEvent).submitter,
    );
    startTransition(async () => {
      const result = await action(data).catch(() => ({ errors: ["form"] }));
      setErrors("saved" in result ? [] : result.errors);
      // A transition of its own keeps the button disabled until the new page shows.
      if ("saved" in result) startTransition(onSaved);
    });
  }

  return { errors, pending, form, onSubmit };
}

export function ErrorText({ id, name }: { id?: string; name: string }) {
  const t = useTranslations("errors");
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-[#a3261b]">
      {t(t.has(name as "form") ? (name as "form") : "default")}
    </p>
  );
}

type FieldProps = {
  name: string;
  errors: string[];
  optional?: boolean;
  multiline?: boolean;
  children?: ReactNode;
} & Omit<React.ComponentProps<"input">, "name">;

export function Field({
  name,
  errors,
  optional,
  multiline,
  children,
  className,
  ...input
}: FieldProps) {
  const t = useTranslations();
  const label = t(`fields.${name}` as "fields.title");
  const hint = `hints.${name}` as "hints.title";
  const invalid = errors.includes(name);
  const shared = {
    id: name,
    name,
    required: !optional,
    "aria-invalid": invalid,
    "aria-describedby": `${name}-hint ${name}-error`,
    className: "input",
  };

  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block font-semibold">
        {optional ? t("upload.optional", { label }) : label}
      </label>
      {children ? (
        <select {...shared} defaultValue={input.defaultValue}>
          {children}
        </select>
      ) : multiline ? (
        <textarea
          {...shared}
          rows={6}
          minLength={input.minLength}
          maxLength={input.maxLength}
          defaultValue={input.defaultValue}
        />
      ) : (
        <input {...input} {...shared} />
      )}
      {t.has(hint) && (
        <p id={`${name}-hint`} className="mt-1.5 text-sm text-ink-soft">
          {t(hint)}
        </p>
      )}
      {invalid && <ErrorText id={`${name}-error`} name={name} />}
    </div>
  );
}
