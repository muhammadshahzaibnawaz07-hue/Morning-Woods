import "@/styles/home.css";
import "@/styles/site-common.css";
import Header from "@/components/layout/Header";
import SiteFooter from "@/components/layout/SiteFooter";
import WhatsAppBubble from "@/components/layout/WhatsAppBubble";
import ProductQuickView from "@/components/products/ProductQuickView";
import { dataSource } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, products] = await Promise.all([dataSource.getSettings(), dataSource.getProducts()]);
  const quickViewProducts = products
    .filter((product) => product.status === "published")
    .map((product) => ({
      slug: product.slug,
      name: product.name,
      category: product.category,
      description: product.description,
      material: product.material,
      dimensions: product.dimensions,
      image: product.image
    }));

  return (
    <>
      <Header />
      <main className="site-main">{children}</main>
      <SiteFooter settings={settings} />
      <WhatsAppBubble number={settings.whatsapp} />
      <ProductQuickView products={quickViewProducts} phone={settings.phone} />
    </>
  );
}
