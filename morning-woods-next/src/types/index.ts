export type PublishStatus = "published" | "draft";

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  parentId: string;
  status: PublishStatus;
  image: string;
}

export interface ProductSpecs {
  height?: number;
  width?: number;
  length?: number;
  material: string;
  colors: string;
  dimensions?: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: string;
  price: number | null;
  priceLabel: string;
  description: string;
  shortDescription: string;
  material: string;
  dimensions: string;
  colors: string;
  image: string;
  gallery: string[];
  discountPercent: number | null;
  rating: number;
  featured: boolean;
  status: PublishStatus;
  specs?: ProductSpecs;
}

export interface CustomerReview {
  id: number;
  customerName: string;
  customerCity: string;
  customerImage: string | null;
  reviewText: string;
  rating: number;
  furnitureImage: string | null;
  relatedProductName: string | null;
  relatedProductId: string | null;
  isFeatured: boolean;
  status: PublishStatus;
  createdAt: string;
}

export interface Reel {
  id: number;
  title: string;
  video: string;
  poster: string;
  sortOrder: number;
  isPublished: boolean;
}

export type MediaKind = "image" | "video";

export interface MediaItem {
  id: number;
  name: string;
  url: string;
  kind: MediaKind;
  source: "local" | "imagekit";
  createdAt: string;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  youtube: string;
  tiktok: string;
}

export interface SiteSettings {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  contactImage: string;
  mapsLocation: string;
  mapsUrl: string;
  socials: SocialLinks;
}

export interface StatItem {
  end: number;
  label: string;
}

export interface HomeContent {
  tourIntro: { small: string; title: string; description: string };
  stats: StatItem[];
  reviewsTitle: string;
  reelsTitle: string;
}

export interface OwnerProfile {
  displayName: string;
  email: string;
}

export interface FeaturedPiece {
  name: string;
  slug: string;
  image: string;
  className: string;
  colors?: string;
  featured?: boolean;
  discountPercent?: number | null;
}

/** Everything the admin dashboard loads and edits (stored in Supabase). */
export interface DashboardData {
  categories: Category[];
  products: Product[];
  reviews: CustomerReview[];
  reels: Reel[];
  owner: OwnerProfile;
  settings: SocialLinks;
}
