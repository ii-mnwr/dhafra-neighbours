import type { Metadata, Viewport } from "next";
import { Archivo, Fraunces, IBM_Plex_Sans_Arabic, Instrument_Sans, Markazi_Text, Noto_Sans_Arabic } from "next/font/google";
import { Providers } from "@/lib/i18n";
import { OfflineReady } from "@/components/OfflineReady";
import { bootScript } from "@/lib/ground";
import { TEXTURES } from "@/lib/brand";
import { SPRING, springEasing } from "@/lib/spring";
import "./globals.css";

// Type decision A from the brand book (chapter 4).
const fraunces = Fraunces({ variable: "--ff-display", subsets: ["latin"], axes: ["opsz"], display: "swap" });
const markazi = Markazi_Text({ variable: "--ff-display-ar", subsets: ["arabic", "latin"], display: "swap" });
const instrument = Instrument_Sans({ variable: "--ff-text", subsets: ["latin"], display: "swap" });
const plexAr = IBM_Plex_Sans_Arabic({ variable: "--ff-text-ar", subsets: ["arabic"], weight: ["400", "500", "600", "700"], display: "swap" });
const archivo = Archivo({ variable: "--ff-card", subsets: ["latin"], axes: ["wdth"], display: "swap" });
const notoAr = Noto_Sans_Arabic({ variable: "--ff-card-ar", subsets: ["arabic"], axes: ["wdth"], display: "swap" });

export const metadata: Metadata = {
  title: "Baqi · باقي",
  description: "Take the card. Keep the family. Keep the Al Dhafra families you met at the festival, and hear from them once when their season comes back.",
};

export const viewport: Viewport = {
  themeColor: "#e8e5de",
  width: "device-width",
  initialScale: 1,
};

const flip = springEasing(SPRING.flip);
const textureCss = `:root{${Object.entries(TEXTURES).map(([k, v]) => `${k}:${v}`).join(";")};--spring-flip:${flip.easing};--spring-flip-ms:${flip.ms}ms}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fonts = [fraunces, markazi, instrument, plexAr, archivo, notoAr].map((f) => f.variable).join(" ");
  return (
    <html lang="en" dir="ltr" data-theme="sabkha" className={fonts} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <style dangerouslySetInnerHTML={{ __html: textureCss }} />
      </head>
      <body>
        <Providers>{children}</Providers>
        <OfflineReady />
      </body>
    </html>
  );
}
