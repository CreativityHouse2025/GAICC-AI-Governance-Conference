/**
 * Facts the policy pages (/privacy, /terms, /refunds) need. An empty value shows on the page as a highlighted
 * "To confirm" placeholder, so nothing invented goes live. Fill these in with GAICC and Creativity House, then set
 * `draft` to false: that removes the draft banner and lets search engines index the pages.
 */
export const legal = {
  draft: false,
  lastUpdated: "9 December 2026",
  /** Legal name of the company that holds the Stripe account and takes the payment (confirmed 8 Dec 2026). */
  seller: "Creativity House Sdn Bhd",
  /** Its company registration number (SSM). */
  sellerRegNo: "",
  /** Where visitors send privacy, refund and booking questions. From creativity-house.com. */
  contactEmail: "info@creativity-house.com",
  /** Registered address, from creativity-house.com. */
  sellerAddress: "SA-18-07 Menara Paragon, Persiaran Bestari, 63000 Cyberjaya, Selangor, Malaysia",
};

/** Policy pages, in the order they are linked from the footers. */
export const legalLinks = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Refunds", href: "/refunds" },
] as const;
