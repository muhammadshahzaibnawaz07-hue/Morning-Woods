"use client";

import { useState } from "react";

interface GalleryView {
  src: string;
  label: string;
  zoom: number;
  position: string;
}

function buildViews(image: string, gallery: string[]): GalleryView[] {
  const unique = Array.from(new Set([image, ...gallery].filter(Boolean)));
  const views: GalleryView[] = unique.map((src, index) => ({
    src,
    label: index === 0 ? "Front view" : `Angle ${index + 1}`,
    zoom: 1,
    position: "center"
  }));

  // Provide editorial detail crops when only one or two real photographs exist.
  const details: GalleryView[] = [
    { src: image, label: "Detail view", zoom: 1.55, position: "50% 32%" },
    { src: image, label: "Close-up", zoom: 1.9, position: "40% 65%" }
  ];
  for (const detail of details) {
    if (views.length >= 4) break;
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
