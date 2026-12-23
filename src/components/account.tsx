"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { getPathname, Link } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";

export function SignInButton({
  short = false,
  className = "",
}: {
  short?: boolean;
  className?: string;
}) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "pending" | "failed">("idle");

  async function signIn() {
    setStatus("pending");
    const { error } = await authClient.signIn
      .social({
        provider: "google",
        callbackURL: getPathname({ href: "/profile", locale }),
        errorCallbackURL: getPathname({ href: "/profile", locale }),
      })
      .catch(() => ({ error: true }));
    if (error) setStatus("failed");
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={signIn}
        disabled={status === "pending"}
        className={`button ${className}`}
      >
        {t(short ? "signIn" : "signInGoogle")}
      </button>
      <p
        role="alert"
        className={
          status === "failed"
            ? `mt-2 rounded-md bg-walnut px-3 py-2 text-sm text-frost ${short ? "absolute right-0 z-10 w-56" : "w-fit"}`
            : "sr-only"
        }
      >
        {status === "failed" && t("error")}
      </p>
    </div>
  );
}

export function AccountLink() {
  const t = useTranslations("auth");
  const { data } = authClient.useSession();

  if (!data) return <SignInButton short className="max-sm:px-3" />;
  return (
    <Link href="/profile" className="button max-sm:px-3">
      {t("profile")}
    </Link>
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
