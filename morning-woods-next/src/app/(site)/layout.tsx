import "@/styles/home.css";
import "@/styles/product-detail.css";
import "@/styles/reels.css";
import "@/styles/reviews-carousel.css";
import "@/styles/site-common.css";
import Header from "@/components/layout/Header";
import SiteFooter from "@/components/layout/SiteFooter";
import WhatsAppBubble from "@/components/layout/WhatsAppBubble";
import { dataSource } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await dataSource.getSettings();

  return (
    <>
      <Header />
      <main className="site-main">{children}</main>
      <SiteFooter settings={settings} />
      <WhatsAppBubble number={settings.whatsapp} />
    </>
  );
}
