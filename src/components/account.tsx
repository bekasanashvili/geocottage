"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { getPathname, Link } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";
import { ErrorText } from "./form";

export function GoogleButton({
  callback = "/profile",
  error,
}: {
  callback?: string;
  /** The error Better Auth adds to the address after a failed sign-in. */
  error?: "error" | "notLinked";
}) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [failure, setFailure] = useState<typeof error | "tooMany">(error);
  const [pending, setPending] = useState(false);

  async function signIn() {
    setPending(true);
    setFailure(undefined);
    const { error } = await authClient.signIn
      .social({
        provider: "google",
        callbackURL: getPathname({ href: callback, locale }),
        errorCallbackURL: getPathname({ href: "/sign-in", locale }),
      })
      .catch(() => ({ error: { status: 0 } }));
    if (error) {
      setPending(false);
      setFailure(error.status === 429 ? "tooMany" : "error");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={signIn}
        disabled={pending}
        className="button w-full bg-spruce! text-frost! hover:bg-moss!"
      >
        {t("signInGoogle")}
      </button>
      {failure === "tooMany" ? (
        <ErrorText name={failure} />
      ) : (
        <p role="alert" className="mt-2 font-medium text-[#a3261b]">
          {failure && t(failure)}
        </p>
      )}
    </div>
  );
}

export function AccountLink() {
  const t = useTranslations("auth");
  const { data } = authClient.useSession();

  if (data) {
    return (
      <Link href="/profile" className="button max-sm:px-3">
        {t("profile")}
      </Link>
    );
  }
  return (
    <>
      <Link href="/sign-up" className="font-semibold hover:text-pine max-sm:hidden">
        {t("signUp")}
      </Link>
      <Link href="/sign-in" className="button max-sm:px-3">
        {t("signIn")}
      </Link>
    </>
  );
}

export function SignOutButton() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "pending" | "failed">("idle");

  async function signOut() {
    setStatus("pending");
    const { error } = await authClient
      .signOut()
      .catch(() => ({ error: true }));
    if (error) setStatus("failed");
    // A full page load clears everything rendered for the signed-in user.
    else window.location.assign(getPathname({ href: "/", locale }));
  }

  return (
    <div>
      <button
        type="button"
        onClick={signOut}
        disabled={status === "pending"}
        className="button"
      >
        {t("signOut")}
      </button>
      <p role="alert" className="mt-2">
        {status === "failed" && t("signOutError")}
      </p>
    </div>
  );
}
