"use client";

import { useRef, useState } from "react";
import type { Category, PublishStatus } from "@/types";
import type { DashboardStore } from "./useDashboardData";
import { prepareImageForUpload } from "@/lib/images/compress";
import { uploadImageFile } from "@/lib/images/upload-client";
import AdminConfirmDialog from "./AdminConfirmDialog";

interface Props {
  store: DashboardStore;
  editing: Category | null;
  onEdit: (category: Category | null) => void;
  onNotify: (message: string) => void;
}

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-");
}

export function CategoryForm({
  store,
  editing,
  onDone,
  onNotify
}: {
  store: DashboardStore;
  editing: Category | null;
  onDone: () => void;
  onNotify: (message: string) => void;
}) {
  const [name, setName] = useState(editing?.name || "");
  const [slug, setSlug] = useState(editing?.slug || "");
  const [description, setDescription] = useState(editing?.description || "");
  const [parentId, setParentId] = useState(editing?.parentId || "");
  const [status, setStatus] = useState<PublishStatus>(editing?.status || "published");
  const [image, setImage] = useState(editing?.image || "");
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
      // Category thumbnails are small: resize to 400px, then upload.
      const prepared = await prepareImageForUpload(file, { maxDim: 400, quality: 0.72 });
      const uploaded = await uploadImageFile(prepared, "categories");
      setImage(uploaded.url);
      onNotify("Category image uploaded.");
    } catch (error) {
      onNotify(error instanceof Error ? error.message : "Could not upload the image.");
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
    const category: Category = {
      id: editing ? editing.id : 0,
      name: trimmedName,
      slug: slug.trim() || slugify(trimmedName),
      description: description.trim(),
      parentId,
      status,
      image
    };
    void (async () => {
      const saved = await store.saveCategory(category);
      if (saved) {
        onNotify(editing ? "Category updated." : "Category added.");
        onDone();
      } else {
        onNotify("Category could not be saved. Check the database connection and try again.");
      }
    })();
  }

  return (
    <form id="category-form" onSubmit={onSubmit}>
      <input type="hidden" id="cat-id" value={editing ? String(editing.id) : ""} readOnly />
      <div className="form-grid">
        <label className="form-field">
          Category name
          <input
            type="text"
            id="cat-name"
            maxLength={80}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="form-field">
          Slug
          <input
            type="text"
            id="cat-slug"
            maxLength={80}
            placeholder="e.g. living-room"
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
          />
        </label>
        <label className="form-field form-field--wide">
          Description
          <textarea
            id="cat-description"
            rows={3}
            maxLength={400}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        <label className="form-field">
          Parent category
          <select id="cat-parent" value={parentId} onChange={(event) => setParentId(event.target.value)}>
            <option value="">None (Top Level)</option>
            {store.data.categories.map((category) => (
              <option key={category.id} value={String(category.id)}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          Status
          <select id="cat-status" value={status} onChange={(event) => setStatus(event.target.value as PublishStatus)}>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </label>
      </div>
      <div className="form-preview">
        <strong id="cat-image-preview">
          {uploading ? "Uploading image…" : hasImage ? "Category image added" : "No image selected"}
        </strong>
        {hasImage && (
          <button
            type="button"
            className="image-picker__remove"
            id="cat-image-remove"
            onClick={() => {
              setImage("");
              onNotify("Category image removed.");
            }}
          >
            Remove image
          </button>
        )}
      </div>
      <label className="form-field form-field--wide" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          ref={fileRef}
          type="file"
          id="cat-image-file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={onPickImage}
        />
        <button
          type="button"
          className="image-picker"
          id="cat-image-browse"
          aria-label="Choose category image"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          <span className="image-picker__preview" id="cat-image-preview-small">
            <img src={hasImage ? image : "/logo.svg"} alt="" />
          </span>
          <span className="image-picker__action">{uploading ? "Uploading…" : "Choose image"}</span>
        </button>
      </label>
      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={uploading}>
          {uploading ? "Uploading…" : "Save Category"}
        </button>
        <button type="button" className="btn-outline" id="cancel-category-form" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function CategoriesModule({ store, onEdit, onNotify }: Props) {
  const { data } = store;
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    const deleted = await store.deleteCategory(pendingDelete.id);
    setDeleting(false);
    setPendingDelete(null);
    onNotify(deleted ? "Category deleted." : "Category could not be deleted.");
  }

  function parentName(parentId: string): string {
    if (!parentId) return "Top level";
    const parent = data.categories.find((category) => String(category.id) === String(parentId));
    return parent ? parent.name : "Top level";
  }

  return (
    <section id="module-categories" className="admin-module active">
      <div className="admin-card">
        <div className="admin-card__heading">
          <h2 className="section-title">Categories</h2>
          <button type="button" className="btn-primary" id="show-category-form" onClick={() => onEdit(null)}>
            ＋ Add Category
          </button>
        </div>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Description</th>
                <th>Parent</th>
                <th>Products</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="categories-table-body">
              {data.categories.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No categories yet. Add your first category.
                  </td>
                </tr>
              )}
              {data.categories.map((category) => (
                <tr key={category.id}>
                  <td>
                    <img
                      src={category.image || "/photos/9.jpg"}
                      alt={category.name + " thumbnail"}
                      className="cat-thumb"
                    />
                    {category.name}
                  </td>
                  <td>{category.description || "—"}</td>
                  <td>{parentName(category.parentId)}</td>
                  <td>{data.products.filter((product) => product.category === category.name).length}</td>
                  <td>
                    <span className={"status-pill " + (category.status === "published" ? "is-published" : "is-draft")}>
                      {category.status === "published" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="row-actions">
                    <button type="button" className="text-action" onClick={() => onEdit(category)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-action is-danger"
                      onClick={() => setPendingDelete(category)}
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
        title="Delete category"
        message={`Are you sure you want to delete "${pendingDelete?.name || ""}"? This cannot be undone.`}
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  );
}
