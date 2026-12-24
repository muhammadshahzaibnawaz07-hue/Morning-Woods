import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import { getProductRating } from "@/lib/data/product-ratings";
import type { CustomerReview, FeaturedPiece } from "@/types";

/**
 * Homepage "Featured pieces" grid: the three prototype cards plus the three
 * extra cards that site.js appends on the prototype home page.
 */
export default function FeaturedPieces({
  pieces,
  reviews = []
}: {
  pieces: FeaturedPiece[];
  reviews?: CustomerReview[];
}) {
  return (
    <section>
      <div className="heading">
        <h2>Featured pieces</h2>
        <Link className="more" href="/products">
          All products <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <div className="grid">
        {pieces.map((piece) => (
          <ProductCard
            key={piece.slug}
            name={piece.name}
            slug={piece.slug}
            image={piece.image}
            rating={getProductRating(piece.slug, piece.name, reviews)}
            discountPercent={piece.discountPercent}
            className={piece.className}
          />
        ))}
      </div>
    </section>
  );
}
