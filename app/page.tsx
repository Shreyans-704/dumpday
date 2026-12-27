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
      {/* HERO — lilac dotted ground + Caveat gradient accent, matched to the 2026 Wrap Space style */}
      <section className="overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="sticker">NO SIGNUP • NO APP • PHOTOS NEVER LEAVE YOUR DEVICE</p>
            <h1 className="mt-4 max-w-2xl text-5xl font-extrabold leading-[1.04] tracking-[-0.02em] sm:text-7xl">
              100 photos.
              <br />
              <span className="font-display dumpday-gradient-text text-[1.22em] font-bold leading-[0.95]">One collage.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg font-medium leading-[1.55] text-[#6f5f84] dark:text-[#c3b2dd]">
              Made for your camera roll. Upload your dump, pick a vibe, and get a collage you actually
              want to share — in under 30 seconds, straight from the browser.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="fact-pill -rotate-1">Free up to 25 photos</span>
              <span className="fact-pill rotate-1">12 layouts</span>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#editor" className="dumpday-gradient rounded-full px-8 py-3.5 text-sm font-extrabold tracking-wide text-white shadow-[0_6px_16px_rgba(255,77,141,0.35)] transition hover:opacity-90">
                MAKE MY COLLAGE
              </a>
              <a href="#layouts" className="rounded-full border-[1.5px] border-[#e7dcf7] bg-white px-8 py-3.5 text-sm font-extrabold transition hover:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638]">
                Browse 12 layouts
              </a>
            </div>
          </div>
          <div
            className="parallax rotate-1 overflow-hidden rounded-[1.6rem] bg-white p-3 pb-10 shadow-[0_18px_44px_rgba(84,38,145,0.22)] dark:bg-[#241638]"
            style={{ ["--par" as string]: "-0.08" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/wix/hero-collage.jpg"
              alt="100-photo dump collage made with DumpDay — free photo dump collage maker"
              className="drift-img aspect-square w-full rounded-[1rem] object-cover"
            />
          </div>
        </div>
      </section>

      {/* EDITOR */}
      <section id="editor" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">Make your <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">photo dump</span> collage</h2>
          <p className="mt-2 text-[#6f5f84] dark:text-[#c3b2dd]">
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
          <p className="font-display text-2xl font-bold text-[#c81e63] dark:text-[#ff8fb5]">HOW IT WORKS</p>
          <h2 className="mt-1 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">Three steps to your <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">best dump.</span></h2>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 90}>
              <div className="h-full rounded-3xl border-[1.5px] border-[#e7dcf7] bg-white shadow-[0_14px_34px_rgba(84,38,145,0.10)] p-6 dark:border-[#3d2760] dark:bg-[#241638]">
                <span className="dumpday-gradient flex h-11 w-11 items-center justify-center rounded-full font-display text-2xl font-bold text-white">{s.n}</span>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-[#6f5f84] dark:text-[#c3b2dd]">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* LAYOUT LIBRARY */}
      <section id="layouts" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">The <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">Layout Library</span> — 12 photo dump collage layouts</h2>
          <p className="mt-2 text-[#6f5f84] dark:text-[#c3b2dd]">Tap a layout — it loads straight into the editor above.</p>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {LAYOUTS.map((l, i) => (
            <Reveal key={l.id} delay={(i % 4) * 70} className="h-full">
              <button
                onClick={() => pickLayout(l.id)}
                className={`h-full w-full overflow-hidden rounded-3xl border text-left transition hover:-translate-y-0.5 hover:shadow-lg ${
                  layoutId === l.id
                    ? "dumpday-gradient border-transparent text-white"
                    : "border-[#e7dcf7] bg-white dark:border-[#3d2760] dark:bg-[#241638]"
                }`}
              >
                <span className="block overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.img} alt={`${l.name} photo dump collage layout`} loading="lazy" className="drift-img h-28 w-full object-cover" />
                </span>
                <span className="block p-4 pt-3">
                  <span className="block font-bold">{l.name}</span>
                  <span className={`mt-1 block text-sm ${layoutId === l.id ? "text-white/85" : "text-[#6f5f84] dark:text-[#c3b2dd]"}`}>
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
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl"><span className="font-display dumpday-gradient-text text-[1.25em] font-bold">Live examples</span> — birthday, trip and month dump collages</h2>
          <p className="mt-2 text-[#6f5f84] dark:text-[#c3b2dd]">A theme for every dump. Tap one — it opens in the editor.</p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EXAMPLES.map((e, i) => {
            const layout = LAYOUTS.find((l) => l.id === e.layout);
            return (
              <Reveal key={e.name} delay={(i % 3) * 90}>
                <div className="overflow-hidden rounded-3xl border-[1.5px] border-[#e7dcf7] bg-white shadow-[0_14px_34px_rgba(84,38,145,0.10)] dark:border-[#3d2760] dark:bg-[#241638]">
                  <div className="parallax overflow-hidden" style={{ ["--par" as string]: "-0.03" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={e.img} alt={`${e.name} photo dump collage example made with DumpDay`} loading="lazy" className="drift-img aspect-[4/3] w-full object-cover" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold">{e.name}</h3>
                    <p className="text-sm text-[#6f5f84] dark:text-[#c3b2dd]">{e.blurb}</p>
                    <p className="mt-1 text-xs font-bold text-[#c81e63] dark:text-[#ff8fb5]">
                      {layout ? `${layout.name} layout` : ""}
                    </p>
                    <button onClick={() => applyExample(e.layout)} className="mt-3 text-sm font-bold text-[#c81e63] dark:text-[#ff8fb5]">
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
          <div className="grid items-center gap-6 rounded-3xl bg-white/70 dark:bg-[#241638] p-8 dark:bg-[#241638] md:grid-cols-[0.9fr_1.1fr]">
            <div className="parallax overflow-hidden rounded-2xl" style={{ ["--par" as string]: "-0.03" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/wix/about-image.webp" alt="Photo dump collage made with DumpDay" loading="lazy" className="drift-img aspect-[4/3] w-full object-cover" />
            </div>
            <div>
              <h2 className="text-3xl font-extrabold tracking-[-0.02em]">Made for your <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">camera roll</span></h2>
              <p className="mt-3 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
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
          <p className="font-display text-2xl font-bold text-[#c81e63] dark:text-[#ff8fb5]">PRICING</p>
          <h2 className="mt-1 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">Three ways to <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">dump</span></h2>
          <p className="mt-2 text-[#6f5f84] dark:text-[#c3b2dd]">Pay by UPI. No company, no card needed for the free plan.</p>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Reveal>
            <div className="h-full rounded-3xl border-[1.5px] border-[#e7dcf7] bg-white shadow-[0_14px_34px_rgba(84,38,145,0.10)] p-6 dark:border-[#3d2760] dark:bg-[#241638]">
              <h3 className="font-bold">Free forever</h3>
              <p className="font-display mt-1 text-5xl font-bold leading-none">Rs 0</p>
              <ul className="mt-4 space-y-2 text-sm text-[#6f5f84] dark:text-[#c3b2dd]">
                <li>✓ Up to 25 photos</li>
                <li>✓ Core layouts</li>
                <li>✓ Good quality export</li>
                <li>✓ Small watermark</li>
                <li>✓ 6 starter templates</li>
              </ul>
              <a href="#editor" className="mt-6 block rounded-full border-[1.5px] border-[#e7dcf7] bg-white py-3 text-center text-sm font-extrabold transition hover:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638]">Start Free</a>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="dumpday-gradient h-full rounded-3xl p-6 text-white shadow-lg">
              <h3 className="font-bold">Single Unlock</h3>
              <p className="font-display mt-1 text-5xl font-bold leading-none">Rs 29–49</p>
              <p className="text-sm text-white/85">Per collage or pack</p>
              <ul className="mt-4 space-y-2 text-sm text-white/90">
                <li>✓ HD export</li>
                <li>✓ No watermark</li>
                <li>✓ One-time purchase</li>
                <li>✓ Premium template used</li>
              </ul>
              <a href="#editor" className="mt-6 block rounded-full bg-white py-3 text-center text-sm font-bold text-[#241233]">Unlock HD</a>
            </div>
          </Reveal>
          <Reveal delay={180}>
            <div className="h-full rounded-3xl border-[1.5px] border-[#e7dcf7] bg-white shadow-[0_14px_34px_rgba(84,38,145,0.10)] p-6 dark:border-[#3d2760] dark:bg-[#241638]">
              <h3 className="font-bold">Pro</h3>
              <p className="font-display mt-1 text-5xl font-bold leading-none">Rs 99<span className="text-lg font-bold">/month</span></p>
              <p className="text-sm text-[#6f5f84] dark:text-[#c3b2dd]">or Rs 499/year</p>
              <ul className="mt-4 space-y-2 text-sm text-[#6f5f84] dark:text-[#c3b2dd]">
                <li>✓ Up to 100 photos</li>
                <li>✓ Unlimited exports</li>
                <li>✓ Full HD / Print quality</li>
                <li>✓ No watermark</li>
                <li>✓ All premium templates</li>
                <li>✓ Sticker packs</li>
                <li>✓ Seasonal drops first</li>
              </ul>
              <a href="#editor" className="mt-6 block rounded-full border-[1.5px] border-[#e7dcf7] bg-white py-3 text-center text-sm font-extrabold transition hover:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638]">Go Pro</a>
            </div>
          </Reveal>
        </div>
        <p className="mt-4 text-sm text-[#6f5f84] dark:text-[#c3b2dd]">Payments by UPI via Razorpay — coming soon. No checkout is live yet.</p>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <Reveal>
          <div className="hero-gradient rounded-[2rem] p-8 shadow-[0_18px_44px_rgba(124,58,237,0.35)] text-center text-white sm:p-12">
            <h2 className="text-3xl font-extrabold drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]">Your <span className="font-display text-[1.3em] font-bold">collage</span> is waiting</h2>
            <p className="mx-auto mt-2 max-w-md font-medium text-white/95">No sign-up, no app. Start your collage in seconds. Your photos never leave your device.</p>
            <a href="#editor" className="mt-6 inline-block rounded-full bg-white px-8 py-3.5 text-sm font-black text-[#241233]">Make my collage</a>
          </div>
        </Reveal>
      </section>

      {/* COMMUNITY / UGC placeholder */}
      <section id="gallery" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">Made by the <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">community</span></h2>
          <p className="mt-2 text-[#6f5f84] dark:text-[#c3b2dd]">
            Real dumps made with DumpDay — birthdays, trips, college days and month recaps. Tap one and make yours in the same style.
          </p>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {COMMUNITY.map((c, i) => (
            <Reveal key={c.name} delay={(i % 3) * 70} className="h-full">
              <button
                onClick={() => applyExample(c.layout)}
                className="group block h-full w-full overflow-hidden rounded-3xl border-[1.5px] border-[#e7dcf7] bg-white shadow-[0_14px_34px_rgba(84,38,145,0.10)] text-left transition hover:-translate-y-0.5 hover:shadow-lg dark:border-[#3d2760] dark:bg-[#241638]"
              >
                <span className="block overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.img} alt={`${c.name} collage made with DumpDay`} loading="lazy" className="aspect-[4/3] w-full object-cover transition group-hover:scale-105" />
                </span>
                <span className="block p-4 pt-3">
                  <span className="block font-bold">{c.name}</span>
                  <span className="mt-1 block text-sm text-[#6f5f84] dark:text-[#c3b2dd]">{c.tag} layout · Tap to make yours →</span>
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
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">Tell us what to <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">build</span></h2>
          <p className="mt-2 text-[#6f5f84] dark:text-[#c3b2dd]">Template requests, bugs and ideas. No login needed.</p>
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
