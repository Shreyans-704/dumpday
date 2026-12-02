"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Reveals its children when scrolled into view (staggered slide / zoom /
 * slight tilt via CSS). Fail-safe by design:
 * - The hidden starting state only applies once JS has added `reveal-on` to
 *   <html>, so content is fully visible with JS disabled or before hydration.
 * - A timed fallback forces everything visible after 2.5s even if the
 *   IntersectionObserver never fires.
 * - `prefers-reduced-motion` disables the animation entirely (see globals.css).
 */
export default function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  /** Stagger delay in ms. */
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("reveal-on");
    const el = ref.current;
    if (!el) return;
    // Fail-safe: never leave content hidden.
    const fallback = window.setTimeout(() => setVisible(true), 2500);
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return () => window.clearTimeout(fallback);
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            io.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px 160px 0px" }
    );
    io.observe(el);
    return () => {
      window.clearTimeout(fallback);
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ ["--reveal-delay" as string]: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
