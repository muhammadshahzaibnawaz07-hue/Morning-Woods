"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Category, CustomerReview, Product, Reel } from "@/types";
import { useDashboardData } from "./useDashboardData";
import AdminModal from "./AdminModal";
import OverviewModule from "./OverviewModule";
import CategoriesModule, { CategoryForm } from "./CategoriesModule";
import ProductsModule, { ProductForm } from "./ProductsModule";
import ReviewsModule, { ReviewForm } from "./ReviewsModule";
import ReelsModule, { ReelForm } from "./ReelsModule";
import MediaModule from "./MediaModule";
import SocialLinksModule from "./SocialLinksModule";
import ProfileModule from "./ProfileModule";

type ModuleKey = "overview" | "categories" | "products" | "reviews" | "reels" | "media" | "social-links" | "profile";

const MODULES: { key: ModuleKey; label: string; title: string; subtitle: string }[] = [
  { key: "overview", label: "Overview", title: "Admin Dashboard", subtitle: "A quick look at your catalogue, reviews, reels, and media." },
  { key: "categories", label: "Categories", title: "Categories", subtitle: "Create and organise the groups for your furniture range." },
  { key: "products", label: "Products", title: "Products", subtitle: "Add items, ratings, discounts, and choose what visitors see." },
  { key: "reviews", label: "Reviews", title: "Reviews", subtitle: "Manage the customer stories shown on the public homepage." },
  { key: "reels", label: "Reels", title: "Reels", subtitle: "Add, edit, and delete the reel videos and topics shown on the homepage." },
  { key: "media", label: "Media", title: "Media", subtitle: "Browse the images and videos used across the website." },
  { key: "social-links", label: "Social Links", title: "Social Links", subtitle: "Manage the profile links shown in the footer and Contact page." },
  { key: "profile", label: "Profile", title: "Profile", subtitle: "Update your display name and check your owner email." }
];

const SIDEBAR_ICONS: Record<ModuleKey, React.ReactNode> = {
  overview: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  categories: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  products: (
    <>
      <path d="M21 8l-9-5-9 5 9 5 9-5z" />
      <path d="M3 8v8l9 5 9-5V8" />
      <path d="M12 13v8" />
    </>
  ),
  reviews: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z" />,
  reels: (
    <>
      <rect x="6" y="3" width="12" height="18" rx="2.5" />
      <path d="M10 8l5 4-5 4V8z" />
    </>
  ),
  media: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="M21 15l-5-5L5 20" />
    </>
  ),
  "social-links": (
    <>
      <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
      <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  )
};

type ModalState =
  | { type: null }
  | { type: "category"; editing: Category | null }
  | { type: "product"; editing: Product | null }
  | { type: "review"; editing: CustomerReview | null }
  | { type: "reel"; editing: Reel | null };

