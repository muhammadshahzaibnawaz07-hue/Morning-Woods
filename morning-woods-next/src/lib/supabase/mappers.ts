import type {
  Category,
  CustomerReview,
  HomeContent,
  Product,
  ProductSpecs,
  Reel,
  SiteSettings,
  SocialLinks
} from "@/types";

/** Raw rows returned by the Supabase tables in supabase/migrations/0001_init.sql. */
export interface CategoryRow {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  parent_id: number | null;
  image_url: string | null;
  status: string;
  sort_order: number;
}

export interface ProductRow {
  id: number;
  slug: string;
  name: string;
  category_id: number | null;
  category_name: string | null;
  price: number | string | null;
  price_label: string | null;
  short_description: string | null;
  description: string | null;
  material: string | null;
  dimensions: string | null;
  colors: string | null;
  specs: ProductSpecs | null;
  image_url: string | null;
  fallback_image_url: string | null;
  gallery_urls: string[] | null;
  discount_percent: number | string | null;
  rating: number | string | null;
  featured: boolean;
  status: string;
  sort_order: number;
}

export interface ReviewRow {
  id: number;
  customer_name: string;
  customer_city: string | null;
  customer_image_url: string | null;
  review_text: string;
  rating: number;
  furniture_image_url: string | null;
  fallback_furniture_image_url: string | null;
  related_product_id: number | null;
  related_product_name: string | null;
  is_featured: boolean;
  status: string;
  created_at: string;
}

export interface ReelRow {
  id: number;
  title: string;
  video_url: string;
  poster_url: string;
  sort_order: number;
  is_published: boolean;
}

export interface SettingsRow {
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  contact_image_url: string | null;
  maps_location: string | null;
  maps_url: string | null;
  instagram: string | null;
  facebook: string | null;
  youtube: string | null;
  tiktok: string | null;
  admin_display_name: string | null;
}

export interface HomeContentRow {
  key: string;
  value: unknown;
}

function publishStatus(value: string): "published" | "draft" {
  return value === "published" ? "published" : "draft";
}

export function toCategory(row: CategoryRow): Category {
  return {
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    description: row.description || "",
    parentId: row.parent_id ? String(row.parent_id) : "",
    status: publishStatus(row.status),
    image: row.image_url || ""
  };
}

export function toProduct(row: ProductRow): Product {
  const rawPrice = row.price === null || row.price === undefined ? null : Number(row.price);
  const price = rawPrice !== null && Number.isFinite(rawPrice) ? rawPrice : null;
  const rawDiscount =
    row.discount_percent === null || row.discount_percent === undefined
      ? null
      : Number(row.discount_percent);
  const discountPercent =
    rawDiscount !== null && Number.isFinite(rawDiscount) && rawDiscount > 0
      ? Math.min(90, Math.round(rawDiscount))
      : null;
  const material = row.material || "";
  const colors = row.colors || "";
  const specs = row.specs && typeof row.specs === "object" ? row.specs : null;
  const gallery = Array.isArray(row.gallery_urls)
    ? row.gallery_urls.filter((url): url is string => typeof url === "string" && url.trim() !== "")
    : [];
  const rawRating = row.rating === null || row.rating === undefined ? NaN : Number(row.rating);
  const rating = Number.isFinite(rawRating) ? Math.min(5, Math.max(1, Math.round(rawRating * 10) / 10)) : 5;
  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    category: row.category_name || "",
    price,
    priceLabel:
      row.price_label || (price === null ? "Price on request" : "PKR " + price.toLocaleString("en-US")),
    description: row.description || "",
    shortDescription: row.short_description || row.description || "",
    material,
    dimensions: row.dimensions || "",
    colors,
    image: row.image_url || row.fallback_image_url || "",
    gallery,
    discountPercent,
    rating,
    featured: Boolean(row.featured),
    status: publishStatus(row.status),
    specs: specs && Object.keys(specs).length ? specs : { material, colors }
  };
}

export function toReview(row: ReviewRow): CustomerReview {
  return {
    id: Number(row.id),
    customerName: row.customer_name,
    customerCity: row.customer_city || "",
    customerImage: row.customer_image_url || null,
    reviewText: row.review_text,
    rating: Number(row.rating) || 5,
    furnitureImage: row.furniture_image_url || row.fallback_furniture_image_url || null,
    relatedProductId:
      row.related_product_id !== null && row.related_product_id !== undefined
        ? String(row.related_product_id)
        : null,
    relatedProductName: row.related_product_name || null,
    isFeatured: Boolean(row.is_featured),
    status: publishStatus(row.status),
    createdAt: row.created_at || new Date().toISOString()
  };
}

export function toReel(row: ReelRow): Reel {
  return {
    id: Number(row.id),
    title: row.title || "",
    video: row.video_url || "",
    poster: row.poster_url || "",
    sortOrder: Number(row.sort_order) || 0,
    isPublished: Boolean(row.is_published)
  };
}

