import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { AccountLink } from "./account";
import { LanguageSwitcher } from "./language-switcher";
import { Menu, MenuLinks, PageLinks } from "./menu";

export function Header() {
  const t = useTranslations("nav");

  return (
    <header className="bg-spruce text-frost">
      <div className="wrap flex min-h-16 flex-wrap items-center gap-x-2 gap-y-1 py-2 lg:gap-x-8">
        <Link href="/" className="flex items-center gap-2 font-bold sm:text-lg">
          <svg
            viewBox="0 0 28 24"
            className="h-6 text-pine"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M2 14 14 3l12 11M6 11v11h16V11M6 16.5h16" />
          </svg>
          {/* Narrow phones have room for the logo only. */}
          <span className="max-[27rem]:sr-only">{t("brand")}</span>
        </Link>
        <nav aria-label={t("menu")} className="hidden gap-7 lg:flex">
          <Suspense>
            <PageLinks />
          </Suspense>
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-5">
          <Suspense>
            <LanguageSwitcher />
          </Suspense>
          <AccountLink />
          <Menu>
            <Suspense>
              <nav aria-label={t("menu")}>
                <MenuLinks />
              </nav>
            </Suspense>
          </Menu>
        </div>
      </div>
    </header>
  );
}
