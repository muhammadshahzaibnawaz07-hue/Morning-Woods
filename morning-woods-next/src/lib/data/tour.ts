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
  { slug: "item0", productId: 0 },
  { slug: "item3", productId: 3 },
  { slug: "item5", productId: 5 },
  { slug: "item8", productId: 8 },
  { slug: "item7", productId: 7 }
];

const colorByProduct: Record<number, string> = {
  0: "Ivory",
  3: "Walnut brown",
  5: "Natural",
  8: "Cream",
  7: "Ivory"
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

/** Ten HD tour frames in order: 3 extracted frames + 6 photos + 1 extracted frame. */
export const tourHdFrames: { src: string; photo: boolean }[] = [
  { src: tourAssets.clearTour[0], photo: false },
  { src: tourAssets.clearTour[1], photo: false },
  { src: tourAssets.clearTour[2], photo: false },
  { src: "/photos/embed/photos11.jpg", photo: true },
  { src: "/photos/embed/photos9.jpg", photo: true },
  { src: "/photos/embed/photos4.jpg", photo: true },
  { src: "/photos/embed/photos12.jpg", photo: true },
  { src: "/photos/embed/photos10.jpg", photo: true },
  { src: "/photos/embed/photos7.jpg", photo: true },
  { src: tourAssets.clearTour[3], photo: false }
];

/** 35 original GIF frames used by the "Original GIF" tour mode. */
export const tourGifFrames: string[] = tourAssets.originals;

export const tourMark: string = tourAssets.tourMark;
