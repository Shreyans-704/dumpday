import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | DumpDay — Your Photos Never Leave Your Device",
  description:
    "DumpDay privacy policy: your photos never leave your device. Collages are made client-side in your browser. We do not upload, store, or sell your photos.",
  keywords: ["DumpDay privacy", "photos never leave your device"],
  alternates: { canonical: "https://dumpday.app/privacy" },
};

export default function Privacy() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <div className="card rounded-[2rem] px-6 py-10 sm:px-10">
      <h1 className="text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">Privacy <span className="font-display dumpday-gradient-text text-[1.25em] font-bold">policy</span></h1>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        Your photos never leave your device. DumpDay makes collages client-side in your browser.
        We do not upload, store, or sell your photos.
      </p>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        We use Vercel Analytics for cookieless, aggregate visitor counts (such as page
        views) so we can see how many people visit DumpDay. It does not track you across
        sites, and your photos still never leave your device.
      </p>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        Feedback details you enter are stored only in your browser&apos;s local
        storage in this MVP build, and are not sent to any server. When accounts and payments
        launch, this policy will be updated to explain what is collected, why, and how to delete
        it.
      </p>
      </div>
    </div>
  );
}
