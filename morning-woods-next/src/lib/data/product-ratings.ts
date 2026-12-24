import type { CustomerReview } from "@/types";

/**
 * Average published customer rating for a product, matched by slug or name.
 * Products without linked reviews fall back to the site's 5-star baseline.
 */
export function getProductRating(
  slug: string,
  name: string,
  reviews: CustomerReview[] = []
): number {
  const matched = reviews.filter(
    (review) =>
      review.status === "published" &&
      (review.relatedProductId === slug ||
        (review.relatedProductName !== null &&
          review.relatedProductName.toLowerCase() === name.toLowerCase()))
  );

  if (matched.length === 0) return 5;

  const average = matched.reduce((total, review) => total + review.rating, 0) / matched.length;
  return Math.round(Math.min(5, Math.max(1, average)) * 10) / 10;
}
