
"use client";

import { useEffect, useRef, useState } from "react";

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

// ============================================================
// INDIVIDUAL CHARACTER PARTICLE BREAK-APART (hover)
// Each character responds independently: on hover it breaks into
// tiny particles that scatter outward, then reconstructs smoothly
// when the pointer leaves.
// ============================================================

const CHAR_FX = {
  pad: 18,
  maxParticles: 42,
  outMs: 320,
  backMs: 420,
};

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function sampleCharParticles(charEl, hostEl, canvas) {
  const charRect = charEl.getBoundingClientRect();
  const hostRect = hostEl.getBoundingClientRect();
  const width = Math.max(1, Math.round(charRect.width));
  const height = Math.max(1, Math.round(charRect.height));
  const left = Math.round(charRect.left - hostRect.left);
  const top = Math.round(charRect.top - hostRect.top);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pad = CHAR_FX.pad;
  const cssW = width + pad * 2;
  const cssH = height + pad * 2;

  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.style.left = `${left - pad}px`;
  canvas.style.top = `${top - pad}px`;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Sample glyph pixels for this single character.
  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.round(width * dpr));
  off.height = Math.max(1, Math.round(height * dpr));
  const offCtx = off.getContext("2d", { willReadFrequently: true });
  if (!offCtx) return null;
  offCtx.scale(dpr, dpr);

  const styles = window.getComputedStyle(charEl);
  const fontSize = parseFloat(styles.fontSize) || 32;
  offCtx.font = `${styles.fontStyle} ${styles.fontWeight} ${fontSize}px ${styles.fontFamily}`;
  offCtx.textBaseline = "middle";
  offCtx.textAlign = "center";

  // Use the signature gradient colors.
  const gradient = offCtx.createLinearGradient(0, 0, width, height);
  if (document.documentElement.classList.contains("dark")) {
    gradient.addColorStop(0, "#8DE7FF");
    gradient.addColorStop(0.5, "#168BFF");
    gradient.addColorStop(1, "#8DE7FF");
  } else {
    gradient.addColorStop(0, "#0ea5e9");
    gradient.addColorStop(0.5, "#2563eb");
    gradient.addColorStop(1, "#4f46e5");
  }
  offCtx.fillStyle = gradient;
  offCtx.fillText((charEl.textContent || "").trim(), width / 2, height / 2);

  const pixels = offCtx.getImageData(0, 0, off.width, off.height).data;
  const step = Math.max(2, Math.round(2 * dpr));
  const points = [];
  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const idx = (y * off.width + x) * 4;
      const alpha = pixels[idx + 3];
      if (alpha > 60) {
        points.push({
          x: x / dpr + pad,
          y: y / dpr + pad,
          a: alpha / 255,
        });
      }
    }
  }

  if (!points.length) return null;

  const count = Math.min(points.length, CHAR_FX.maxParticles);
  const stride = points.length / count;
  const cx = width / 2 + pad;
  const cy = height / 2 + pad;
  const particles = [];
  for (let i = 0; i < count; i += 1) {
    const p = points[Math.floor(i * stride)];
    const dx = p.x - cx;
    const dy = p.y - cy;
    const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.9;
    const dist = 8 + Math.random() * 18 + Math.hypot(dx, dy) * 0.35;
    particles.push({
      ox: p.x,
      oy: p.y,
      x: p.x,
      y: p.y,
      tx: p.x + Math.cos(angle) * dist,
      ty: p.y + Math.sin(angle) * dist,
      size: 0.8 + Math.random() * 1.5,
      alpha: 0.45 + p.a * 0.55,
      cyan: Math.random() > 0.4,
    });
  }

  return { ctx, cssW, cssH, particles };
}

