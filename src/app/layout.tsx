import type { Metadata, Viewport } from "next";
import { Inter, Lexend_Exa, Montserrat, Outfit } from "next/font/google";
import { GoogleTagManager, GoogleTagManagerNoScript } from "@/components/GoogleTagManager";
import { event, venue } from "@/content/event";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

/** Heavy display face for the hero title only. */
const montserrat = Montserrat({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["900"],
});

/** Wide geometric face that echoes the Creativity House wordmark; used only for the brand name. */
const lexendExa = Lexend_Exa({
  variable: "--font-brand",
  subsets: ["latin"],
  weight: ["500", "600"],
});

const title = `Creativity House × ${event.organiser} ${event.name} ${event.year}`;
const description = `Creativity House is a media sponsor of the ${event.organiser} ${event.name}, ${event.dateShort} ${event.year} at ${venue.name}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Creativity House",
    title,
    description,
    locale: "en_MY",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#0B1B33",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} ${lexendExa.variable} ${montserrat.variable}`}>
      <body>
        <GoogleTagManagerNoScript />
        {children}
        <GoogleTagManager />
      </body>
    </html>
  );
}
