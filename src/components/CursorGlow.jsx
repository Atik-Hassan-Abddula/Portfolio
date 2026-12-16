"use client";

import { useEffect, useRef } from "react";

/**
 * NeonRingCursor — premium Electric Blue neon ring that replaces the native
 * arrow on fine-pointer (mouse) devices.
 *
 * - Single fixed ring element (pointer-events: none) follows the real pointer.
 * - Native cursor is hidden only while the custom cursor is active.
 * - Disabled for touch/coarse pointers and prefers-reduced-motion.
 * - Hover feedback for links/buttons/project cards/clickable elements.
 * - Cleans up listeners and animation frame on unmount.
 */

const EASE = 18;
const MOVE_COLOR_IDLE_MS = 220;
const MOVE_COLOR_DISTANCE = 70;

const CURSOR_COLORS = [
  { ring: "22, 139, 255", glow: "141, 231, 255" }, // Electric Blue
  { ring: "141, 231, 255", glow: "22, 139, 255" }, // Cyan
  { ring: "82, 107, 255", glow: "141, 231, 255" },  // Royal Blue
  { ring: "139, 92, 246", glow: "141, 231, 255" },  // Violet
];

const DEFAULT_CURSOR_COLOR = { ring: "22, 139, 255", glow: "141, 231, 255" };

function isClickableTarget(target) {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'a, button, [role="button"], input, textarea, select, summary, label, [data-cursor="pointer"]'
    )
  );
}

function isCardTarget(target) {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest(".project-card, .project-orbit-card, [data-cursor='card']"));
}

export default function CursorGlow() {
  const ringRef = useRef(null);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return undefined;

    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;

    let enabled = finePointer.matches && !reducedMotion.matches;
    let frameId = null;
    let disposed = false;
    let lastTime = 0;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let x = targetX;
    let y = targetY;
    let visible = false;
    let hoverMode = "default"; // default | pointer | card
    let moveDistance = 0;
    let lastMoveX = targetX;
    let lastMoveY = targetY;
    let moveIdleTimer = 0;

    const applyCursorColor = (color) => {
      ring.style.setProperty("--cursor-ring-rgb", color.ring);
      ring.style.setProperty("--cursor-glow-rgb", color.glow);
    };

    const resetCursorColor = () => {
      applyCursorColor(DEFAULT_CURSOR_COLOR);
    };

    const clearMoveIdleTimer = () => {
      if (moveIdleTimer) {
        window.clearTimeout(moveIdleTimer);
        moveIdleTimer = 0;
      }
    };

    const applyVisibility = () => {
      ring.style.opacity = visible && enabled ? "1" : "0";
    };

    const setEnabled = (next) => {
      enabled = next;
      root.classList.toggle("cursor-ring-ready", enabled);
      if (!enabled) {
        hoverMode = "default";
        ring.dataset.hover = "default";
        ring.dataset.hidden = "true";
        visible = false;
        clearMoveIdleTimer();
        moveDistance = 0;
        resetCursorColor();
        applyVisibility();
      } else {
        ring.dataset.hidden = "false";
      }
    };

    const stop = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
      lastTime = 0;
    };

    const render = (now) => {
      frameId = null;
      if (disposed || !enabled) return;

      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;
      const ease = 1 - Math.exp(-EASE * dt);
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;

      ring.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%)`;
      applyVisibility();

      const settled = Math.abs(targetX - x) < 0.2 && Math.abs(targetY - y) < 0.2;
      if (settled && !visible) {
        stop();
        return;
      }
      if (!settled) {
        frameId = window.requestAnimationFrame(render);
      } else {
        // Keep last position; no need to keep animating.
        lastTime = 0;
      }
    };

    const wake = () => {
      if (!enabled || disposed) return;
      if (frameId === null) frameId = window.requestAnimationFrame(render);
    };

    const updateHoverMode = (target) => {
      const next = isCardTarget(target) ? "card" : isClickableTarget(target) ? "pointer" : "default";
      if (next === hoverMode) return;
      hoverMode = next;
      ring.dataset.hover = next;
    };

    const onPointerMove = (event) => {
      if (!enabled || event.pointerType === "touch") return;
      const nextX = event.clientX;
      const nextY = event.clientY;
      const dx = nextX - lastMoveX;
      const dy = nextY - lastMoveY;
      lastMoveX = nextX;
      lastMoveY = nextY;
      moveDistance += Math.hypot(dx, dy);

      targetX = nextX;
      targetY = nextY;
      visible = true;
      ring.dataset.hidden = "false";
      updateHoverMode(event.target);

      // Color changes based on mouse movement (not hover target).
      const colorIndex = Math.floor(moveDistance / MOVE_COLOR_DISTANCE) % CURSOR_COLORS.length;
      applyCursorColor(CURSOR_COLORS[colorIndex]);
      clearMoveIdleTimer();
      moveIdleTimer = window.setTimeout(() => {
        moveIdleTimer = 0;
        resetCursorColor();
      }, MOVE_COLOR_IDLE_MS);

      wake();
    };

    const onPointerOver = (event) => {
      if (!enabled) return;
      updateHoverMode(event.target);
    };

    const onPointerLeaveWindow = (event) => {
      if (event.relatedTarget) return;
      visible = false;
      clearMoveIdleTimer();
      resetCursorColor();
      applyVisibility();
    };

    const onBlur = () => {
      visible = false;
      clearMoveIdleTimer();
      resetCursorColor();
      applyVisibility();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        visible = false;
        clearMoveIdleTimer();
        resetCursorColor();
        stop();
        applyVisibility();
      }
    };

    const onPreferenceChange = () => {
      const next = finePointer.matches && !reducedMotion.matches;
      setEnabled(next);
      if (next) wake();
    };

    setEnabled(enabled);
    ring.dataset.hover = "default";
    ring.dataset.hidden = "true";
    ring.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%)`;
    resetCursorColor();
    applyVisibility();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointerout", onPointerLeaveWindow);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (finePointer.addEventListener) {
      finePointer.addEventListener("change", onPreferenceChange);
      reducedMotion.addEventListener("change", onPreferenceChange);
    } else {
      finePointer.addListener(onPreferenceChange);
      reducedMotion.addListener(onPreferenceChange);
    }

    return () => {
      disposed = true;
      stop();
      clearMoveIdleTimer();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerover", onPointerOver, { passive: true });
      document.removeEventListener("pointerout", onPointerLeaveWindow);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (finePointer.removeEventListener) {
        finePointer.removeEventListener("change", onPreferenceChange);
        reducedMotion.removeEventListener("change", onPreferenceChange);
      } else {
        finePointer.removeListener(onPreferenceChange);
        reducedMotion.removeListener(onPreferenceChange);
      }
      root.classList.remove("cursor-ring-ready");
      ring.style.opacity = "0";
    };
  }, []);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="cursor-neon-ring"
      data-hover="default"
      data-hidden="true"
    >
      <span className="cursor-neon-ring__core" />
    </div>
  );
}
