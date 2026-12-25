import type { Metadata } from "next";
import Link from "next/link";
import { dataSource } from "@/lib/data/repository";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Categories",
  description:
    "Explore Morning Woods furniture categories: sofas, chairs, beds, tables, wardrobes, dining sets and more for every room.",
  path: "/categories"
});

export default async function CategoriesPage() {
  const categories = (await dataSource.getCategories()).filter(
    (category) => category.status === "published"
  );
  return (
    <div id="categories">
      <section>
        <small>The collection</small>
        <h1>Categories</h1>
        <div className="grid">
          {categories.map((category) => (
            <Link className="category" href={"/products#" + category.name} key={category.id}>
              <img src={category.image} alt={category.name} />
              <h3>{category.name}</h3>
            </Link>
          ))}
        </div>
        {categories.length === 0 && <p className="empty-state">No categories are published yet.</p>}
      </section>
    </div>
  );
}
