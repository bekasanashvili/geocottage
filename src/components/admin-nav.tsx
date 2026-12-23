import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const pages = [
  ["/admin", "admin.title"],
  ["/admin/bookings", "adminBookings.title"],
  ["/admin/settings", "adminBookings.settings"],
] as const;

export function AdminNav({ current }: { current: (typeof pages)[number][0] }) {
  const t = useTranslations();
  return (
    <nav className="mb-10 flex flex-wrap gap-x-8 gap-y-2 text-lg">
      {pages.map(([href, name]) => (
        <Link
          key={href}
          href={href}
          aria-current={href === current ? "page" : undefined}
          className="nav-link py-1 aria-[current]:font-bold"
        >
          {t(name)}
        </Link>
      ))}
    </nav>
  );
}
