import type { Metadata } from "next";
import Script from "next/script";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MotionProvider } from "@/components/MotionProvider";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "GRE Compass — Friendly Guide to the GRE, MS Abroad & Loans",
    template: "%s | GRE Compass",
  },
  description:
    "A free, privacy-first guide built primarily for students from India: understand the GRE, build a study plan, explore 42 universities across 6 countries, and calculate education loan EMIs.",
  icons: {
    icon: [
      { url: `${basePath}/favicon.svg`, type: "image/svg+xml" },
      { url: `${basePath}/favicon.ico`, sizes: "any" },
    ],
    apple: [{ url: `${basePath}/apple-touch-icon.png`, sizes: "180x180" }],
  },
  manifest: `${basePath}/manifest.webmanifest`,
  openGraph: {
    title: "GRE Compass — Friendly Guide to the GRE, MS Abroad & Loans",
    description:
      "Learn about the GRE, find Ambitious/Target/Safe universities, compare options side by side, and plan your education loan without creating an account.",
    type: "website",
    locale: "en_IN",
    siteName: "GRE Compass",
    images: [
      {
        url: `${basePath}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "GRE Compass — A calm, honest guide to the GRE and studying abroad",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GRE Compass — Friendly Guide to the GRE, MS Abroad & Loans",
    description:
      "Free, privacy-first guide for students from India planning the GRE, MS abroad, and education loans.",
    images: [`${basePath}/og-image.png`],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeInitScript = `
(function(){
  try {
    var pref = localStorage.getItem('gre-compass-theme') || 'system';
    var dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <MotionProvider>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
