import "server-only";
import { randomBytes } from "node:crypto";
import { HRD_PROGRAMME, referralLabel } from "./options";
import type { HrdRegistration, PayRegistration } from "./validate";

/** No 0/O or 1/I/L, so an ID read out over the phone is unambiguous. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/** "CH-GAICC-7KQ4MZ": column A, "Creativity House Registration ID". */
export function newRegistrationId(): string {
  const bytes = randomBytes(6);
  let id = "";
  for (const b of bytes) id += ALPHABET[b % ALPHABET.length];
  return `CH-GAICC-${id}`;
}

/** "2026-12-08 14:03", Malaysia time: how dates are written into the sheet. */
export function sheetDate(at: Date | number): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kuala_Lumpur",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}`;
}

/**
 * One row of the "Stripe - Direct Payment" tab, keyed by the sheet's own column
 * headers so whoever maps GoHighLevel to the sheet can match them by name.
 */
export type StripeSheetRow = {
  "Creativity House Registration ID": string;
  "Submission Date/Time": string;
  "Payer Full Name": string;
  "Payer Email": string;
  "Payer Phone": string;
  "Company Name": string;
  "Payer Job Title": string;
  "Registration Type": string;
  "Number of Seats": number;
  "Attendee Full Name(s)": string;
  /** Not a column in the sheet yet: GAICC emails each ticket, so we send these too. */
  "Attendee Email(s)": string;
  "Payment Method": string;
  "Payment Status": "Pending" | "Paid" | "Failed" | "Refunded" | "Partially Refunded";
  "Amount Paid": number;
  Currency: string;
  "Payment Date": string;
  "Stripe Payment/Transaction ID": string;
  "Payment Receipt URL": string;
  "Ticket/Confirmation Status": "Not Issued";
  "Internal Notes": string;
  /** Not a column in the sheet yet: "How did you hear about us?", e.g. "GS Murali" or "Other: Event booth". */
  "Referral Source": string;
};

/** One row of the "HRD Corp Registration" tab. The sheet has one row per participant. */
export type HrdSheetRow = {
  "Creativity House Registration ID": string;
  "Company Legal Name": string;
  "Company Registration No.": string;
  "HRD Corp Registered Employer?": string;
  "HR Contact Full Name": string;
  "HR Contact Email": string;
  "HR Contact Phone": string;
  "Total Participants Requested": number;
  "Registration For": string;
  "Participant Full Name": string;
  "Participant Email": string;
  "Participant Phone": string;
  "Conference/Course Title": string;
  "HRD Corp Training Programme No.": string;
  "Training Provider Name": string;
  "Data Sharing Consent": "Yes";
  "Consent Date": string;
  Notes: string;
  /** Not columns in the sheet yet: the person who filled in the form (may differ from the HR contact). */
  "Submitted By Full Name": string;
  "Submitted By Email": string;
  "Submitted By Phone": string;
  "Submitted By Job Title": string;
  /** Not a column in the sheet yet: "How did you hear about us?", e.g. "GS Murali" or "Other: Event booth". */
  "Referral Source": string;
};

export function hrdRows(id: string, r: HrdRegistration, submittedAt: Date): HrdSheetRow[] {
  return r.participants.map((p) => ({
    "Creativity House Registration ID": id,
    "Company Legal Name": r.company.legalName,
    "Company Registration No.": r.company.regNo,
    "HRD Corp Registered Employer?": r.hrdRegistered,
    "HR Contact Full Name": r.hr.name,
    "HR Contact Email": r.hr.email,
    "HR Contact Phone": r.hr.phone,
    "Total Participants Requested": r.participants.length,
    "Registration For": r.registrationFor,
    "Participant Full Name": p.name,
    "Participant Email": p.email,
    "Participant Phone": p.phone,
    "Conference/Course Title": HRD_PROGRAMME.title,
    "HRD Corp Training Programme No.": HRD_PROGRAMME.programmeNo,
    "Training Provider Name": HRD_PROGRAMME.provider,
    "Data Sharing Consent": "Yes",
    "Consent Date": sheetDate(submittedAt),
    Notes: r.notes,
    "Submitted By Full Name": r.registrant.name,
    "Submitted By Email": r.registrant.email,
    "Submitted By Phone": r.registrant.phone,
    "Submitted By Job Title": r.registrant.jobTitle,
    "Referral Source": referralLabel(r.referral.source, r.referral.other),
  }));
}

/**
 * The booking travels to Stripe as Checkout metadata and comes back on the
 * webhook, so nothing needs storing on our side. Stripe allows 50 keys of up to
 * 500 characters; a 10-seat booking uses 21 (23 once the webhook adds its stamps).
 */
export function payMetadata(id: string, r: PayRegistration, tier: string): Record<string, string> {
  const meta: Record<string, string> = {
    registration_id: id,
    registration_type: r.registrationType,
    payer_name: r.payer.name,
    payer_email: r.payer.email,
    payer_phone: r.payer.phone,
    payer_job_title: r.payer.jobTitle,
    company: r.payer.company,
    seats: String(r.attendees.length),
    price_tier: tier,
    referral_source: r.referral.source,
    referral_other: r.referral.other,
  };
  r.attendees.forEach((a, i) => {
    meta[`attendee_${i + 1}`] = `${a.name} <${a.email}>`.slice(0, 500);
  });
  return meta;
}

/** Reads back what `payMetadata` wrote. */
export function attendeesFromMetadata(meta: Record<string, string>): { name: string; email: string }[] {
  const out: { name: string; email: string }[] = [];
  for (let i = 1; meta[`attendee_${i}`]; i++) {
    const m = /^(.*) <([^>]*)>$/.exec(meta[`attendee_${i}`]);
    out.push(m ? { name: m[1], email: m[2] } : { name: meta[`attendee_${i}`], email: "" });
  }
  return out;
}