function drawCharParticles(fx, progress, mode) {
  const { ctx, cssW, cssH, particles } = fx;
  ctx.clearRect(0, 0, cssW, cssH);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const t = mode === "out" ? easeOutCubic(progress) : easeInOutCubic(progress);

  for (let i = 0; i < particles.length; i += 1) {
    const p = particles[i];
    let x;
    let y;
    let a;
    if (mode === "out") {
      x = p.ox + (p.tx - p.ox) * t;
      y = p.oy + (p.ty - p.oy) * t;
      a = p.alpha * (1 - t * 0.15);
    } else {
      const from = fx.from[i];
      x = from.x + (p.ox - from.x) * t;
      y = from.y + (p.oy - from.y) * t;
      a = from.a * (1 - t);
      // blend alpha toward original
      a = from.a + (p.alpha - from.a) * t * 0.2 + from.a * (1 - t) * 0.2;
      a = Math.max(0, from.a * (1 - t));
    }
    p.cx = x;
    p.cy = y;
    p.ca = a;
    if (a <= 0.02) continue;
    const color = p.cyan ? "141,231,255" : "22,139,255";
    ctx.fillStyle = `rgba(${color},${a})`;
    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(${color},${a * 0.25})`;
    ctx.beginPath();
    ctx.arc(x, y, p.size * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

const SIGNATURE_NAME = "ATIK HASSAN";

export default function Footer() {
  const signatureRef = useRef(null);
  const signatureTextRef = useRef(null);
  const charFxRef = useRef(new Map());
  const [hoveredChar, setHoveredChar] = useState(null);

  // Cleanup any in-flight character particle animations.
  useEffect(() => {
    const map = charFxRef.current;
    return () => {
      for (const fx of map.values()) {
        cancelAnimationFrame(fx.raf);
        if (fx.canvas) fx.canvas.remove();
        if (fx.charEl) fx.charEl.style.opacity = "";
      }
      map.clear();
    };
  }, []);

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

  const stopCharFx = (key, restore = true) => {
    const fx = charFxRef.current.get(key);
    if (!fx) return;
    cancelAnimationFrame(fx.raf);
    if (fx.canvas) fx.canvas.remove();
    if (restore && fx.charEl) fx.charEl.style.opacity = "";
    charFxRef.current.delete(key);
  };

  const animateCharFx = (key) => {
    const fx = charFxRef.current.get(key);
    if (!fx) return;

    const frame = (now) => {
      const current = charFxRef.current.get(key);
      if (!current || current !== fx) return;

      const duration = fx.mode === "out" ? CHAR_FX.outMs : CHAR_FX.backMs;
      const t = Math.min(1, (now - fx.startedAt) / duration);
      drawCharParticles(fx, t, fx.mode);

      if (t < 1) {
        fx.raf = requestAnimationFrame(frame);
        return;
      }

      if (fx.mode === "out") {
        // Hold the scattered state while hovered (no loop needed).
        return;
      }

      // Reconstructed.
      stopCharFx(key, true);
      setHoveredChar((prev) => (prev === key ? null : prev));
    };

    cancelAnimationFrame(fx.raf);
    fx.raf = requestAnimationFrame(frame);
  };

  const handleCharEnter = (key, charEl) => {
    if (prefersReducedMotion()) return;
    const host = signatureTextRef.current;
    if (!host || !charEl) return;

    const existing = charFxRef.current.get(key);
    if (existing && existing.mode === "out") return;
    if (existing) stopCharFx(key, false);

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.position = "absolute";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "6";
    host.appendChild(canvas);

    const setup = sampleCharParticles(charEl, host, canvas);
    if (!setup) {
      canvas.remove();
      charEl.style.opacity = "";
      return;
    }

    charEl.style.opacity = "0";
    const fx = {
      ...setup,
      canvas,
      charEl,
      mode: "out",
      startedAt: performance.now(),
      raf: 0,
      from: [],
    };
    charFxRef.current.set(key, fx);
    setHoveredChar(key);
    animateCharFx(key);
  };

  const handleCharLeave = (key) => {
    const fx = charFxRef.current.get(key);
    if (!fx || fx.mode === "back") return;
    fx.from = fx.particles.map((p) => ({
      x: p.cx ?? p.tx,
      y: p.cy ?? p.ty,
      a: p.ca ?? p.alpha,
    }));
    fx.mode = "back";
    fx.startedAt = performance.now();
    animateCharFx(key);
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
              <span ref={signatureTextRef} className="signature-text">
                {Array.from(SIGNATURE_NAME).map((char, index) => {
                  if (char === " ") {
                    return (
                      <span key={`space-${index}`} className="signature-char-space" aria-hidden="true">
                        {"\u00A0"}
                      </span>
                    );
                  }

                  const key = `sig-${index}-${char}`;
                  return (
                    <span
                      key={key}
                      className={`signature-char${hoveredChar === key ? " is-shattering" : ""}`}
                      onMouseEnter={(e) => handleCharEnter(key, e.currentTarget)}
                      onMouseLeave={() => handleCharLeave(key)}
                      onFocus={(e) => handleCharEnter(key, e.currentTarget)}
                      onBlur={() => handleCharLeave(key)}
                      tabIndex={-1}
                    >
                      {char}
                    </span>
                  );
                })}
                <span className="signature-dot">.</span>
              </span>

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
