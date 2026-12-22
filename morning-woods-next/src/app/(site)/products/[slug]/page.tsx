import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CatalogueScrollToTop from "@/components/products/CatalogueScrollToTop";
import { dataSource } from "@/lib/data/repository";
import { productWhatsAppLink } from "@/lib/data/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await dataSource.getProductBySlug(slug);
  return { title: product ? product.name : "Product not found" };
}

/** Product detail page, matching the prototype #itemN routes exactly. */
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    dataSource.getProductBySlug(slug),
    dataSource.getSettings()
  ]);
  if (!product || product.status !== "published") notFound();
  const waHref = productWhatsAppLink(product.name);
  const phone = settings.phone.replace(/\D/g, "");

  return (
    <>
      <CatalogueScrollToTop />
      <section>
        <Link href={"/products#" + product.category}>← {product.category}</Link>
        <div className="split detail">
          <img src={product.image} alt={product.name} />
          <div>
            <small>{product.category}</small>
            <h2>{product.name}</h2>
            <p>{product.description}</p>
            <p>
              Material &amp; finish · {product.material}
              <br />
              Dimensions · {product.dimensions}
            </p>
            <div className="reach">
              <a className="btn" href={waHref}>
                <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                  <path d="M4 17a10 10 0 1 1 3 3L2 22Z" />
                  <path
                    fill="currentColor"
                    stroke="none"
                    d="M8 6Q5 8 8 13T17 17L18 14L14 12L13 14Q10 13 10 10L12 9L10 6Z"
                  />
                </svg>
                WhatsApp
              </a>
              {phone && (
                <a className="btn" href={"tel:+" + phone}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M4 3H8L10 8L7 11Q9 15 13 17L16 14L21 16V20Q21 23 14 20Q4 16 2 6Q2 3 4 3Z" />
                  </svg>
                  Call us
                </a>
              )}
            </div>
            <p className="demoLine">Demo phone · {settings.phone}</p>
          </div>
        </div>
      </section>
    </>
  );
}
