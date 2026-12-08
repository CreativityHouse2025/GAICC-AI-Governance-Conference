/**
 * Facts the policy pages (/privacy, /terms, /refunds) need. An empty value shows on the page as a highlighted
 * "To confirm" placeholder, so nothing invented goes live. Fill these in with GAICC and Creativity House, then set
 * `draft` to false: that removes the draft banner and lets search engines index the pages.
 */
export const legal = {
  draft: true,
  lastUpdated: "8 December 2026",
  /** Legal name of the company that holds the Stripe account and takes the payment. */
  seller: "",
  /** Its company registration number (SSM). */
  sellerRegNo: "",
  /** Where visitors send privacy, refund and booking questions. */
  contactEmail: "",
};

/** Policy pages, in the order they are linked from the footers. */
export const legalLinks = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Refunds", href: "/refunds" },
] as const;
