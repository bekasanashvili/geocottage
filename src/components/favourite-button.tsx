"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { setFavourite } from "@/lib/actions";

export function FavouriteButton({
  id,
  title,
  favouriteIds,
}: {
  id: string;
  title: string;
  favouriteIds: string[] | null;
}) {
  const t = useTranslations("favourites");
  const router = useRouter();
  const [saved, setSaved] = useState(favouriteIds?.includes(id) ?? false);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggle() {
    if (!favouriteIds) return router.push("/sign-in");
    startTransition(async () => {
      const done = await setFavourite(id, !saved).catch(() => false);
      setFailed(!done);
      if (done) setSaved(!saved);
    });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={saved}
        aria-label={t("save", { title })}
        className="grid size-11 place-items-center rounded-full bg-frost text-spruce transition-colors hover:bg-pine disabled:opacity-60"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="size-6"
          fill={saved ? "#a3261b" : "none"}
          stroke={saved ? "#a3261b" : "currentColor"}
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path d="M12 20.5C5.5 15.8 2.5 12.4 2.5 8.7a4.9 4.9 0 0 1 9.5-1.6 4.9 4.9 0 0 1 9.5 1.6c0 3.7-3 7.1-9.5 11.8Z" />
        </svg>
      </button>
      <p
        role="alert"
        className="absolute top-full right-0 z-10 mt-2 w-48 rounded-md bg-walnut text-sm text-frost not-empty:p-3"
      >
        {failed && t("error")}
      </p>
    </div>
  );
}
