"use client";

import { useMemo, useState } from "react";
import type { CustomerReview, PublishStatus } from "@/types";
import type { DashboardStore } from "./useDashboardData";
import { prepareImageForUpload } from "@/lib/images/compress";
import { uploadImageFile } from "@/lib/images/upload-client";
import AdminConfirmDialog from "./AdminConfirmDialog";

interface Props {
  store: DashboardStore;
  onEdit: (review: CustomerReview | null) => void;
  message: string;
  messageIsError: boolean;
  onMessage: (message: string, isError?: boolean) => void;
}

export function ReviewForm({
  store,
  editing,
  onDone,
  onMessage
}: {
  store: DashboardStore;
  editing: CustomerReview | null;
  onDone: () => void;
  onMessage: (message: string, isError?: boolean) => void;
}) {
  const [customerName, setCustomerName] = useState(editing?.customerName || "");
  const [customerCity, setCustomerCity] = useState(editing?.customerCity || "");
  const [rating, setRating] = useState(editing ? String(editing.rating) : "5");
  const [relatedProductId, setRelatedProductId] = useState(editing?.relatedProductId || "");
  const [reviewText, setReviewText] = useState(editing?.reviewText || "");
  const [customerImage, setCustomerImage] = useState(editing?.customerImage || "");
  const [furnitureImage, setFurnitureImage] = useState(editing?.furnitureImage || "");
  const [featured, setFeatured] = useState(Boolean(editing?.isFeatured));
  const [status, setStatus] = useState<PublishStatus>(editing?.status || "draft");
  const [busy, setBusy] = useState(false);

  async function onPickImage(
    event: React.ChangeEvent<HTMLInputElement>,
    setter: (value: string) => void
  ) {
    const input = event.target;
    const file = input.files && input.files[0];
    if (!file) return;
    setBusy(true);
    onMessage("Uploading image…", false);
    try {
      const prepared = await prepareImageForUpload(file);
      const uploaded = await uploadImageFile(prepared, "reviews");
      setter(uploaded.url);
      onMessage("Image uploaded.", false);
    } catch (error) {
      onMessage(error instanceof Error ? error.message : "Could not upload the image.", true);
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!customerName.trim() || !reviewText.trim()) return;
    const product = store.data.products.find((item) => String(item.id) === relatedProductId);
    const review: CustomerReview = {
      id: editing ? editing.id : 0,
      customerName: customerName.trim(),
      customerCity: customerCity.trim(),
      customerImage: customerImage || null,
      reviewText: reviewText.trim(),
      rating: Number(rating),
      furnitureImage: furnitureImage || null,
      relatedProductId: relatedProductId || null,
      relatedProductName: product ? product.name : null,
      isFeatured: featured,
      status,
      createdAt: editing ? editing.createdAt : new Date().toISOString()
    };
    void (async () => {
      const saved = await store.saveReview(review);
      if (saved) {
        onMessage(editing ? "Review updated." : "Review added.", false);
        onDone();
      } else {
        onMessage("Review could not be saved. Check the database connection and try again.", true);
      }
    })();
  }

  return (
    <form className="mw-review-admin__editor" id="mw-review-editor" onSubmit={onSubmit}>
      <input type="hidden" name="id" value={editing ? String(editing.id) : ""} readOnly />
      <div className="mw-review-admin__form-grid">
        <label>
          Customer name
          <input
            name="customer_name"
            maxLength={120}
            required
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
          />
        </label>
        <label>
          City or location
          <input
            name="customer_city"
            maxLength={160}
            value={customerCity}
            onChange={(event) => setCustomerCity(event.target.value)}
          />
        </label>
        <label>
          Star rating
          <select name="rating" required value={rating} onChange={(event) => setRating(event.target.value)}>
            <option value="5">5 stars</option>
            <option value="4">4 stars</option>
            <option value="3">3 stars</option>
            <option value="2">2 stars</option>
            <option value="1">1 star</option>
          </select>
        </label>
        <label>
          Related product
          <select
            name="related_product_id"
            value={relatedProductId}
            onChange={(event) => setRelatedProductId(event.target.value)}
          >
            <option value="">No related product</option>
            {store.data.products.map((product) => (
              <option key={product.id} value={String(product.id)}>
                {product.name}
              </option>
            ))}
          </select>
        </label>
        <label className="mw-review-admin__wide">
          Review description
          <textarea
            name="review_text"
            maxLength={4000}
            required
            value={reviewText}
            onChange={(event) => setReviewText(event.target.value)}
          />
        </label>
        <div className="mw-review-admin__image-field">
          <label>
            Customer profile image
            <input
              name="customer_image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => void onPickImage(event, setCustomerImage)}
            />
          </label>
          <small>JPEG, PNG, or WebP; up to 5 MB.</small>
          {customerImage && (
            <div className="mw-review-admin__image-preview">
              <img src={customerImage} alt="Customer profile preview" />
              <button type="button" onClick={() => setCustomerImage("")}>
                Remove image
              </button>
            </div>
          )}
        </div>
        <div className="mw-review-admin__image-field">
          <label>
            Furniture or project image
            <input
              name="furniture_image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => void onPickImage(event, setFurnitureImage)}
            />
          </label>
          <small>JPEG, PNG, or WebP; up to 5 MB.</small>
          {furnitureImage && (
            <div className="mw-review-admin__image-preview">
              <img src={furnitureImage} alt="Furniture preview" />
              <button type="button" onClick={() => setFurnitureImage("")}>
                Remove image
              </button>
            </div>
          )}
        </div>
        <label className="mw-review-admin__check">
          <input
            name="is_featured"
            type="checkbox"
            checked={featured}
            onChange={(event) => setFeatured(event.target.checked)}
          />{" "}
          Featured review
        </label>
        <label>
          Publication status
          <select name="status" value={status} onChange={(event) => setStatus(event.target.value as PublishStatus)}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
      </div>
      <div className="mw-review-admin__actions">
        <button type="submit" className="btn" id="mw-review-save" disabled={busy}>
          {busy ? "Please wait…" : "Save review"}
        </button>
        <button type="button" id="mw-review-dismiss" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function ReviewsModule({ store, onEdit, message, messageIsError, onMessage }: Props) {
  const { data } = store;
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [pendingDelete, setPendingDelete] = useState<CustomerReview | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    const deleted = await store.deleteReview(pendingDelete.id);
    setDeleting(false);
    setPendingDelete(null);
    onMessage(deleted ? "Review deleted." : "Review could not be deleted.", !deleted);
  }

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.reviews.filter((review) => {
      if (ratingFilter && String(review.rating) !== ratingFilter) return false;
      if (statusFilter && review.status !== statusFilter) return false;
      if (!query) return true;
      return [review.customerName, review.customerCity, review.reviewText]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [data.reviews, search, ratingFilter, statusFilter]);

  return (
    <section id="module-reviews" className="admin-module active">
      <div className="mw-review-admin">
        <div className="mw-review-admin__heading">
          <div>
            <p className="mw-review-admin__eyebrow">Customer stories</p>
            <h2>Reviews</h2>
          </div>
          <button type="button" className="btn" id="mw-review-add" onClick={() => onEdit(null)}>
            ＋ Add review
          </button>
        </div>
        <div className="mw-review-admin__filters">
          <label>
            Search
            <input
              id="mw-review-search"
              type="search"
              maxLength={120}
              placeholder="Name, city, or review"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label>
            Rating
            <select
              id="mw-review-rating-filter"
              value={ratingFilter}
              onChange={(event) => setRatingFilter(event.target.value)}
            >
              <option value="">All ratings</option>
              <option value="5">5 stars</option>
              <option value="4">4 stars</option>
              <option value="3">3 stars</option>
              <option value="2">2 stars</option>
              <option value="1">1 star</option>
            </select>
          </label>
          <label>
            Status
            <select
              id="mw-review-status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </label>
        </div>
        <p
          className={"mw-review-admin__message" + (messageIsError ? " is-error" : "")}
          id="mw-review-message"
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
        <div className="mw-review-admin__table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Review</th>
                <th>Rating</th>
                <th>Featured</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="mw-review-rows">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6}>No reviews match these filters.</td>
                </tr>
              )}
              {filtered.map((review) => {
                const description = String(review.reviewText || "");
                return (
                  <tr key={review.id}>
                    <td className="mw-review-admin__customer">
                      {review.customerImage && (
                        <img src={review.customerImage} alt="" width={38} height={38} />
                      )}
                      <strong>{review.customerName}</strong>
                      {review.customerCity && <small>{review.customerCity}</small>}
                    </td>
                    <td>{description.length > 150 ? description.slice(0, 147) + "…" : description}</td>
                    <td>{"★".repeat(review.rating) + "☆".repeat(5 - review.rating)}</td>
                    <td>
                      <button
                        type="button"
                        className={"mw-review-admin__badge" + (review.isFeatured ? " is-featured" : "")}
                        onClick={() => {
                          store.updateReview(review.id, { isFeatured: !review.isFeatured });
                          onMessage("Review updated.", false);
                        }}
                      >
                        {review.isFeatured ? "Featured" : "Feature"}
                      </button>
                    </td>
                    <td>
                      <span
                        className={
                          "mw-review-admin__badge " +
                          (review.status === "published" ? "is-published" : "is-draft")
                        }
                      >
                        {review.status === "published" ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="mw-review-admin__row-actions">
                      <button
                        type="button"
                        className="mw-review-admin__text-action"
                        onClick={() => onEdit(review)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="mw-review-admin__text-action"
                        onClick={() => {
                          store.updateReview(review.id, {
                            status: review.status === "published" ? "draft" : "published"
                          });
                          onMessage("Review updated.", false);
                        }}
                      >
                        {review.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        type="button"
                        className="mw-review-admin__text-action is-danger"
                        onClick={() => setPendingDelete(review)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <AdminConfirmDialog
        open={pendingDelete !== null}
        title="Delete review"
        message={`Are you sure you want to delete the review by "${pendingDelete?.customerName || ""}"? This cannot be undone.`}
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  );
}
