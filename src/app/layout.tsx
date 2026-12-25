import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { Suspense } from "react";
import { PlayerProvider } from "@/components/player";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { connection } from "next/server";
import { getProfile, listTracks } from "@/lib/catalog";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Isaiah · Music",
  description: "New songs, notes from the studio, and the next places to hear them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${outfit.variable} h-full antialiased`}>
      <head>
        <meta property="og:title" content="Isaiah Music" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<div className="shell" style={{ padding: "28px 0" }}>Loading the catalog…</div>}>
          <SiteFrame>{children}</SiteFrame>
        </Suspense>
      </body>
    </html>
  );
}

async function SiteFrame({ children }: { children: import("react").ReactNode }) {
  await connection();
  const [profile, tracks] = await Promise.all([getProfile(), listTracks(false)]);
  return (
    <PlayerProvider tracks={tracks}>
      <SiteHeader profile={profile} />
      <div style={{ flex: 1 }}>{children}</div>
      <SiteFooter profile={profile} />
    </PlayerProvider>
  );
}
