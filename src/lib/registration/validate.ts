/**
 * Checks a registration before it is sent anywhere. The browser runs it to show
 * errors next to each field; the server runs it again on whatever arrives, so a
 * tampered request can never reach Stripe or GoHighLevel unchecked.
 *
 * Errors are keyed by field path ("payer.email", "attendees.1.name") so the form
 * can place each message under its field.
 */
import { tickets } from "@/content/event";
import {
  HRD_REGISTERED,
  HRD_REGISTRATION_FOR,
  REFERRAL_OTHER,
  REFERRAL_SOURCES,
  REGISTRATION_TYPES,
  type HrdRegistered,
  type ReferralSource,
  type HrdRegistrationFor,
  type RegistrationType,
} from "./options";
import { normalisePhone } from "./phone";

export { normalisePhone };

export type Person = { name: string; email: string };
export type PersonWithPhone = Person & { phone: string };

/** "How did you hear about us?": `other` is only kept when the source is "Other". */
export type Referral = { source: ReferralSource; other: string };

export type PayRegistration = {
  route: "pay";
  registrationType: RegistrationType;
  payer: PersonWithPhone & { jobTitle: string; company: string };
  /** One entry per seat. */
  attendees: Person[];
  referral: Referral;
};

export type HrdRegistration = {
  route: "hrd";
  company: { legalName: string; regNo: string };
  hrdRegistered: HrdRegistered;
  /** The person filling in the form. They may also be the HR contact and may attend. */
  registrant: PersonWithPhone & { jobTitle: string };
  hr: PersonWithPhone;
  registrationFor: HrdRegistrationFor;
  participants: PersonWithPhone[];
  notes: string;
  referral: Referral;
};

export type Registration = PayRegistration | HrdRegistration;
export type FieldErrors = Record<string, string>;
export type ValidationResult<T> = { ok: true; data: T } | { ok: false; errors: FieldErrors };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

/** Trimmed text with inner runs of spaces collapsed, cut to `max` characters. */
function text(v: unknown, max = 120): string {
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function oneOf<T extends string>(v: unknown, options: readonly T[]): T | null {
  return options.find((o) => o === v) ?? null;
}

class Checker {
  errors: FieldErrors = {};

  required(path: string, value: string, label: string) {
    if (!value) this.errors[path] = `Enter ${label}.`;
    return value;
  }

  email(path: string, raw: unknown) {
    const value = text(raw, 254).toLowerCase();
    if (!value) this.errors[path] = "Enter an email address.";
    else if (!EMAIL.test(value)) this.errors[path] = "Enter a valid email address, like name@company.com.";
    return value;
  }

  phone(path: string, raw: unknown) {
    const value = text(raw, 40);
    if (!value) {
      this.errors[path] = "Enter a phone number.";
      return "";
    }
    const phone = normalisePhone(value);
    if (!phone) this.errors[path] = "Check the number and the country code next to it, like +60 12-345 6789.";
    return phone ?? value;
  }

  choice<T extends string>(path: string, raw: unknown, options: readonly T[], message: string): T {
    const value = oneOf(raw, options);
    if (!value) this.errors[path] = message;
    return value ?? options[0];
  }

  list(path: string, raw: unknown, max: number, noun: string): unknown[] {
    const list = Array.isArray(raw) ? raw : [];
    if (list.length < 1) this.errors[path] = `Add at least one ${noun}.`;
    if (list.length > max) this.errors[path] = `One registration can include up to ${max} ${noun}s.`;
    return list.slice(0, max);
  }

  referral(rawSource: unknown, rawOther: unknown): Referral {
    const source = this.choice("referral", rawSource, REFERRAL_SOURCES, "Tell us how you heard about the conference.");
    const other = source === REFERRAL_OTHER ? text(rawOther) : "";
    if (source === REFERRAL_OTHER && !other) this.errors.referralOther = "Tell us where you heard about it.";
    return { source, other };
  }

  consent(raw: unknown, message: string) {
    if (raw !== true) this.errors.consent = message;
  }

  result<T>(data: T): ValidationResult<T> {
    return Object.keys(this.errors).length ? { ok: false, errors: this.errors } : { ok: true, data };
  }
}

export function validatePay(input: unknown): ValidationResult<PayRegistration> {
  const v = obj(input);
  const c = new Checker();
  const registrationType = c.choice("registrationType", v.registrationType, REGISTRATION_TYPES, "Choose who the booking is for.");
  const payer = obj(v.payer);
  const isCompany = registrationType === "Company / Group";

  const data: PayRegistration = {
    route: "pay",
    registrationType,
    payer: {
      name: c.required("payer.name", text(payer.name), "your full name"),
      email: c.email("payer.email", payer.email),
      phone: c.phone("payer.phone", payer.phone),
      jobTitle: c.required("payer.jobTitle", text(payer.jobTitle), "your job title"),
      company: text(payer.company, 160),
    },
    attendees: [],
    referral: c.referral(v.referral, v.referralOther),
  };
  if (isCompany) c.required("payer.company", data.payer.company, "the company name");

  const seats = c.list("attendees", v.attendees, isCompany ? tickets.maxSeats : 1, "attendee");
  if (!isCompany && Array.isArray(v.attendees) && v.attendees.length > 1) {
    c.errors.attendees = "An individual booking is for one seat. Choose Company / Group to book more.";
  }
  data.attendees = seats.map((raw, i) => {
    const a = obj(raw);
    return {
      name: c.required(`attendees.${i}.name`, text(a.name), "the attendee's full name"),
      email: c.email(`attendees.${i}.email`, a.email),
    };
  });

  c.consent(v.consent, "Please confirm you agree before continuing.");
  return c.result(data);
}

export function validateHrd(input: unknown): ValidationResult<HrdRegistration> {
  const v = obj(input);
  const c = new Checker();
  const company = obj(v.company);
  const registrant = obj(v.registrant);
  const hr = obj(v.hr);

  const data: HrdRegistration = {
    route: "hrd",
    company: {
      legalName: c.required("company.legalName", text(company.legalName, 160), "the company's legal name"),
      regNo: text(company.regNo, 40),
    },
    hrdRegistered: c.choice("hrdRegistered", v.hrdRegistered, HRD_REGISTERED, "Tell us if the company is registered with HRD Corp."),
    registrant: {
      name: c.required("registrant.name", text(registrant.name), "your full name"),
      email: c.email("registrant.email", registrant.email),
      phone: c.phone("registrant.phone", registrant.phone),
      jobTitle: c.required("registrant.jobTitle", text(registrant.jobTitle), "your job title"),
    },
    hr: {
      name: c.required("hr.name", text(hr.name), "the HR contact's full name"),
      email: c.email("hr.email", hr.email),
      phone: c.phone("hr.phone", hr.phone),
    },
    registrationFor: c.choice("registrationFor", v.registrationFor, HRD_REGISTRATION_FOR, "Choose who is attending."),
    participants: [],
    notes: typeof v.notes === "string" ? v.notes.trim().slice(0, 1000) : "",
    referral: c.referral(v.referral, v.referralOther),
  };

  data.participants = c.list("participants", v.participants, tickets.maxHrdParticipants, "participant").map((raw, i) => {
    const p = obj(raw);
    return {
      name: c.required(`participants.${i}.name`, text(p.name), "the participant's full name"),
      email: c.email(`participants.${i}.email`, p.email),
      phone: c.phone(`participants.${i}.phone`, p.phone),
    };
  });

  c.consent(v.consent, "Please agree to share these details so the claim can be processed.");
  return c.result(data);
}
