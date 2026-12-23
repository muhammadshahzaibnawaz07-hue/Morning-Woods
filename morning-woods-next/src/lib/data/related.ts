import type { Product } from "@/types";

/**
 * Rank related products: same category first, then featured pieces, then the
 * rest of the catalogue. Always fills up to `limit` items when enough products
 * exist so the related grid never looks half empty.
 */
export function getRelatedProducts(
  current: Product,
  allProducts: Product[],
  limit = 6
): Product[] {
  const candidates = allProducts.filter(
    (item) => item.id !== current.id && item.slug !== current.slug && item.status === "published"
  );
  const score = (item: Product) =>
    (item.category === current.category ? 4 : 0) + (item.featured ? 2 : 0);
  return candidates
    .sort((a, b) => score(b) - score(a) || a.id - b.id)
    .slice(0, limit);
}
