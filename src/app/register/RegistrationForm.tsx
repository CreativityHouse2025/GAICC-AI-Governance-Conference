"use client";

import { useEffect, useRef, useState, useSyncExternalStore, useTransition, type ReactNode } from "react";
import { event, tickets, venue } from "@/content/event";
import { HRD_PROGRAMME, HRD_REGISTERED, HRD_REGISTRATION_FOR, REFERRAL_CHANNELS, REFERRAL_OTHER, REFERRAL_REPS, REGISTRATION_TYPES, type RegistrationType } from "@/lib/registration/options";
import { COUNTRIES, DEFAULT_COUNTRY, OTHER, flag, guessCountry, joinPhone, readTyped, splitPhone, countryByIso } from "@/lib/registration/phone";
import { formatMoney, tierAt } from "@/lib/registration/pricing";
import { validateHrd, validatePay, type FieldErrors } from "@/lib/registration/validate";
import { useNow } from "@/lib/use-now";
import { startCheckout, submitHrd, type SubmitResult } from "./actions";
import { DRAFT_KEY } from "./ClearDraft";
import { withBase } from "@/lib/base-path";
import { GAICC_CONTENT_CATEGORY, GAICC_CONTENT_NAME, GAICC_ITEM_ID, pushAndRedirect } from "@/lib/tracking";

type Route = "pay" | "hrd";
type Contact = { name: string; email: string; phone: string };
type Attendee = { name: string; email: string };

type Draft = {
  route: Route;
  registrationType: RegistrationType;
  payer: Contact & { jobTitle: string; company: string };
  /** Seat 1 is the payer. */
  payerAttending: boolean;
  /** One per seat. While the payer attends, entry 0 is ignored and the payer's details are used. */
  attendees: Attendee[];
  payConsent: boolean;
  company: { legalName: string; regNo: string };
  hrdRegistered: string;
  /** The person filling in the HRD form. */
  me: Contact & { jobTitle: string };
  /** The person filling in the form is also the HR contact: `hr` is then ignored. */
  meIsHr: boolean;
  hr: Contact;
  registrationFor: string;
  /** Colleagues attending. The person filling in the form is added in front when they attend too. */
  colleagues: Contact[];
  notes: string;
  hrdConsent: boolean;
  /** "How did you hear about us?", shared by both routes. */
  referral: string;
  referralOther: string;
};

const emptyContact: Contact = { name: "", email: "", phone: "" };

const initialDraft: Draft = {
  route: "pay",
  registrationType: "Individual",
  payer: { ...emptyContact, jobTitle: "", company: "" },
  payerAttending: true,
  attendees: [{ name: "", email: "" }],
  payConsent: false,
  company: { legalName: "", regNo: "" },
  hrdRegistered: "",
  me: { ...emptyContact, jobTitle: "" },
  meIsHr: false,
  hr: { ...emptyContact },
  registrationFor: "",
  colleagues: [{ ...emptyContact }],
  notes: "",
  hrdConsent: false,
  referral: "",
  referralOther: "",
};

/* The draft is kept for this tab only (DRAFT_KEY), so details survive a trip to Stripe and back. It never holds payment data. */

function loadDraft(): Draft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    return raw ? { ...initialDraft, ...(JSON.parse(raw) as Partial<Draft>) } : null;
  } catch {
    return null;
  }
}

function saveDraft(d: Draft) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
  } catch {
    /* Private mode or storage blocked: the form still works, it just won't remember. */
  }
}

function resize<T>(list: T[], n: number, blank: T): T[] {
  return list.length >= n ? list.slice(0, n) : [...list, ...Array.from({ length: n - list.length }, () => ({ ...blank }))];
}

/** What the server receives for a paid booking. */
function payPayload(d: Draft) {
  const seats = d.registrationType === "Individual" ? d.attendees.slice(0, 1) : d.attendees;
  return {
    registrationType: d.registrationType,
    payer: d.payer,
    attendees: seats.map((a, i) => (i === 0 && d.payerAttending ? { name: d.payer.name, email: d.payer.email } : a)),
    referral: d.referral,
    referralOther: d.referralOther,
    consent: d.payConsent,
  };
}

