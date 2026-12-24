"use client";

import type { DashboardStore } from "./useDashboardData";

interface OverviewProps {
  store: DashboardStore;
  onOpenModule: (module: string) => void;
  onAddProduct: () => void;
  onAddCategory: () => void;
  onAddReview: () => void;
  onAddReel: () => void;
}

function dashboardPrice(value: number | null | undefined): string {
  return "PKR " + Number(value || 0).toLocaleString("en-US");
}

export default function OverviewModule({ store, onOpenModule, onAddProduct, onAddCategory, onAddReview, onAddReel }: OverviewProps) {
  const { data } = store;
  const productCount = data.products.length;
  const categoryCount = data.categories.length;
  const reviewCount = data.reviews.length;
  const mediaCount = new Set(
    [...data.products.map((item) => item.image), ...data.categories.map((item) => item.image), ...data.reels.map((item) => item.video || item.poster)].filter(Boolean)
  ).size;
  const publishedProducts = data.products.filter((item) => item.status === "published").length;
  const draftProducts = data.products.filter((item) => item.status === "draft").length;
  const publishedCategories = data.categories.filter((item) => item.status === "published").length;
  const publishedReviews = data.reviews.filter((item) => item.status === "published").length;
  const recent = data.products.slice(-4).reverse();

  return (
    <section id="module-overview" className="admin-module active">
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-card__top">
            <span className="stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 8l-9-5-9 5 9 5 9-5z" />
                <path d="M3 8v8l9 5 9-5V8" />
                <path d="M12 13v8" />
              </svg>
            </span>
            <h3 className="stat-title">Total Products</h3>
          </div>
          <div className="stat-value" id="stat-total-products">{productCount}</div>
          <p className="stat-note">Items in the catalogue</p>
        </article>
        <article className="stat-card">
          <div className="stat-card__top">
            <span className="stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              </svg>
            </span>
            <h3 className="stat-title">Total Categories</h3>
          </div>
          <div className="stat-value" id="stat-total-categories">{categoryCount}</div>
          <p className="stat-note">Groups for your products</p>
        </article>
        <article className="stat-card">
          <div className="stat-card__top">
            <span className="stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z" />
              </svg>
            </span>
            <h3 className="stat-title">Total Reviews</h3>
          </div>
          <div className="stat-value" id="stat-total-reviews">{reviewCount}</div>
          <p className="stat-note">Customer stories submitted</p>
        </article>
        <article className="stat-card">
          <div className="stat-card__top">
            <span className="stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="8.5" cy="9.5" r="1.5" />
                <path d="M21 15l-5-5L5 20" />
              </svg>
            </span>
            <h3 className="stat-title">Total Media</h3>
          </div>
          <div className="stat-value" id="stat-total-media">{mediaCount}</div>
          <p className="stat-note">Images and videos available</p>
        </article>
      </div>

      <div className="overview-grid">
        <div className="admin-card">
          <div className="admin-card__heading">
            <h2 className="section-title">Recent Products</h2>
            <button type="button" className="btn-outline" onClick={() => onOpenModule("products")}>
              Manage products
            </button>
          </div>
          <div className="recent-products-list" id="recent-products-list">
            {recent.length === 0 && <p className="empty-state">No products yet. Add your first product.</p>}
            {recent.map((product) => (
              <div className="recent-product" key={product.id}>
                <img src={product.image || "/logo.svg"} alt="" />
                <div>
                  <strong>{product.name}</strong>
                  <span>
                    {product.category} · {dashboardPrice(product.price)}
                  </span>
                </div>
                <span className={"status-pill " + (product.status === "published" ? "is-published" : "is-draft")}>
                  {product.status === "published" ? "Published" : "Draft"}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="overview-side">
          <div className="admin-card">
            <div className="admin-card__heading">
              <h2 className="section-title">Content Status</h2>
            </div>
            <p className="section-note">What visitors can see on the website right now.</p>
            <div className="status-group">
              <h3 className="status-group__title">Products</h3>
              <div className="status-row">
                <span className="status-dot is-live" aria-hidden="true"></span>
                <span className="status-label">Published</span>
                <span className="status-count" id="stat-published-products">{publishedProducts}</span>
              </div>
              <div className="status-row">
                <span className="status-dot is-draft" aria-hidden="true"></span>
                <span className="status-label">Draft</span>
                <span className="status-count" id="stat-draft-products">{draftProducts}</span>
              </div>
              <div className="status-row">
                <span className="status-dot is-off" aria-hidden="true"></span>
                <span className="status-label">Unpublished</span>
                <span className="status-count" id="stat-unpublished-products">0</span>
              </div>
            </div>
            <div className="status-group">
              <h3 className="status-group__title">Categories</h3>
              <div className="status-row">
                <span className="status-dot is-live" aria-hidden="true"></span>
                <span className="status-label">Published</span>
                <span className="status-count" id="stat-published-categories">{publishedCategories}</span>
              </div>
            </div>
            <div className="status-group">
              <h3 className="status-group__title">Reviews</h3>
              <div className="status-row">
                <span className="status-dot is-live" aria-hidden="true"></span>
                <span className="status-label">Published</span>
                <span className="status-count" id="stat-published-reviews">{publishedReviews}</span>
              </div>
            </div>
            <div className="status-group">
              <h3 className="status-group__title">Reels</h3>
              <div className="status-row">
                <span className="status-dot is-live" aria-hidden="true"></span>
                <span className="status-label">Published</span>
                <span className="status-count" id="stat-published-reels">{data.reels.filter((item) => item.isPublished).length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__heading">
          <h2 className="section-title">Quick Actions</h2>
        </div>
        <div className="actions-grid">
          <button type="button" className="action-btn" data-quick-action="product" onClick={onAddProduct}>
            <span className="action-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 8l-9-5-9 5 9 5 9-5z" />
                <path d="M3 8v8l9 5 9-5V8" />
                <path d="M12 13v8" />
              </svg>
            </span>
            <span className="action-text">
              <strong>Add Product</strong>
              <small>Create a catalogue item</small>
            </span>
            <span className="action-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className="action-btn" data-quick-action="category" onClick={onAddCategory}>
            <span className="action-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <path d="M12 11v5" />
                <path d="M9.5 13.5h5" />
              </svg>
            </span>
            <span className="action-text">
              <strong>Add Category</strong>
              <small>Organise your range</small>
            </span>
            <span className="action-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className="action-btn" data-quick-action="review" onClick={onAddReview}>
            <span className="action-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z" />
                <path d="M12 8v8" />
                <path d="M8 12h8" />
              </svg>
            </span>
            <span className="action-text">
              <strong>Add Review</strong>
              <small>Share a customer story</small>
            </span>
            <span className="action-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className="action-btn" data-quick-action="reel" onClick={onAddReel}>
            <span className="action-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="3" width="12" height="18" rx="2.5" />
                <path d="M10 8l5 4-5 4V8z" />
              </svg>
            </span>
            <span className="action-text">
              <strong>Add Reel</strong>
              <small>Share a new reel topic</small>
            </span>
            <span className="action-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className="action-btn" data-quick-action="media" onClick={() => onOpenModule("media")}>
            <span className="action-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="8.5" cy="9.5" r="1.5" />
                <path d="M21 15l-5-5L5 20" />
              </svg>
            </span>
            <span className="action-text">
              <strong>Open Media</strong>
              <small>Browse project images</small>
            </span>
            <span className="action-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  );
}
