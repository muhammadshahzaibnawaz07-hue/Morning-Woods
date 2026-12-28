"use client";

import { useRef, useState } from "react";
import type { PublishStatus, Reel } from "@/types";
import type { DashboardStore } from "./useDashboardData";
import { prepareImageForUpload } from "@/lib/images/compress";
import { uploadImageFile } from "@/lib/images/upload-client";
import AdminConfirmDialog from "./AdminConfirmDialog";

interface Props {
  store: DashboardStore;
  editing: Reel | null;
  onEdit: (reel: Reel | null) => void;
  onNotify: (message: string) => void;
}

const SAMPLE_VIDEOS = [0, 1, 2, 3, 4].map((index) => ({
  label: `Reel video ${index + 1}`,
  video: `/media/reels/reel-${index}.mp4`,
  poster: `/media/reels/reel-${index}.jpg`
}));

export function ReelForm({
  store,
  editing,
  onDone,
  onNotify
}: {
  store: DashboardStore;
  editing: Reel | null;
  onDone: () => void;
  onNotify: (message: string) => void;
}) {
  const [title, setTitle] = useState(editing?.title || "");
  const [video, setVideo] = useState(editing?.video || "");
  const [poster, setPoster] = useState(editing?.poster || "");
  const [status, setStatus] = useState<PublishStatus>(
    editing ? (editing.isPublished ? "published" : "draft") : "published"
  );
  const [sortOrder, setSortOrder] = useState(editing ? String(editing.sortOrder || "") : "");
  const [busy, setBusy] = useState(false);
  const videoFileRef = useRef<HTMLInputElement>(null);
  const posterFileRef = useRef<HTMLInputElement>(null);

  async function uploadVideo(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files && input.files[0];
    if (!file) return;
    setBusy(true);
    onNotify("Uploading reel video…");
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/dashboard/reels/upload", { method: "POST", body: form });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.error || "Video upload failed.");
      setVideo(payload.url);
      onNotify("Reel video uploaded.");
    } catch (error) {
      onNotify(error instanceof Error ? error.message : "Video upload failed.");
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  async function uploadPoster(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files && input.files[0];
    if (!file) return;
    setBusy(true);
    onNotify("Uploading poster image…");
    try {
      const prepared = await prepareImageForUpload(file);
      const uploaded = await uploadImageFile(prepared, "reels");
      setPoster(uploaded.url);
      onNotify("Poster image uploaded.");
    } catch (error) {
      onNotify(error instanceof Error ? error.message : "Poster upload failed.");
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim() || !video.trim() || busy) return;
    const reel: Reel = {
      id: editing ? editing.id : 0,
      title: title.trim(),
      video: video.trim(),
      poster: poster.trim(),
      sortOrder: sortOrder.trim() ? Math.max(0, Math.round(Number(sortOrder))) : editing?.sortOrder || 0,
      isPublished: status === "published"
    };
    void (async () => {
      const saved = await store.saveReel(reel);
      if (saved) {
        onNotify(editing ? "Reel updated on the website." : "Reel added to the website.");
        onDone();
      } else {
        onNotify("Reel could not be saved. Check the database connection and try again.");
      }
    })();
  }

  return (
    <form id="reel-form" onSubmit={onSubmit}>
      <div className="form-grid">
        <label className="form-field form-field--wide">
          Reel topic
          <input
            type="text"
            id="reel-title"
            maxLength={80}
            required
            placeholder="e.g. Living room"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <small className="form-field__hint">This label appears inside the reel card on the homepage.</small>
        </label>

        <div className="form-field form-field--wide">
          <span className="form-field__label">Reel video</span>
          <div className="reel-upload-row">
            <button
              type="button"
              className="btn-outline"
              disabled={busy}
              onClick={() => videoFileRef.current?.click()}
            >
              {busy ? "Uploading…" : "Upload MP4 / WebM"}
            </button>
            <input
              ref={videoFileRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              hidden
              onChange={(event) => void uploadVideo(event)}
            />
            <span className="admin-muted">or paste a video URL below</span>
          </div>
          <input
            type="text"
            id="reel-video"
            required
            placeholder="/media/reels/reel-0.mp4 or https://..."
            value={video}
            onChange={(event) => setVideo(event.target.value)}
          />
          {!editing && (
            <div className="reel-presets" role="group" aria-label="Existing reel videos">
              {SAMPLE_VIDEOS.map((item) => (
                <button
                  key={item.video}
                  type="button"
                  className={"discount-preset" + (video === item.video ? " is-active" : "")}
                  onClick={() => {
                    setVideo(item.video);
                    if (!poster) setPoster(item.poster);
                    if (!title.trim()) setTitle(item.label.replace("Reel video ", "Room "));
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
          {video && (
            <video
              className="reel-preview"
              src={video}
              controls
              preload="metadata"
              playsInline
            />
          )}
        </div>

        <div className="form-field form-field--wide">
          <span className="form-field__label">Poster image (optional)</span>
          <div className="reel-upload-row">
            <button
              type="button"
              className="btn-outline"
              disabled={busy}
              onClick={() => posterFileRef.current?.click()}
            >
              Choose poster
            </button>
            <input
              ref={posterFileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={(event) => void uploadPoster(event)}
            />
            {poster && <img className="reel-poster-thumb" src={poster} alt="" />}
          </div>
          <input
            type="text"
            id="reel-poster"
            placeholder="/media/reels/reel-0.jpg or https://..."
            value={poster}
            onChange={(event) => setPoster(event.target.value)}
          />
        </div>

        <label className="form-field">
          Status
          <select
            id="reel-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as PublishStatus)}
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </label>
        <label className="form-field">
          Display order
          <input
            type="number"
            id="reel-order"
            min={0}
            placeholder="Auto"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          />
        </label>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? "Uploading…" : "Save Reel"}
        </button>
        <button type="button" className="btn-outline" id="cancel-reel-form" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function ReelsModule({ store, onEdit, onNotify }: Props) {
  const { data } = store;
  const publishedCount = data.reels.filter((reel) => reel.isPublished).length;
  const [pendingDelete, setPendingDelete] = useState<Reel | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    const deleted = await store.deleteReel(pendingDelete.id);
    setDeleting(false);
    setPendingDelete(null);
    onNotify(deleted ? "Reel deleted." : "Reel could not be deleted.");
  }

  return (
    <section id="module-reels" className="admin-module active">
      <div className="admin-card">
        <div className="admin-card__heading">
          <div>
            <h2 className="section-title">Reels</h2>
          </div>
          <div className="admin-heading-actions">
            <span className="admin-muted" id="reels-count-note">{publishedCount} published</span>
            <button type="button" className="btn-primary" id="show-reel-form" onClick={() => onEdit(null)}>
              ＋ Add Reel
            </button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Reel</th>
                <th>Topic</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="reels-table-body">
              {data.reels.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty-state">
                    No reels yet. Add your first reel to show it on the homepage.
                  </td>
                </tr>
              )}
              {data.reels.map((reel) => (
                <tr key={reel.id}>
                  <td>
                    <div className="product-cell">
                      {reel.poster ? (
                        <img src={reel.poster} alt="" />
                      ) : (
                        <video src={reel.video} muted preload="metadata" playsInline />
                      )}
                      <div>
                        <strong>{reel.video}</strong>
                        <small>{reel.poster || "No poster image"}</small>
                      </div>
                    </div>
                  </td>
                  <td>{reel.title}</td>
                  <td>{reel.sortOrder}</td>
                  <td>
                    <span className={"status-pill " + (reel.isPublished ? "is-published" : "is-draft")}>
                      {reel.isPublished ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="row-actions">
                    <button type="button" className="text-action" onClick={() => onEdit(reel)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-action is-danger"
                      onClick={() => setPendingDelete(reel)}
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
        title="Delete reel"
        message={`Are you sure you want to delete "${pendingDelete?.title || ""}"? This cannot be undone.`}
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  );
}
