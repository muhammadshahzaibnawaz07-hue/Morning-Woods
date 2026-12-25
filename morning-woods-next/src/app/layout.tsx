import type { Metadata, Viewport } from "next";
import "@/styles/style.css";
import "@/styles/site-common.css";
import "@/styles/product-card.css";
import {
  defaultDescription,
  defaultKeywords,
  defaultTitle,
  ogImage,
  siteName,
  siteUrl
} from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: "%s | Morning Woods"
  },
  description: defaultDescription,
  keywords: defaultKeywords,
  applicationName: siteName,
  authors: [{ name: "Morning Woods" }],
  creator: "Morning Woods",
  publisher: "Morning Woods",
  category: "Furniture",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName,
    title: defaultTitle,
    description: defaultDescription,
    images: [ogImage]
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
    images: [ogImage.url]
  },
  icons: { icon: [{ url: "/photos/favicon.svg", type: "image/svg+xml" }] }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fcfaf6"
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
