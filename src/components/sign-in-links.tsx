import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function SignInLinks({ query = "" }: { query?: string }) {
  const t = useTranslations("auth");
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Link href={`/sign-in${query}`} className="button">
        {t("signIn")}
      </Link>
      <Link
        href={`/sign-up${query}`}
        className="font-semibold underline underline-offset-4"
      >
        {t("signUp")}
      </Link>
    </div>
  );
}
