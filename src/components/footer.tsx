import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { photoCredits } from "@/lib/regions";

export function Footer() {
  const t = useTranslations();

  return (
    <footer className="bg-deep py-12 text-frost">
      <div className="wrap flex flex-wrap items-start justify-between gap-8">
        <nav className="flex flex-wrap gap-x-7 gap-y-3 font-medium">
          <Link href="/cottages" className="hover:text-coral">
            {t("nav.cottages")}
          </Link>
          <Link href="/#how" className="hover:text-coral">
            {t("nav.how")}
          </Link>
          <Link href="/#owners" className="hover:text-coral">
            {t("nav.owners")}
          </Link>
        </nav>
        <p className="max-w-[60ch] text-sm leading-relaxed text-[#bcd3da]">
          {t("footer.photos")}{" "}
          {photoCredits.map(([name, user], index) => (
            <span key={user}>
              {index > 0 && ", "}
              <a
                href={`https://unsplash.com/@${user}`}
                className="underline underline-offset-3 hover:text-coral"
              >
                {name}
              </a>
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
