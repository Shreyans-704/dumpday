import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions | DumpDay",
  description:
    "DumpDay terms and conditions: you keep full rights to your photos, collages are created on your device, and we do not upload, store, or claim ownership of your photos.",
  alternates: { canonical: "https://dumpday.app/terms" },
};

export default function Terms() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <div className="card rounded-[2rem] px-6 py-10 sm:px-10">
      <h1 className="text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">Terms and <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">conditions</span></h1>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        DumpDay is a browser-based collage maker. You keep full rights to your photos. Collages
        are created on your device; we do not upload, store, or claim ownership of your photos.
      </p>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        Do not upload photos you do not have the right to use, or content that is illegal,
        hateful, or infringing. Paid plans (Single Unlock and Pro) are for personal and small
        business use. Prices may change with notice; existing paid unlocks are honoured at the
        price paid.
      </p>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        These terms are a placeholder for the MVP and will be replaced with final legal terms
        before paid checkout goes live.
      </p>
      </div>
    </div>
  );
}
