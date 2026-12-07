import Image from "next/image";
import Link from "next/link";
import { PARTNER_LOGO, event } from "@/content/event";
import "./register.css";

/** Registration pages: a slim header that leads back to the event page, and a short footer. */
export default function RegisterLayout({ children }: LayoutProps<"/register">) {
  return (
    <div className="reg-page">
      <header className="site-nav reg-nav">
        <div className="wrap nav-bar">
          <Link className="logos" href="/" aria-label={`Creativity House × ${event.organiser}, back to the event page`}>
            <span className="ch-card">
              <Image className="ch" src="/images/creativity-house-lockup-on-dark.png" alt="" width={474} height={195} sizes="140px" preload />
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
          <Link className="reg-back" href="/">
            <span aria-hidden="true">←</span> Event details
          </Link>
        </div>
      </header>
      {children}
      <footer className="reg-foot">
        <div className="wrap">
          <p>
            The {event.name} is organised by {event.organiser}. Creativity House is a media sponsor. Payments are processed
            securely by Stripe; we never see or store your card details.
          </p>
        </div>
      </footer>
    </div>
  );
}
