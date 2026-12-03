import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DumpDay Pricing — Free up to 25 Photos | Pro Rs 99/month",
  description:
    "DumpDay pricing: free forever up to 25 photos with core layouts, Single Unlock Rs 29–49 per collage for HD export with no watermark, Pro Rs 99/month or Rs 499/year for up to 100 photos. Pay by UPI.",
  keywords: ["DumpDay pricing", "free collage maker", "100 photo collage", "collage maker Pro"],
  alternates: { canonical: "https://dumpday.app/pricing" },
  openGraph: {
    title: "DumpDay Pricing — Free up to 25 Photos",
    description:
      "Free up to 25 photos. Single Unlock Rs 29–49. Pro Rs 99/month or Rs 499/year, up to 100 photos.",
    url: "https://dumpday.app/pricing",
    siteName: "DumpDay",
    type: "website",
  },
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-black tracking-tight">Pricing</h1>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        Free forever: Rs 0 — up to 25 photos, core layouts, good quality export, small watermark,
        6 starter templates.
      </p>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        Single Unlock: Rs 29–49 per collage or pack — HD export, no watermark, one-time purchase.
      </p>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        Pro: Rs 99/month or Rs 499/year — up to 100 photos, unlimited exports, Full HD / print
        quality, no watermark, all premium templates, sticker packs, seasonal drops first.
      </p>
      <p className="mt-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        Payments by UPI via Razorpay (coming soon). Prices are in Indian Rupees and include all
        applicable taxes.
      </p>
    </div>
  );
}
