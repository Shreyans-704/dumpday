"use client";

import { useState } from "react";
import CollageEditor from "../components/CollageEditor";
import FeedbackForm from "../components/FeedbackForm";
import Reveal from "../components/Reveal";
import { LAYOUTS } from "../lib/layouts";

const EXAMPLES = [
  { name: "Birthday", layout: "scrapbook", img: "/wix/examples/birthday.jpg", blurb: "Cake, candles, and the whole crew." },
  { name: "Trip", layout: "film-strip", img: "/wix/examples/trip.jpg", blurb: "Every stop, one frame." },
  { name: "College", layout: "dump-wall", img: "/wix/examples/college.jpg", blurb: "Fest, friends, and 3 a.m. maggi." },
  { name: "Couple", layout: "heart", img: "/wix/examples/couple.jpg", blurb: "Your favourite person, all in one." },
  { name: "Month Dump", layout: "mosaic-50", img: "/wix/examples/month-dump.jpg", blurb: "The whole month, no filter needed." },
];

const COMMUNITY = [
  { name: "Birthday dump", layout: "scrapbook", img: "/wix/examples/birthday.jpg", tag: "Scrapbook Chaos" },
  { name: "Trip dump", layout: "film-strip", img: "/wix/examples/trip.jpg", tag: "Film Strip" },
  { name: "College days", layout: "dump-wall", img: "/wix/examples/college.jpg", tag: "Photo Dump Wall" },
  { name: "Couple dump", layout: "heart", img: "/wix/examples/couple.jpg", tag: "Heart Shape" },
  { name: "Month dump", layout: "mosaic-50", img: "/wix/examples/month-dump.jpg", tag: "50-Photo Mosaic" },
  { name: "Travel mosaic", layout: "mosaic-50", img: "/wix/portfolio/travel-memory-mosaic.jpg", tag: "50-Photo Mosaic" },
];

const STEPS = [
  { n: "1", title: "Upload photos", text: "Drop up to 25 shots free, up to 100 on Pro. They stay on your device." },
  { n: "2", title: "Pick a layout", text: "Choose from 12 pro templates made for Gen Z." },
  { n: "3", title: "Export and post", text: "High-quality export ready for your feed instantly." },
];

