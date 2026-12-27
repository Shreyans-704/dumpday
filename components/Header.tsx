"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Header() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("dumpday-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = saved ? saved === "dark" : prefersDark;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("dumpday-theme", next ? "dark" : "light");
  }

  return (
    <header className="sticky top-0 z-40 border-b-[1.5px] border-[#e7dcf7] bg-white/85 backdrop-blur dark:border-[#3d2760] dark:bg-[#170d26]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <a href="/" className="flex items-center gap-2">
          <img src="/logo.png" alt="DumpDay logo" className="h-9 w-9 rounded-xl object-cover" />
          <span className="font-display text-[1.9rem] font-bold leading-none">DumpDay <span className="dumpday-gradient-text">✦</span></span>
        </a>
        <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
          <a href="/#editor" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Make a collage</a>
          <Link href="/wrap-2026" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">2026 Wrap</Link>
          <a href="/#layouts" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Layouts</a>
          <a href="/#examples" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Examples</a>
          <a href="/portfolio" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Portfolio</a>
          <a href="/#pricing" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Pricing</a>
          <a href="/#gallery" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Community</a>
        </nav>
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label="Toggle dark mode"
            className="flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-[#e7dcf7] bg-white text-lg dark:border-[#3d2760] dark:bg-[#241638]"
          >
            {dark ? "☀️" : "🌙"}
          </button>
          <Link href="/wrap-2026" className="dumpday-gradient rounded-full px-4 py-2.5 text-sm font-extrabold text-white shadow-[0_6px_16px_rgba(255,77,141,0.35)] transition hover:opacity-90 sm:px-5">
            2026 Wrap
          </Link>
          <a href="/#editor" className="hidden rounded-full border-[1.5px] border-[#e7dcf7] bg-white px-5 py-2.5 text-sm font-extrabold transition hover:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638] lg:block">
            Make my collage
          </a>
        </div>
      </div>
    </header>
  );
}
