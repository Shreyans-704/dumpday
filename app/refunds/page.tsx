import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refunds Policy | DumpDay",
  description:
    "DumpDay refunds policy: Single Unlock purchases (Rs 29–49) and Pro subscriptions (Rs 99/month or Rs 499/year) — contact hello@dumpday.app within 7 days if an unlock does not work.",
  alternates: { canonical: "https://dumpday.app/refunds" },
};

export default function Refunds() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-black tracking-tight">Refunds policy</h1>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        Single Unlock purchases (Rs 29–49) are one-time digital purchases. If an unlock does not
        work — for example, the HD export fails after payment — contact us within 7 days at
        hello@dumpday.app and we will fix it or refund you.
      </p>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        Pro subscriptions (Rs 99/month or Rs 499/year) can be cancelled at any time; you keep Pro
        until the end of the paid period. Refunds for Pro are considered case by case within 7 days
        of purchase if the service did not work as described.
      </p>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        No checkout is live yet — this page exists so the site is ready for Razorpay when payments
        launch.
      </p>
    </div>
  );
}