export default function Home() {
  const [layoutId, setLayoutId] = useState("clean-grid");
  const [exampleRequest, setExampleRequest] = useState<{ layoutId: string; nonce: number } | null>(null);

  function pickLayout(id: string) {
    setLayoutId(id);
    document.getElementById("editor")?.scrollIntoView({ behavior: "smooth" });
  }

  /** Tap a live example: open the editor with that occasion's layout applied.
   *  The editor loads sample photos if it is empty, otherwise it restyles
   *  the photos already there. */
  function applyExample(layoutId: string) {
    setLayoutId(layoutId);
    setExampleRequest({ layoutId, nonce: Date.now() });
    document.getElementById("editor")?.scrollIntoView({ behavior: "smooth" });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "DumpDay",
    url: "https://dumpday.app",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web browser",
    description:
      "Free photo dump collage maker for Gen Z. Upload 10, 25, 50 or 100 photos and get a share-ready collage in seconds. No signup, no app. Your photos never leave your device.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
      description: "Free up to 25 photos. Pro Rs 99/month or Rs 499/year for up to 100 photos.",
    },
    featureList: [
      "100-photo collage",
      "12 collage layouts",
      "Month dump collage",
      "Birthday collage maker",
      "PNG export",
      "No signup",
    ],
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* HERO — darkened gradient fixes the Wix white-on-pink contrast problem */}
      <section className="hero-gradient overflow-hidden text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-16 sm:pt-24 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="inline-block rounded-full bg-black/30 px-4 py-1.5 text-xs font-bold tracking-wide">
              NO SIGNUP • NO APP • PHOTOS NEVER LEAVE YOUR DEVICE
            </p>
            <h1 className="mt-5 max-w-2xl text-5xl font-black leading-[1.02] tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] sm:text-7xl">
              100 photos.
              <br />
              One collage.
            </h1>
            <p className="mt-4 max-w-xl text-lg font-medium text-white/95 drop-shadow-[0_1px_8px_rgba(0,0,0,0.4)]">
              Made for your camera roll. Upload your dump, pick a vibe, and get a collage you actually
              want to share — in under 30 seconds, straight from the browser.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#editor" className="rounded-full bg-white px-8 py-3.5 text-sm font-black text-zinc-900 shadow-lg transition hover:bg-zinc-100">
                MAKE MY COLLAGE
              </a>
              <a href="#layouts" className="rounded-full border-2 border-white/80 px-8 py-3.5 text-sm font-black text-white transition hover:bg-white/10">
                Browse 12 layouts
              </a>
            </div>
          </div>
          <div
            className="parallax overflow-hidden rounded-[2rem] shadow-2xl ring-4 ring-white/25"
            style={{ ["--par" as string]: "-0.08" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/wix/hero-collage.jpg"
              alt="100-photo dump collage made with DumpDay — free photo dump collage maker"
              className="drift-img aspect-square w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* EDITOR */}
      <section id="editor" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <Reveal>
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Make your photo dump collage</h2>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            This is the real thing, not a mockup. Upload photos, shuffle, drag to swap, export HD.
          </p>
        </Reveal>
        <div className="mt-6">
          <CollageEditor layoutId={layoutId} setLayoutId={setLayoutId} exampleRequest={exampleRequest} />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <Reveal>
          <p className="text-sm font-black tracking-widest text-fuchsia-600">HOW IT WORKS</p>
          <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Three steps to your best dump.</h2>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 90}>
              <div className="h-full rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <span className="dumpday-gradient flex h-11 w-11 items-center justify-center rounded-full text-lg font-black text-white">{s.n}</span>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* LAYOUT LIBRARY */}
      <section id="layouts" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14">
        <Reveal>
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl">The Layout Library — 12 photo dump collage layouts</h2>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">Tap a layout — it loads straight into the editor above.</p>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {LAYOUTS.map((l, i) => (
            <Reveal key={l.id} delay={(i % 4) * 70} className="h-full">
              <button
                onClick={() => pickLayout(l.id)}
                className={`h-full w-full overflow-hidden rounded-3xl border text-left transition hover:-translate-y-0.5 hover:shadow-lg ${
                  layoutId === l.id
                    ? "dumpday-gradient border-transparent text-white"
                    : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                }`}
              >
                <span className="block overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.img} alt={`${l.name} photo dump collage layout`} loading="lazy" className="drift-img h-28 w-full object-cover" />
                </span>
                <span className="block p-4 pt-3">
                  <span className="block font-bold">{l.name}</span>
                  <span className={`mt-1 block text-sm ${layoutId === l.id ? "text-white/85" : "text-zinc-500"}`}>
                    {l.blurb}
                    {l.pro ? " • Pro" : ""}
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* LIVE EXAMPLES */}
      <section id="examples" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14">
        <Reveal>
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Live examples — birthday, trip and month dump collages</h2>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">A theme for every dump. Tap one — it opens in the editor.</p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EXAMPLES.map((e, i) => {
            const layout = LAYOUTS.find((l) => l.id === e.layout);
            return (
              <Reveal key={e.name} delay={(i % 3) * 90}>
                <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="parallax overflow-hidden" style={{ ["--par" as string]: "-0.03" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={e.img} alt={`${e.name} photo dump collage example made with DumpDay`} loading="lazy" className="drift-img aspect-[4/3] w-full object-cover" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold">{e.name}</h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">{e.blurb}</p>
                    <p className="mt-1 text-xs font-bold text-fuchsia-600">
                      {layout ? `${layout.name} layout` : ""}
                    </p>
                    <button onClick={() => applyExample(e.layout)} className="mt-3 text-sm font-bold text-fuchsia-600">
                      Try this style →
                    </button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ABOUT */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <Reveal>
          <div className="grid items-center gap-6 rounded-3xl bg-zinc-100 p-8 dark:bg-zinc-900 md:grid-cols-[0.9fr_1.1fr]">
            <div className="parallax overflow-hidden rounded-2xl" style={{ ["--par" as string]: "-0.03" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/wix/about-image.webp" alt="Photo dump collage made with DumpDay" loading="lazy" className="drift-img aspect-[4/3] w-full object-cover" />
            </div>
            <div>
              <h2 className="text-3xl font-black tracking-tight">Made for your camera roll</h2>
              <p className="mt-3 leading-relaxed text-zinc-700 dark:text-zinc-300">
                DumpDay is a browser-based tool for building a &apos;photo dump&apos; collage in
                under a minute. Upload your photos, pick one of 12 layouts, and share a single
                image that tells the story of the day. Built for birthdays, trips, college days,
                couples and monthly recaps.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* PRICING */}
      <section id="pricing" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14">
        <Reveal>
          <p className="text-sm font-black tracking-widest text-fuchsia-600">PRICING</p>
          <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Three ways to dump</h2>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">Pay by UPI. No company, no card needed for the free plan.</p>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Reveal>
            <div className="h-full rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="font-bold">Free forever</h3>
              <p className="mt-2 text-4xl font-black">Rs 0</p>
              <ul className="mt-4 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                <li>✓ Up to 25 photos</li>
                <li>✓ Core layouts</li>
                <li>✓ Good quality export</li>
                <li>✓ Small watermark</li>
                <li>✓ 6 starter templates</li>
              </ul>
              <a href="#editor" className="mt-6 block rounded-full border border-zinc-300 py-3 text-center text-sm font-bold dark:border-zinc-700">Start Free</a>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="dumpday-gradient h-full rounded-3xl p-6 text-white shadow-lg">
              <h3 className="font-bold">Single Unlock</h3>
              <p className="mt-2 text-4xl font-black">Rs 29–49</p>
              <p className="text-sm text-white/85">Per collage or pack</p>
              <ul className="mt-4 space-y-2 text-sm text-white/90">
                <li>✓ HD export</li>
                <li>✓ No watermark</li>
                <li>✓ One-time purchase</li>
                <li>✓ Premium template used</li>
              </ul>
              <a href="#editor" className="mt-6 block rounded-full bg-white py-3 text-center text-sm font-bold text-zinc-900">Unlock HD</a>
            </div>
          </Reveal>
          <Reveal delay={180}>
            <div className="h-full rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="font-bold">Pro</h3>
              <p className="mt-2 text-4xl font-black">Rs 99<span className="text-lg font-bold">/month</span></p>
              <p className="text-sm text-zinc-500">or Rs 499/year</p>
              <ul className="mt-4 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                <li>✓ Up to 100 photos</li>
                <li>✓ Unlimited exports</li>
                <li>✓ Full HD / Print quality</li>
                <li>✓ No watermark</li>
                <li>✓ All premium templates</li>
                <li>✓ Sticker packs</li>
                <li>✓ Seasonal drops first</li>
              </ul>
              <a href="#editor" className="mt-6 block rounded-full border border-zinc-300 py-3 text-center text-sm font-bold dark:border-zinc-700">Go Pro</a>
            </div>
          </Reveal>
        </div>
        <p className="mt-4 text-sm text-zinc-500">Payments by UPI via Razorpay — coming soon. No checkout is live yet.</p>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <Reveal>
          <div className="hero-gradient rounded-3xl p-8 text-center text-white sm:p-12">
            <h2 className="text-3xl font-black drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]">Your collage is waiting</h2>
            <p className="mx-auto mt-2 max-w-md font-medium text-white/95">No sign-up, no app. Start your collage in seconds. Your photos never leave your device.</p>
            <a href="#editor" className="mt-6 inline-block rounded-full bg-white px-8 py-3.5 text-sm font-black text-zinc-900">Make my collage</a>
          </div>
        </Reveal>
      </section>

      {/* COMMUNITY / UGC placeholder */}
      <section id="gallery" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14">
        <Reveal>
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Made by the community</h2>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Real dumps made with DumpDay — birthdays, trips, college days and month recaps. Tap one and make yours in the same style.
          </p>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {COMMUNITY.map((c, i) => (
            <Reveal key={c.name} delay={(i % 3) * 70} className="h-full">
              <button
                onClick={() => applyExample(c.layout)}
                className="group block h-full w-full overflow-hidden rounded-3xl border border-zinc-200 bg-white text-left transition hover:-translate-y-0.5 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
              >
                <span className="block overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.img} alt={`${c.name} collage made with DumpDay`} loading="lazy" className="aspect-[4/3] w-full object-cover transition group-hover:scale-105" />
                </span>
                <span className="block p-4 pt-3">
                  <span className="block font-bold">{c.name}</span>
                  <span className="mt-1 block text-sm text-zinc-500">{c.tag} layout · Tap to make yours →</span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
        <a href="#feedback" className="dumpday-gradient mt-6 inline-block rounded-full px-7 py-3 text-sm font-bold text-white">
          Submit your collage
        </a>
      </section>

      {/* FEEDBACK */}
      <section id="feedback" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14">
        <Reveal>
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Tell us what to build</h2>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">Template requests, bugs and ideas. No login needed.</p>
        </Reveal>
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <FeedbackForm />
          <div className="parallax overflow-hidden rounded-3xl" style={{ ["--par" as string]: "-0.03" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/wix/feedback-image.webp" alt="DumpDay feedback" loading="lazy" className="drift-img aspect-[4/3] w-full object-cover" />
          </div>
        </div>
      </section>
    </div>
  );
}
