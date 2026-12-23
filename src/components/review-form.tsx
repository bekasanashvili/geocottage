"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { reviewCottage } from "@/lib/actions";
import { ErrorText, useSave } from "./form";

export function ReviewForm({ id, version }: { id: string; version: string }) {
  const t = useTranslations("admin");
  const router = useRouter();
  const { errors, pending, form, onSubmit } = useSave(reviewCottage, () => {
    router.push("/admin");
    router.refresh();
  });

  return (
    <form
      ref={form}
      onSubmit={onSubmit}
      className="grid gap-5 rounded-lg bg-frost p-5 sm:p-8"
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="version" value={version} />
      <div>
        <label htmlFor="reason" className="mb-1.5 block font-semibold">
          {t("reason")}
        </label>
        <textarea
          id="reason"
          name="reason"
          rows={3}
          maxLength={500}
          aria-invalid={errors.includes("reason")}
          aria-describedby="reason-hint"
          className="input"
        />
        <p id="reason-hint" className="mt-1.5 text-sm text-ink-soft">
          {t("reasonHint")}
        </p>
        {errors.map((name) => (
          <ErrorText key={name} name={name} />
        ))}
      </div>
      <div className="flex flex-wrap gap-4">
        <button
          name="decision"
          value="approved"
          disabled={pending}
          className="button"
        >
          {t("approve")}
        </button>
        <button
          name="decision"
          value="rejected"
          disabled={pending}
          className="button bg-[#a3261b]! text-frost! hover:bg-[#8a1f15]!"
        >
          {t("reject")}
        </button>
      </div>
    </form>
  );
}
