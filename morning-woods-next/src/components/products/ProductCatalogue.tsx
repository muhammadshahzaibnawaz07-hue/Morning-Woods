import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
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
          {products.map((product) => (
            <ProductCard
              key={product.id}
              name={product.name}
              slug={product.slug}
              image={product.image}
              colors={product.colors}
              discountPercent={product.discountPercent}
              className={classFor(product.category)}
            />
          ))}
          {products.length === 0 && <p className="empty-state">No products are published yet.</p>}
        </div>
      </section>
    </div>
  );
}
