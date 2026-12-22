"use client";

import { useEffect, useState } from "react";
import type { DashboardStore } from "./useDashboardData";

export default function ProfileModule({
  store,
  onNotify
}: {
  store: DashboardStore;
  onNotify: (message: string) => void;
}) {
  const storedName = store.data.owner.displayName;
  const [displayName, setDisplayName] = useState(storedName);
  const email = store.data.owner.email;

  useEffect(() => {
    setDisplayName(store.data.owner.displayName || "Admin");
  }, [store.data.owner.displayName]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const saved = await store.saveOwnerName(displayName);
    onNotify(saved ? "Profile updated." : "Profile could not be saved.");
  }

  return (
    <section id="module-profile" className="admin-module active">
      <div className="admin-card">
        <div className="admin-card__heading">
          <h2 className="section-title">Profile Information</h2>
        </div>
        <form id="profile-form" onSubmit={onSubmit}>
          <div className="form-grid">
            <label className="form-field">
              Display name
              <input
                type="text"
                id="profile-name"
                maxLength={80}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
              />
            </label>
            <label className="form-field">
              Owner email
              <input type="email" id="profile-email" readOnly value={email} placeholder="Connect sign-in to load the owner email" />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary">
              Save Changes
            </button>
            <button
              type="button"
              className="btn-outline"
              id="cancel-profile"
              onClick={() => setDisplayName(store.data.owner.displayName || "Admin")}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
