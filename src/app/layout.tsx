
import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "@/app/globals.css"

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://reuse.vercel.app"),

  title: {
    default: "ReUse | Sell Fair. Donate Direct. Zero Middlemen.",
    template: "%s | ReUse",
  },

  description:
    "ReUse is a community-powered marketplace in Pakistan where people can buy affordable second-hand products, sell pre-loved household items, and donate directly to verified NGOs.",

  keywords: [
    "ReUse",
    "ReUse Pakistan",
    "Second Hand Marketplace Pakistan",
    "Used Items Pakistan",
    "Online Buy and Sell Pakistan",
    "Affordable Products Karachi",
    "Donate Used Items",
    "NGO Donations Pakistan",
    "Community Marketplace",
    "Sustainable Shopping",
    "Khidmat",
  ],

  applicationName: "ReUse",

  authors: [
    {
      name: "View Corp",
    },
  ],

  creator: "View Corp",
  publisher: "View Corp",

  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },

  openGraph: {
    title: "ReUse | Sell Fair. Donate Direct. Zero Middlemen.",
    description:
      "Give useful items a second life. Buy affordable second-hand products, sell household items at fair prices, and donate directly to verified NGOs through ReUse.",
    siteName: "ReUse",
    locale: "en_PK",
    type: "website",
    url: "https://reuse.vercel.app",
  },

  twitter: {
    card: "summary_large_image",
    title: "ReUse | Sell Fair. Donate Direct.",
    description:
      "A community-powered marketplace for affordable resale, responsible reuse, and direct NGO donations.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};



export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
   <html
  lang="en"
  className={`${dmSans.variable} ${playfair.variable} h-full antialiased`}
>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
