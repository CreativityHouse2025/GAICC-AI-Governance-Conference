/**
 * Choices offered on the registration form. Each value is written exactly as it
 * appears in the dropdowns of GAICC's registration tracker (the Google Sheet fed
 * by GoHighLevel), so a value can go straight into its column without mapping.
 */

/** Stripe tab, column H "Registration Type". */
export const REGISTRATION_TYPES = ["Individual", "Company / Group"] as const;
export type RegistrationType = (typeof REGISTRATION_TYPES)[number];

/** HRD Corp tab, column C "HRD Corp Registered Employer?". */
export const HRD_REGISTERED = ["Yes", "No", "Unsure"] as const;
export type HrdRegistered = (typeof HRD_REGISTERED)[number];

/** HRD Corp tab, column H "Registration For". */
export const HRD_REGISTRATION_FOR = ["Self", "Other Employees", "Both"] as const;
export type HrdRegistrationFor = (typeof HRD_REGISTRATION_FOR)[number];

/** HRD Corp tab, columns L to N: the same for every row. */
export const HRD_PROGRAMME = {
  /** Exactly as listed with HRD Corp, so HR teams can find it in e-TRiS. */
  title: "GAICC AI Governance Conference January 2027 (Malaysia)",
  programmeNo: "10001789882",
  provider: "Global Master Training & Consultancy Sdn. Bhd.",
  infoUrl: "https://hrdcorp.gov.my/",
} as const;

/**
 * "How did you hear about us?" Asked on both routes so sales can see which
 * channel, or which GAICC representative, brought each registration.
 * To add a representative, add their name to REFERRAL_REPS: the form, the
 * check, the sheet column and the GoHighLevel tag all follow from this list.
 */
export const REFERRAL_CHANNELS = ["Google Search", "Facebook / Instagram", "LinkedIn", "Advertisement", "Friend / Colleague"] as const;
export const REFERRAL_REPS = ["GS Murali", "Risma", "Fazriq"] as const;
export const REFERRAL_OTHER = "Other";
export const REFERRAL_SOURCES = [...REFERRAL_CHANNELS, ...REFERRAL_REPS, REFERRAL_OTHER] as const;
export type ReferralSource = (typeof REFERRAL_SOURCES)[number];

/** What goes into the sheet and the GHL note: the choice, or "Other: <their words>". */
export function referralLabel(source: string, other: string): string {
  return source === REFERRAL_OTHER && other ? `${REFERRAL_OTHER}: ${other}` : source;
}

/** "GS Murali" -> "gaicc-aigc-2027-ref-gs-murali", so each representative can filter their own leads in GHL. Null for non-reps. */
export function referralRepTag(source: string): string | null {
  if (!(REFERRAL_REPS as readonly string[]).includes(source)) return null;
  return `gaicc-aigc-2027-ref-${source.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}
