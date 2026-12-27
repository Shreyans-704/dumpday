import type { Metadata } from "next";
import YearWrap2026 from "../../components/YearWrap2026";

export const metadata: Metadata = {
  title: "2026 Wrap — 4 Seasonal Photo Collages | DumpDay",
  description:
    "Make your 2026 Instagram wrap with DumpDay: four collage pages, Winter, Spring, Summer and Monsoon. Upload your photos, download each season as a 1080x1350 PNG. Photos never leave your device.",
  alternates: {
    canonical: "https://dumpday.app/wrap-2026",
  },
};

export default function Wrap2026Page() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <p className="text-sm font-black tracking-widest text-fuchsia-600">2026 WRAP</p>
      <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
        Your year, season by season.
      </h1>
      <p className="mt-2 max-w-xl text-zinc-600 dark:text-zinc-400">
        Four Instagram pages: Winter, Spring, Summer, Monsoon. Five or six photos each, 22 in all.
      </p>
      <div className="mt-6">
        <YearWrap2026 />
      </div>
    </section>
  );
}
