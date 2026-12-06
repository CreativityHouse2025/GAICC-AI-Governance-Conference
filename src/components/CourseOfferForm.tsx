"use client";

import { useId, useState, type FormEvent } from "react";
import { courseOffer } from "@/content/event";
import { markClaimed } from "@/lib/course-offer";

type Props = {
  /** Where the form sits, sent along with the email for reporting. */
  source: "popup" | "section";
  /** Called after a successful sign-up. */
  onDone?: () => void;
  autoFocus?: boolean;
};

const GENERIC_ERROR = "Something went wrong. Please try again.";

/** Name and email fields + button for the course discount. Shows a thank-you once sent. */
export function CourseOfferForm({ source, onDone, autoFocus }: Props) {
  const id = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/course-offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, source }),
      });
      const data: { ok?: boolean; error?: string } = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || GENERIC_ERROR);
        setStatus("idle");
        return;
      }
      markClaimed();
      setStatus("done");
      onDone?.();
    } catch {
      setError(GENERIC_ERROR);
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <div className="offer-done" role="status">
        <p className="offer-done-title">{courseOffer.doneTitle}</p>
        <p>{courseOffer.doneText}</p>
      </div>
    );
  }

  return (
    <form className="offer-form" onSubmit={submit}>
      <div className="offer-row">
        <label htmlFor={`${id}-name`} className="sr-only">
          Your name
        </label>
        <input
          id={`${id}-name`}
          type="text"
          name="name"
          required
          maxLength={100}
          autoComplete="name"
          placeholder="Your name"
          aria-describedby={`${id}-msg`}
          autoFocus={autoFocus}
        />
        <label htmlFor={id} className="sr-only">
          Email address
        </label>
        <input
          id={id}
          type="email"
          name="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="you@company.com"
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-msg`}
        />
        <button className="btn btn-gold" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : courseOffer.button}
        </button>
      </div>
      <p id={`${id}-msg`} className="offer-error" aria-live="polite">
        {error}
      </p>
    </form>
  );
}
