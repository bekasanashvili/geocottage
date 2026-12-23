"use client";

import { useTranslations } from "next-intl";
import { Page } from "@/components/page";

export default function Failure({ retry }: { retry: () => void }) {
  const t = useTranslations("failure");

  return (
    <div role="alert">
      <Page title={t("title")}>
        <p className="mb-8 text-lg text-ink-soft">{t("text")}</p>
        <button type="button" onClick={retry} className="button">
          {t("retry")}
        </button>
      </Page>
    </div>
  );
}
