import Image from "next/image";
import Link from "next/link";
import { REGISTER_URL, event, venue } from "@/content/event";
import { Countdown } from "./Countdown";
import { EarlyBird } from "./EarlyBird";
import { ArrowRightIcon, BadgeCheckIcon, CalendarIcon, ClockIcon, PinIcon, PlayIcon } from "./Icons";
import { withBase } from "@/lib/base-path";

export function Hero() {
  return (
    <section id="top" className="hero dark" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <Image src={withBase("/images/klcc-night.jpg")} alt="" fill sizes="100vw" preload />
      </div>
      <div className="wrap">
        <div className="hero-body">
          <p className="label eyebrow">
            <span>
              <span className="nw">
                {event.organiser} {event.name}
              </span>
              <span className="sep"> · </span>
              <span className="nw">
                {venue.city} · {event.dateShort} {event.year}
              </span>
            </span>
          </p>
          <h1 id="hero-title">
            <span className="h-top">Governing</span> <span className="h-grad">the AI future</span>
          </h1>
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
            <Link className="btn btn-gold" href={REGISTER_URL}>
              Register now
              <ArrowRightIcon />
            </Link>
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
