"use client";

import { useRef, useState } from "react";
import type { Product, PublishStatus } from "@/types";
import type { DashboardStore } from "./useDashboardData";
import { formatPrice, prepareImageForUpload } from "@/lib/images/compress";
import { uploadImageFile } from "@/lib/images/upload-client";
import AdminConfirmDialog from "./AdminConfirmDialog";

const STAR_PATH = "M10 1.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.6 1-5.8-4.2-4.1 5.8-.8L10 1.5z";

function ratingStars(value: number): string {
  const rounded = Math.min(5, Math.max(1, Math.round(value)));
  return "★".repeat(rounded) + "☆".repeat(5 - rounded);
}

interface Props {
  store: DashboardStore;
  editing: Product | null;
  onEdit: (product: Product | null) => void;
  onNotify: (message: string) => void;
}

function toNumberInput(value: number | string | undefined): string {
  return value === undefined || value === null ? "" : String(value);
}

function parseSpecNumber(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function ProductForm({
  store,
  editing,
  onDone,
  onNotify
}: {
  store: DashboardStore;
  editing: Product | null;
  onDone: () => void;
  onNotify: (message: string) => void;
}) {
  const [name, setName] = useState(editing?.name || "");
  const [category, setCategory] = useState(
    editing?.category || (store.data.categories[0] ? store.data.categories[0].name : "")
  );
  const [featured, setFeatured] = useState(editing?.featured ? "yes" : "no");
  const [status, setStatus] = useState<PublishStatus>(editing?.status || "draft");
  const [image, setImage] = useState(editing?.image || "");
  const [gallery, setGallery] = useState<string[]>(editing?.gallery || []);
  const [discountPercent, setDiscountPercent] = useState(
    editing?.discountPercent ? String(editing.discountPercent) : ""
  );
  const [rating, setRating] = useState(editing?.rating ?? 5);
  const galleryFileRef = useRef<HTMLInputElement>(null);
  const [shortDescription, setShortDescription] = useState(editing?.shortDescription || "");
  const [description, setDescription] = useState(editing?.description || "");
  const [height, setHeight] = useState(toNumberInput(editing?.specs?.height));
  const [width, setWidth] = useState(toNumberInput(editing?.specs?.width));
  const [length, setLength] = useState(toNumberInput(editing?.specs?.length));
  const [material, setMaterial] = useState(editing?.specs?.material || editing?.material || "");
  const [colors, setColors] = useState(editing?.specs?.colors || editing?.colors || "");
  const fileRef = useRef<HTMLInputElement>(null);
  const hasImage = image !== "";
  const [uploading, setUploading] = useState(false);

  async function onPickImage(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files && input.files[0];
    if (!file) return;
    setUploading(true);
    onNotify("Uploading image…");
    try {
      const prepared = await prepareImageForUpload(file);
      const uploaded = await uploadImageFile(prepared, "products");
      setImage(uploaded.url);
      onNotify("Product image uploaded.");
    } catch (error) {
      onNotify(error instanceof Error ? error.message : "Could not upload the image.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  async function onPickGallery(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const files = Array.from(input.files || []);
    if (!files.length) return;
    setUploading(true);
    onNotify("Uploading angle images…");
    try {
      const urls: string[] = [];
      for (const file of files.slice(0, Math.max(0, 2 - gallery.length))) {
        const prepared = await prepareImageForUpload(file);
        const uploaded = await uploadImageFile(prepared, "products");
        urls.push(uploaded.url);
      }
      setGallery((current) => [...current, ...urls].slice(0, 2));
      onNotify("Angle images uploaded.");
    } catch (error) {
      onNotify(error instanceof Error ? error.message : "Could not upload the angle images.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (uploading) return;
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const parsedDiscount = Number(discountPercent);
    const discount =
      discountPercent.trim() && Number.isFinite(parsedDiscount)
        ? Math.min(90, Math.max(1, Math.round(parsedDiscount)))
        : null;
    const specs = {
      height: parseSpecNumber(height),
      width: parseSpecNumber(width),
      length: parseSpecNumber(length),
      material: material.trim(),
      colors: colors.trim()
    };
    const product: Product = {
      id: editing ? editing.id : 0,
      slug: editing?.slug || "item" + Date.now(),
      name: trimmedName,
      category,
      price: editing ? editing.price : null,
      priceLabel: editing ? editing.priceLabel : formatPrice(null),
      description: description.trim(),
      shortDescription: shortDescription.trim(),
      material: material.trim(),
      dimensions: editing?.dimensions || "",
      colors: colors.trim(),
      image: image.trim() || "/photos/9.jpg",
      gallery,
      discountPercent: discount,
      rating,
      featured: featured === "yes",
      status,
      specs
    };
    void (async () => {
      const saved = await store.saveProduct(product);
      if (saved) {
        onNotify(editing ? "Product updated." : "Product added.");
        onDone();
      } else {
        onNotify("Product could not be saved. Check the database connection and try again.");
      }
    })();
  }

  return (
    <form id="product-form" onSubmit={onSubmit}>
      <input type="hidden" id="prod-id" value={editing ? String(editing.id) : ""} readOnly />
      <input type="hidden" id="prod-image" value={image} readOnly />
      <div className="form-grid">
        <label className="form-field">
          Product name
          <input
            type="text"
            id="prod-name"
            maxLength={120}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="form-field">
          Category
          <select id="prod-category" required value={category} onChange={(event) => setCategory(event.target.value)}>
            {store.data.categories.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          Featured
          <select id="prod-featured" value={featured} onChange={(event) => setFeatured(event.target.value)}>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </label>
        <label className="form-field">
          Status
          <select id="prod-status" value={status} onChange={(event) => setStatus(event.target.value as PublishStatus)}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <label className="form-field">
          Discount (% off)
          <input
            type="number"
            id="prod-discount"
            min={1}
            max={90}
            placeholder="No discount"
            value={discountPercent}
            onChange={(event) => setDiscountPercent(event.target.value)}
          />
        </label>
        <div className="form-field form-field--wide discount-presets" role="group" aria-label="Discount presets">
          <span className="form-field__label">Quick presets</span>
          <div className="discount-presets__row">
            {[10, 20, 50, 70].map((value) => (
              <button
                key={value}
                type="button"
                className={"discount-preset" + (Number(discountPercent) === value ? " is-active" : "")}
                onClick={() => setDiscountPercent(String(value))}
              >
                {value}% off
              </button>
            ))}
            <button
              type="button"
              className={"discount-preset" + (!discountPercent ? " is-active" : "")}
              onClick={() => setDiscountPercent("")}
            >
              None
            </button>
          </div>
        </div>
        <div className="form-field form-field--wide">
          <span className="form-field__label">Customer rating (stars shown on product card)</span>
          <div className="rating-picker" role="group" aria-label="Customer rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className={"rating-picker__star" + (value <= Math.round(rating) ? " is-active" : "")}
                aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                aria-pressed={Math.round(rating) === value}
                onClick={() => setRating(value)}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d={STAR_PATH} /></svg>
              </button>
            ))}
            <span className="rating-picker__value">{rating.toFixed(1)} / 5</span>
          </div>
        </div>

        <div className="form-field form-field--wide">
          <span className="form-field__label">Product image</span>
          <button
            type="button"
            className="image-picker"
            id="prod-image-picker"
            aria-label="Choose product image"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            <span className="image-picker__preview" id="prod-image-preview">
              <img src={hasImage ? image : "/logo.svg"} alt="" />
            </span>
            <span className="image-picker__copy">
              <strong id="prod-image-title">
                {uploading ? "Uploading image…" : hasImage ? "Product image added" : "Add product image"}
              </strong>
              <small id="prod-image-hint">
                {uploading
                  ? "Please wait while the image uploads."
                  : hasImage
                    ? "Click to replace the current image."
                    : "Click to upload JPG, PNG or WebP · up to 5 MB"}
              </small>
            </span>
            <span className="image-picker__action">{uploading ? "Uploading…" : "Choose image"}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            id="prod-image-file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={onPickImage}
          />
          {hasImage && (
            <button
              type="button"
              className="image-picker__remove"
              id="prod-image-remove"
              onClick={() => {
                setImage("");
                onNotify("Product image removed.");
              }}
            >
              Remove image
            </button>
          )}
        </div>

        <div className="form-field form-field--wide">
          <span className="form-field__label">Additional angle images (up to 2)</span>
          <div className="gallery-picker">
            {gallery.map((url, index) => (
              <div className="gallery-picker__item" key={url + index}>
                <img src={url} alt={`Product angle ${index + 1}`} />
                <button
                  type="button"
                  aria-label={`Remove angle image ${index + 1}`}
                  onClick={() => setGallery((current) => current.filter((_, i) => i !== index))}
                >
                  ×
                </button>
              </div>
            ))}
            {gallery.length < 2 && (
              <button
                type="button"
                className="gallery-picker__add"
                disabled={uploading}
                onClick={() => galleryFileRef.current?.click()}
              >
                + Add angle
              </button>
            )}
          </div>
          <input
            ref={galleryFileRef}
            type="file"
            id="prod-gallery-file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={onPickGallery}
          />
        </div>

        <label className="form-field form-field--wide">
          Short description
          <textarea
            id="prod-short-desc"
            rows={2}
            maxLength={200}
            value={shortDescription}
            onChange={(event) => setShortDescription(event.target.value)}
          />
        </label>
        <label className="form-field form-field--wide">
          Detailed description
          <textarea
            id="prod-desc"
            rows={3}
            maxLength={1000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        <p className="form-section-title">Dimensions &amp; materials</p>
        <label className="form-field">
          Height (cm)
          <input type="number" id="prod-height" min={0} value={height} onChange={(event) => setHeight(event.target.value)} />
        </label>
        <label className="form-field">
          Width (cm)
          <input type="number" id="prod-width" min={0} value={width} onChange={(event) => setWidth(event.target.value)} />
        </label>
        <label className="form-field">
          Length (cm)
          <input type="number" id="prod-length" min={0} value={length} onChange={(event) => setLength(event.target.value)} />
        </label>
        <label className="form-field">
          Material
          <input
            type="text"
            id="prod-material"
            maxLength={80}
            value={material}
            onChange={(event) => setMaterial(event.target.value)}
          />
        </label>
        <label className="form-field">
          Available colors
          <input
            type="text"
            id="prod-colors"
            maxLength={120}
            value={colors}
            onChange={(event) => setColors(event.target.value)}
          />
        </label>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={uploading}>
          {uploading ? "Uploading…" : "Save Product"}
        </button>
        <button type="button" className="btn-outline" id="cancel-product-form" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function ProductsModule({ store, onEdit, onNotify }: Props) {
  const { data } = store;
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    const deleted = await store.deleteProduct(pendingDelete.id);
    setDeleting(false);
    setPendingDelete(null);
    onNotify(deleted ? "Product deleted." : "Product could not be deleted.");
  }

  return (
    <section id="module-products" className="admin-module active">
      <div className="admin-card">
        <div className="admin-card__heading">
          <h2 className="section-title">Products</h2>
          <button type="button" className="btn-primary" id="show-product-form" onClick={() => onEdit(null)}>
            ＋ Add Product
          </button>
        </div>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Discount</th>
                <th>Rating</th>
                <th>Featured</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="products-table-body">
              {data.products.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty-state">
                    No products yet. Add your first product.
                  </td>
                </tr>
              )}
              {data.products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="product-cell">
                      <img src={product.image || "/logo.svg"} alt="" />
                      <div>
                        <strong>{product.name}</strong>
                        <small>{product.shortDescription || ""}</small>
                      </div>
                    </div>
                  </td>
                  <td>{product.category}</td>
                  <td>{product.discountPercent ? `${product.discountPercent}% off` : "—"}</td>
                  <td className="rating-cell" title={`${product.rating.toFixed(1)} out of 5 stars`}>
                    <span className="rating-cell__stars" aria-hidden="true">{ratingStars(product.rating)}</span>
                    <small>{product.rating.toFixed(1)}</small>
                  </td>
                  <td>{product.featured ? "Yes" : "No"}</td>
                  <td>
                    <span className={"status-pill " + (product.status === "published" ? "is-published" : "is-draft")}>
                      {product.status === "published" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="row-actions">
                    <button type="button" className="text-action" onClick={() => onEdit(product)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-action is-danger"
                      onClick={() => setPendingDelete(product)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <AdminConfirmDialog
        open={pendingDelete !== null}
        title="Delete product"
        message={`Are you sure you want to delete "${pendingDelete?.name || ""}"? This cannot be undone.`}
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  );
}
