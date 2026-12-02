import Image from "next/image";
import { REGISTER_URL, event, footerLinks } from "@/content/event";
import { EarlyBird } from "./EarlyBird";
import { ExternalLink } from "./ExternalLink";

/** Final call to action and the footer, on one dark band. */
export function Closing() {
  const links = footerLinks.filter((l) => l.href);
  return (
    <div className="dark">
      <div className="wrap final">
        <h2>See you on {event.dateShort}</h2>
        <EarlyBird />
        <p>Registration is handled by {event.organiser}.</p>
        <div className="ctas">
          <ExternalLink className="btn btn-primary" href={REGISTER_URL} srHint={`on ${event.organiser}`}>
            Reserve your place
          </ExternalLink>
        </div>
      </div>
      <footer>
        <div className="wrap foot">
          <div className="ch-card foot-logo">
            <Image
              src="/images/creativity-house-logo-horizontal.png"
              alt="Creativity House"
              width={825}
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
        </div>
      </footer>
    </div>
  );
}
