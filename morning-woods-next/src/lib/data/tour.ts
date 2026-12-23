import tourAssets from "./tour-assets.json";
import { getProductBySlug } from "./products";

export interface TourSlide {
  productImage: string;
  name: string;
  category: string;
  description: string;
  material?: string;
  dimensions?: string;
  colors?: string;
  details?: string;
  images: string[];
}

/** The five pieces highlighted by the scroll house tour. */
const tourIds: { slug: string; productId: number }[] = [
  { slug: "item11", productId: 11 },
  { slug: "item0", productId: 0 },
  { slug: "item3", productId: 3 },
  { slug: "item5", productId: 5 },
  { slug: "item8", productId: 8 },
];

const colorByProduct: Record<number, string> = {
  11: "Cream",
  0: "Ivory",
  3: "Walnut brown",
  5: "Natural",
  8: "Cream",
};

export const tourIntro = {
  category: "Morning Woods • House Tour",
  name: "Live in the Details",
  description: "Walk through our spaces and discover furniture designed for everyday living."
};

export const tourEnd = {
  category: "Morning Woods",
  name: "Make it yours.",
  description: "Discover the pieces that bring each room together."
};

export const tourItems: TourSlide[] = tourIds.map(({ slug, productId }) => {
  const product = getProductBySlug(slug);
  if (!product) throw new Error("Missing tour product: " + slug);
  return {
    productImage: product.image,
    name: product.name,
    category: product.category,
    description: product.description,
    material: product.material,
    dimensions: product.dimensions,
    colors: colorByProduct[productId],
    details: "",
    images: []
  };
});

/** The five homepage hero photos, in display order. */
export const tourPhotos = [
  "/photos/embed/photos11.jpg",
  "/photos/embed/photos9.jpg",
  "/photos/embed/photos4.jpg",
  "/photos/embed/photos12.jpg",
  "/photos/embed/photos10.jpg"
] as const;

export const tourMark: string = tourAssets.tourMark;
