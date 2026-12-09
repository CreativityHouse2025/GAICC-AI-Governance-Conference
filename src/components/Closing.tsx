import Image from "next/image";
import Link from "next/link";
import { REGISTER_URL, event, footerLinks } from "@/content/event";
import { legalLinks } from "@/content/legal";
import { EarlyBird } from "./EarlyBird";
import { ExternalLink } from "./ExternalLink";
import { withBase } from "@/lib/base-path";

/** Final call to action and the footer, on one dark band. */
export function Closing() {
  const links = footerLinks.filter((l) => l.href);
  return (
    <div className="dark" id="closing">
      <div className="wrap final">
        <h2>See you on {event.dateShort}</h2>
        <EarlyBird />
        <p>Pay securely online, or register for an HRD Corp claim through your employer.</p>
        <div className="ctas">
          <Link className="btn btn-gold" href={REGISTER_URL}>
            Reserve your place
          </Link>
        </div>
      </div>
      <footer>
        <div className="wrap foot">
          <div className="ch-card foot-logo">
            <Image
              src={withBase("/images/creativity-house-lockup-on-dark.png")}
              alt="Creativity House"
              width={474}
              height={195}
              sizes="150px"
            />
            <span className="ch-role">Media sponsorship</span>
          </div>
          <p>
            The {event.name} is organised by {event.organiser}. Creativity House is a media sponsor.
          </p>
          {links.length > 0 ? (
            <nav aria-label="Creativity House links">
              {links.map((l) => (
                <ExternalLink key={l.label} href={l.href}>
                  {l.label}
                </ExternalLink>
              ))}
            </nav>
          ) : null}
          <nav aria-label="Policies">
            {legalLinks.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </nav>
          <p className="credit">
            Hero photo: Petronas Towers by Vyacheslav Argenberg,{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Kuala_Lumpur,_Malaysia,_Petronas_Towers_at_night_2.jpg" target="_blank" rel="noopener noreferrer">
              Wikimedia Commons
            </a>
            , <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
          </p>
        </div>
      </footer>
    </div>
  );
}
