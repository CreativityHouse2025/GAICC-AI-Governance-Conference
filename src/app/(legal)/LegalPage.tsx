import type { Metadata } from "next";
import type { ReactNode } from "react";
import { event } from "@/content/event";
import { legal } from "@/content/legal";

/** Page metadata for a policy page; kept out of search results while the wording is still a draft. */
/** `path` is the page's own address ("/terms"), so its canonical isn't the event page inherited from the root layout. */
export function legalMetadata(title: string, description: string, path: string): Metadata {
  return {
    title: `${title} · ${event.organiser} ${event.name} ${event.year}`,
    description,
    alternates: { canonical: path },
    robots: legal.draft ? { index: false } : undefined,
  };
}

/** Title band, draft banner and the policy text. */
export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <main id="main">
      <section className="dark legal-hero">
        <div className="wrap">
          <p className="label eyebrow">Policies</p>
          <h1>{title}</h1>
          <p className="legal-intro">{intro}</p>
        </div>
      </section>
      <div className="wrap legal-body">
        <article className="legal">
          {legal.draft ? (
            <p className="legal-draft" role="note">
              <strong>Draft for review.</strong> This wording still needs approval from {event.organiser} and Creativity House.
              Highlighted parts are details still to be confirmed.
            </p>
          ) : null}
          <p className="legal-updated">Last updated {legal.lastUpdated}</p>
          {children}
        </article>
      </div>
    </main>
  );
}

/** A fact that is still to be confirmed. Shows the value when there is one, otherwise a highlighted placeholder. */
export function Fill({ value, todo }: { value?: string; todo: string }) {
  return value ? <>{value}</> : <mark className="legal-todo">[To confirm: {todo}]</mark>;
}

/** The contact line every policy ends with. */
export function ContactLine() {
  return (
    <p>
      Email{" "}
      {legal.contactEmail ? <a href={`mailto:${legal.contactEmail}`}>{legal.contactEmail}</a> : <Fill todo="contact email" />}{" "}
      and include your Registration ID if you have one.
    </p>
  );
}
