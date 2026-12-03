import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions | DumpDay",
  description:
    "DumpDay terms and conditions: you keep full rights to your photos, collages are created on your device, and we do not upload, store, or claim ownership of your photos.",
  alternates: { canonical: "https://dumpday.app/terms" },
};

export default function Terms() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-black tracking-tight">Terms and conditions</h1>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        DumpDay is a browser-based collage maker. You keep full rights to your photos. Collages
        are created on your device; we do not upload, store, or claim ownership of your photos.
      </p>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        Do not upload photos you do not have the right to use, or content that is illegal,
        hateful, or infringing. Paid plans (Single Unlock and Pro) are for personal and small
        business use. Prices may change with notice; existing paid unlocks are honoured at the
        price paid.
      </p>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        These terms are a placeholder for the MVP and will be replaced with final legal terms
        before paid checkout goes live.
      </p>
    </div>
  );
}
