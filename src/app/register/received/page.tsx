import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { event } from "@/content/event";
import { HRD_PROGRAMME } from "@/lib/registration/options";
import { ClearDraft } from "../ClearDraft";

export const metadata: Metadata = {
  title: `HRD Corp registration received · ${event.organiser} ${event.name} ${event.year}`,
  robots: { index: false },
};

/** After an HRD Corp registration: nothing was paid, the training provider follows up. */
export default function ReceivedPage({ searchParams }: PageProps<"/register/received">) {
  return (
    <main id="main" className="wrap reg-done">
      <div className="reg-card reg-done-card">
        <ClearDraft />
        <p className="label">HRD Corp registration</p>
        <h1>Registration received</h1>
        <p>
          Thank you. {HRD_PROGRAMME.provider} will contact your HR team about the HRD Corp application in e-TRiS. Seats are confirmed
          once the claim is approved, and {event.organiser} emails the tickets.
        </p>
        <Suspense>
          <Reference searchParams={searchParams} />
        </Suspense>
        <Link className="btn btn-primary" href="/">
          Back to the event page
        </Link>
      </div>
    </main>
  );
}

async function Reference({ searchParams }: Pick<PageProps<"/register/received">, "searchParams">) {
  const { ref } = await searchParams;
  if (typeof ref !== "string" || !/^CH-GAICC-[A-Z0-9]{6}$/.test(ref)) return null;
  return (
    <dl className="reg-total">
      <div className="sum">
        <dt>Reference</dt>
        <dd>{ref}</dd>
      </div>
    </dl>
  );
}
