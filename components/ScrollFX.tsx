"use client";

import { useEffect } from "react";

/**
 * Writes the current scroll position (px, unitless) to `--sy` on <html>,
 * throttled with requestAnimationFrame. Elements with the `.parallax` class
 * shift by `calc(var(--sy) * var(--par) * 1px)` — a gentle scroll-linked
 * drift that lags behind the scroll. Disabled under
 * prefers-reduced-motion via CSS. Renders nothing.
 */
export default function ScrollFX() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let ticking = false;
    const update = () => {
      ticking = false;
      document.documentElement.style.setProperty("--sy", String(window.scrollY));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
