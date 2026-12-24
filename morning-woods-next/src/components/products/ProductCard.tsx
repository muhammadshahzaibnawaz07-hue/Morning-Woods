"use client";

import Link from "next/link";
import { useState } from "react";

const STAR_PATH = "M10 1.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.6 1-5.8-4.2-4.1 5.8-.8L10 1.5z";

export type ProductCardProps = {
  name: string;
  slug: string;
  image: string;
  rating?: number;
  discountPercent?: number | null;
  className?: string;
};

export default function ProductCard({
  name,
  slug,
  image,
  rating = 5,
  discountPercent = null,
  className = "",
}: ProductCardProps) {
  const [saved, setSaved] = useState(false);
  const href = `/products/${slug}`;
  const hasDiscount = Boolean(discountPercent && discountPercent > 0);
  const score = Math.round(Math.min(5, Math.max(1, rating)) * 10) / 10;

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
          <div
            className="mw-product-card__rating"
            role="img"
            aria-label={`Customer rating: ${score.toFixed(1)} out of 5 stars`}
          >
            <span className="mw-product-card__rating-label">Customer rating</span>
            <span className="mw-product-card__rating-row">
              <span className="mw-product-card__stars" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((index) => {
                  const fill = Math.min(1, Math.max(0, score - index));
                  return (
                    <span className="mw-product-card__star" key={index}>
                      <svg viewBox="0 0 20 20" aria-hidden="true"><path d={STAR_PATH} /></svg>
                      <span
                        className="mw-product-card__star-fill"
                        style={{ width: `${fill * 100}%` }}
                      >
                        <svg viewBox="0 0 20 20" aria-hidden="true"><path d={STAR_PATH} /></svg>
                      </span>
                    </span>
                  );
                })}
              </span>
              <span className="mw-product-card__score">{score.toFixed(1)}</span>
            </span>
          </div>
        </div>
      </div>

      <Link href={href} className="mw-product-card__link" aria-label={`View ${name} details`} />
    </article>
  );
}
