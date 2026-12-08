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
  title: "GAICC AI Governance Conference",
  programmeNo: "10001789882",
  provider: "Global Master Training & Consultancy Sdn. Bhd.",
} as const;
