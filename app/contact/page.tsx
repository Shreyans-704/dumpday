import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact DumpDay — Photo Dump Collage Maker Support",
  description:
    "Questions, template requests, bugs or ideas for DumpDay, the free photo dump collage maker? Email hello@dumpday.app — we reply within a few days.",
  keywords: ["DumpDay contact", "photo dump collage maker support"],
  alternates: { canonical: "https://dumpday.app/contact" },
  openGraph: {
    title: "Contact DumpDay",
    description: "Questions, template requests, bugs or ideas? Email hello@dumpday.app.",
    url: "https://dumpday.app/contact",
    siteName: "DumpDay",
    type: "website",
  },
};

export default function Contact() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <div className="card rounded-[2rem] px-6 py-10 sm:px-10">
      <h1 className="text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">Contact <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">us</span></h1>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        Questions, template requests, bugs or ideas? Use the feedback form on the home page, or
        email us.
      </p>
      <p className="font-display dumpday-gradient-text mt-4 inline-block text-3xl font-bold">hello@dumpday.app</p>
      <p className="mt-2 text-[#6f5f84] dark:text-[#c3b2dd]">We reply within a few days. DumpDay is a side project run from India.</p>
      </div>
    </div>
  );
}
