import type { Product } from "@/types";

function priceLabel(value: number | null): string {
  return value === null ? "Price on request" : "PKR " + value.toLocaleString("en-US");
}

/**
 * Full-resolution companion photo for a prototype embedded photo, when it
 * shows the same product. Some /photos/N.jpg files are a different product,
 * so only verified photo numbers are used as extra angles.
 */
const MATCHING_COMPANION_PHOTOS = new Set(["1", "2", "3", "5", "6", "8", "13", "14", "15"]);

function companionPhoto(image: string): string[] {
  const match = image.match(/\/photos\/embed\/photos(\d+)\./);
  if (!match || !MATCHING_COMPANION_PHOTOS.has(match[1])) return [];
  return [`/photos/${match[1]}.jpg`];
}

function product(
  id: number,
  name: string,
  category: string,
  image: string,
  description: string,
  material: string,
  dimensions: string,
  colors: string,
  featured = false,
  discountPercent: number | null = null
): Product {
  return {
    id,
    slug: "item" + id,
    name,
    category,
    price: null,
    priceLabel: priceLabel(null),
    description,
    shortDescription: description,
    material,
    dimensions,
    colors,
    image,
    gallery: companionPhoto(image),
    discountPercent,
    rating: 5,
    featured,
    status: "published",
    specs: { material, colors }
  };
}

/**
 * All 15 catalogue items from the prototype (#item0 ... #item14 routes in
 * index.html). Photos point to the exact embedded images used by the
 * prototype page (public/photos/embed/photosN.*), not the raw photos folder.
 */
export const products: Product[] = [
  product(0, "Ivory Corner Sofa", "Sofas", "/photos/embed/photos9.jpg", "Deep seats and a low chaise wrap around the corner of the room.", "Ivory upholstery", "Please enquire", "Ivory", true, 50),
  product(1, "Pearl Accent Chair", "Chairs", "/photos/embed/photos2.webp", "A gently shaped back supports a relaxed seat.", "Ivory linen", "78 × 80 cm", "Ivory"),
  product(2, "Regent King Bed", "Beds", "/photos/embed/photos3.webp", "A padded headboard gives quiet evenings a softer landing.", "Tufted velvet", "210 × 220 cm", "Oatmeal"),
  product(3, "Square Coffee Table", "Tables", "/photos/embed/photos4.jpg", "A broad square top rests on a recessed base.", "Dark wood finish", "Please enquire", "Walnut brown"),
  product(4, "Oak Panel Wardrobe", "Wardrobes", "/photos/embed/photos5.webp", "Sliding panels open to a mix of shelves and hanging space.", "Natural oak", "180 × 60 cm", "Natural"),
  product(5, "Natural Dining Set", "Dining", "/photos/embed/photos12.jpg", "A long rectangular table pairs with curved wooden chairs and upholstered seats.", "Light wood finish", "Please enquire", "Natural"),
  product(6, "Forest Sofa", "Sofas", "/photos/embed/photos1.webp", "Deep cushions and a low profile leave room to stretch out.", "Forest velvet", "206 × 90 cm", "Forest green", false, 30),
  product(7, "Loop Lounge Chair", "Chairs", "/photos/embed/photos7.jpg", "Curved wooden arms frame a rounded seat and padded back.", "Ivory upholstery and wood", "Please enquire", "Ivory", true),
  product(8, "Channel Bed", "Beds", "/photos/embed/photos10.jpg", "Soft channels wrap around the headboard and padded bed frame.", "Cream upholstery", "Please enquire", "Cream", true),
  product(9, "Haven Sectional", "Sofas", "/photos/embed/photos6.webp", "Deep cushions and a low profile leave room to stretch out.", "Oatmeal linen", "295 × 170 cm", "Oatmeal"),
  product(10, "Ash Dining Chair", "Chairs", "/photos/embed/photos15.webp", "A gently shaped back supports a relaxed seat.", "Solid ash", "46 × 50 cm", "Natural"),
  product(11, "Curved Sofa", "Sofas", "/photos/embed/photos11.jpg", "A gently curved back follows the sweep of the seat.", "Cream upholstery", "Please enquire", "Cream"),
  product(12, "Dove Tufted Sofa", "Sofas", "/photos/embed/photos8.webp", "Deep cushions and a low profile leave room to stretch out.", "Dove grey fabric", "215 × 92 cm", "Dove grey"),
  product(13, "Bayview Armchair", "Chairs", "/photos/embed/photos13.webp", "A gently shaped back supports a relaxed seat.", "Sand linen", "85 × 88 cm", "Sand"),
  product(14, "Mist Sectional Sofa", "Sofas", "/photos/embed/photos14.webp", "Deep cushions and a low profile leave room to stretch out.", "Mist grey weave", "265 × 165 cm", "Mist grey")
];

/**
 * Homepage "Featured pieces" cards. The first three come from the prototype
 * homepage; site.js appends Forest Sofa, Ash Dining Chair and Oak Panel
 * Wardrobe, exactly in this order.
 */
export const featuredPieces: {
  name: string;
  slug: string;
  image: string;
  className: string;
  colors?: string;
  featured?: boolean;
  discountPercent?: number | null;
}[] = [
  { name: "Ivory Corner Sofa", slug: "item0", image: "/photos/embed/photos9.jpg", className: "t0", colors: "Ivory", featured: true, discountPercent: 50 },
  { name: "Loop Lounge Chair", slug: "item7", image: "/photos/embed/photos7.jpg", className: "t1", colors: "Ivory", featured: true },
  { name: "Channel Bed", slug: "item8", image: "/photos/embed/photos10.jpg", className: "t2", colors: "Cream", featured: true },
  { name: "Forest Sofa", slug: "item6", image: "/photos/embed/photos1.webp", className: "home-feature-card", colors: "Forest green", discountPercent: 30 },
  { name: "Ash Dining Chair", slug: "item10", image: "/photos/embed/photos15.webp", className: "home-feature-card", colors: "Natural" },
  { name: "Oak Panel Wardrobe", slug: "item4", image: "/photos/embed/photos5.webp", className: "home-feature-card", colors: "Natural" }
];

export function getAllProducts(): Product[] {
  return products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((item) => item.slug === slug);
}

export function getProductsByCategory(categoryName: string): Product[] {
  return products.filter((item) => item.category === categoryName);
}
