import { useTranslations } from "next-intl";
import type { Cottage } from "@/lib/collections";

const colors = {
  pending: "bg-coral text-ink",
  approved: "bg-ridge text-frost",
  rejected: "bg-[#a3261b] text-frost",
};

export function Status({ status }: { status: Cottage["status"] }) {
  const t = useTranslations("status");
  return (
    <span
      className={`inline-block rounded-md px-2.5 py-1 text-sm font-semibold ${colors[status]}`}
    >
      {t(status)}
    </span>
  );
}
