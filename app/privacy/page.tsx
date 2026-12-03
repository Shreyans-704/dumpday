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
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-black tracking-tight">Privacy policy</h1>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        Your photos never leave your device. DumpDay makes collages client-side in your browser.
        We do not upload, store, or sell your photos.
      </p>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        Feedback details you enter are stored only in your browser&apos;s local
        storage in this MVP build, and are not sent to any server. When accounts and payments
        launch, this policy will be updated to explain what is collected, why, and how to delete
        it.
      </p>
    </div>
  );
}
