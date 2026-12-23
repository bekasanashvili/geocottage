"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const names = { ka: "ქართული", en: "English", ru: "Русский" };
const short = { ka: "ქარ", en: "EN", ru: "РУ" };

export function LanguageSwitcher() {
  const t = useTranslations("nav");
  const current = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t("language")} className="flex text-sm">
      {routing.locales.map((locale) => (
        <Link
          key={locale}
          href={pathname}
          locale={locale}
          lang={locale}
          aria-label={names[locale]}
          aria-current={locale === current ? "true" : undefined}
          className="grid min-h-11 min-w-8 sm:min-w-9 place-items-center underline-offset-6 decoration-2 hover:underline aria-current:font-bold aria-current:underline"
        >
          {short[locale]}
        </Link>
      ))}
    </nav>
  );
}
