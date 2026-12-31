import type { Metadata } from "next";
import { Fraunces, Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/brand";
import { PostHogProvider } from "@/components/PostHogProvider";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-fraunces",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-atkinson",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://propertea.today"
  ),
  title: {
    default: `${BRAND.name} (${BRAND.domain}) | Global Residential Property Intelligence & Careers`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.tagline,
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    title: `${BRAND.name} | ${BRAND.domain}`,
    description: BRAND.tagline,
    images: ["/linkedin-cover.png"],
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${atkinson.variable}`}>
      <body className="font-sans bg-paper text-ink min-h-screen flex flex-col">
        <PostHogProvider>{children}</PostHogProvider>
      </body>
    </html>
  );
}
