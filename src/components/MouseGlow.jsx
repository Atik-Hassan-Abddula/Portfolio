"use client";

import { useEffect, useRef } from "react";

/**
 * Global mouse-following glow (decorative).
 * - Single fixed radial glow that follows the pointer smoothly.
 * - pointer-events: none; never blocks interaction.
 * - Disabled for touch-only pointers and prefers-reduced-motion.
 */
const COLORS = [
  [22, 139, 255],  // Electric Blue
  [34, 211, 238],  // Cyan
  [139, 92, 246],  // Violet
];

const LERP = 0.12;
const SIZE = 420;

function lerpColor(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function colorAt(phase) {
  const n = COLORS.length;
  const p = ((phase % n) + n) % n;
  const i = Math.floor(p);
  const next = (i + 1) % n;
  return lerpColor(COLORS[i], COLORS[next], p - i);
}

export default function MouseGlow() {
  const glowRef = useRef(null);

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return undefined;

    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let enabled = finePointer.matches && !reducedMotion.matches;
    let rafId = null;
    let disposed = false;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let x = targetX;
    let y = targetY;
    let visible = false;
    let colorPhase = 0;
    let lastTime = 0;

    const apply = () => {
      const [r, g, b] = colorAt(colorPhase);
      glow.style.transform = `translate3d(${x - SIZE / 2}px, ${y - SIZE / 2}px, 0)`;
      glow.style.background = `radial-gradient(circle closest-side, rgba(${r}, ${g}, ${b}, 0.22) 0%, rgba(${r}, ${g}, ${b}, 0.12) 28%, rgba(${r}, ${g}, ${b}, 0.04) 52%, rgba(${r}, ${g}, ${b}, 0) 72%)`;
      glow.style.opacity = visible && enabled ? "1" : "0";
    };

    const stop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    };

    const tick = (now) => {
      rafId = null;
      if (disposed || !enabled) return;

      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;

      // Smooth follow (frame-rate independent).
      const ease = 1 - Math.exp(-LERP * 60 * dt);
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;

      // Slow color drift through Electric Blue -> Cyan -> Violet.
      colorPhase += dt * 0.25;

      apply();

      const settled = Math.abs(targetX - x) < 0.35 && Math.abs(targetY - y) < 0.35;
      if (settled) {
        // Cursor stopped: snap into place and keep the glow softly visible (no idle RAF).
        x = targetX;
        y = targetY;
        apply();
        stop();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!enabled || disposed) return;
      if (rafId === null) rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (event) => {
      if (!enabled || event.pointerType === "touch") return;
      targetX = event.clientX;
      targetY = event.clientY;
      visible = true;
      wake();
    };

    const onPointerLeaveWindow = (event) => {
      // Fade out when the pointer leaves the document/window.
      if (event.relatedTarget) return;
      visible = false;
      apply();
    };

    const onBlur = () => {
      visible = false;
      apply();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else if (visible) {
        wake();
      }
    };

    const syncEnabled = () => {
      enabled = finePointer.matches && !reducedMotion.matches;
      if (!enabled) {
        visible = false;
        stop();
        apply();
      } else {
        apply();
        if (visible) wake();
      }
    };

    // Initial paint (hidden until first pointer move).
    apply();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerout", onPointerLeaveWindow);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (finePointer.addEventListener) {
      finePointer.addEventListener("change", syncEnabled);
      reducedMotion.addEventListener("change", syncEnabled);
    } else {
      finePointer.addListener(syncEnabled);
      reducedMotion.addListener(syncEnabled);
    }

    return () => {
      disposed = true;
      stop();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerLeaveWindow);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (finePointer.removeEventListener) {
        finePointer.removeEventListener("change", syncEnabled);
        reducedMotion.removeEventListener("change", syncEnabled);
      } else {
        finePointer.removeListener(syncEnabled);
        reducedMotion.removeListener(syncEnabled);
      }
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: SIZE,
        height: SIZE,
        borderRadius: "50%",
        pointerEvents: "none",
        zIndex: 0,
        opacity: 0,
        willChange: "transform, opacity",
        transition: "opacity 280ms ease",
        // Decorative layer: pointer-events none, sits below nav/modals.
      }}
    />
  );
}
