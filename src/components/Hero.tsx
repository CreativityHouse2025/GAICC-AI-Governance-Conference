import { REGISTER_URL, event, venue } from "@/content/event";
import { Countdown } from "./Countdown";
import { EarlyBird } from "./EarlyBird";
import { ExternalLink } from "./ExternalLink";
import { ArrowUpRightIcon, BadgeCheckIcon, CalendarIcon, ClockIcon, PinIcon, PlayIcon } from "./Icons";

export function Hero() {
  return (
    <section id="top" className="hero dark" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero-body">
          <p className="label eyebrow">Media sponsor</p>
          <h1 id="hero-title">
            <span className="brand">Creativity House</span> at the {event.name} <span className="year">{event.year}</span>
          </h1>
          <p className="lede">
            We&rsquo;re proud to support {event.organiser}&rsquo;s one-day conference in Kuala Lumpur on responsible
            AI: keynotes, an expert panel and a hands-on governance workshop.
          </p>
          <ul className="facts">
            <li>
              <CalendarIcon />
              {event.dateLabel}
            </li>
            <li>
              <ClockIcon />
              {event.timeLabel}
            </li>
            <li>
              <PinIcon />
              {venue.name}
            </li>
          </ul>
          <p className="hrd">
            <BadgeCheckIcon />
            <span>
              <strong>{event.hrd.title}</strong> · {event.hrd.text}
            </span>
          </p>

          <Countdown />

          <div className="ctas">
            <ExternalLink className="btn btn-gold" href={REGISTER_URL}>
              Register on {event.organiser}
              <ArrowUpRightIcon />
            </ExternalLink>
            <a className="btn btn-secondary" href="#video">
              <PlayIcon />
              Watch the video
            </a>
          </div>
          <EarlyBird className="earlybird" />
        </div>
      </div>
    </section>
  );
}
