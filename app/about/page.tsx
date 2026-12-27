import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About DumpDay — Free Gen Z Photo Dump Collage Maker, No Signup",
  description:
    "DumpDay is a free, browser-based photo dump collage maker for Gen Z. Turn 10 to 100 photos — birthdays, trips, college days, month dumps — into one share-ready collage in under 30 seconds. No signup, no app, your photos never leave your device.",
  keywords: ["photo dump collage", "Gen Z collage maker", "free collage maker", "100 photo collage"],
  alternates: { canonical: "https://dumpday.app/about" },
  openGraph: {
    title: "About DumpDay — Free Gen Z Photo Dump Collage Maker",
    description:
      "Turn your photo dump into one share-ready collage in under 30 seconds. No signup, no app.",
    url: "https://dumpday.app/about",
    siteName: "DumpDay",
    type: "website",
  },
};

export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <div className="card rounded-[2rem] px-6 py-10 sm:px-10">
      <h1 className="text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">About <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">DumpDay</span></h1>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        DumpDay is a browser-based collage maker for Gen Z creators, students, friend groups and
        couples aged 16 to 28 who want to turn their photo dumps into scroll-stopping collages.
      </p>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        It started from a simple frustration: whenever we wanted a collage of our photos, the
        options were boring grids, low photo limits, or an app install. A birthday dump, a trip,
        or a month-end dump is 30 to 100 photos, not 4. DumpDay lets you upload your dump, pick a
        vibe, and get a beautiful, share-ready collage in under 30 seconds — straight from the
        browser, with no signup.
      </p>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        Your photos never leave your device. Collages are made client-side in your browser.
      </p>
      </div>
    </div>
  );
}
