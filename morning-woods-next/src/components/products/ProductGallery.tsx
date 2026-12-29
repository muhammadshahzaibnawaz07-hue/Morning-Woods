"use client";

import { useState } from "react";

interface GalleryView {
  src: string;
  label: string;
  zoom: number;
  position: string;
}

const MAX_VIEWS = 3;

function buildViews(image: string, gallery: string[]): GalleryView[] {
  const main = (image || "").trim();
  const unique = Array.from(
    new Set([main, ...gallery.map((src) => (src || "").trim())].filter(Boolean))
  );

  // The product detail page shows exactly three views: the main card image
  // first, then up to two alternate angles.
  const views: GalleryView[] = unique.slice(0, MAX_VIEWS).map((src, index) => ({
    src,
    label: index === 0 ? "Front view" : `Angle ${index + 1}`,
    zoom: 1,
    position: "center"
  }));

  // When fewer than three real photos exist, add editorial detail crops of the
  // product's own main image. This keeps every view tied to this product.
  const details: GalleryView[] = [
    { src: main, label: "Detail view", zoom: 1.55, position: "50% 32%" },
    { src: main, label: "Close-up", zoom: 1.9, position: "40% 65%" }
  ];
  for (const detail of details) {
    if (views.length >= MAX_VIEWS) break;
    if (!detail.src) break;
    views.push(detail);
  }
  return views;
}

export default function ProductGallery({
  name,
  image,
  gallery = [],
  discountPercent = null
}: {
  name: string;
  image: string;
  gallery?: string[];
  discountPercent?: number | null;
}) {
  const views = buildViews(image, gallery);
  const [active, setActive] = useState(0);
  const current = views[active] ?? views[0];
  const hasDiscount = Boolean(discountPercent && discountPercent > 0);

  function step(direction: number) {
    setActive((index) => (index + direction + views.length) % views.length);
  }

  if (!current) return null;

  return (
    <div className="mw-gallery">
      <div className="mw-gallery__thumbs" role="tablist" aria-label={`${name} views`}>
        {views.map((view, index) => (
          <button
            key={`${view.src}-${view.label}-${index}`}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-label={view.label}
            title={view.label}
            className={"mw-gallery__thumb" + (index === active ? " is-active" : "")}
            onClick={() => setActive(index)}
          >
            <img
              src={view.src}
              alt=""
              loading="lazy"
              style={{ transform: `scale(${view.zoom})`, objectPosition: view.position }}
            />
          </button>
        ))}
      </div>

      <div
        className="mw-gallery__stage"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
      >
        <img
          src={current.src}
          alt={`${name} — ${current.label}`}
          className="mw-gallery__main"
          style={{ transform: `scale(${current.zoom})`, objectPosition: current.position }}
        />

        {hasDiscount && (
          <span className="mw-gallery__badge mw-gallery__discount">{discountPercent}% OFF</span>
        )}

        <span className="mw-gallery__caption">{current.label}</span>

        {views.length > 1 && (
          <div className="mw-gallery__arrows">
            <button type="button" aria-label="Previous image" onClick={() => step(-1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" aria-label="Next image" onClick={() => step(1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
