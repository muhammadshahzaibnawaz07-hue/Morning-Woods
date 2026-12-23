"use client";

import { useEffect, useState } from "react";
import { productWhatsAppLink } from "@/lib/data/site";

export interface QuickViewProduct {
  slug: string;
  name: string;
  category: string;
  description: string;
  material: string;
  dimensions: string;
  image: string;
}

/**
 * Prototype product quick-view dialog (site.js setupCards): clicking any card
 * link opens this dialog instead of leaving the page. The card links still
 * point to the product route, so open-in-new-tab keeps working.
 */
export default function ProductQuickView({
  products,
  phone = ""
}: {
  products: QuickViewProduct[];
  phone?: string;
}) {
  const [active, setActive] = useState<QuickViewProduct | null>(null);
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open, dialog]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target as Element | null;
      if (!target || typeof target.closest !== "function") return;
      const clicked = target.closest<HTMLAnchorElement>("a[href]");
      const card = clicked?.closest("article");
      if (!clicked || !card) return;

      const href = clicked.getAttribute("href") || "";
      // Support both the new product card and the legacy .pic card structure.
      const picLink = card.querySelector<HTMLAnchorElement>(".pic a[href], .mw-product-card__media-link[href]");
      const isProductLink = href.startsWith("/products/");
      const matchesPrimary = picLink ? picLink.getAttribute("href") === href : isProductLink;
      if (!isProductLink || !matchesPrimary) return;

      const slug = href.split("/").pop() || "";
      const product = products.find((item) => item.slug === slug);
      if (!product) return;
      event.preventDefault();
      setActive(product);
      setOpen(true);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [products]);

  const phoneDigits = phone.replace(/\D/g, "");
  const waHref = active ? productWhatsAppLink(active.name) : "https://wa.me/";

  return (
    <dialog
      className="mw-product"
      ref={setDialog}
      aria-labelledby="mw-product-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
      onClose={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label="Close product details"
        className="close"
        onClick={() => setOpen(false)}
      >
        Ã—
      </button>
      {active && (
        <>
          <img src={active.image} alt={active.name} />
          <div>
            <small>{active.category}</small>
            <h2 id="mw-product-title">{active.name}</h2>
            <p>{active.description}</p>
            <p className="specs">
              Material &amp; finish Â· {active.material}
              <br />
              Dimensions Â· {active.dimensions}
            </p>
            <a className="btn" href={waHref} target="_blank" rel="noopener noreferrer">
              WhatsApp â†—
            </a>{" "}
            <a className="btn" href={phoneDigits ? "tel:+" + phoneDigits : undefined} hidden={!phoneDigits}>
              Call us
            </a>
          </div>
        </>
      )}
    </dialog>
  );
}
