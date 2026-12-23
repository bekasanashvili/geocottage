import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { AccountLink } from "./account";
import { LanguageSwitcher } from "./language-switcher";
import { Menu, MenuLinks, PageLinks } from "./menu";

export function Header() {
  const t = useTranslations("nav");

  return (
    // Transparent: every page starts with a dark area that reaches behind it.
    <header className="relative z-10 text-frost">
      <div className="wrap flex h-16 items-center gap-2 lg:gap-8">
        <Link
          href="/"
          className="flex min-h-11 items-center font-bold sm:text-lg tracking-tight"
        >
          {t("brand")}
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
