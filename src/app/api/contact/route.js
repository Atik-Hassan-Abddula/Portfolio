import { NextResponse } from "next/server";

/**
 * Server-side contact endpoint.
 *
 * Required production environment variables:
 *   RESEND_API_KEY      - API key from https://resend.com/api-keys
 *   CONTACT_TO_EMAIL    - defaults to atik508030@gmail.com
 *   CONTACT_FROM_EMAIL  - a verified Resend sender, e.g.
 *                         "Portfolio <contact@your-domain.com>"
 *
 * Until a domain is verified in Resend, the shared onboarding@resend.dev
 * sender can only deliver to the email address that owns the Resend account.
 */

// POST handlers are always dynamic. Route segment config exports such as
// `dynamic` and `runtime` are not available while Cache Components is
// enabled (Next 16); the route runs on the default Node.js runtime.

const MAX_LENGTHS = {
  name: 120,
  email: 254,
  subject: 180,
  message: 5000,
};

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;
const rateBuckets = new Map();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character]
  );
}

function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "local";
}

function isRateLimited(ip) {
  const now = Date.now();

  // Best-effort cleanup so the in-memory map cannot grow without bound.
  if (rateBuckets.size > 5000) {
    for (const [key, bucket] of rateBuckets) {
      if (now - bucket.startedAt > RATE_WINDOW_MS) rateBuckets.delete(key);
    }
  }

  const bucket = rateBuckets.get(ip);

  if (!bucket || now - bucket.startedAt > RATE_WINDOW_MS) {
    rateBuckets.set(ip, { count: 1, startedAt: now });
    return false;
  }

  bucket.count += 1;
  return bucket.count > RATE_LIMIT;
}

function validate(payload) {
  const fields = {};

  const name = clean(payload.name);
  const email = clean(payload.email).toLowerCase();
  const subject = clean(payload.subject).replace(/[\r\n]+/g, " ");
  const message = clean(payload.message);

  if (name.length < 2) {
    fields.name = "Please enter your full name.";
  } else if (name.length > MAX_LENGTHS.name) {
    fields.name = "Name is too long.";
  }

  if (!EMAIL_PATTERN.test(email)) {
    fields.email = "Please enter a valid email address.";
  } else if (email.length > MAX_LENGTHS.email) {
    fields.email = "Email is too long.";
  }

  if (subject.length < 3) {
    fields.subject = "Please add a subject.";
  } else if (subject.length > MAX_LENGTHS.subject) {
    fields.subject = "Subject is too long.";
  }

  if (message.length < 10) {
    fields.message = "Please write a message of at least 10 characters.";
  } else if (message.length > MAX_LENGTHS.message) {
    fields.message = "Message is too long.";
  }

  return { fields, values: { name, email, subject, message } };
}

export async function POST(request) {
  const ip = getClientIp(request);

  if (isRateLimited(ip)) {
    return json(
      { message: "Too many messages. Please try again later." },
      429
    );
  }

  let payload;

  try {
    payload = await request.json();
  } catch {
    return json({ message: "Invalid request." }, 400);
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return json({ message: "Invalid request." }, 400);
  }

  // Honeypot: real visitors never see or fill this field.
  if (clean(payload.website)) {
    return json({ message: "Invalid submission." }, 400);
  }

  // Reject instant bot submissions while allowing fast human typists.
  // The client sends monotonic elapsed time, so clock skew cannot break it.
  const elapsedMs = Number(payload.elapsedMs);
  if (!Number.isFinite(elapsedMs) || elapsedMs < 2500) {
    return json({ message: "Invalid submission." }, 400);
  }

  const { fields, values } = validate(payload);

  if (Object.keys(fields).length > 0) {
    return json({ message: "Please check the form fields.", fields }, 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL || "atik508030@gmail.com";
  const from =
    process.env.CONTACT_FROM_EMAIL ||
    "Portfolio Contact <onboarding@resend.dev>";

  if (!apiKey) {
    console.error(
      "[contact] RESEND_API_KEY is missing. Contact email cannot be sent."
    );
    return json(
      {
        message:
          "Email service is not configured yet. Please contact Atik directly by email.",
      },
      503
    );
  }

  const safeName = escapeHtml(values.name);
  const safeEmail = escapeHtml(values.email);
  const safeSubject = escapeHtml(values.subject);
  const safeMessage = escapeHtml(values.message).replace(/\n/g, "<br />");

  const emailPayload = {
    from,
    to: [to],
    reply_to: values.email,
    subject: `Portfolio contact: ${values.subject}`,
    text: [
      `New portfolio message`,
      "",
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      `Subject: ${values.subject}`,
      "",
      values.message,
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a">
        <h2 style="margin:0 0 16px;color:#1e293b">New portfolio message</h2>
        <p style="margin:0 0 8px"><strong>Name:</strong> ${safeName}</p>
        <p style="margin:0 0 8px"><strong>Email:</strong> ${safeEmail}</p>
        <p style="margin:0 0 8px"><strong>Subject:</strong> ${safeSubject}</p>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0" />
        <p style="margin:0">${safeMessage}</p>
      </div>
    `,
  };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(emailPayload),
      cache: "no-store",
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error(
        `[contact] Resend rejected the message (${response.status}): ${detail.slice(
          0,
          500
        )}`
      );
      return json(
        { message: "Something went wrong. Please try again later." },
        502
      );
    }

    return json({ ok: true });
  } catch (error) {
    console.error("[contact] Resend request failed", error);
    return json(
      { message: "Something went wrong. Please try again later." },
      502
    );
  }
}
