import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { PARTNER_LOGO, event } from "@/content/event";
import { legalLinks } from "@/content/legal";
import "./page-shell.css";
import { withBase } from "@/lib/base-path";

/** Frame for the pages around the event page (registration, policies): a slim header back to it and a short footer. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="shell-page">
      <header className="site-nav shell-nav">
        <div className="wrap nav-bar">
          <Link className="logos" href="/" aria-label={`Creativity House × ${event.organiser}, back to the event page`}>
            <span className="ch-card">
              <Image className="ch" src={withBase("/images/creativity-house-lockup-on-dark.png")} alt="" width={474} height={195} sizes="140px" preload />
              <span className="ch-role">Media sponsorship</span>
            </span>
            <span className="x" aria-hidden="true">
              ×
            </span>
            <Image
              className="partner-logo"
              src={PARTNER_LOGO.src}
              alt=""
              width={PARTNER_LOGO.width}
              height={PARTNER_LOGO.height}
              sizes="140px"
              preload
            />
          </Link>
          <Link className="shell-back" href="/">
            <span aria-hidden="true">←</span> Event details
          </Link>
        </div>
      </header>
      {children}
      <footer className="shell-foot">
        <div className="wrap">
          <p>
            The {event.name} is organised by {event.organiser}. Creativity House is a media sponsor. Payments are processed
            securely by Stripe; we never see or store your card details.
          </p>
          <nav aria-label="Policies">
            {legalLinks.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
