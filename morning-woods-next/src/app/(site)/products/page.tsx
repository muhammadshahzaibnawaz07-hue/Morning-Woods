import type { Metadata } from "next";
import ProductCatalogue from "@/components/products/ProductCatalogue";
import { dataSource } from "@/lib/data/repository";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Products",
  description:
    "Browse Morning Woods furniture: sofas, chairs, beds, tables, wardrobes and dining sets. See prices, ratings and current offers.",
  path: "/products",
  keywords: [
    "Morning Woods products",
    "sofas",
    "chairs",
    "beds",
    "tables",
    "wardrobes",
    "dining sets"
  ]
});

export default async function ProductsPage() {
  const [allProducts, allCategories, reviews] = await Promise.all([
    dataSource.getProducts(),
    dataSource.getCategories(),
    dataSource.getReviews()
  ]);
  const products = allProducts.filter((product) => product.status === "published");
  const categories = allCategories.filter((category) => category.status === "published");
  return <ProductCatalogue products={products} categories={categories} reviews={reviews} />;
}
