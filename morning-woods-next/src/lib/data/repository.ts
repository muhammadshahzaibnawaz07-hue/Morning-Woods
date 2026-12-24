/**
 * Data access layer used by public pages.
 *
 * Reads published content from Supabase (RLS anon access). When the Supabase
 * environment variables are missing or a query fails, it falls back to the
 * local prototype seed data so the site keeps working.
 */
import { categories as localCategories } from "./categories";
import {
  featuredPieces as localFeaturedPieces,
  getProductBySlug as getLocalProductBySlug,
  products as localProducts
} from "./products";
import { reels as localReels } from "./reels";
import { getPublishedFeaturedReviews } from "./reviews";
import { defaultSettings, homeContent as localHomeContent } from "./site";
import { getSupabasePublicServerClient } from "@/lib/supabase/server";
import {
  toCategory,
  toHomeContent,
  toProduct,
  toReel,
  toReview,
  toSettings,
  type CategoryRow,
  type HomeContentRow,
  type ProductRow,
  type ReelRow,
  type ReviewRow,
  type SettingsRow
} from "@/lib/supabase/mappers";
import type { Reel } from "@/types";
import type {
  Category,
  CustomerReview,
  FeaturedPiece,
  HomeContent,
  Product,
  SiteSettings
} from "@/types";

/** Homepage "Featured pieces" layout: slug and CSS class for each card. */
const FEATURED_LAYOUT: { slug: string; className: string }[] = [
  { slug: "item0", className: "t0" },
  { slug: "item7", className: "t1" },
  { slug: "item8", className: "t2" },
  { slug: "item6", className: "home-feature-card" },
  { slug: "item10", className: "home-feature-card" },
  { slug: "item4", className: "home-feature-card" }
];

async function getCategories(): Promise<Category[]> {
  const client = getSupabasePublicServerClient();
  if (!client) return localCategories;
  try {
    const { data, error } = await client
      .from("categories")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });
    if (error || !data) {
      console.error("Supabase categories could not be loaded.", error?.message);
      return localCategories;
    }
    return (data as CategoryRow[]).map(toCategory);
  } catch (error) {
    console.error("Supabase categories could not be loaded.", error);
    return localCategories;
  }
}

async function getProducts(): Promise<Product[]> {
  const client = getSupabasePublicServerClient();
  if (!client) return localProducts;
  try {
    const { data, error } = await client
      .from("products")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });
    if (error || !data) {
      console.error("Supabase products could not be loaded.", error?.message);
      return localProducts;
    }
    return (data as ProductRow[]).map(toProduct);
  } catch (error) {
    console.error("Supabase products could not be loaded.", error);
    return localProducts;
  }
}

async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const client = getSupabasePublicServerClient();
  if (!client) return getLocalProductBySlug(slug);
  try {
    const { data, error } = await client
      .from("products")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    if (error) {
      console.error("Supabase product could not be loaded.", error.message);
      return getLocalProductBySlug(slug);
    }
    return data ? toProduct(data as ProductRow) : undefined;
  } catch (error) {
    console.error("Supabase product could not be loaded.", error);
    return getLocalProductBySlug(slug);
  }
}

async function getReviews(): Promise<CustomerReview[]> {
  const client = getSupabasePublicServerClient();
  if (!client) return getPublishedFeaturedReviews();
  try {
    const { data, error } = await client
      .from("customer_reviews")
      .select("*")
      .eq("status", "published")
      .eq("is_featured", true)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });
    if (error || !data) {
      console.error("Supabase reviews could not be loaded.", error?.message);
      return getPublishedFeaturedReviews();
    }
    return (data as ReviewRow[]).map(toReview);
  } catch (error) {
    console.error("Supabase reviews could not be loaded.", error);
    return getPublishedFeaturedReviews();
  }
}

async function getReels(): Promise<Reel[]> {
  const client = getSupabasePublicServerClient();
  if (!client) return localReels;
  try {
    const { data, error } = await client
      .from("reels")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });
    if (error || !data) {
      console.error("Supabase reels could not be loaded.", error?.message);
      return localReels;
    }
    return (data as ReelRow[]).map(toReel);
  } catch (error) {
    console.error("Supabase reels could not be loaded.", error);
    return localReels;
  }
}

async function getSettings(): Promise<SiteSettings> {
  const client = getSupabasePublicServerClient();
  if (!client) return defaultSettings;
  try {
    const { data, error } = await client.from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (error || !data) {
      console.error("Supabase site settings could not be loaded.", error?.message);
      return defaultSettings;
    }
    return toSettings(data as SettingsRow);
  } catch (error) {
    console.error("Supabase site settings could not be loaded.", error);
    return defaultSettings;
  }
}

async function getHomeContent(): Promise<HomeContent> {
  const client = getSupabasePublicServerClient();
  if (!client) return localHomeContent;
  try {
    const { data, error } = await client.from("home_content").select("key,value");
    if (error || !data) {
      console.error("Supabase home content could not be loaded.", error?.message);
      return localHomeContent;
    }
    return toHomeContent(data as HomeContentRow[], localHomeContent);
  } catch (error) {
    console.error("Supabase home content could not be loaded.", error);
    return localHomeContent;
  }
}

async function getFeaturedPieces(): Promise<FeaturedPiece[]> {
  const products = await getProducts();
  const bySlug = new Map(products.map((product) => [product.slug, product]));
  const pieces: FeaturedPiece[] = [];
  // Fixed 6-card layout (in order).
  for (const { slug, className } of FEATURED_LAYOUT) {
    const product = bySlug.get(slug);
    if (product) {
      pieces.push({
        name: product.name,
        slug: product.slug,
        image: product.image,
        className,
        colors: product.colors,
        featured: product.featured,
        discountPercent: product.discountPercent
      });
      continue;
    }
    const fallback = localFeaturedPieces.find((piece) => piece.slug === slug);
    if (fallback) pieces.push({ ...fallback, className });
  }
  // Any additional published products marked featured are appended below the fixed 6.
  const featuredProducts = products.filter(
    (product) => product.status === "published" && product.featured && !bySlug.get(product.slug)
  );
  for (const product of featuredProducts) {
    pieces.push({
      name: product.name,
      slug: product.slug,
      image: product.image,
      className: "home-feature-card",
      colors: product.colors,
      featured: product.featured,
      discountPercent: product.discountPercent
    });
  }
  return pieces;
}

async function getCategoryByName(name: string): Promise<Category | undefined> {
  const categories = await getCategories();
  return categories.find((category) => category.name.toLowerCase() === name.toLowerCase());
}

export const dataSource = {
  getCategories,
  getCategoryByName,
  getProducts,
  getProductBySlug,
  getReviews,
  getReels,
  getSettings,
  getHomeContent,
  getFeaturedPieces
};
