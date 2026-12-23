import type { Metadata, Viewport } from "next";
import "@/styles/style.css";
import "@/styles/site-common.css";
import "@/styles/product-card.css";

export const metadata: Metadata = {
  title: {
    default: "Morning Woods Furniture",
    template: "%s | Morning Woods"
  },
  description:
    "Morning Woods furniture: sofas, chairs, beds, tables, wardrobes and dining sets crafted for everyday living.",
  icons: { icon: [{ url: "/photos/favicon.svg", type: "image/svg+xml" }] }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