export function toSocialLinks(row: SettingsRow): SocialLinks {
  return {
    instagram: row.instagram || "",
    facebook: row.facebook || "",
    youtube: row.youtube || "",
    tiktok: row.tiktok || ""
  };
}

export function toSettings(row: SettingsRow): SiteSettings {
  return {
    phone: row.phone || "",
    whatsapp: row.whatsapp || "",
    email: row.email || "",
    address: row.address || "",
    contactImage: row.contact_image_url || "/photos/embed/photos0.webp",
    mapsLocation: row.maps_location || "",
    mapsUrl: row.maps_url || "",
    socials: toSocialLinks(row)
  };
}

export function toHomeContent(rows: HomeContentRow[], fallback: HomeContent): HomeContent {
  const result: HomeContent = {
    tourIntro: { ...fallback.tourIntro },
    stats: fallback.stats.map((item) => ({ ...item })),
    reviewsTitle: fallback.reviewsTitle,
    reelsTitle: fallback.reelsTitle
  };
  for (const row of rows) {
    if (!row || typeof row.key !== "string") continue;
    const value = row.value;
    if (row.key === "tourIntro" && value && typeof value === "object" && !Array.isArray(value)) {
      const intro = value as Record<string, unknown>;
      result.tourIntro = {
        small: typeof intro.small === "string" ? intro.small : result.tourIntro.small,
        title: typeof intro.title === "string" ? intro.title : result.tourIntro.title,
        description:
          typeof intro.description === "string" ? intro.description : result.tourIntro.description
      };
    } else if (row.key === "stats" && Array.isArray(value)) {
      const stats = value
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
        .map((item) => ({ end: Number(item.end), label: String(item.label || "") }))
        .filter((item) => Number.isFinite(item.end) && item.label !== "");
      if (stats.length) result.stats = stats;
    } else if (row.key === "reviewsTitle" && typeof value === "string") {
      result.reviewsTitle = value;
    } else if (row.key === "reelsTitle" && typeof value === "string") {
      result.reelsTitle = value;
    }
  }
  return result;
}

/* ------------------------------------------------------------------ */
/* App values -> database payloads (dashboard writes)                   */
/* ------------------------------------------------------------------ */

export function categoryPayload(category: Category) {
  const parent = Number(category.parentId);
  return {
    name: category.name.trim(),
    slug: category.slug.trim(),
    description: category.description || "",
    parent_id: Number.isFinite(parent) && parent > 0 ? parent : null,
    image_url: category.image || "",
    status: publishStatus(category.status)
  };
}

export function productPayload(product: Product, categoryId: number | null) {
  const price = product.price === null || product.price === undefined ? null : Number(product.price);
  return {
    slug: product.slug,
    name: product.name.trim(),
    category_id: categoryId,
    category_name: product.category || "",
    price: price !== null && Number.isFinite(price) ? price : null,
    price_label:
      product.priceLabel ||
      (price === null ? "Price on request" : "PKR " + price.toLocaleString("en-US")),
    short_description: product.shortDescription || "",
    description: product.description || "",
    material: product.material || "",
    dimensions: product.dimensions || "",
    colors: product.colors || "",
    specs: product.specs || {},
    image_url: product.image || "",
    fallback_image_url: product.image || "",
    gallery_urls: Array.isArray(product.gallery) ? product.gallery.filter(Boolean) : [],
    discount_percent:
      product.discountPercent !== null && Number.isFinite(Number(product.discountPercent))
        ? Math.min(90, Math.max(1, Math.round(Number(product.discountPercent))))
        : null,
    rating:
      product.rating !== null && product.rating !== undefined && Number.isFinite(Number(product.rating))
        ? Math.min(5, Math.max(1, Math.round(Number(product.rating) * 10) / 10))
        : 5,
    featured: Boolean(product.featured),
    status: publishStatus(product.status)
  };
}

export function reviewPayload(review: CustomerReview, relatedProductName: string | null) {
  const related = Number(review.relatedProductId);
  return {
    customer_name: review.customerName.trim(),
    customer_city: review.customerCity || "",
    customer_image_url: review.customerImage || null,
    review_text: review.reviewText.trim(),
    rating: Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5))),
    furniture_image_url: review.furnitureImage || null,
    fallback_furniture_image_url: review.furnitureImage || null,
    related_product_id: Number.isFinite(related) && related > 0 ? related : null,
    related_product_name: relatedProductName,
    is_featured: Boolean(review.isFeatured),
    status: publishStatus(review.status)
  };
}

export function reelPayload(reel: Reel) {
  return {
    title: reel.title.trim(),
    video_url: reel.video.trim(),
    poster_url: reel.poster.trim(),
    sort_order: Number.isFinite(Number(reel.sortOrder)) ? Math.round(Number(reel.sortOrder)) : 0,
    is_published: Boolean(reel.isPublished)
  };
}
