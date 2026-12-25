import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CatalogueScrollToTop from "@/components/products/CatalogueScrollToTop";
import ProductCard from "@/components/products/ProductCard";
import ProductGallery from "@/components/products/ProductGallery";
import { getProductRating } from "@/lib/data/product-ratings";
import { getRelatedProducts } from "@/lib/data/related";
import { dataSource } from "@/lib/data/repository";
import { productWhatsAppLink } from "@/lib/data/site";
import { defaultDescription, pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await dataSource.getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const description = product.shortDescription || product.description || defaultDescription;
  return pageMetadata({
    title: product.name,
    description,
    path: "/products/" + product.slug,
    image: product.image,
    keywords: [
      product.name,
      product.category,
      "Morning Woods",
      "Morning Woods furniture",
      product.slug
    ],
    type: "article"
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, settings, allProducts, reviews] = await Promise.all([
    dataSource.getProductBySlug(slug),
    dataSource.getSettings(),
    dataSource.getProducts(),
    dataSource.getReviews()
  ]);
  if (!product || product.status !== "published") notFound();

  const waHref = productWhatsAppLink(product.name, settings.whatsapp);
  const phone = settings.phone.replace(/\D/g, "");
  const related = getRelatedProducts(product, allProducts, 6);
  const hasDiscount = Boolean(product.discountPercent && product.discountPercent > 0);

  return (
    <>
      <CatalogueScrollToTop />
      <section className="mw-detail">
        <nav className="mw-detail__crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/products">Products</Link>
          <span aria-hidden="true">/</span>
          <Link href={"/products#" + product.category}>{product.category}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        <div className="mw-detail__layout">
          <ProductGallery
            name={product.name}
            image={product.image}
            gallery={product.gallery}
            discountPercent={product.discountPercent}
          />

          <div className="mw-detail__info">
            <div className="mw-detail__eyebrow">
              <small>{product.category}</small>
            </div>

            <h1>{product.name}</h1>

            <div className="mw-detail__price-row">
              <span className="mw-detail__price">{product.priceLabel}</span>
              {hasDiscount && (
                <span className="mw-detail__discount">{product.discountPercent}% OFF</span>
              )}
            </div>

            <p className="mw-detail__lead">{product.shortDescription || product.description}</p>
            {product.description && product.description !== product.shortDescription && (
              <p className="mw-detail__copy">{product.description}</p>
            )}

            <div className="mw-detail__finishes">
              <span className="mw-detail__label">Available finishes</span>
              <span className="mw-detail__finish-name">{product.colors || "Custom finishes"}</span>
            </div>

            <div className="mw-detail__actions">
              <a
                className="mw-detail__icon-btn mw-detail__whatsapp"
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Enquire about ${product.name} on WhatsApp`}
                title="Enquire on WhatsApp"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.5 0 .1 5.4.1 12c0 2.1.6 4.1 1.6 5.9L0 24l6.3-1.7a12 12 0 0 0 5.8 1.5h.1c6.6 0 12-5.4 12-12 0-3.2-1.3-6.1-3.7-8.3ZM12.1 21.7a9.7 9.7 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.6 9.6 0 0 1-1.5-5.1c0-5.4 4.4-9.8 9.8-9.8a9.7 9.7 0 0 1 6.9 2.9 9.7 9.7 0 0 1 2.9 6.9c0 5.3-4.4 9.7-9.8 9.7Zm5.4-7.3c-.3-.1-1.6-.8-1.9-.9-.2-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.6.1a7.9 7.9 0 0 1-2.3-1.4 8.5 8.5 0 0 1-1.6-2c-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.8 1.6.7 2.2.7 3 .6.5-.1 1.6-.6 1.8-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3Z" />
                </svg>
              </a>
              {phone && (
                <a
                  className="mw-detail__icon-btn mw-detail__call"
                  href={"tel:+" + phone}
                  aria-label={`Call Morning Woods about ${product.name}`}
                  title="Call us"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M4 3H8L10 8L7 11Q9 15 13 17L16 14L21 16V20Q21 23 14 20Q4 16 2 6Q2 3 4 3Z" />
                  </svg>
                </a>
              )}
              <span className="mw-detail__note">Custom sizes &amp; finishes on request</span>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mw-related">
          <div className="heading">
            <div>
              <small>You may also like</small>
              <h2>Related products</h2>
            </div>
            <Link className="more" href="/products">
              All products <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="grid">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                name={item.name}
                slug={item.slug}
                image={item.image}
                rating={getProductRating(item.slug, item.name, reviews)}
                discountPercent={item.discountPercent}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
