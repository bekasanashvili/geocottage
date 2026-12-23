import { useTranslations } from "next-intl";
import { Page } from "@/components/page";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <Page title={t("title")}>
      <p className="mb-8 text-lg text-ink-soft">{t("text")}</p>
      <Link href="/" className="button">
        {t("back")}
      </Link>
    </Page>
  );
}
