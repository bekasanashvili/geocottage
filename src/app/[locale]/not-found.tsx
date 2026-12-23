import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <div className="wrap py-24">
      <h1 className="text-[clamp(1.9rem,4vw,3.25rem)]">{t("title")}</h1>
      <p className="mt-3 mb-8 text-lg text-ink-soft">{t("text")}</p>
      <Link href="/" className="button">
        {t("back")}
      </Link>
    </div>
  );
}
