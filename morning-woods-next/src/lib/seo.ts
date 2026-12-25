import type { Metadata } from "next";

/** Public site address. Set NEXT_PUBLIC_SITE_URL when the domain changes. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://morning-woods-next.vercel.app"
).replace(/\/+$/, "");

export const siteName = "Morning Woods Furniture";

export const defaultTitle = "Morning Woods Furniture | Crafted for Everyday Living";

export const defaultDescription =
  "Morning Woods furniture: sofas, chairs, beds, tables, wardrobes and dining sets crafted for everyday living. Explore the collection and ask us about custom sizes and finishes.";

/** Default social share image. It shows the Morning Woods logo. */
export const ogImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Morning Woods Furniture logo",
  type: "image/png"
};

export const defaultKeywords = [
  "Morning Woods",
  "Morning Woods furniture",
  "furniture store",
  "sofas",
  "chairs",
  "beds",
  "tables",
  "wardrobes",
  "dining sets",
  "custom furniture"
];

type PageSeo = {
  title: string;
  /** Use the title exactly as given, without the "| Morning Woods" suffix. */
  absolute?: boolean;
  description?: string;
  path?: string;
  keywords?: string[];
  image?: string;
  type?: "website" | "article";
};

/** Build title, description, canonical, Open Graph and Twitter tags for one page. */
export function pageMetadata({
  title,
  absolute = false,
  description = defaultDescription,
  path = "/",
  keywords,
  image,
  type = "website"
}: PageSeo): Metadata {
  const socialTitle = absolute ? title : title + " | Morning Woods";
  // Product pages share their own photo. Size and type are only known for the default logo image.
  const images = image ? [{ url: image, alt: title }] : [ogImage];

  return {
    title: absolute ? { absolute: title } : title,
    description,
    keywords: keywords ?? defaultKeywords,
    alternates: { canonical: path },
    openGraph: {
      type,
      locale: "en_US",
      url: path,
      siteName,
      title: socialTitle,
      description,
      images
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: images.map((item) => item.url)
    }
  };
}
