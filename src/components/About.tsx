import Image from "next/image";
import { ABOUT_TEXT, CH_URL, GAICC_ABOUT, GAICC_URL, PARTNER_LOGO } from "@/content/event";
import { ExternalLink } from "./ExternalLink";
import { ArrowUpRightIcon } from "./Icons";
import { SectionHead } from "./SectionHead";
import { withBase } from "@/lib/base-path";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title">
      <div className="wrap">
        <SectionHead id="about-title" label="About us" title="Two organisations, one goal: responsible AI in practice">
          Creativity House supports the conference as media sponsor; GAICC organises it.
        </SectionHead>
        <div className="about-grid">
          <article className="about-card ch">
            <div className="about-logo">
              <Image
                src={withBase("/images/creativity-house-logo-transparent.png")}
                alt=""
                width={664}
                height={672}
                sizes="96px"
              />
            </div>
            <p className="about-role">Media sponsor</p>
            <h3 className="brand">Creativity House</h3>
            <p>
              {ABOUT_TEXT || (
                <span className="placeholder-text">
                  Placeholder: add 2–3 sentences about what Creativity House does.
                </span>
              )}
            </p>
            <ExternalLink className="about-link" href={CH_URL}>
              Visit creativity-house.com
              <ArrowUpRightIcon />
            </ExternalLink>
          </article>
          <article className="about-card gaicc dark">
            <div className="about-logo">
              <Image
                src={PARTNER_LOGO.src}
                alt=""
                width={PARTNER_LOGO.width}
                height={PARTNER_LOGO.height}
                sizes="220px"
              />
            </div>
            <p className="about-role">Organiser</p>
            <h3>Global AI Certification Council</h3>
            <p>{GAICC_ABOUT}</p>
            <ExternalLink className="about-link" href={GAICC_URL}>
              Visit gaicc.org
              <ArrowUpRightIcon />
            </ExternalLink>
          </article>
        </div>
      </div>
    </section>
  );
}
