"use client";

import { useEffect, useRef, useState } from "react";

interface AdminModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  wide?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/** Shared dashboard modal (same markup, ids and behaviour as dashboard.html). */
export default function AdminModal({ open, title, subtitle, wide, onClose, children }: AdminModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const frame = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(frame);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), 180);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      const first = panel?.querySelector<HTMLElement>(
        'input:not([type="hidden"]), select, textarea, button'
      );
      first?.focus();
    });
    function focusable(): HTMLElement[] {
      const panel = panelRef.current;
      if (!panel) return [];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]'
        )
      );
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
    };
  }, [open, onClose]);

  return (
    <div
      className={"admin-modal" + (open && visible ? " is-open" : "")}
      id="admin-modal"
      hidden={!mounted}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <div className="admin-modal__backdrop" data-modal-close onClick={onClose}></div>
      <div className={"admin-modal__panel" + (wide ? " is-wide" : "")} id="admin-modal-panel" ref={panelRef}>
        <header className="admin-modal__header">
          <div>
            <p className="admin-modal__eyebrow">Morning Woods</p>
            <h2 className="admin-modal__title" id="admin-modal-title">
              {title}
            </h2>
            <p className="admin-modal__subtitle" id="admin-modal-subtitle">
              {subtitle}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            id="admin-modal-close"
            aria-label="Close dialog"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <div className="admin-modal__body" id="admin-modal-body">
          {open ? children : null}
        </div>
      </div>
    </div>
  );
}
