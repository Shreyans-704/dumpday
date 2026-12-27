import type { Metadata } from "next";
import Reveal from "../../components/Reveal";

// Descriptions are verbatim from the published site
// (https://shreyansjit238.wixsite.com/dumpday/portfolio).
const PROJECTS = [
  {
    n: "01",
    title: "Couple's Keepsake Collages",
    img: "/wix/portfolio/couples-keepsake-collages.jpg",
    desc: "A gallery of romantic and heartfelt photo collages designed for couples. This showcases the 'Heart Shape' and 'Polaroid Pile' templates, allowing users to create cherished visual memories of their relationship with ease.",
  },
  {
    n: "02",
    title: "Travel Memory Mosaic",
    img: "/wix/portfolio/travel-memory-mosaic.jpg",
    desc: "A collection of travel photo collages demonstrating the app's ability to consolidate numerous trip photos. Each collage captures the essence of a journey, showcasing diverse layouts like 'Photo Dump Wall' and 'Magazine Cover' for immersive storytelling.",
  },
  {
    n: "03",
    title: "Birthday Collage Showcase",
    img: "/wix/portfolio/birthday-collage-showcase.jpg",
    desc: "A curated display of birthday-themed photo collages created with DumpDay. This project highlights how users can quickly transform multiple birthday memories into a single, celebratory image. Features include vibrant layouts and personalized arrangements.",
  },
  {
    n: "04",
    title: "Template Gallery Exploration",
    img: "/wix/portfolio/template-gallery-exploration.jpg",
    desc: "An in-depth look at the diverse range of 12 collage templates available on DumpDay. This project highlights the 'Clean Grid,' 'Film Strip,' and '50-Photo Mosaic' options, demonstrating their unique aesthetic appeal and functionality for different uses.",
  },
  {
    n: "05",
    title: "College Life Montage",
    img: "/wix/portfolio/college-life-montage.jpg",
    desc: "Showcasing user-generated collages that encapsulate the dynamic experiences of college life. This project emphasizes the tool's versatility in handling large quantities of photos for memorable group or event highlights.",
  },
  {
    n: "06",
    title: "Monthly Photo Dump Designs",
    img: "/wix/portfolio/monthly-photo-dump-designs.jpg",
    desc: "Demonstrates the popular 'photo dump' trend using DumpDay's tools. This project features various layouts like 'Scrapbook Chaos' and 'Y2K Sticker Bomb' for creating visually engaging summaries of monthly highlights.",
  },
];

export const metadata: Metadata = {
  title: "Portfolio — Photo Dump Collages Made with DumpDay | Birthday, Travel, Month Dump",
  description:
    "Photo dump collages made with DumpDay — couples, travel, birthdays, college life and monthly photo dumps. See 12 layouts in action, then make yours free up to 25 photos, no signup.",
  keywords: ["photo dump collage", "birthday collage maker", "month dump collage", "travel collage", "collage examples"],
  alternates: { canonical: "https://dumpday.app/portfolio" },
  openGraph: {
    title: "Portfolio — Photo Dump Collages Made with DumpDay",
    description:
      "Couples, travel, birthdays, college life and monthly photo dumps — collages made with DumpDay.",
    url: "https://dumpday.app/portfolio",
    siteName: "DumpDay",
    type: "website",
  },
};

export default function PortfolioPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <Reveal>
        <p className="font-display text-2xl font-bold text-[#c81e63] dark:text-[#ff8fb5]">PORTFOLIO</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">Made with <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">DumpDay</span></h1>
        <p className="mt-3 max-w-2xl text-[#6f5f84] dark:text-[#c3b2dd]">
          Real collages for birthdays, trips, college days, couples and monthly recaps — each one
          built from a whole photo dump, not a handful of shots.
        </p>
      </Reveal>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PROJECTS.map((p, i) => (
          <Reveal key={p.n} delay={(i % 3) * 90}>
            <article className="overflow-hidden rounded-3xl border-[1.5px] border-[#e7dcf7] bg-white shadow-[0_14px_34px_rgba(84,38,145,0.10)] dark:border-[#3d2760] dark:bg-[#241638]">
              <div className="parallax overflow-hidden" style={{ ["--par" as string]: "-0.03" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.img}
                  alt={`${p.title} — photo dump collage made with DumpDay`}
                  className="drift-img aspect-square w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-5">
                <p className="font-display text-xl font-bold text-[#c81e63] dark:text-[#ff8fb5]">{p.n}</p>
                <h2 className="mt-1 text-lg font-bold">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#6f5f84] dark:text-[#c3b2dd]">{p.desc}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10 text-center">
        <a
          href="/#editor"
          className="dumpday-gradient inline-block rounded-full px-8 py-3.5 text-sm font-extrabold text-white shadow-[0_6px_16px_rgba(255,77,141,0.35)] transition hover:opacity-90"
        >
          Make yours →
        </a>
      </Reveal>
    </div>
  );
}
