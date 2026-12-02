"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { PARTNER_LOGO, REGISTER_URL, event } from "@/content/event";
import { ExternalLink } from "./ExternalLink";

const LINKS = [
  { id: "conference", label: "Overview" },
  { id: "programme", label: "Programme" },
  { id: "speakers", label: "Speakers" },
  { id: "venue", label: "Venue" },
  { id: "about", label: "About" },
] as const;

/** Sticky top bar: co-brand logos, section links, Register. Collapses to a menu on small screens. */
export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Highlight the section that crosses the upper third of the viewport.
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          else setActive((cur) => (cur === e.target.id ? "" : cur));
        }
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    sections.forEach((s) => io.observe(s));

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth > 900 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header className={`site-nav${scrolled ? " scrolled" : ""}${open ? " open" : ""}`}>
      <div className="wrap nav-bar">
        <a className="logos" href="#top" aria-label="Creativity House × GAICC, back to top" onClick={() => setOpen(false)}>
          <span className="ch-card">
            <Image
              className="ch"
              src="/images/creativity-house-logo-horizontal.png"
              alt=""
              width={825}
              height={195}
              sizes="140px"
              preload
            />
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
        </a>

        <nav aria-label="Sections" id="site-menu" className="nav-links">
          <ul>
            {LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  aria-current={active === l.id ? "location" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <ExternalLink className="btn btn-primary nav-cta-mobile" href={REGISTER_URL} srHint={`on ${event.organiser}`}>
            Register
          </ExternalLink>
        </nav>

        <ExternalLink className="btn btn-primary nav-cta" href={REGISTER_URL} srHint={`on ${event.organiser}`}>
          Register
        </ExternalLink>
        <button
          type="button"
          className="nav-toggle"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
