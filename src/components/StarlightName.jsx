"use client";

import { useEffect, useRef } from "react";
import { personalInfo } from "@/data/portfolioData";

// Shared starlight typography for the ATIK HASSAN name (Hero).
// Solid-color light sweep highlight (no gradient). Per-character particle disintegration on hover.
const STARLIGHT_CSS = `
.starlight-name {
  color: #168BFF; /* permanent visible fallback */
  display: inline-block;
}

.starlight-word {
  position: relative;
  z-index: 1;
  isolation: isolate;
  display: block;
  width: fit-content;
  margin-inline: auto;
}

@media (min-width: 768px) {
  .starlight-word {
    margin-left: auto;
    margin-right: 0;
  }
}

/* Bottom layer: ALWAYS visible solid Electric Blue (never transparent). */
.starlight-fill {
  display: inline-block;
  color: #168BFF;
}

.starlight-char {
  display: inline-block;
  position: relative;
  color: #168BFF;
  -webkit-text-fill-color: #168BFF;
  text-shadow:
    0 0 10px rgba(141, 231, 255, 0.18),
    0 0 24px rgba(22, 139, 255, 0.12);
  cursor: default;
  outline: none;
  transition: opacity 120ms ease;
  will-change: opacity;
}

/* Top overlay: solid-color highlight sweep only (no gradient). */
.starlight-fill-gradient {
  position: absolute;
  inset: 0;
  display: inline-block;
  pointer-events: none;
  color: #8DE7FF;
  -webkit-text-fill-color: #8DE7FF;
  /* Hidden by default; the sweep animation reveals a moving window. */
  clip-path: inset(0 100% 0 0%);
  -webkit-clip-path: inset(0 100% 0 0%);
}

.starlight-fill-gradient .starlight-char {
  pointer-events: none;
  color: #8DE7FF;
  -webkit-text-fill-color: #8DE7FF;
  text-shadow:
    0 0 10px rgba(141, 231, 255, 0.55),
    0 0 24px rgba(22, 139, 255, 0.35);
}

.starlight-name.starlight-sweep-on .starlight-fill-gradient {
  animation: starlight-sweep 5s linear infinite;
}

@keyframes starlight-sweep {
  /* Start at far LEFT edge */
  0% {
    clip-path: inset(0 78% 0 0%);
    -webkit-clip-path: inset(0 78% 0 0%);
  }
  /* Move LEFT -> RIGHT and fully exit at far RIGHT edge */
  30% {
    clip-path: inset(0 -22% 0 100%);
    -webkit-clip-path: inset(0 -22% 0 100%);
  }
  /* Pause (normal appearance) then restart from LEFT on next loop */
  100% {
    clip-path: inset(0 -22% 0 100%);
    -webkit-clip-path: inset(0 -22% 0 100%);
  }
}

html:not(.dark) .starlight-char {
  text-shadow:
    0 0 8px rgba(22, 139, 255, 0.12),
    0 1px 0 rgba(255, 255, 255, 0.2);
}

.starlight-sparkle {
  position: absolute;
  z-index: 2;
  width: var(--sparkle-size, 10px);
  height: var(--sparkle-size, 10px);
  background: radial-gradient(
    circle at 50% 50%,
    #eafcff 0%,
    #bdefff 22%,
    #8de7ff 45%,
    rgba(22, 139, 255, 0.85) 66%,
    rgba(82, 107, 255, 0.5) 80%,
    transparent 88%
  );
  clip-path: polygon(
    50% 0%,
    58% 42%,
    100% 50%,
    58% 58%,
    50% 100%,
    42% 58%,
    0% 50%,
    42% 42%
  );
  filter:
    drop-shadow(0 0 4px rgba(214, 247, 255, 0.9))
    drop-shadow(0 0 12px rgba(22, 139, 255, 0.85));
  opacity: 0;
  animation: starlight-twinkle var(--sparkle-duration, 7s) ease-in-out infinite;
  animation-delay: var(--sparkle-delay, 0s);
  pointer-events: none;
}

@keyframes starlight-twinkle {
  0%,
  100% {
    opacity: var(--sparkle-rest, 0.16);
    transform: scale(0.55) rotate(0deg);
  }
  7% {
    opacity: 0.95;
    transform: scale(0.9) rotate(25deg);
  }
  13% {
    opacity: 1;
    transform: scale(1.08) rotate(45deg);
  }
  22% {
    opacity: 0.55;
    transform: scale(0.85) rotate(70deg);
  }
  27% {
    opacity: 0.95;
    transform: scale(1.02) rotate(90deg);
  }
  38% {
    opacity: 0.22;
    transform: scale(0.55) rotate(120deg);
  }
}

.starlight-char-space {
  display: inline-block;
  width: 0.28em;
}

.starlight-fx-layer {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .starlight-sparkle {
    animation: none;
    opacity: 0;
  }

  .starlight-name {
    animation: none !important;
    transition: none !important;
  }

  .starlight-fill-gradient {
    animation: none !important;
    clip-path: inset(0 100% 0 0%) !important;
    -webkit-clip-path: inset(0 100% 0 0%) !important;
  }
}
`;

