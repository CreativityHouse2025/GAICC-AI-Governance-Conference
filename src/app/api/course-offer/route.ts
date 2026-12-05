/**
 * Receives emails from the course discount form.
 *
 * PLACEHOLDER: this only checks the email and answers OK. To go live, replace
 * the marked block with a call to your email service (Mailchimp, Brevo,
 * ConvertKit, GoHighLevel…) that adds the contact and sends the discount code.
 * Keep API keys in environment variables, never in this file.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SOURCES = new Set(["popup", "section"]);

export async function POST(request: Request) {
  let body: { email?: unknown; source?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    // Treated as a missing email below.
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const source = typeof body.source === "string" && SOURCES.has(body.source) ? body.source : "unknown";

  if (email.length > 254 || !EMAIL.test(email)) {
    return Response.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  }

  // ── Replace with your email service ─────────────────────────────────────
  // Example shape:
  //   const res = await fetch("https://api.your-provider.com/contacts", {
  //     method: "POST",
  //     headers: { Authorization: `Bearer ${process.env.EMAIL_API_KEY}`, "Content-Type": "application/json" },
  //     body: JSON.stringify({ email, tags: ["ai-governance-course-20", source] }),
  //   });
  //   if (!res.ok) return Response.json({ ok: false, error: "Something went wrong. Please try again." }, { status: 502 });
  if (process.env.NODE_ENV !== "production") {
    console.info(`[course-offer] sign-up from ${source}: ${email}`);
  }
  // ────────────────────────────────────────────────────────────────────────

  return Response.json({ ok: true });
}
