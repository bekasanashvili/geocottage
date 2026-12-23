"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { FormResult } from "@/lib/actions";
import { authClient } from "@/lib/auth-client";
import { ErrorText, Field, useSave } from "./form";

function errorName(error: { code?: string; status: number }) {
  if (error.status === 429) return "tooMany";
  if (error.code?.startsWith("USER_ALREADY_EXISTS")) return "email";
  if (error.code?.startsWith("PASSWORD_TOO")) return "password";
  if (error.code === "INVALID_EMAIL_OR_PASSWORD") return "credentials";
  return "auth";
}

export function AuthForm({ mode, to }: { mode: "in" | "up"; to: string }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const signingUp = mode === "up";

  async function submit(form: FormData): Promise<FormResult> {
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const { error } = signingUp
      ? await authClient.signUp.email({
          name: String(form.get("name")).trim(),
          email,
          password,
        })
      : await authClient.signIn.email({ email, password });
    return error ? { errors: [errorName(error)] } : { saved: true };
  }

  const { errors, pending, form, onSubmit } = useSave(submit, () => {
    router.push(to);
    router.refresh();
  });
  const general = errors.find((name) =>
    ["tooMany", "credentials", "auth", "form"].includes(name),
  );

  return (
    <form ref={form} onSubmit={onSubmit} className="grid gap-6">
      {signingUp && (
        <Field name="name" errors={errors} maxLength={120} autoComplete="name" />
      )}
      <Field name="email" errors={errors} type="email" autoComplete="email" />
      <Field
        name="password"
        errors={errors}
        type="password"
        minLength={signingUp ? 8 : undefined}
        maxLength={128}
        autoComplete={signingUp ? "new-password" : "current-password"}
      />
      {general && <ErrorText name={general === "form" ? "auth" : general} />}
      <button disabled={pending} className="button">
        {t(pending ? "pending" : signingUp ? "signUp" : "signIn")}
      </button>
    </form>
  );
}
