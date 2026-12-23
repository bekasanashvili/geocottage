import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { googleEnabled } from "@/lib/auth";
import { getUser } from "@/lib/session";
import { returnPath } from "@/lib/validation";
import { GoogleButton } from "./account";
import { Page } from "./page";
import { AuthForm } from "./auth-form";

type Props = {
  mode: "in" | "up";
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function AuthPage(props: Props) {
  const t = await getTranslations("auth");
  return (
    <Page
      title={t(props.mode === "up" ? "signUpTitle" : "signInTitle")}
      className="max-w-md"
    >
      <Suspense>
        <Choices {...props} />
      </Suspense>
    </Page>
  );
}

async function Choices({ mode, searchParams }: Props) {
  const t = await getTranslations("auth");
  const params = await searchParams;
  const to = returnPath(params.to);
  const signingUp = mode === "up";

  if (await getUser()) {
    return (
      <>
        <p className="mb-6 text-lg">{t("signedIn")}</p>
        <Link href={to} className="button">
          {t("profile")}
        </Link>
      </>
    );
  }
  return (
    <>
      {googleEnabled && (
        <>
          <GoogleButton
            callback={to}
            error={
              params.error === "account_not_linked"
                ? "notLinked"
                : params.error
                  ? "error"
                  : undefined
            }
          />
          <p className="mt-4 mb-6 flex items-center gap-4 text-ink-soft before:h-px before:grow before:bg-ink/20 after:h-px after:grow after:bg-ink/20">
            {t("or")}
          </p>
        </>
      )}
      <AuthForm mode={mode} to={to} />
      <p className="mt-8">
        {t(signingUp ? "haveAccount" : "noAccount")}{" "}
        <Link
          href={`${signingUp ? "/sign-in" : "/sign-up"}${to !== "/profile" ? `?to=${encodeURIComponent(String(params.to))}` : ""}`}
          className="font-semibold underline underline-offset-4"
        >
          {t(signingUp ? "signIn" : "signUp")}
        </Link>
      </p>
    </>
  );
}
