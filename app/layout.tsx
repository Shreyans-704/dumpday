import type { Metadata } from "next";
import { Caveat, Outfit } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import Header from "../components/Header";
import ScrollFX from "../components/ScrollFX";

// Site-wide fonts, matched to the 2026 Wrap preview Space style:
// Caveat for handwritten accents, Outfit for everything else. The CSS
// variables are also read by the 2026 Wrap canvas export.
const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DumpDay — Free Photo Dump Collage Maker | 100 Photos, One Collage, No Signup",
  description:
    "DumpDay is a free photo dump collage maker for Gen Z. Upload 10, 25, 50 or 100 photos and get a beautiful, share-ready collage in seconds — month dump, birthday collage, trip or college dump. No signup, no app. Your photos never leave your device.",
  keywords: [
    "photo dump",
    "photo dump collage",
    "100 photo collage",
    "free collage maker",
    "collage maker no signup",
    "Gen Z collage maker",
    "month dump collage",
    "birthday collage maker",
    "Instagram photo dump",
    "photo collage maker",
  ],
  alternates: {
    canonical: "https://dumpday.app",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  metadataBase: new URL("https://dumpday.app"),
  icons: {
    icon: [
      { url: "/logo.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "DumpDay — 100 photos. One collage.",
    description:
      "Upload your dump. Pick a vibe. Get a collage you actually want to share — in under 30 seconds, straight from the browser. Free up to 25 photos, no signup.",
    type: "website",
    url: "https://dumpday.app",
    siteName: "DumpDay",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "DumpDay — 100 photos. One collage. Free photo dump collage maker.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DumpDay — 100 photos. One collage.",
    description:
      "Upload your dump. Pick a vibe. Get a collage you actually want to share — in under 30 seconds, straight from the browser. Free up to 25 photos, no signup.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${caveat.variable} ${outfit.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ScrollFX />
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="border-t-[1.5px] border-[#e7dcf7] bg-white/60 dark:border-[#3d2760] dark:bg-[#241638]/60">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-3xl font-bold leading-none">DumpDay <span className="dumpday-gradient-text">✦</span></p>
              <p className="text-sm text-[#6f5f84] dark:text-[#c3b2dd]">© 2026 DumpDay. Your photos never leave your device.</p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
              <nav className="flex flex-wrap gap-4 text-sm font-semibold">
                <a href="/about" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">About</a>
                <a href="/contact" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Contact</a>
                <a href="/pricing" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Pricing</a>
                <a href="/terms" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Terms</a>
                <a href="/privacy" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Privacy</a>
                <a href="/refunds" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Refunds</a>
              </nav>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#6f5f84] dark:text-[#c3b2dd]">Social</p>
                <nav className="mt-1 flex flex-wrap gap-4 text-sm font-semibold">
                  <a href="https://www.instagram.com/dumpday.app/" target="_blank" rel="noopener noreferrer" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">Instagram</a>
                  <a href="https://x.com/Dumpdayapp" target="_blank" rel="noopener noreferrer" className="hover:text-[#c81e63] dark:hover:text-[#ff8fb5]">X</a>
                </nav>
              </div>
            </div>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
