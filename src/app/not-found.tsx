import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { REGISTER_URL, event } from "@/content/event";

export const metadata: Metadata = {
  title: `Page not found · ${event.organiser} ${event.name} ${event.year}`,
  robots: { index: false },
};

/** 404 for any address under /gaicc that doesn't exist: same frame as the other pages, two ways back. */
export default function NotFound() {
  return (
    <PageShell>
      <main id="main" className="wrap shell-404">
        <p className="label">404 · Page not found</p>
        <h1>This page doesn&apos;t exist</h1>
        <p>The link may be old or mistyped. Everything about the conference is on the event page.</p>
        <div className="shell-404-ctas">
          <Link className="btn btn-primary" href="/">
            Go to the event page
          </Link>
          <Link className="btn btn-secondary" href={REGISTER_URL}>
            Register
          </Link>
        </div>
      </main>
    </PageShell>
  );
}
