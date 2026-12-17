import Link from "next/link";
import { event } from "@/content/event";
import { legal } from "@/content/legal";
import { HRD_PROGRAMME } from "@/lib/registration/options";
import { ContactLine, Fill, LegalPage, legalMetadata } from "../LegalPage";

export const metadata = legalMetadata(
  "Privacy policy",
  `How your registration details for the ${event.organiser} ${event.name} ${event.year} are collected, used and shared.`,
  "/privacy",
);

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro={`What we collect when you register for the ${event.name} ${event.year}, why, and who we share it with.`}
    >
      <h2>Who we are</h2>
      <p>
        This registration site is run by <Fill value={legal.seller} todo="legal company name" />
        {legal.sellerRegNo ? ` (${legal.sellerRegNo})` : null}, {legal.sellerAddress}, on behalf of the event organiser, the {event.organiserFull} (
        {event.organiser}). Creativity House is the conference&rsquo;s media sponsor. We handle personal data in line with
        Malaysia&rsquo;s Personal Data Protection Act 2010 (PDPA).
      </p>

      <h2>What we collect</h2>
      <h3>When you pay online</h3>
      <ul>
        <li>Your name, email, phone number, job title and, for company bookings, your company name.</li>
        <li>The name and email of each attendee you register.</li>
        <li>How you heard about the conference, including the GAICC representative who referred you, if any.</li>
        <li>
          Payment details from Stripe: the amount, the payment method type (for example &ldquo;Card (Visa)&rdquo; or the FPX
          bank), the transaction ID and the receipt link. Card numbers and security codes go straight to Stripe; we never see
          or store them.
        </li>
      </ul>
      <h3>When you register for an HRD Corp claim</h3>
      <ul>
        <li>Your company&rsquo;s legal name, registration number and whether it is an HRD Corp registered employer.</li>
        <li>The HR contact&rsquo;s name, email and phone number.</li>
        <li>Each participant&rsquo;s name, email and phone number, and any notes you add.</li>
        <li>How you heard about the conference, including the GAICC representative who referred you, if any.</li>
      </ul>
      <h3>Automatically</h3>
      <ul>
        <li>
          While you fill in the form, your answers are saved in your own browser (session storage) so they survive a page
          reload. They are deleted when the browser tab closes or the registration goes through.
        </li>
        <li>
          Our hosting provider and video provider keep standard server logs, such as IP address and browser type, for
          security and to deliver the pages. We do not use advertising or analytics cookies.
        </li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To register you, take the payment and send your receipt.</li>
        <li>So that {event.organiser} can issue tickets, confirm seats and contact attendees about the event.</li>
        <li>To see which channels and representatives bring in registrations.</li>
        <li>For HRD Corp registrations, to prepare the training grant claim with your employer and the training provider.</li>
        <li>To handle refunds, questions and our accounting and legal obligations.</li>
      </ul>
      <p>We do not sell your data or use it for marketing unrelated to this event without your consent.</p>

      <h2>Who we share it with</h2>
      <ul>
        <li>
          <strong>{event.organiser}</strong>, the organiser, who issues the tickets and runs the event.
        </li>
        <li>
          <strong>{HRD_PROGRAMME.provider}</strong>, the HRD Corp training provider, and HRD Corp itself, for HRD Corp
          registrations only.
        </li>
        <li>
          <strong>Stripe</strong>, which processes the payments.
        </li>
        <li>
          <strong>GoHighLevel</strong> (our customer database) and <strong>Google</strong> (the registration sheet), which
          store the registration records.
        </li>
        <li>
          Our website hosting provider, <strong>Vercel</strong>, and <strong>Bunny.net</strong>, which streams the
          event video.
        </li>
      </ul>
      <p>
        Some of these providers store data outside Malaysia. We only use providers that protect it with appropriate
        safeguards.
      </p>

      <h2>Registering other people</h2>
      <p>
        If you register colleagues or other attendees, please make sure they are happy for you to share their details with us
        for this event.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep registration records for as long as we need them for the event, and payment records for as long as tax
        and accounting laws require. After that we delete or anonymise them.
      </p>

      <h2>Your rights</h2>
      <p>
        Under the PDPA you can ask to see the personal data we hold about you, ask us to correct it, or withdraw your consent
        to its use. Withdrawing consent may mean we can no longer process your registration. See also our{" "}
        <Link href="/terms">terms</Link> and <Link href="/refunds">refund policy</Link>.
      </p>

      <h2>Contact</h2>
      <ContactLine />

      <h2>Changes</h2>
      <p>If we change this policy, we will update the date at the top of this page.</p>
    </LegalPage>
  );
}
