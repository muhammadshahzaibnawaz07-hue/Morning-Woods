import Link from "next/link";
import CardActions from "@/components/products/CardActions";
import type { FeaturedPiece } from "@/types";

/**
 * Homepage "Featured pieces" grid: the three prototype cards plus the three
 * extra cards that site.js appends on the prototype home page.
 */
export default function FeaturedPieces({ pieces }: { pieces: FeaturedPiece[] }) {
  return (
    <section>
      <div className="heading">
        <h2>Featured pieces</h2>
        <Link className="more" href="/products">
          All products <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <div className="grid">
        {pieces.map((piece, index) => (
          <article className={piece.className} key={piece.slug}>
            <div className="pic">
              <Link href={"/products/" + piece.slug} aria-haspopup="dialog">
                <img src={piece.image} alt={piece.name} />
              </Link>
            </div>
            <Link href={"/products/" + piece.slug} aria-haspopup="dialog">
              <h3>{piece.name}</h3>
            </Link>
            <CardActions slug={piece.slug} name={piece.name} showIcon={index < 3} />
          </article>
        ))}
      </div>
    </section>
  );
}
