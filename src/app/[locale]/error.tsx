"use client";

import { useTranslations } from "next-intl";

export default function Failure({ retry }: { retry: () => void }) {
  const t = useTranslations("failure");

  return (
    <div role="alert" className="wrap py-24">
      <h1 className="page-title">{t("title")}</h1>
      <p className="mt-3 mb-8 text-lg text-ink-soft">{t("text")}</p>
      <button type="button" onClick={retry} className="button">
        {t("retry")}
      </button>
    </div>
  );
}
