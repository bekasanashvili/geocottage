"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useRef } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";

const pages = [
  ["/cottages", "cottages"],
  ["/#how", "how"],
  ["/#owners", "owners"],
] as const;

const row = "flex min-h-12 items-center hover:text-coral aria-[current]:text-coral";

function useCurrent() {
  const pathname = usePathname();
  return (href: string) =>
    pathname === href
      ? "page"
      : pathname.startsWith(`${href}/`)
        ? "true"
        : undefined;
}

export function PageLinks({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const current = useCurrent();
  return pages.map(([href, name]) => (
    <Link
      key={href}
      href={href}
      aria-current={current(href)}
      className={
        className ??
        "underline-offset-8 decoration-2 hover:underline aria-[current]:font-bold aria-[current]:underline"
      }
    >
      {t(name)}
    </Link>
  ));
}

export function MenuLinks() {
  const t = useTranslations();
  const current = useCurrent();
  const { data } = authClient.useSession();
  return (
    <>
      <PageLinks className={row} />
      <Link
        href="/favourites"
        aria-current={current("/favourites")}
        className={row}
      >
        {t("favourites.title")}
      </Link>
      {!data && (
        <Link
          href="/sign-up"
          aria-current={current("/sign-up")}
          className={`${row} sm:hidden`}
        >
          {t("auth.signUp")}
        </Link>
      )}
    </>
  );
}

/** The menu for screens too narrow for the links in the header. */
export function Menu({ children }: { children: ReactNode }) {
  const t = useTranslations("nav");
  const panel = useRef<HTMLDivElement>(null);
  return (
    <>
      <button
        type="button"
        popoverTarget="menu"
        aria-label={t("menu")}
        className="-mr-2.5 grid size-11 place-items-center rounded-md hover:text-coral lg:hidden"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-6"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden
        >
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </button>
      <div
        ref={panel}
        id="menu"
        popover="auto"
        onClick={(event) => {
          if ((event.target as Element).closest("a")) panel.current?.hidePopover();
        }}
        className="absolute inset-x-0 top-16 m-0 w-auto bg-dusk px-5 pt-2 pb-5 text-lg font-semibold text-frost shadow-[0_18px_40px_-12px_rgb(15_40_48/0.55)] lg:hidden"
      >
        {children}
      </div>
    </>
  );
}
