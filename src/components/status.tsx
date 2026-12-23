import { useTranslations } from "next-intl";
import type { BookingState } from "@/lib/booking-rules";
import type { Cottage } from "@/lib/collections";

const colors = {
  pending: "bg-coral text-ink",
  approved: "bg-ridge text-frost",
  rejected: "bg-[#a3261b] text-frost",
  requested: "bg-coral text-ink",
  accepted: "bg-coral text-ink",
  paid: "bg-coral text-ink",
  confirmed: "bg-ridge text-frost",
  completed: "bg-dusk text-frost",
  declined: "bg-ink/10 text-ink",
  expired: "bg-ink/10 text-ink",
  cancelled: "bg-ink/10 text-ink",
};

export function Status({
  status,
}: {
  status: Cottage["status"] | BookingState;
}) {
  const t = useTranslations("status");
  return (
    <span
      className={`inline-block rounded-md px-2.5 py-1 text-sm font-semibold ${colors[status]}`}
    >
      {t(status)}
    </span>
  );
}