const meAttends = (d: Draft) => d.registrationFor === "Self" || d.registrationFor === "Both";
const meContact = (d: Draft): Contact => ({ name: d.me.name, email: d.me.email, phone: d.me.phone });
const colleaguesAttend = (d: Draft) => d.registrationFor === "Other Employees" || d.registrationFor === "Both";

/** What the server receives for an HRD Corp registration. */
function hrdPayload(d: Draft) {
  return {
    company: d.company,
    hrdRegistered: d.hrdRegistered,
    registrant: d.me,
    hr: d.meIsHr ? meContact(d) : d.hr,
    registrationFor: d.registrationFor,
    participants: [...(meAttends(d) ? [meContact(d)] : []), ...(colleaguesAttend(d) ? d.colleagues : [])],
    notes: d.notes,
    referral: d.referral,
    referralOther: d.referralOther,
    consent: d.hrdConsent,
  };
}

/** Error paths for colleagues are numbered after the person filling in the form when they attend; map them back. */
function colleagueErrorPath(d: Draft, i: number, field: string) {
  return `participants.${i + (meAttends(d) ? 1 : 0)}.${field}`;
}

export function RegistrationForm() {
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [leaving, setLeaving] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  const now = useNow();
  // Before hydration there is no clock; the first tier is what is on sale today.
  const tier = tierAt(now ?? 0);

  useEffect(() => {
    const saved = loadDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring browser storage once, after hydration
    if (saved) setDraft(saved);
  }, []);

  /** Every edit goes through here and is saved straight away (saving is idempotent). */
  const update = (fn: (d: Draft) => Draft) =>
    setDraft((d) => {
      const next = fn(d);
      saveDraft(next);
      return next;
    });
  const isCompany = draft.registrationType === "Company / Group";
  const seats = isCompany ? draft.attendees.length : 1;
  const busy = pending || leaving;

  /** Errors belong to the route they came from. */
  function switchRoute(route: Route) {
    setErrors({});
    setMessage("");
    update((d) => ({ ...d, route }));
  }

  function setSeats(n: number) {
    const clamped = Math.min(tickets.maxSeats, Math.max(1, n));
    update((d) => ({ ...d, attendees: resize(d.attendees, clamped, { name: "", email: "" }) }));
  }

  function setColleagues(n: number) {
    const max = tickets.maxHrdParticipants - (meAttends(draft) ? 1 : 0);
    const clamped = Math.min(max, Math.max(1, n));
    update((d) => ({ ...d, colleagues: resize(d.colleagues, clamped, { ...emptyContact }) }));
  }

  function showErrors(errs: FieldErrors, msg: string) {
    setErrors(errs);
    setMessage(msg);
    requestAnimationFrame(() => {
      const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      (first ?? document.getElementById("reg-message"))?.focus();
    });
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const payload = draft.route === "pay" ? payPayload(draft) : hrdPayload(draft);
    const check = draft.route === "pay" ? validatePay(payload) : validateHrd(payload);
    if (!check.ok) return showErrors(check.errors, "Please check the highlighted fields.");

    setErrors({});
    setMessage("");
    startTransition(async () => {
      const body = { ...payload, website: honeypot.current?.value ?? "" };
      const result: SubmitResult = draft.route === "pay" ? await startCheckout(body) : await submitHrd(body);
      if (result.ok) {
        setLeaving(true);
        if (draft.route === "pay") {
          const unitPrice = tier?.amount ?? 0;
          const value = unitPrice * seats;
          pushAndRedirect(
            "begin_checkout",
            {
              content_name: GAICC_CONTENT_NAME,
              content_category: GAICC_CONTENT_CATEGORY,
              value,
              currency: tickets.currency,
              num_items: seats,
              ecommerce: {
                value,
                currency: tickets.currency,
                items: [
                  {
                    item_id: GAICC_ITEM_ID,
                    item_name: GAICC_CONTENT_NAME,
                    price: unitPrice,
                    quantity: seats,
                  },
                ],
              },
            },
            {
              email: draft.payer.email,
              phone: draft.payer.phone,
              name: draft.payer.name,
            },
            result.url,
          );
        } else {
          const numItems = "participants" in payload ? payload.participants.length : 1;
          pushAndRedirect(
            "Lead",
            {
              content_name: GAICC_CONTENT_NAME,
              content_category: GAICC_CONTENT_CATEGORY,
              lead_type: "hrd_corp_claim",
              num_items: numItems,
            },
            {
              email: draft.me.email,
              phone: draft.me.phone,
              name: draft.me.name,
            },
            result.url,
          );
        }
      } else {
        showErrors(result.errors ?? {}, result.message);
      }
    });
  }

  const err = (path: string) => errors[path];

  /** Editing a field clears its own error; inputs carry their error path in data-path. */
  function onFieldChange(e: React.FormEvent<HTMLFormElement>) {
    const path = (e.target as HTMLElement).dataset.path;
    if (!path) return;
    setErrors((prev) => {
      const group = path.split(".")[0];
      if (!prev[path] && !prev[group]) return prev;
      const next = { ...prev };
      delete next[path];
      delete next[group];
      return next;
    });
  }
  const total = tier ? tier.amount * seats : 0;
  const payClosed = draft.route === "pay" && !tier;

  return (
    <div className="reg-grid">
      <form ref={formRef} className="reg-form" onSubmit={onSubmit} onChange={onFieldChange} noValidate aria-describedby="reg-message">
        <fieldset className="reg-card">
          <legend className="reg-step">
            <span>1</span> How will the fee be paid?
          </legend>
          <div className="reg-routes" role="radiogroup" aria-label="Payment route">
            <RouteOption
              checked={draft.route === "pay"}
              onSelect={() => switchRoute("pay")}
              title="Pay online now"
              text="Pay securely through Stripe and get your receipt straight away."
            />
            <RouteOption
              checked={draft.route === "hrd"}
              onSelect={() => switchRoute("hrd")}
              title="HRD Corp claim"
              text="Your employer claims the fee from HRD Corp. Nothing to pay now."
            />
          </div>
        </fieldset>

        {draft.route === "hrd" && (
          <aside className="reg-hrd-box" aria-label="HRD Corp programme details">
            <p className="reg-hrd-title">HRD Corp claimable</p>
            <dl>
              <dt>Course title</dt>
              <dd>{HRD_PROGRAMME.title}</dd>
              <dt>Training Programme No.</dt>
              <dd>{HRD_PROGRAMME.programmeNo}</dd>
              <dt>Through</dt>
              <dd>{HRD_PROGRAMME.provider}</dd>
            </dl>
            <p className="reg-hrd-text">
              Give these details to your HR team. Your employer applies for the grant in e-TRiS.{" "}
              <a href={HRD_PROGRAMME.infoUrl} target="_blank" rel="noopener noreferrer">Learn more at HRD Corp</a>
            </p>
          </aside>
        )}

        {draft.route === "pay" ? (
          <>
            <fieldset className="reg-card">
              <legend className="reg-step">
                <span>2</span> Who is the booking for?
              </legend>
              <Segmented
                name="registrationType"
                label="Registration type"
                options={REGISTRATION_TYPES}
                labels={{ Individual: "Just me", "Company / Group": "Company or group" }}
                value={draft.registrationType}
                error={err("registrationType")}
                onChange={(v) => update((d) => ({ ...d, registrationType: v as RegistrationType }))}
              />
            </fieldset>

            <fieldset className="reg-card">
              <legend className="reg-step">
                <span>3</span> {isCompany ? "Contact and payer" : "Your details"}
              </legend>
              <div className="reg-fields">
                <TextField label="Full name" path="payer.name" autoComplete="name" value={draft.payer.name} error={err("payer.name")} hint="As it should appear on the ticket and certificate." onChange={(v) => update((d) => ({ ...d, payer: { ...d.payer, name: v } }))} />
                <TextField label="Email" path="payer.email" type="email" autoComplete="email" value={draft.payer.email} error={err("payer.email")} hint="The receipt and ticket are sent here." onChange={(v) => update((d) => ({ ...d, payer: { ...d.payer, email: v } }))} />
                <PhoneField label="Phone" path="payer.phone" value={draft.payer.phone} error={err("payer.phone")} onChange={(v) => update((d) => ({ ...d, payer: { ...d.payer, phone: v } }))} />
                <TextField label="Job title" path="payer.jobTitle" autoComplete="organization-title" value={draft.payer.jobTitle} error={err("payer.jobTitle")} onChange={(v) => update((d) => ({ ...d, payer: { ...d.payer, jobTitle: v } }))} />
                <TextField label="Company" path="payer.company" autoComplete="organization" optional={!isCompany} value={draft.payer.company} error={err("payer.company")} wide onChange={(v) => update((d) => ({ ...d, payer: { ...d.payer, company: v } }))} />
              </div>
            </fieldset>

            <fieldset className="reg-card">
              <legend className="reg-step">
                <span>4</span> {isCompany ? "Seats and attendees" : "Attendee"}
              </legend>
              {isCompany ? (
                <Stepper label="Number of seats" value={seats} min={1} max={tickets.maxSeats} onChange={setSeats} note={`Up to ${tickets.maxSeats} seats per booking. For a larger group, make a second booking.`} />
              ) : null}
              <label className="reg-check">
                <input type="checkbox" checked={draft.payerAttending} onChange={(e) => update((d) => ({ ...d, payerAttending: e.target.checked }))} />
                <span>{isCompany ? "I'm attending too (seat 1 is mine)" : "I'm the one attending"}</span>
              </label>
              {err("attendees") ? <p className="reg-error">{err("attendees")}</p> : null}
              <ol className="reg-people">
                {draft.attendees.slice(0, seats).map((a, i) =>
                  i === 0 && draft.payerAttending ? (
                    <li key={i} className="reg-person is-payer">
                      <span className="reg-seat">Seat 1</span>
                      <span>{draft.payer.name || "You"}{draft.payer.email ? ` · ${draft.payer.email}` : ""}</span>
                    </li>
                  ) : (
                    <li key={i} className="reg-person">
                      <span className="reg-seat">Seat {i + 1}</span>
                      <div className="reg-fields">
                        <TextField label="Attendee full name" path={`attendees.${i}.name`} value={a.name} error={err(`attendees.${i}.name`)} onChange={(v) => update((d) => ({ ...d, attendees: d.attendees.map((x, j) => (j === i ? { ...x, name: v } : x)) }))} />
                        <TextField label="Attendee email" path={`attendees.${i}.email`} type="email" value={a.email} error={err(`attendees.${i}.email`)} hint="Their ticket is sent here." onChange={(v) => update((d) => ({ ...d, attendees: d.attendees.map((x, j) => (j === i ? { ...x, email: v } : x)) }))} />
                      </div>
                    </li>
                  ),
                )}
              </ol>
            </fieldset>

            <div className="reg-card reg-submit">
              <ReferralField draft={draft} err={err} update={update} />
              <Consent checked={draft.payConsent} error={err("consent")} onChange={(v) => update((d) => ({ ...d, payConsent: v }))}>
                I confirm these details are correct and agree that they are shared with {event.organiser}, the organiser, to issue the
                tickets.
              </Consent>
              <Message id="reg-message" text={message} />
              <button type="submit" className="btn btn-gold reg-button" disabled={busy || payClosed} aria-disabled={busy || payClosed}>
                {busy ? "Opening secure checkout…" : tier ? `Continue to payment · ${formatMoney(total)}` : "Online payment closed"}
              </button>
              <p className="reg-fine">
                <LockIcon /> You&rsquo;ll enter your payment details on Stripe&rsquo;s secure page. We never see your card number.
              </p>
              <PolicyLinks />

            </div>
          </>
        ) : (
          <>
            <fieldset className="reg-card">
              <legend className="reg-step">
                <span>2</span> Company
              </legend>
              <div className="reg-fields">
                <TextField label="Company legal name" path="company.legalName" autoComplete="organization" value={draft.company.legalName} error={err("company.legalName")} hint="As registered with SSM." onChange={(v) => update((d) => ({ ...d, company: { ...d.company, legalName: v } }))} />
                <TextField label="Company registration no." path="company.regNo" optional value={draft.company.regNo} error={err("company.regNo")} onChange={(v) => update((d) => ({ ...d, company: { ...d.company, regNo: v } }))} />
              </div>
              <Segmented name="hrdRegistered" label="Is the company registered with HRD Corp?" options={HRD_REGISTERED} labels={{ Unsure: "Not sure" }} value={draft.hrdRegistered} error={err("hrdRegistered")} onChange={(v) => update((d) => ({ ...d, hrdRegistered: v }))} />
            </fieldset>

            <fieldset className="reg-card">
              <legend className="reg-step">
                <span>3</span> Your details
              </legend>
              <div className="reg-fields">
                <TextField label="Full name" path="registrant.name" autoComplete="name" value={draft.me.name} error={err("registrant.name")} onChange={(v) => update((d) => ({ ...d, me: { ...d.me, name: v } }))} />
                <TextField label="Work email" path="registrant.email" type="email" autoComplete="email" value={draft.me.email} error={err("registrant.email")} hint="We confirm the registration here." onChange={(v) => update((d) => ({ ...d, me: { ...d.me, email: v } }))} />
                <PhoneField label="Phone" path="registrant.phone" value={draft.me.phone} error={err("registrant.phone")} onChange={(v) => update((d) => ({ ...d, me: { ...d.me, phone: v } }))} />
                <TextField label="Job title" path="registrant.jobTitle" autoComplete="organization-title" value={draft.me.jobTitle} error={err("registrant.jobTitle")} onChange={(v) => update((d) => ({ ...d, me: { ...d.me, jobTitle: v } }))} />
              </div>
            </fieldset>

            <fieldset className="reg-card">
              <legend className="reg-step">
                <span>4</span> HR contact
              </legend>
              <p className="reg-help">The person {HRD_PROGRAMME.provider.replace(" Sdn. Bhd.", "")} should contact about the claim.</p>
              <label className="reg-check">
                <input type="checkbox" checked={draft.meIsHr} onChange={(e) => update((d) => ({ ...d, meIsHr: e.target.checked }))} />
                <span>I&rsquo;m the HR contact</span>
              </label>
              {draft.meIsHr ? null : (
                <div className="reg-fields">
                  <TextField label="Full name" path="hr.name" value={draft.hr.name} error={err("hr.name")} onChange={(v) => update((d) => ({ ...d, hr: { ...d.hr, name: v } }))} />
                  <TextField label="Work email" path="hr.email" type="email" value={draft.hr.email} error={err("hr.email")} onChange={(v) => update((d) => ({ ...d, hr: { ...d.hr, email: v } }))} />
                  <PhoneField label="Phone" path="hr.phone" value={draft.hr.phone} error={err("hr.phone")} onChange={(v) => update((d) => ({ ...d, hr: { ...d.hr, phone: v } }))} />
                </div>
              )}
            </fieldset>

            <fieldset className="reg-card">
              <legend className="reg-step">
                <span>5</span> Participants
              </legend>
              <Segmented name="registrationFor" label="Who is attending?" options={HRD_REGISTRATION_FOR} labels={{ Self: "Only me", "Other Employees": "Other employees", Both: "Me and others" }} value={draft.registrationFor} error={err("registrationFor")} onChange={(v) => update((d) => ({ ...d, registrationFor: v }))} />
              {err("participants") ? <p className="reg-error">{err("participants")}</p> : null}
              {draft.registrationFor ? (
                <>
                  {colleaguesAttend(draft) ? (
                    <Stepper label={draft.registrationFor === "Both" ? "Other employees attending" : "Employees attending"} value={draft.colleagues.length} min={1} max={tickets.maxHrdParticipants - (meAttends(draft) ? 1 : 0)} onChange={setColleagues} />
                  ) : null}
                  <ol className="reg-people">
                    {meAttends(draft) ? (
                      <li className="reg-person is-payer">
                        <span className="reg-seat">Participant 1</span>
                        <span>{draft.me.name || "You"}{draft.me.email ? ` · ${draft.me.email}` : ""}</span>
                      </li>
                    ) : null}
                    {colleaguesAttend(draft)
                      ? draft.colleagues.map((p, i) => (
                          <li key={i} className="reg-person">
                            <span className="reg-seat">Participant {i + 1 + (meAttends(draft) ? 1 : 0)}</span>
                            <div className="reg-fields three">
                              <TextField label="Full name" path={colleagueErrorPath(draft, i, "name")} value={p.name} error={err(colleagueErrorPath(draft, i, "name"))} onChange={(v) => update((d) => ({ ...d, colleagues: d.colleagues.map((x, j) => (j === i ? { ...x, name: v } : x)) }))} />
                              <TextField label="Email" path={colleagueErrorPath(draft, i, "email")} type="email" value={p.email} error={err(colleagueErrorPath(draft, i, "email"))} onChange={(v) => update((d) => ({ ...d, colleagues: d.colleagues.map((x, j) => (j === i ? { ...x, email: v } : x)) }))} />
                              <PhoneField label="Phone" path={colleagueErrorPath(draft, i, "phone")} value={p.phone} error={err(colleagueErrorPath(draft, i, "phone"))} onChange={(v) => update((d) => ({ ...d, colleagues: d.colleagues.map((x, j) => (j === i ? { ...x, phone: v } : x)) }))} />
                            </div>
                          </li>
                        ))
                      : null}
                  </ol>
                </>
              ) : null}
            </fieldset>

            <div className="reg-card reg-submit">
              <ReferralField draft={draft} err={err} update={update} />
              <label className="reg-label" htmlFor="f-notes">
                Anything we should know? <span className="reg-optional">Optional</span>
              </label>
              <textarea id="f-notes" className="reg-input" rows={3} maxLength={1000} value={draft.notes} onChange={(e) => update((d) => ({ ...d, notes: e.target.value }))} />
              <Consent checked={draft.hrdConsent} error={err("consent")} onChange={(v) => update((d) => ({ ...d, hrdConsent: v }))}>
                I agree that these details are shared with {event.organiser} and {HRD_PROGRAMME.provider}, the HRD Corp training provider,
                to prepare the claim and confirm the seats.
              </Consent>
              <Message id="reg-message" text={message} />
              <button type="submit" className="btn btn-gold reg-button" disabled={busy} aria-disabled={busy}>
                {busy ? "Sending…" : "Submit HRD Corp registration"}
              </button>
              <p className="reg-fine">
                Seats are confirmed once the claim is approved.
              </p>
              <PolicyLinks />

            </div>
          </>
        )}

        {/* Hidden from people; bots that fill every field reveal themselves. */}
        <div className="reg-hp" aria-hidden="true">
          <label>
            Website <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
      </form>

      <aside className="reg-summary" aria-label="Booking summary">
        <div className="reg-card">
          <p className="label">Your booking</p>
          <h2>
            {event.name} {event.year}
          </h2>
          <ul className="reg-facts">
            <li>{event.dateLong}</li>
            <li>{event.timeLabel}</li>
            <li>
              {venue.name}, {venue.city}
            </li>
          </ul>
          {draft.route === "pay" ? (
            tier ? (
              <dl className="reg-total">
                <div>
                  <dt>{tier.label} seat</dt>
                  <dd>{formatMoney(tier.amount)}</dd>
                </div>
                <div>
                  <dt>Seats</dt>
                  <dd>× {seats}</dd>
                </div>
                <div className="sum">
                  <dt>Total</dt>
                  <dd>{formatMoney(total)}</dd>
                </div>
              </dl>
            ) : (
              <p className="reg-help">Online payment is closed at the moment.</p>
            )
          ) : (
            <p className="reg-help">
              No payment now. {HRD_PROGRAMME.provider} applies for the grant in e-TRiS with your HR team, then confirms your seats.
            </p>
          )}
          <p className="reg-included-title">Included</p>
          <ul className="reg-included">
            <li>Full-day programme of keynotes and a panel</li>
            <li>Hands-on Govern365.ai workshop</li>
            <li>Buffet lunch, morning and afternoon tea</li>
            <li>Certificate of participation</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

function fieldId(path: string) {
  return `f-${path.replace(/\./g, "-")}`;
}

function TextField({
  label,
  path,
  value,
  onChange,
  error,
  hint,
  optional,
  wide,
  type = "text",
  autoComplete,
}: {
  label: string;
  path: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  optional?: boolean;
  wide?: boolean;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
}) {
  const id = fieldId(path);
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`reg-field${wide ? " wide" : ""}`}>
      <label className="reg-label" htmlFor={id}>
        {label} {optional ? <span className="reg-optional">Optional</span> : null}
      </label>
      <input
        id={id}
        data-path={path}
        className="reg-input"
        type={type}
        inputMode={type === "tel" ? "tel" : type === "email" ? "email" : undefined}
        autoComplete={autoComplete ?? "off"}
        value={value}
        required={!optional}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? (
        <p className="reg-hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="reg-error" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

const noSubscribe = () => () => {};

/**
 * Country picker + number box, stored as one string ("+973 3600 1234").
 * Starts on the visitor's country (from the device time zone), and a pasted
 * or AutoFilled "+973 …" / "00973 …" moves the picker by itself.
 */
function PhoneField({
  label,
  path,
  value,
  onChange,
  error,
}: {
  label: string;
  path: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const id = fieldId(path);
  // Server render and first paint use Malaysia; the browser then reads its time zone.
  const guessed = useSyncExternalStore(noSubscribe, guessCountry, () => DEFAULT_COUNTRY);
  const [picked, setPicked] = useState<string | null>(null);
  const { country, local } = splitPhone(value, picked ?? guessed);
  const current = countryByIso(country);
  const describedBy = [`${id}-hint`, error ? `${id}-error` : ""].filter(Boolean).join(" ");

  return (
    <div className="reg-field">
      <label className="reg-label" htmlFor={id}>
        {label}
      </label>
      <div className="reg-phone">
        <span className={`reg-dial${error ? " invalid" : ""}`}>
          <span aria-hidden="true">{current ? `${flag(current.iso)} +${current.code}` : "+ code"}</span>
          <select
            aria-label={`${label}: country code`}
            value={country}
            onChange={(e) => {
              const next = e.target.value;
              setPicked(next);
              if (next !== OTHER) onChange(joinPhone(next, local));
            }}
          >
            {COUNTRIES.map((c) => (
              <option key={c.iso} value={c.iso}>
                {flag(c.iso)} {c.name} (+{c.code})
              </option>
            ))}
            <option value={OTHER}>Other: type the code in the box</option>
          </select>
        </span>
        <input
          id={id}
          data-path={path}
          className="reg-input"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder={country === OTHER ? "+ country code and number" : undefined}
          value={local}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => {
            const next = readTyped(e.target.value, country);
            setPicked(next.country);
            onChange(joinPhone(next.country, next.local));
          }}
        />
      </div>
      <p className="reg-hint" id={`${id}-hint`}>
        {current ? `Pick the country, then the number. A leading 0 is fine.` : "Type the full number with its country code, like +44 20 7946 0958."}
      </p>
      {error ? (
        <p className="reg-error" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Segmented({
  name,
  label,
  options,
  labels = {},
  value,
  error,
  onChange,
}: {
  name: string;
  label: string;
  options: readonly string[];
  labels?: Record<string, string>;
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const id = fieldId(name);
  return (
    <div className="reg-field wide">
      <p className="reg-label" id={`${id}-label`}>
        {label}
      </p>
      <div className="reg-segmented" role="radiogroup" aria-labelledby={`${id}-label`} aria-describedby={error ? `${id}-error` : undefined}>
        {options.map((o, i) => (
          <label key={o} className={value === o ? "is-on" : undefined}>
            <input
              type="radio"
              name={name}
              data-path={name}
              value={o}
              checked={value === o}
              aria-invalid={error && i === 0 ? true : undefined}
              onChange={() => onChange(o)}
            />
            <span>{labels[o] ?? o}</span>
          </label>
        ))}
      </div>
      {error ? (
        <p className="reg-error" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** "How did you hear about us?" A native select, so it works with every phone's own picker and screen reader. */
function ReferralField({ draft, err, update }: { draft: Draft; err: (path: string) => string | undefined; update: (fn: (d: Draft) => Draft) => void }) {
  const error = err("referral");
  const otherError = err("referralOther");
  return (
    <div className="reg-field wide reg-referral">
      <label className="reg-label" htmlFor="f-referral">
        How did you hear about us?
      </label>
      <select
        id="f-referral"
        data-path="referral"
        className="reg-input reg-select"
        value={draft.referral}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "f-referral-error" : undefined}
        onChange={(e) => update((d) => ({ ...d, referral: e.target.value }))}
      >
        <option value="" disabled>
          Please select one option
        </option>
        {REFERRAL_CHANNELS.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
        <optgroup label="Referred by a GAICC representative">
          {REFERRAL_REPS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </optgroup>
        <option value={REFERRAL_OTHER}>{REFERRAL_OTHER}</option>
      </select>
      {error ? (
        <p className="reg-error" id="f-referral-error">
          {error}
        </p>
      ) : null}
      {draft.referral === REFERRAL_OTHER ? (
        <TextField
          label="Please specify"
          path="referralOther"
          value={draft.referralOther}
          error={otherError}
          onChange={(v) => update((d) => ({ ...d, referralOther: v }))}
        />
      ) : null}
    </div>
  );
}

function RouteOption({ checked, onSelect, title, text }: { checked: boolean; onSelect: () => void; title: string; text: string }) {
  return (
    <label className={`reg-route${checked ? " is-on" : ""}`}>
      <input type="radio" name="route" checked={checked} onChange={onSelect} />
      <span className="reg-route-title">{title}</span>
      <span className="reg-route-text">{text}</span>
    </label>
  );
}

function Stepper({ label, value, min, max, onChange, note }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void; note?: string }) {
  return (
    <div className="reg-stepper">
      <span className="reg-label" id="stepper-label">
        {label}
      </span>
      <div role="group" aria-labelledby="stepper-label">
        <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="One fewer">
          −
        </button>
        <output aria-live="polite">{value}</output>
        <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="One more">
          +
        </button>
      </div>
      {note ? <p className="reg-hint">{note}</p> : null}
    </div>
  );
}

/** Under the submit button: registering means agreeing to the policies. They open in a new tab so the form stays filled. */
function PolicyLinks() {
  return (
    <p className="reg-fine reg-policies">
      By registering you agree to the{" "}
      <a href={withBase("/terms")} target="_blank" rel="noopener">
        terms
      </a>
      ,{" "}
      <a href={withBase("/refunds")} target="_blank" rel="noopener">
        refund policy
      </a>{" "}
      and{" "}
      <a href={withBase("/privacy")} target="_blank" rel="noopener">
        privacy policy
      </a>
      <span className="sr-only"> (links open in a new tab)</span>.
    </p>
  );
}

function Consent({ checked, error, onChange, children }: { checked: boolean; error?: string; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <div className="reg-field wide">
      <label className="reg-check">
        <input
          type="checkbox"
          data-path="consent"
          checked={checked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "consent-error" : undefined}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span>{children}</span>
      </label>
      {error ? (
        <p className="reg-error" id="consent-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Message({ id, text }: { id: string; text: string }) {
  return (
    <p id={id} className="reg-message" role="alert" tabIndex={-1}>
      {text}
    </p>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
