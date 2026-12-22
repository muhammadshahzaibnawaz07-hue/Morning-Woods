"use client";

import { useEffect, useState } from "react";
import type { DashboardStore } from "./useDashboardData";
import type { SocialLinks } from "@/types";

const PLATFORMS: {
  key: keyof SocialLinks;
  label: string;
  hosts: string[];
  placeholder: string;
}[] = [
  { key: "instagram", label: "Instagram", hosts: ["instagram.com"], placeholder: "https://www.instagram.com/..." },
  { key: "facebook", label: "Facebook", hosts: ["facebook.com", "fb.com"], placeholder: "https://www.facebook.com/..." },
  { key: "youtube", label: "YouTube", hosts: ["youtube.com", "youtu.be"], placeholder: "https://www.youtube.com/..." },
  { key: "tiktok", label: "TikTok", hosts: ["tiktok.com"], placeholder: "https://www.tiktok.com/..." }
];

function validSocialUrl(value: unknown, hosts: string[]): string {
  const text = String(value || "").trim();
  if (!text) return "";
  try {
    const url = new URL(text);
    if (url.protocol !== "https:") return "";
    const allowed = hosts.some((host) => url.hostname === host || url.hostname.endsWith("." + host));
    return allowed ? url.href : "";
  } catch {
    return "";
  }
}

function emptyValues(): SocialLinks {
  return { instagram: "", facebook: "", youtube: "", tiktok: "" };
}

export default function SocialLinksModule({
  store,
  onNotify
}: {
  store: DashboardStore;
  onNotify: (message: string) => void;
}) {
  const [values, setValues] = useState<SocialLinks>(store.data.settings);
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState(false);

  useEffect(() => {
    setValues(store.data.settings);
  }, [store.data.settings]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: SocialLinks = emptyValues();
    for (const platform of PLATFORMS) {
      const value = values[platform.key].trim();
      const checked = validSocialUrl(value, platform.hosts);
      if (value && !checked) {
        setMessage("Enter a valid HTTPS " + platform.label + " profile URL.");
        setMessageError(true);
        return;
      }
      next[platform.key] = checked;
    }
    const saved = await store.saveSettings(next);
    if (saved) {
      setMessage("Social links saved. They now appear in the website footer and Contact page.");
      setMessageError(false);
      onNotify("Social links updated on the website.");
    } else {
      setMessage("Social links could not be saved. Check the database connection and try again.");
      setMessageError(true);
    }
  }

  async function onClear() {
    setValues(emptyValues());
    const saved = await store.saveSettings(emptyValues());
    if (saved) {
      setMessage("Social links cleared from the footer and Contact page.");
      setMessageError(false);
      onNotify("Social links cleared.");
    } else {
      setMessage("Social links could not be cleared. Check the database connection and try again.");
      setMessageError(true);
    }
  }

  const activeLinks = PLATFORMS.map((platform) => ({
    ...platform,
    url: validSocialUrl(values[platform.key], platform.hosts)
  })).filter((platform) => platform.url);

  return (
    <section id="module-social-links" className="admin-module active">
      <div className="admin-card">
        <div className="admin-card__heading">
          <h2 className="section-title">Social Links</h2>
          <span className="admin-muted">Footer &amp; Contact page</span>
        </div>
        <p className="section-note">
          Add your official profile URLs. Saved links appear automatically in the website footer and on the Contact
          page.
        </p>
        <form id="social-links-form" onSubmit={onSubmit}>
          <div className="form-grid">
            {PLATFORMS.map((platform) => (
              <label className="form-field" key={platform.key}>
                {platform.label} URL
                <input
                  type="url"
                  name={platform.key}
                  data-platform={platform.key}
                  placeholder={platform.placeholder}
                  maxLength={200}
                  value={values[platform.key]}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, [platform.key]: event.target.value }))
                  }
                />
              </label>
            ))}
          </div>
          <p
            className={"social-links-status" + (messageError ? " is-error" : "")}
            id="social-links-status"
            role="status"
            aria-live="polite"
          >
            {message}
          </p>
          <div className="form-actions">
            <button type="submit" className="btn-primary">
              Save Social Links
            </button>
            <button type="button" className="btn-outline" id="social-links-clear" onClick={onClear}>
              Clear All
            </button>
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div className="admin-card__heading">
          <h2 className="section-title">Published Links</h2>
          <span className="admin-muted" id="social-links-count">{activeLinks.length} active</span>
        </div>
        <div className="social-links-preview" id="social-links-preview">
          {activeLinks.length === 0 && (
            <p className="empty-state">
              No social links saved yet. Add a profile URL to show it on the website.
            </p>
          )}
          {activeLinks.map((platform) => (
            <a
              key={platform.key}
              className="social-link-preview"
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <strong>{platform.label}</strong>
              <small>{platform.url}</small>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
