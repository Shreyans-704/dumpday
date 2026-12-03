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
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-black tracking-tight">Contact us</h1>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        Questions, template requests, bugs or ideas? Use the feedback form on the home page, or
        email us.
      </p>
      <p className="mt-4 text-lg font-bold">hello@dumpday.app</p>
      <p className="mt-2 text-zinc-500">We reply within a few days. DumpDay is a side project run from India.</p>
    </div>
  );
}
