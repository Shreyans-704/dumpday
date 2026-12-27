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
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <div className="card rounded-[2rem] px-6 py-10 sm:px-10">
      <h1 className="text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl"><span className="font-display dumpday-gradient-text text-[1.25em] font-bold">Pricing</span></h1>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        Free forever: Rs 0 — up to 25 photos, core layouts, good quality export, small watermark,
        6 starter templates.
      </p>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        Single Unlock: Rs 29–49 per collage or pack — HD export, no watermark, one-time purchase.
      </p>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        Pro: Rs 99/month or Rs 499/year — up to 100 photos, unlimited exports, Full HD / print
        quality, no watermark, all premium templates, sticker packs, seasonal drops first.
      </p>
      <p className="mt-4 leading-relaxed text-[#4a3862] dark:text-[#e6dbf7]">
        Payments by UPI via Razorpay (coming soon). Prices are in Indian Rupees and include all
        applicable taxes.
      </p>
      </div>
    </div>
  );
}
