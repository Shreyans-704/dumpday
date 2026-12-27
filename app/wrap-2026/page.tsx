import type { Metadata } from "next";
import { Caveat, Outfit } from "next/font/google";
import YearWrap2026 from "../../components/YearWrap2026";

// Same fonts as the preview Space Shreyans tested: Caveat for the
// handwritten accents, Outfit for everything else. The CSS variables are
// read by the canvas export so the downloaded PNG uses the same fonts.
const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "2026 Wrap — 4 Seasonal Photo Collages | DumpDay",
  description:
    "Make your 2026 Instagram wrap with DumpDay: four collage pages, Winter, Spring, Summer and Monsoon. Upload your photos, download each season as a 1080x1350 PNG. Photos never leave your device.",
  alternates: {
    canonical: "https://dumpday.app/wrap-2026",
  },
};

const FACTS = [
  { label: "Winter & Summer · 5 photos", rotate: "-1deg" },
  { label: "Spring & Monsoon · 6 photos", rotate: "1deg" },
  { label: "Exports at 1080 × 1350 PNG", rotate: "-0.6deg" },
  { label: "Photos stay on your device", rotate: "0deg" },
];

export default function Wrap2026Page() {
  return (
    <div
      className={`${caveat.variable} ${outfit.variable} bg-[#f6f1ff] bg-[radial-gradient(rgba(124,58,237,0.13)_1.4px,transparent_1.5px)] [background-size:22px_22px] text-[#241233] dark:bg-[#170d26] dark:bg-[radial-gradient(rgba(255,255,255,0.09)_1.4px,transparent_1.5px)] dark:text-[#f7f0ff]`}
      style={{ fontFamily: "var(--font-outfit), system-ui, sans-serif" }}
    >
      <section className="mx-auto max-w-[1240px] px-4 pb-14 pt-5">
        <p className="inline-block -rotate-2 rounded-full bg-[linear-gradient(100deg,#ff4d8d,#7c3aed_55%,#ff7a1a)] px-3.5 py-[7px] text-[0.82rem] font-extrabold tracking-[0.04em] text-white shadow-[0_6px_16px_rgba(255,77,141,0.35)]">
          DumpDay ✦ 2026 Wrap
        </p>
        <h1 className="mb-2 mt-3.5 text-[clamp(2rem,6.5vw,3.4rem)] font-extrabold leading-[1.04] tracking-[-0.02em]">
          Your 2026,{" "}
          <span
            className="bg-[linear-gradient(100deg,#ff4d8d,#7c3aed_55%,#ff7a1a)] bg-clip-text text-[1.22em] font-bold text-transparent"
            style={{ fontFamily: "var(--font-caveat), cursive" }}
          >
            season by season.
          </span>
        </h1>
        <p className="max-w-[640px] text-[1.02rem] leading-[1.55] text-[#6f5f84] dark:text-[#c3b2dd]">
          Four Instagram pages: Winter, Spring, Summer, Monsoon. Five or six
          photos each, 22 in all. Tap a frame to add a photo, then download
          each season when it is ready.
        </p>
        <div className="mb-1 mt-4 flex flex-wrap gap-2">
          {FACTS.map((fact) => (
            <span
              key={fact.label}
              className="rounded-full border-[1.5px] border-[#e7dcf7] bg-white px-[13px] py-[7px] text-[0.86rem] font-semibold max-[560px]:px-2.5 max-[560px]:py-1.5 max-[560px]:text-[0.8rem] dark:border-[#3d2760] dark:bg-[#241638]"
              style={{ transform: `rotate(${fact.rotate})` }}
            >
              {fact.label}
            </span>
          ))}
        </div>
        <YearWrap2026 />
      </section>
    </div>
  );
}