const SPARKLES = [
  { className: "left-[2%] top-[-20px]", size: "13px", delay: "-1.4s", duration: "6.5s" },
  { className: "right-[-22px] top-[2%]", size: "9px", delay: "-3.1s", duration: "7.5s" },
  { className: "right-[3%] bottom-[-22px]", size: "15px", delay: "-4.8s", duration: "8.5s" },
  { className: "left-[-20px] bottom-[16%]", size: "8px", delay: "-0.7s", duration: "7s" },
];

const FX = { pad: 20, maxParticles: 44, outMs: 320, backMs: 420 };

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

function sampleCharParticles(charEl, hostEl, canvas) {
  const charRect = charEl.getBoundingClientRect();
  const hostRect = hostEl.getBoundingClientRect();
  const width = Math.max(1, Math.round(charRect.width));
  const height = Math.max(1, Math.round(charRect.height));
  const left = Math.round(charRect.left - hostRect.left);
  const top = Math.round(charRect.top - hostRect.top);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pad = FX.pad;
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
  const g = offCtx.createLinearGradient(0, 0, width, height);
  if (document.documentElement.classList.contains("dark")) {
    g.addColorStop(0, "#8DE7FF"); g.addColorStop(0.5, "#168BFF"); g.addColorStop(1, "#bdefff");
  } else {
    g.addColorStop(0, "#0ea5e9"); g.addColorStop(0.5, "#2563eb"); g.addColorStop(1, "#4f46e5");
  }
  offCtx.fillStyle = g;
  offCtx.fillText((charEl.textContent || "").trim(), width / 2, height / 2);

  const pixels = offCtx.getImageData(0, 0, off.width, off.height).data;
  const step = Math.max(2, Math.round(2 * dpr));
  const points = [];
  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const idx = (y * off.width + x) * 4;
      const alpha = pixels[idx + 3];
      if (alpha > 55) points.push({ x: x / dpr + pad, y: y / dpr + pad, a: alpha / 255 });
    }
  }
  if (!points.length) return null;
  const count = Math.min(points.length, FX.maxParticles);
  const stride = points.length / count;
  const cx = width / 2 + pad;
  const cy = height / 2 + pad;
  const particles = [];
  for (let i = 0; i < count; i += 1) {
    const p = points[Math.floor(i * stride)];
    const dx = p.x - cx;
    const dy = p.y - cy;
    const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.9;
    const dist = 8 + Math.random() * 20 + Math.hypot(dx, dy) * 0.35;
    particles.push({
      ox: p.x, oy: p.y, tx: p.x + Math.cos(angle) * dist, ty: p.y + Math.sin(angle) * dist,
      size: 0.8 + Math.random() * 1.6, alpha: 0.45 + p.a * 0.55, cyan: Math.random() > 0.4,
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
    let x, y, a;
    if (mode === "out") {
      x = p.ox + (p.tx - p.ox) * t;
      y = p.oy + (p.ty - p.oy) * t;
      a = p.alpha * (1 - t * 0.12);
    } else {
      const from = fx.from[i] || { x: p.tx, y: p.ty, a: p.alpha };
      x = from.x + (p.ox - from.x) * t;
      y = from.y + (p.oy - from.y) * t;
      a = from.a * (1 - t);
    }
    p.cx = x; p.cy = y; p.ca = a;
    if (a <= 0.02) continue;
    const color = p.cyan ? "141,231,255" : "22,139,255";
    ctx.fillStyle = `rgba(${color},${a})`;
    ctx.beginPath(); ctx.arc(x, y, p.size, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(${color},${a * 0.25})`;
    ctx.beginPath(); ctx.arc(x, y, p.size * 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function CharFxWord({ word, className = "" }) {
  const hostRef = useRef(null);
  const fxMapRef = useRef(new Map());

  useEffect(() => {
    const map = fxMapRef.current;
    return () => {
      for (const fx of map.values()) {
        cancelAnimationFrame(fx.raf);
        if (fx.canvas) fx.canvas.remove();
        if (fx.charEl) fx.charEl.style.opacity = "";
        if (fx.mirrorEl) fx.mirrorEl.style.opacity = "";
        if (fx.overlayEl) fx.overlayEl.style.opacity = "";
      }
      map.clear();
    };
  }, []);

  const stopFx = (key, restore = true) => {
    const map = fxMapRef.current;
    const fx = map.get(key);
    if (!fx) return;
    cancelAnimationFrame(fx.raf);
    if (fx.canvas) fx.canvas.remove();
    if (restore) {
      if (fx.charEl) fx.charEl.style.opacity = "";
      if (fx.mirrorEl) fx.mirrorEl.style.opacity = "";
      if (fx.overlayEl) {
        const stillUsed = [...map.values()].some((other) => other !== fx && other.overlayEl === fx.overlayEl);
        if (!stillUsed) fx.overlayEl.style.opacity = "";
      }
    }
    map.delete(key);
  };

  const animate = (key) => {
    const fx = fxMapRef.current.get(key);
    if (!fx) return;
    const frame = (now) => {
      const current = fxMapRef.current.get(key);
      if (!current || current !== fx) return;
      const duration = fx.mode === "out" ? FX.outMs : FX.backMs;
      const t = Math.min(1, (now - fx.startedAt) / duration);
      drawCharParticles(fx, t, fx.mode);
      if (t < 1) { fx.raf = requestAnimationFrame(frame); return; }
      if (fx.mode === "out") return;
      stopFx(key, true);
    };
    cancelAnimationFrame(fx.raf);
    fx.raf = requestAnimationFrame(frame);
  };

  const handleEnter = (key, charEl) => {
    if (prefersReducedMotion()) return;
    const host = hostRef.current;
    if (!host || !charEl) return;
    const existing = fxMapRef.current.get(key);
    if (existing && existing.mode === "out") return;
    if (existing) stopFx(key, false);
    const mirrorEl = host.querySelector(`[data-mirror="${key}"]`);
    const overlayEl = host.querySelector(`[data-char-overlay="${key}"]`);
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.position = "absolute";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "7";
    host.appendChild(canvas);
    const setup = sampleCharParticles(charEl, host, canvas);
    if (!setup) { canvas.remove(); charEl.style.opacity = ""; if (overlayEl) overlayEl.style.opacity = ""; return; }
    charEl.style.opacity = "0";
    if (mirrorEl) mirrorEl.style.opacity = "0";
    if (overlayEl) overlayEl.style.opacity = "0";
    const fx = { ...setup, canvas, charEl, mirrorEl, overlayEl, mode: "out", startedAt: performance.now(), raf: 0, from: [] };
    fxMapRef.current.set(key, fx);
    animate(key);
  };

  const handleLeave = (key) => {
    const fx = fxMapRef.current.get(key);
    if (!fx || fx.mode === "back") return;
    fx.from = fx.particles.map((p) => ({ x: p.cx ?? p.tx, y: p.cy ?? p.ty, a: p.ca ?? p.alpha }));
    fx.mode = "back";
    fx.startedAt = performance.now();
    animate(key);
  };

  const chars = Array.from(word);

  return (
    <span ref={hostRef} className={`starlight-word ${className || ""}`} data-text={word}>
      {/* Base layer: always visible solid Electric Blue. Never transparent. */}
      <span className="starlight-fill">
        {chars.map((char, i) => {
          const key = `${word}-${i}-${char}`;
          return (
            <span
              key={key}
              data-char={key}
              className="starlight-char"
              onMouseEnter={(e) => handleEnter(key, e.currentTarget)}
              onMouseLeave={() => handleLeave(key)}
              onFocus={(e) => handleEnter(key, e.currentTarget)}
              onBlur={() => handleLeave(key)}
              tabIndex={-1}
            >
              {char}
            </span>
          );
        })}
      </span>
      {/* Overlay layer: animated gradient only. If it fails, base layer remains visible. */}
      <span className="starlight-fill starlight-fill-gradient" aria-hidden="true">
        {chars.map((char, i) => {
          const key = `${word}-${i}-${char}`;
          return (
            <span key={`${key}-g`} data-char-overlay={key} className="starlight-char">
              {char}
            </span>
          );
        })}
      </span>
    </span>
  );
}

/**
 * StarlightName — the ATIK HASSAN wordmark.
 */
const PALETTES = [
  ["#168BFF", "#8DE7FF", "#526BFF", "#8B5CF6"],
  ["#8DE7FF", "#526BFF", "#8B5CF6", "#168BFF"],
  ["#526BFF", "#8B5CF6", "#168BFF", "#8DE7FF"],
  ["#8B5CF6", "#168BFF", "#8DE7FF", "#526BFF"],
];

export default function StarlightName({
  as: Tag = "h1",
  className = "",
  wrapperClassName = "",
  id,
  sparkles = true,
}) {
  const nameRef = useRef(null);
  const nameParts = personalInfo.name.trim().split(/\s+/);
  const firstName = (nameParts[0] || "Atik").toUpperCase();
  const lastName = (nameParts.slice(1).join(" ") || "Hassan").toUpperCase();

  useEffect(() => {
    const el = nameRef.current;
    if (!el) return undefined;
    if (prefersReducedMotion()) return undefined;

    // Enable the solid-color sweep (left->right, exit, pause 3-4s, restart from left).
    el.classList.add("starlight-sweep-on");

    return () => {
      el.classList.remove("starlight-sweep-on");
    };
  }, []);

  return (
    <>
      <style>{STARLIGHT_CSS}</style>

      <div className={`relative w-fit max-w-full ${wrapperClassName}`}>
        {sparkles &&
          SPARKLES.map((sparkle) => (
            <span
              key={sparkle.className}
              aria-hidden="true"
              className={`starlight-sparkle ${sparkle.className}`}
              style={{
                "--sparkle-size": sparkle.size,
                "--sparkle-delay": sparkle.delay,
                "--sparkle-duration": sparkle.duration,
              }}
            />
          ))}

        <Tag
          ref={nameRef}
          id={id}
          aria-label={personalInfo.name}
          className={`starlight-name ${className}`}
        >
          <CharFxWord word={firstName} />
          <CharFxWord word={lastName} />
        </Tag>
      </div>
    </>
  );
}
