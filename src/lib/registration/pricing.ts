import { tickets } from "@/content/event";

export type PriceTier = {
  id: string;
  label: string;
  /** Ringgit per seat. */
  amount: number;
};

/**
 * The seat price on sale at `now` (ms), or null when nothing is on sale: sales
 * have closed, or the next tier has no price yet.
 */
export function tierAt(now: number): PriceTier | null {
  if (now >= Date.parse(tickets.salesCloseAt)) return null;
  for (const t of tickets.tiers) {
    if (t.endsAt && now >= Date.parse(t.endsAt)) continue;
    return t.amount === null ? null : { id: t.id, label: t.label, amount: t.amount };
  }
  return null;
}

const formatter = new Intl.NumberFormat("en-MY", {
  style: "currency",
  currency: tickets.currency,
  currencyDisplay: "code",
  maximumFractionDigits: 0,
});

/** "MYR 1,176" */
export function formatMoney(amount: number): string {
  return formatter.format(amount).replace(/ /g, " ");
}
