import Link from "next/link";
import CardActions from "@/components/products/CardActions";
import type { Category, Product } from "@/types";

/**
 * Product catalogue, ported from the live prototype #products route:
 * filter links (CSS :target filtering), 3-column card grid, no prices or
 * quick-view popovers.
 */
export default function ProductCatalogue({
  products,
  categories
}: {
  products: Product[];
  categories: Category[];
}) {
  function classFor(categoryName: string): string {
    const index = categories.findIndex((category) => category.name === categoryName);
    return "t" + (index < 0 ? 0 : index);
  }

  return (
    <div id="products">
      <section>
        <small>The collection</small>
        <h1>All Products</h1>
        <div className="filters">
          <Link href="/products">All products</Link>
          {categories.map((category) => (
            <a id={category.name} href={"#" + category.name} key={category.id}>
              {category.name}
            </a>
          ))}
        </div>
        <div className="grid">
          {products.map((product) => {
            const detailHref = "/products/" + product.slug;
            return (
              <article className={classFor(product.category)} key={product.id}>
                <div className="pic">
                  <Link href={detailHref} aria-haspopup="dialog">
                    <img src={product.image} alt={product.name} />
                  </Link>
                </div>
                <Link href={detailHref} aria-haspopup="dialog">
                  <h3>{product.name}</h3>
                </Link>
                <CardActions slug={product.slug} name={product.name} showIcon />
              </article>
            );
          })}
          {products.length === 0 && <p className="empty-state">No products are published yet.</p>}
        </div>
      </section>
    </div>
  );
}
