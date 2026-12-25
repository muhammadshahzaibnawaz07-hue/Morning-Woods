import type { MetadataRoute } from "next";
import { dataSource } from "@/lib/data/repository";
import { siteUrl } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await dataSource.getProducts();
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: siteUrl + "/", lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: siteUrl + "/products", lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: siteUrl + "/categories", lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: siteUrl + "/about", lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: siteUrl + "/contact", lastModified: now, changeFrequency: "monthly", priority: 0.7 }
  ];

  const productPages: MetadataRoute.Sitemap = products
    .filter((product) => product.status === "published")
    .map((product) => ({
      url: siteUrl + "/products/" + product.slug,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6
    }));

  return [...pages, ...productPages];
}
