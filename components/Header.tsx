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
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-[var(--background)]/90 backdrop-blur dark:border-zinc-800">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <a href="/" className="flex items-center gap-2">
          <img src="/logo.png" alt="DumpDay logo" className="h-9 w-9 rounded-xl object-cover" />
          <span className="text-xl font-black tracking-tight">DumpDay</span>
        </a>
        <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
          <a href="/#editor" className="hover:text-fuchsia-600">Make a collage</a>
          <Link href="/wrap-2026" className="hover:text-fuchsia-600">2026 Wrap</Link>
          <a href="/#layouts" className="hover:text-fuchsia-600">Layouts</a>
          <a href="/#examples" className="hover:text-fuchsia-600">Examples</a>
          <a href="/portfolio" className="hover:text-fuchsia-600">Portfolio</a>
          <a href="/#pricing" className="hover:text-fuchsia-600">Pricing</a>
          <a href="/#gallery" className="hover:text-fuchsia-600">Community</a>
        </nav>
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label="Toggle dark mode"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 text-lg dark:border-zinc-700"
          >
            {dark ? "☀️" : "🌙"}
          </button>
          <Link href="/wrap-2026" className="dumpday-gradient rounded-full px-4 py-2.5 text-sm font-bold text-white sm:px-5">
            2026 Wrap
          </Link>
          <a href="/#editor" className="hidden rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-bold dark:border-zinc-700 lg:block">
            Make my collage
          </a>
        </div>
      </div>
    </header>
  );
}
