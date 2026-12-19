import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { ConsentBanner } from "@/components/analytics/ConsentBanner";
import { ConsentProvider } from "@/components/analytics/ConsentContext";
import { ExternalLinkTracker } from "@/components/analytics/ExternalLinkTracker";
import { GA4 } from "@/components/analytics/GA4";
import { PageViews } from "@/components/analytics/PageViews";
import { BackToTop } from "@/components/layout/BackToTop";
import { FloatingEmailCTA } from "@/components/layout/FloatingEmailCTA";
import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import { SkipToMain } from "@/components/layout/SkipToMain";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { CaseCountWord } from "@/lib/case-count";

const playfair = Playfair_Display({
  variable: "--font-display",
  weight: ["400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

const siteDescription = `Ruslan Hrekov — AI Product Designer in Houston. 10+ years of product design; now takes products from research to shipped software with AI agents. ${CaseCountWord} case studies with commit hashes and honest numbers.`;

export const metadata: Metadata = {
  metadataBase: new URL("https://hrekov.dev"),
  title: {
    default: "Ruslan Hrekov · AI Product Designer in Houston",
    template: "%s · Ruslan Hrekov",
  },
  description: siteDescription,
  openGraph: {
    type: "website",
    title: "Ruslan Hrekov · AI Product Designer in Houston",
    description:
      `${CaseCountWord} AI-collaboration case studies. Commit hashes attached.`,
  },
  alternates: {
    // "./" resolves against each route's own path, so every page gets a
    // self-referencing canonical (query strings like ?utm= are dropped).
    // Pages that set their own alternates (blog posts with `canonical`)
    // override this.
    canonical: "./",
    types: {
      "application/rss+xml": [
        { url: "/rss.xml", title: "hrekov.dev · Journal" },
      ],
    },
  },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
    : undefined,
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ruslan Hrekov",
  url: "https://hrekov.dev",
  jobTitle: "AI Product Designer",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Houston",
    addressRegion: "TX",
    addressCountry: "US",
  },
  knowsAbout: [
    "Product design",
    "UX research",
    "UX/UI design",
    "Design systems",
    "Prototyping",
    "AI-assisted product development",
    "Claude Code",
  ],
  description: siteDescription,
  sameAs: [
    "https://github.com/ruslan4427",
    "https://www.linkedin.com/in/ruslan-hrekov-b21996315/",
    "https://dev.to/hrekov",
  ],
  email: "mailto:rusgrekovua@gmail.com",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body suppressHydrationWarning>
        <ConsentProvider>
          <div className="print:hidden">
            <SkipToMain />
          </div>
          <SmoothScroll>
            <div className="print:hidden">
              <Nav />
            </div>
            <div className="relative z-10">
              {children}
              <div className="print:hidden">
                <Footer />
              </div>
            </div>
            <div className="print:hidden">
              <FloatingEmailCTA />
              <BackToTop />
            </div>
          </SmoothScroll>
          <div className="print:hidden">
            <ConsentBanner />
          </div>
          <ExternalLinkTracker />
          <GA4 />
          <Suspense fallback={null}>
            <PageViews />
          </Suspense>
        </ConsentProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
