
"use client";

import { useRef } from "react";

import {
  FaGithub,
  FaLinkedin,
  FaFacebook,
  FaWhatsapp,
} from "react-icons/fa";

const EMAIL = "atik508030@gmail.com";

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    url: "https://github.com/Atik-Hassan-Abddula",
    Icon: FaGithub,
  },
  {
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/atik-hassan-2932a844b/",
    Icon: FaLinkedin,
  },
  {
    label: "Facebook",
    url: "YOUR_FACEBOOK_PROFILE_URL",
    Icon: FaFacebook,
  },
  {
    label: "WhatsApp",
    url: "https://wa.me/YOUR_PHONE_NUMBER",
    Icon: FaWhatsapp,
  },
];

const NAVIGATION_LINKS = [
  { label: "Home", id: "hero" },
  { label: "About", id: "about" },
  { label: "Skills", id: "skills" },
  { label: "Education", id: "education" },
  { label: "Projects", id: "projects" },
  { label: "Contact", id: "contact" },
];

export default function Footer() {
  const signatureRef = useRef(null);

  // Smooth Navigation
  const handleNavigation = (id) => {
    const target = document.getElementById(id);

    if (!target) return;

    if (window.__lenis) {
      window.__lenis.scrollTo(target, {
        offset: 0,
        duration: 1.2,
      });
    } else {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  // Signature Click Animation Only
  const handleNameClick = () => {
    const element = signatureRef.current;

    if (!element) return;

    element.classList.remove("signature-burst");

    void element.offsetWidth;

    element.classList.add("signature-burst");

    window.setTimeout(() => {
      element.classList.remove("signature-burst");
    }, 1800);
  };

  // Back To Top
  const handleBackToTop = () => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, {
        duration: 1.4,
      });
    } else {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  return (
    <footer className="relative overflow-hidden border-t border-slate-200 bg-slate-50 text-slate-900 transition-colors duration-500 dark:border-white/10 dark:bg-[#050816] dark:text-white">

      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        <div className="absolute -left-40 top-10 h-80 w-80 rounded-full bg-blue-600/10 blur-[120px]" />

        <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-violet-600/10 blur-[140px]" />

        <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.035)_1px,transparent_1px)] bg-[size:60px_60px] dark:bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)]" />

      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 sm:pt-20 md:px-10 lg:px-12 wide:px-20">

        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-14 md:grid-cols-2 lg:grid-cols-4 lg:gap-10">

          {/* Brand Section */}
          <div className="lg:col-span-2">

            {/* Animated Signature */}
            <button
              ref={signatureRef}
              type="button"
              onClick={handleNameClick}
              aria-label="Animate Atik Hassan signature"
              className="signature-name group relative mb-6 inline-block border-0 bg-transparent p-2 text-left"
            >

              {/* Animated Stars */}
              <span className="signature-stars" aria-hidden="true">

                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className={`signature-star signature-star-${i + 1}`}
                  >
                    {i % 2 === 0 ? "✦" : "✧"}
                  </span>
                ))}

              </span>

              {/* Extra Sparkles */}
              <span className="signature-spark signature-spark-one">
                ✦
              </span>

              <span className="signature-spark signature-spark-two">
                ✧
              </span>

              <span className="signature-spark signature-spark-three">
                ✦
              </span>

              <span className="signature-spark signature-spark-four">
                ✧
              </span>

              {/* Name */}
              <span className="signature-text">
                ATIK HASSAN
                <span className="signature-dot">.</span>
              </span>

              {/* Light Sweep */}
              <span
                className="signature-light-sweep"
                aria-hidden="true"
              />

            </button>

            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400">
              MERN STACK DEVELOPER
            </p>

            <p className="max-w-md text-sm leading-7 text-slate-600 dark:text-slate-400">
              Building modern, responsive, and user-focused web experiences.
              Passionate about turning creative ideas into meaningful digital
              products through clean code and thoughtful design.
            </p>

            {/* Availability */}
            <div className="mt-7 inline-flex items-center gap-3 rounded-full border border-emerald-600/25 bg-emerald-500/10 px-4 py-2 dark:border-emerald-400/20 dark:bg-emerald-400/[0.06]">

              <span className="relative flex h-2.5 w-2.5">

                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />

                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />

              </span>

              <span className="text-xs font-medium tracking-wide text-emerald-700 dark:text-emerald-300">
                Available for opportunities
              </span>

            </div>

          </div>

          {/* Navigation */}
          <div>

            <h3 className="mb-7 text-sm font-bold uppercase tracking-[0.2em] text-slate-900 dark:text-white">
              Explore
            </h3>

            <ul className="space-y-4">

              {NAVIGATION_LINKS.map((link) => (
                <li key={link.id}>

                  <button
                    type="button"
                    onClick={() => handleNavigation(link.id)}
                    className="group flex items-center gap-2 text-sm text-slate-600 transition-colors duration-300 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                  >
                    <span className="h-px w-0 bg-blue-400 transition-all duration-300 group-hover:w-4" />

                    {link.label}
                  </button>

                </li>
              ))}

            </ul>

          </div>

          {/* Connect Section */}
          <div>

            <h3 className="mb-7 text-sm font-bold uppercase tracking-[0.2em] text-slate-900 dark:text-white">
              Connect
            </h3>

            <p className="mb-6 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Have a project in mind? Let&apos;s connect and create something
              meaningful together.
            </p>

            {/* Email */}
            <a
              href={`mailto:${EMAIL}`}
              className="group mb-7 inline-flex items-center gap-2 break-all text-sm text-blue-600 transition-colors duration-300 hover:text-slate-900 dark:text-blue-300 dark:hover:text-white"
            >
              {EMAIL}

              <span className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">
                ↗
              </span>

            </a>

            {/* Social Media Icons */}
            <div className="flex flex-wrap items-center gap-3">

              {SOCIAL_LINKS.map(({ label, url, Icon }) => (

                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="group flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-all duration-500 hover:-translate-y-1.5 hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-600 hover:shadow-[0_0_20px_rgba(22,139,255,0.2)] dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:border-blue-400/50 dark:hover:bg-blue-500/10 dark:hover:text-blue-300"
                >

                  <Icon className="h-5 w-5 transition-transform duration-500 group-hover:scale-125" />

                </a>

              ))}

            </div>

          </div>

        </div>

        {/* Divider */}
        <div className="my-14 h-px w-full bg-gradient-to-r from-transparent via-blue-500/30 to-transparent dark:via-blue-400/30" />

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">

          <p className="text-xs leading-6 text-slate-500">

            {/* © {new Date().getFullYear()}{" "} */}

            <span className="font-semibold text-slate-700 dark:text-slate-300">
             © ATIK HASSAN
            </span>

            . All rights reserved 2026 .

          </p>

          <p className="text-xs tracking-wide text-slate-500">

            Designed with{" "}

            <span className="text-blue-600 dark:text-blue-400">
              creativity
            </span>

            {" "}and built with{" "}

            <span className="text-blue-600 dark:text-blue-400">
              passion
            </span>.

          </p>

          {/* Back To Top */}
          <button
            type="button"
            onClick={handleBackToTop}
            aria-label="Back to top"
            className="group flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:border-blue-400/50 dark:hover:bg-blue-500/10 dark:hover:text-blue-300"
          >

            <span className="text-xl transition-transform duration-300 group-hover:-translate-y-1">
              ↑
            </span>

          </button>

        </div>

      </div>

    </footer>
  );
}
