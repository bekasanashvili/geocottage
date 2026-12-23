"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { getPathname, Link } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";

export function GoogleButton({
  callback = "/profile",
  failed = false,
}: {
  callback?: string;
  failed?: boolean;
}) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "pending" | "failed">(
    failed ? "failed" : "idle",
  );

  async function signIn() {
    setStatus("pending");
    const { error } = await authClient.signIn
      .social({
        provider: "google",
        callbackURL: getPathname({ href: callback, locale }),
        errorCallbackURL: getPathname({ href: "/sign-in", locale }),
      })
      .catch(() => ({ error: true }));
    if (error) setStatus("failed");
  }

  return (
    <div>
      <button
        type="button"
        onClick={signIn}
        disabled={status === "pending"}
        className="button"
      >
        {t("signInGoogle")}
      </button>
      <p role="alert" className="mt-2 font-medium text-[#a3261b]">
        {status === "failed" && t("error")}
      </p>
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
