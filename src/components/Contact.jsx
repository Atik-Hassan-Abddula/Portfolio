"use client";

import { useEffect, useRef, useState } from "react";
import {
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  MapPin,
  MessageSquare,
  Loader2,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  GithubIcon,
  LinkedinIcon,
  FacebookIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import { Reveal } from "@/components/motion/Reveal";
import { personalInfo } from "@/data/portfolioData";

const EMPTY_FORM = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const SUCCESS_MESSAGE =
  "Thank you! Your message has been sent successfully. I'll get back to you soon.";
const ERROR_MESSAGE = "Something went wrong. Please try again later.";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(form) {
  const errors = {};
  const name = form.name.trim();
  const email = form.email.trim();
  const subject = form.subject.trim();
  const message = form.message.trim();

  if (!name) {
    errors.name = "Please enter your full name.";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  } else if (name.length > 120) {
    errors.name = "Name is too long.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  } else if (email.length > 254) {
    errors.email = "Email is too long.";
  }

  if (!subject) {
    errors.subject = "Please add a subject.";
  } else if (subject.length < 3) {
    errors.subject = "Subject must be at least 3 characters.";
  } else if (subject.length > 180) {
    errors.subject = "Subject is too long.";
  }

  if (!message) {
    errors.message = "Please write a message.";
  } else if (message.length < 10) {
    errors.message = "Message must be at least 10 characters.";
  } else if (message.length > 5000) {
    errors.message = "Message is too long.";
  }

  return errors;
}

function Field({
  id,
  label,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  autoComplete,
  textarea = false,
  rows = 4,
  maxLength,
  disabled = false,
}) {
  const errorId = `${id}-error`;
  const fieldClass = `w-full rounded-2xl border bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-slate-400 focus:bg-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#0a1428] dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-[#0d1a33] ${
    error
      ? "border-rose-400/70 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 dark:border-rose-400/60 dark:focus:border-rose-400"
      : "border-slate-300 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 dark:border-white/10 dark:focus:border-sky-400/60"
  }`;

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-300"
      >
        {label}
        <span className="text-sky-600 dark:text-sky-400" aria-hidden="true">
          *
        </span>
      </label>

      {textarea ? (
        <textarea
          id={id}
          name={id}
          rows={rows}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`${fieldClass} min-h-[9.5rem] resize-y`}
        />
      ) : (
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={fieldClass}
        />
      )}

      {error ? (
        <p
          id={errorId}
          className="flex items-start gap-1.5 font-mono text-[11px] leading-relaxed text-rose-600 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const mountedAtRef = useRef(0);
  const copyTimerRef = useRef(null);
  // Synchronous in-flight guard: React state updates are async, so rapid
  // double/triple clicks can all see status === "idle" and submit repeatedly.
  const submittingRef = useRef(false);

  useEffect(() => {
    // Monotonic clock — immune to device clock changes/skew.
    mountedAtRef.current = performance.now();
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const socials = personalInfo.socials ?? {};
  const socialLinks = [
    {
      id: "github",
      label: "GitHub",
      handle: "@Atik-Hassan-Abddula",
      href: socials.github,
      Icon: GithubIcon,
      iconClass: "text-sky-600 dark:text-sky-300",
      tileClass: "border-sky-500/20 bg-sky-500/10 dark:border-sky-400/15 dark:bg-sky-400/10",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "atik-hassan-2932a844b",
      href: socials.linkedin,
      Icon: LinkedinIcon,
      iconClass: "text-blue-600 dark:text-blue-300",
      tileClass: "border-blue-500/20 bg-blue-500/10 dark:border-blue-400/15 dark:bg-blue-400/10",
    },
    {
      id: "facebook",
      label: "Facebook",
      handle: "atik.hasan.218336",
      href: socials.facebook,
      Icon: FacebookIcon,
      iconClass: "text-indigo-600 dark:text-indigo-300",
      tileClass: "border-indigo-500/20 bg-indigo-500/10 dark:border-indigo-400/15 dark:bg-indigo-400/10",
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      handle: "Message me directly",
      href: socials.whatsapp,
      Icon: WhatsAppIcon,
      iconClass: "text-emerald-600 dark:text-emerald-300",
      tileClass: "border-emerald-500/20 bg-emerald-500/10 dark:border-emerald-400/15 dark:bg-emerald-400/10",
    },
  ].filter((social) => Boolean(social.href));

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });

    if (status === "success" || status === "error") {
      setStatus("idle");
      setFeedback("");
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopiedEmail(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(
        () => setCopiedEmail(false),
        2000
      );
    } catch {
      window.location.href = `mailto:${personalInfo.email}`;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    const nextErrors = validateForm(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("idle");
      return;
    }

    submittingRef.current = true;
    setErrors({});
    setStatus("submitting");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          website: honeypot,
          elapsedMs: Math.round(performance.now() - mountedAtRef.current),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (data?.fields && typeof data.fields === "object") {
          setErrors(data.fields);
          setStatus("idle");
          return;
        }
        throw new Error(data?.message || "Contact request failed");
      }

      setForm(EMPTY_FORM);
      setHoneypot("");
      setStatus("success");
      setFeedback(SUCCESS_MESSAGE);
    } catch (error) {
      console.error("[contact] Submission failed", error);
      setStatus("error");
      setFeedback(ERROR_MESSAGE);
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <section
      id="contact"
      className="relative isolate scroll-mt-20 overflow-hidden border-t border-slate-200 bg-slate-50 px-4 py-16 text-slate-900 transition-colors duration-500 sm:px-6 sm:py-20 md:px-10 lg:px-12 lg:py-24 wide:px-20 dark:border-white/[0.06] dark:bg-[#030712] dark:text-slate-100"
    >
      {/* Static ambient glows — no animation cost while scrolling */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-32 top-16 h-80 w-80 rounded-full bg-sky-500/[0.09] blur-[110px]" />
        <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-violet-600/[0.11] blur-[120px]" />
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/[0.06] blur-[100px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.035)_1px,transparent_1px)] bg-[size:52px_52px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Section header */}
        <Reveal
          y={16}
          className="mx-auto mb-12 max-w-3xl text-center sm:mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-sky-700 dark:border-sky-400/20 dark:bg-sky-400/[0.08] dark:text-sky-300">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Digital Contact Hub</span>
          </div>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl md:text-5xl dark:text-white">
            Let&apos;s Build Something{" "}
            <span className="bg-gradient-to-r from-sky-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-sky-400 dark:via-indigo-300 dark:to-violet-400">
              Meaningful
            </span>{" "}
            Together.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Have a project in mind or an exciting opportunity? I&apos;d love to
            hear from you. Send me a message and let&apos;s connect.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Contact information */}
          <Reveal className="lg:col-span-5">
            <div className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_30px_80px_-48px_rgba(15,23,42,0.35)] sm:p-8 dark:border-white/10 dark:bg-white/[0.035] dark:shadow-[0_30px_80px_-44px_rgba(2,6,23,0.95)]">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/70 to-transparent"
              />

              <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-sky-700/80 dark:text-sky-300/80">
                    Contact Information
                  </p>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {personalInfo.name || "Atik Hassan"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {personalInfo.role || "Full Stack Developer"}
                  </p>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-500/10 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/[0.08] dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_1px_rgba(52,211,153,0.7)]" />
                  Available
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                I&apos;m actively open to full-stack and frontend opportunities,
                freelance projects, and thoughtful collaborations.
              </p>

              <div className="mt-7 space-y-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-colors duration-300 hover:border-sky-500/40 dark:border-white/10 dark:bg-white/[0.035] dark:hover:border-sky-400/25">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-300">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Email
                    </span>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] font-semibold text-slate-500 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:text-slate-900 dark:text-slate-400 dark:hover:text-white dark:focus-visible:text-white"
                      aria-label="Copy email address"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <a
                    href={`mailto:${personalInfo.email}`}
                    className="mt-2 block break-all text-sm font-semibold text-slate-900 transition-colors hover:text-sky-600 dark:text-white dark:hover:text-sky-300"
                  >
                    {personalInfo.email}
                  </a>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-colors duration-300 hover:border-indigo-500/40 dark:border-white/10 dark:bg-white/[0.035] dark:hover:border-indigo-400/25">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:border-indigo-400/15 dark:bg-indigo-400/10 dark:text-indigo-300">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Location
                    </span>
                    <span className="mt-1 block text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {personalInfo.location || "Gazipur, Bangladesh"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-7 border-t border-slate-200 pt-6 dark:border-white/10">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Find me online
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {socialLinks.map(({ id, label, handle, href, Icon, iconClass, tileClass }) => (
                    <a
                      key={id}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${label} (opens in a new tab)`}
                      className="group flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 dark:border-white/10 dark:bg-white/[0.025] dark:hover:border-white/20 dark:hover:bg-white/[0.055]"
                    >
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${tileClass}`}>
                        <Icon className={`h-4 w-4 ${iconClass}`} aria-hidden="true" />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {label}
                        </span>
                        <span className="block truncate font-mono text-[10px] text-slate-500">
                          {handle}
                        </span>
                      </span>

                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-[color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-600 dark:text-slate-600 dark:group-hover:text-sky-300"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>
              </div>

              <div className="mt-auto pt-7">
                <p className="flex items-start gap-2 rounded-2xl border border-slate-200 bg-white p-3.5 text-[11px] leading-relaxed text-slate-500 dark:border-white/[0.07] dark:bg-white/[0.02]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400/80" aria-hidden="true" />
                  Your details are only used to reply to your message. No
                  newsletters, no spam.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Contact form */}
          <Reveal delay={0.12} className="lg:col-span-7">
            <div className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_30px_80px_-48px_rgba(15,23,42,0.35)] sm:p-8 lg:p-10 dark:border-white/10 dark:bg-[#070f22] dark:shadow-[0_30px_80px_-44px_rgba(2,6,23,0.95)]">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/70 to-transparent"
              />

              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-violet-700/80 dark:text-violet-300/80">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Send a message
                  </p>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Tell me about your project
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    Share a few details and I&apos;ll get back to you as soon as
                    possible.
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                  <ShieldCheck className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  Secure form
                </span>
              </div>

              <div className="mt-7 flex-1">
                {status === "success" ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 dark:border-emerald-400/25 dark:bg-emerald-400/[0.08]"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-200">
                        Message sent
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-emerald-800/80 dark:text-emerald-100/75">
                        {feedback || SUCCESS_MESSAGE}
                      </p>
                    </div>
                  </div>
                ) : null}

                {status === "error" ? (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 dark:border-rose-400/25 dark:bg-rose-400/[0.08]"
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-300" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-rose-700 dark:text-rose-200">
                        Message not sent
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-rose-800/80 dark:text-rose-100/75">
                        {feedback || ERROR_MESSAGE}
                      </p>
                    </div>
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Field
                      id="name"
                      label="Full Name"
                      value={form.name}
                      onChange={handleChange}
                      error={errors.name}
                      placeholder="Your name"
                      autoComplete="name"
                      maxLength={120}
                      disabled={status === "submitting"}
                    />

                    <Field
                      id="email"
                      label="Email Address"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      error={errors.email}
                      placeholder="you@example.com"
                      autoComplete="email"
                      maxLength={254}
                      disabled={status === "submitting"}
                    />
                  </div>

                  <Field
                    id="subject"
                    label="Subject"
                    value={form.subject}
                    onChange={handleChange}
                    error={errors.subject}
                    placeholder="Project, role, or collaboration"
                    autoComplete="off"
                    maxLength={180}
                    disabled={status === "submitting"}
                  />

                  <Field
                    id="message"
                    label="Message"
                    value={form.message}
                    onChange={handleChange}
                    error={errors.message}
                    placeholder="Tell me a little about what you have in mind..."
                    textarea
                    rows={5}
                    maxLength={5000}
                    disabled={status === "submitting"}
                  />

                  {/* Honeypot — hidden from humans and assistive technology */}
                  <div
                    aria-hidden="true"
                    className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden"
                  >
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(event) => setHoneypot(event.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="group inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_18px_40px_-18px_rgba(99,102,241,0.8)] transition-[transform,box-shadow,filter] duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_48px_-18px_rgba(99,102,241,0.95)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {status === "submitting" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                        <span>Submit Message</span>
                      </>
                    )}
                  </button>

                  <p className="text-center font-mono text-[10px] leading-relaxed text-slate-500">
                    Delivered securely to{" "}
                    <span className="text-sky-600 dark:text-sky-300">{personalInfo.email}</span>.
                    I usually reply within 1–2 business days.
                  </p>
                </form>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
