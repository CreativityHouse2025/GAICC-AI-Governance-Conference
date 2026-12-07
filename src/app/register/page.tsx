import type { Metadata } from "next";
import { Suspense } from "react";
import { event, venue } from "@/content/event";
import { CancelledNotice } from "./CancelledNotice";
import { RegistrationForm } from "./RegistrationForm";

export const metadata: Metadata = {
  title: `Register · ${event.organiser} ${event.name} ${event.year}`,
  description: `Reserve your seat at the ${event.organiser} ${event.name}, ${event.dateLong} at ${venue.name}. Pay securely online or register for an HRD Corp claim.`,
  alternates: { canonical: "/register" },
};

export default function RegisterPage() {
  return (
    <main id="main">
      <div className="dark reg-hero">
        <div className="wrap">
          <p className="label eyebrow">Registration</p>
          <h1>Reserve your place</h1>
          <p className="reg-hero-meta">
            {event.organiser} {event.name} {event.year} · {event.dateLong} · {venue.name}, {venue.city}
          </p>
        </div>
      </div>
      <div className="wrap reg-body">
        <Suspense>
          <CancelledNotice />
        </Suspense>
        <RegistrationForm />
      </div>
    </main>
  );
}
