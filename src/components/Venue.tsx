import { venue } from "@/content/event";
import { ExternalLink } from "./ExternalLink";

export function Venue() {
  return (
    <section id="venue" aria-labelledby="venue-title">
      <div className="wrap venue">
        <div>
          <p className="label">Venue</p>
          <h2 id="venue-title">{venue.name}</h2>
          <address>
            {venue.addressLines.map((line, i) => (
              <span key={line}>
                {i > 0 ? <br /> : null}
                {line}
              </span>
            ))}
          </address>
          <p className="body">{venue.description}</p>
          <ExternalLink className="btn btn-secondary" href={venue.mapsUrl}>
            Get directions
          </ExternalLink>
        </div>
        <div className="getting">
          {venue.gettingThere.map((g) => (
            <div key={g.label}>
              <p className="label">{g.label}</p>
              <p>{g.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
