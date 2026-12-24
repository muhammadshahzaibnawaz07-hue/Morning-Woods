import type { Metadata } from "next";
import ProductCatalogue from "@/components/products/ProductCatalogue";
import { dataSource } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Products" };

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
