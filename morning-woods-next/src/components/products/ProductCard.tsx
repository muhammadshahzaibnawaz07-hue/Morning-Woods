"use client";

import Link from "next/link";
import { useState } from "react";
import { buildSwatches } from "@/lib/data/product-colors";

export type ProductCardProps = {
  name: string;
  slug: string;
  image: string;
  colors?: string;
  discountPercent?: number | null;
  className?: string;
};

export default function ProductCard({
  name,
  slug,
  image,
  colors,
  discountPercent = null,
  className = "",
}: ProductCardProps) {
  const [saved, setSaved] = useState(false);
  const swatches = buildSwatches(colors);
  const [activeSwatch, setActiveSwatch] = useState(swatches[0]?.name ?? "");
  const href = `/products/${slug}`;
  const hasDiscount = Boolean(discountPercent && discountPercent > 0);

  return (
    <article className={`mw-product-card${className ? ` ${className}` : ""}`}>
      <div className="mw-product-card__media">
        <img src={image} alt={name} className="mw-product-card__img" loading="lazy" />

        {hasDiscount && (
          <span className="mw-product-card__badge mw-product-card__discount">
            {discountPercent}% OFF
          </span>
        )}

        <button
          type="button"
          aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
          aria-pressed={saved}
          className="mw-product-card__wish"
          onClick={() => setSaved((v) => !v)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={saved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mw-product-card__wish-icon"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      </div>

      <div className="mw-product-card__body">
        <h3 className="mw-product-card__title">{name}</h3>

        <div className="mw-product-card__footer">
          <div className="mw-product-card__swatches" role="radiogroup" aria-label={`Available finishes for ${name}`}>
            {swatches.map((swatch) => {
              const isActive = activeSwatch === swatch.name;
              return (
                <button
                  key={swatch.name}
                  type="button"
                  role="radio"
                  aria-label={swatch.name}
                  aria-checked={isActive}
                  className={"mw-product-card__swatch" + (isActive ? " is-active" : "")}
                  style={{ backgroundColor: swatch.hex }}
                  onClick={() => setActiveSwatch(swatch.name)}
                />
              );
            })}
          </div>
        </div>
      </div>

      <Link href={href} className="mw-product-card__link" aria-label={`View ${name} details`} />
    </article>
  );
}