export default function DashboardShell() {
  const store = useDashboardData();
  const [active, setActive] = useState<ModuleKey>("overview");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [modal, setModal] = useState<ModalState>({ type: null });
  const [toast, setToast] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewMessageError, setReviewMessageError] = useState(false);
  const toastTimer = useRef<number | undefined>(undefined);
  const profileRef = useRef<HTMLDivElement>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2600);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const showModule = useCallback((key: ModuleKey) => {
    setActive(key);
    setDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    function syncHash() {
      const hash = window.location.hash.replace("#module-", "");
      if (MODULES.some((item) => item.key === hash)) showModule(hash as ModuleKey);
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [showModule]);

  useEffect(() => {
    if (!dropdownOpen) return;
    function onPointer(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) setDropdownOpen(false);
    }
    document.addEventListener("click", onPointer);
    return () => document.removeEventListener("click", onPointer);
  }, [dropdownOpen]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setDropdownOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const current = MODULES.find((item) => item.key === active) || MODULES[0];
  const closeModal = useCallback(() => setModal({ type: null }), []);

  const onReviewMessage = useCallback((message: string, isError?: boolean) => {
    setReviewMessage(message);
    setReviewMessageError(Boolean(isError));
  }, []);

  const onLogout = useCallback(async () => {
    setDropdownOpen(false);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Sign out request failed.", error);
    }
    window.location.href = "/login";
  }, []);

  const modalTitle =
    modal.type === "category"
      ? modal.editing ? "Edit Category" : "Add Category"
      : modal.type === "product"
        ? modal.editing ? "Edit Product" : "Add Product"
        : modal.type === "review"
          ? modal.editing ? "Edit Review" : "Add Review"
          : modal.type === "reel"
            ? modal.editing ? "Edit Reel" : "Add Reel"
            : "Edit item";

  const modalSubtitle =
    modal.type === "category"
      ? modal.editing
        ? "Update the category details and save your changes."
        : "Create a new group for your furniture range."
      : modal.type === "product"
        ? modal.editing
          ? "Update the product details and save your changes."
          : "Add a new item to your furniture catalogue."
        : modal.type === "review"
          ? modal.editing
            ? "Update this customer story and save your changes."
            : "Share a customer story on the public homepage."
          : modal.type === "reel"
            ? modal.editing
              ? "Update the reel topic, video, or status."
              : "Add a new reel and topic to the homepage filmstrip."
            : "";

  return (
    <>
      <div className="admin-dashboard">
        <aside className="admin-sidebar">
          <div className="sidebar-top">
            <img className="sidebar-logo" src="/logo.svg" alt="Morning Woods Furnishers" />
            <div className="sidebar-brand-text">
              <strong className="sidebar-company">Morning Woods Furnishers</strong>
              <span className="sidebar-tagline">Content manager</span>
            </div>
          </div>
          <nav className="sidebar-nav" aria-label="Dashboard modules">
            <p className="sidebar-label">Workspace</p>
            {MODULES.slice(0, 7).map((item) => (
              <button
                key={item.key}
                type="button"
                className={"sidebar-nav-item" + (active === item.key ? " active" : "")}
                data-module={item.key}
                onClick={() => showModule(item.key)}
              >
                <span className="sidebar-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {SIDEBAR_ICONS[item.key]}
                  </svg>
                </span>
                <span>{item.label}</span>
              </button>
            ))}
            <p className="sidebar-label">Account</p>
            <button
              type="button"
              className={"sidebar-nav-item" + (active === "profile" ? " active" : "")}
              data-module="profile"
              onClick={() => showModule("profile")}
            >
              <span className="sidebar-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {SIDEBAR_ICONS.profile}
                </svg>
              </span>
              <span>Profile</span>
            </button>
          </nav>
          <div className={"sidebar-profile" + (dropdownOpen ? " open" : "")} id="sidebar-profile" ref={profileRef}>
            <button
              type="button"
              className="profile-trigger"
              id="profile-trigger"
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
              onClick={() => setDropdownOpen((open) => !open)}
            >
              <span className="profile-avatar">
                <img src="/logo.svg" alt="" />
              </span>
              <span className="profile-meta">
                <span className="profile-name" id="sidebar-profile-name">{store.data.owner.displayName}</span>
                <span className="profile-role">Owner</span>
              </span>
              <span className="profile-caret" aria-hidden="true">▾</span>
            </button>
            <div className="profile-dropdown" id="profile-dropdown" role="menu">
              <button
                type="button"
                className="dropdown-item"
                data-open-module="profile"
                onClick={() => showModule("profile")}
              >
                My Profile
              </button>
              <button
                type="button"
                className="dropdown-item logout-btn"
                onClick={() => void onLogout()}
              >
                Logout
              </button>
            </div>
          </div>
        </aside>

        <main className="admin-main">
          <header className="admin-topbar">
            <div className="admin-topbar__titles">
              <p className="admin-topbar__eyebrow">Owner area</p>
              <h1 className="page-title" id="page-title">{current.title}</h1>
              <p className="page-subtitle" id="page-subtitle">{current.subtitle}</p>
            </div>
            <div className="admin-topbar__actions">
              <a href="/" className="view-website-btn">
                View Website{" "}
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 17L17 7" />
                  <path d="M8 7h9v9" />
                </svg>
              </a>
            </div>
          </header>

          <div className="admin-content">
            {active === "overview" && (
              <OverviewModule
                store={store}
                onOpenModule={(key) => showModule(key as ModuleKey)}
                onAddProduct={() => {
                  showModule("products");
                  setModal({ type: "product", editing: null });
                }}
                onAddCategory={() => {
                  showModule("categories");
                  setModal({ type: "category", editing: null });
                }}
                onAddReview={() => {
                  showModule("reviews");
                  setModal({ type: "review", editing: null });
                }}
                onAddReel={() => {
                  showModule("reels");
                  setModal({ type: "reel", editing: null });
                }}
              />
            )}
            {active === "categories" && (
              <CategoriesModule
                store={store}
                editing={null}
                onEdit={(category) => setModal({ type: "category", editing: category })}
                onNotify={notify}
              />
            )}
            {active === "products" && (
              <ProductsModule
                store={store}
                editing={null}
                onEdit={(product) => setModal({ type: "product", editing: product })}
                onNotify={notify}
              />
            )}
            {active === "reviews" && (
              <ReviewsModule
                store={store}
                onEdit={(review) => setModal({ type: "review", editing: review })}
                message={reviewMessage}
                messageIsError={reviewMessageError}
                onMessage={onReviewMessage}
              />
            )}
            {active === "reels" && (
              <ReelsModule
                store={store}
                editing={null}
                onEdit={(reel) => setModal({ type: "reel", editing: reel })}
                onNotify={notify}
              />
            )}
            {active === "media" && <MediaModule store={store} />}
            {active === "social-links" && <SocialLinksModule store={store} onNotify={notify} />}
            {active === "profile" && <ProfileModule store={store} onNotify={notify} />}
          </div>

          <footer className="admin-footer">
            <p>© <span id="admin-current-year">{new Date().getFullYear()}</span> Morning Woods Furnishers. All rights reserved.</p>
          </footer>
        </main>

        <AdminModal
          open={modal.type !== null}
          title={modalTitle}
          subtitle={modalSubtitle}
          wide={modal.type === "product" || modal.type === "review" || modal.type === "reel"}
          onClose={closeModal}
        >
          {modal.type === "category" && (
            <CategoryForm
              key={"category-" + (modal.editing?.id ?? "new")}
              store={store}
              editing={modal.editing}
              onDone={closeModal}
              onNotify={notify}
            />
          )}
          {modal.type === "product" && (
            <ProductForm
              key={"product-" + (modal.editing?.id ?? "new")}
              store={store}
              editing={modal.editing}
              onDone={closeModal}
              onNotify={notify}
            />
          )}
          {modal.type === "review" && (
            <ReviewForm
              key={"review-" + (modal.editing?.id ?? "new")}
              store={store}
              editing={modal.editing}
              onDone={closeModal}
              onMessage={onReviewMessage}
            />
          )}
          {modal.type === "reel" && (
            <ReelForm
              key={"reel-" + (modal.editing?.id ?? "new")}
              store={store}
              editing={modal.editing}
              onDone={closeModal}
              onNotify={notify}
            />
          )}
        </AdminModal>
      </div>

      <div className={"admin-toast" + (toast ? " is-visible" : "")} id="admin-toast" role="status" aria-live="polite">
        {toast}
      </div>
    </>
  );
}
