"use client";

import { useMemo, useState } from "react";
import type { DashboardStore } from "./useDashboardData";

interface MediaEntry {
  src: string;
  status: "published" | "draft";
  type: "product" | "category" | "reel";
  isVideo: boolean;
  label: string;
  meta: string;
}

const VIDEO_PATTERN = /\.(mp4|webm|ogg)([?#].*)?$/i;

/** Media Library: product and category images, plus reels. */
export default function MediaModule({ store }: { store: DashboardStore }) {
  const { data } = store;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "product" | "category" | "reel">("all");

  const entries = useMemo<MediaEntry[]>(() => {
    const items: MediaEntry[] = [];
    data.products.forEach((product) => {
      if (!product.image) return;
      items.push({
        src: product.image,
        status: product.status,
        type: "product",
        isVideo: VIDEO_PATTERN.test(product.image),
        label: product.name || "Product image",
        meta: "Product image"
      });
    });
    data.categories.forEach((category) => {
      if (!category.image) return;
      items.push({
        src: category.image,
        status: category.status,
        type: "category",
        isVideo: VIDEO_PATTERN.test(category.image),
        label: category.name || "Category image",
        meta: "Category image"
      });
    });
    data.reels.forEach((reel) => {
      const src = reel.video || reel.poster;
      if (!src) return;
      items.push({
        src,
        status: reel.isPublished ? "published" : "draft",
        type: "reel",
        isVideo: Boolean(reel.video) || VIDEO_PATTERN.test(src),
        label: reel.title || "Reel",
        meta: "Reel"
      });
    });
    const seen = new Set<string>();
    return items.filter((item) => {
      const key = item.type + "::" + item.src;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [data.products, data.categories, data.reels]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return entries.filter((item) => {
      if (filter !== "all" && item.type !== filter) return false;
      if (query && !item.label.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [entries, search, filter]);

  const totalImages = entries.filter((item) => !item.isVideo).length;
  const totalVideos = entries.filter((item) => item.isVideo).length;
  const published = entries.filter((item) => item.status === "published").length;
  const draft = entries.length - published;
  const countNote = entries.length + (entries.length === 1 ? " item" : " items");

  return (
    <section id="module-media" className="admin-module active">
      <div className="admin-card media-library">
        <div className="admin-card__heading">
          <div>
            <h2 className="section-title">Media Library</h2>
          </div>
          <span className="admin-muted" id="media-count-note">{countNote}</span>
        </div>
        <div className="media-stats">
          <div className="media-stat">
            <span className="media-stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="8.5" cy="9.5" r="1.5" />
                <path d="M21 15l-5-5L5 20" />
              </svg>
            </span>
            <div>
              <div className="media-stat-value" id="media-total-images">{totalImages}</div>
              <div className="media-stat-label">Total Images</div>
            </div>
          </div>
          <div className="media-stat">
            <span className="media-stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="15" height="14" rx="2" />
                <path d="M22 8l-4 3 4 3V8z" />
              </svg>
            </span>
            <div>
              <div className="media-stat-value" id="media-total-videos">{totalVideos}</div>
              <div className="media-stat-label">Total Videos</div>
            </div>
          </div>
          <div className="media-stat">
            <span className="media-stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </span>
            <div>
              <div className="media-stat-value" id="media-published-count">{published}</div>
              <div className="media-stat-label">Published</div>
            </div>
          </div>
          <div className="media-stat">
            <span className="media-stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
            <div>
              <div className="media-stat-value" id="media-draft-count">{draft}</div>
              <div className="media-stat-label">Draft</div>
            </div>
          </div>
        </div>
        <div className="media-toolbar">
          <label className="media-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              type="search"
              id="media-search"
              placeholder="Search media by name"
              maxLength={120}
              aria-label="Search media by name"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <div className="media-filters" role="group" aria-label="Filter media">
            {(["all", "product", "category", "reel"] as const).map((key) => (
              <button
                key={key}
                type="button"
                className={"media-filter" + (filter === key ? " is-active" : "")}
                data-media-filter={key}
                onClick={() => setFilter(key)}
              >
                {key === "all" ? "All" : key === "product" ? "Products" : key === "category" ? "Categories" : "Reels"}
              </button>
            ))}
          </div>
        </div>
        <div className="media-grid" id="images-grid">
          {filtered.map((item) => (
            <figure className="media-card" key={item.type + "::" + item.src}>
              <div className="media-card__thumb">
                {item.isVideo ? (
                  <video src={item.src} controls preload="metadata" />
                ) : (
                  <img src={item.src} alt={item.label} loading="lazy" />
                )}
                <span className="media-card__tag">
                  {item.type === "product" ? "Product" : item.type === "category" ? "Category" : "Reel"}
                </span>
                <span
                  className={
                    "status-pill media-card__status " +
                    (item.status === "published" ? "is-published" : "is-draft")
                  }
                >
                  {item.status === "published" ? "Published" : "Draft"}
                </span>
              </div>
              <figcaption className="media-card__body">
                <strong title={item.label}>{item.label}</strong>
                <small>{item.meta}</small>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="media-empty" id="media-empty" hidden={filtered.length > 0}>
          {entries.length ? "No media matches this filter." : "No media yet. Add products, categories, or reels to fill the library."}
        </p>
      </div>
    </section>
  );
}