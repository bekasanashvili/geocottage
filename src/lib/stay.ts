export const commissionPercent = 10;
const maxNights = 90;
const day = 86_400_000;

/** Today in Georgia, for example "2027-01-31". */
export const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tbilisi" }).format();

export const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * day).toISOString().slice(0, 10);

export const nextDay = (date: string) => addDays(date, 1);

/** The date of every night, or an empty list when the dates make no stay. */
export function nightsOf(checkIn = "", checkOut = "") {
  const count = (Date.parse(checkOut) - Date.parse(checkIn)) / day;
  if (!(count >= 1 && count <= maxNights)) return [];
  return Array.from({ length: count }, (_, index) => addDays(checkIn, index));
}

export type Prices = {
  basePrice: number;
  weekendPrice: number | null;
  includedGuests: number;
  extraGuestFee: number;
};

export function quote(prices: Prices, nights: string[], guests: number) {
  const nightly = nights.reduce((sum, night) => {
    const weekend = [5, 6].includes(new Date(night).getUTCDay());
    return sum + ((weekend && prices.weekendPrice) || prices.basePrice);
  }, 0);
  const extraGuests = Math.max(0, guests - prices.includedGuests);
  const extra = extraGuests * prices.extraGuestFee * nights.length;
  const total = nightly + extra;
  return { nightly, extra, total, deposit: (total * commissionPercent) / 100 };
}
