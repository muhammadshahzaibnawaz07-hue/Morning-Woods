"use client";

import { useEffect } from "react";

const REVEAL_SELECTOR = [
  ".about-story-photos",
  ".about-story-copy",
  ".about-stat",
  ".about-purpose-head",
  ".about-purpose-card",
  ".about-standards-head",
  ".about-standard",
  ".about-workflow-head",
  ".about-step"
].join(", ");

/**
 * Port of the inline script in the prototype pages/about.html:
 * adds the body class, reveal-on-scroll, and animated counters.
 */
export default function AboutEffects() {
  useEffect(() => {
    const body = document.body;
    body.classList.add("about-page");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const revealItems = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    let revealObserver: IntersectionObserver | undefined;
    if (!reducedMotion && "IntersectionObserver" in window && revealItems.length) {
      revealItems.forEach((item) => item.classList.add("about-reveal"));
      body.classList.add("about-motion-ready");
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver?.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
      revealItems.forEach((item) => revealObserver?.observe(item));
    }

    const stats = document.querySelector(".about-stats");
    const values = Array.from(document.querySelectorAll<HTMLElement>(".about-stat-value"));
    let statsObserver: IntersectionObserver | undefined;
    let raf = 0;
    let visible = false;

    const paint = (progress: number) => {
      values.forEach((value) => {
        value.textContent = Math.round(Number(value.dataset.count) * progress).toLocaleString("en-US") + "+";
      });
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const start = () => {
      stop();
      if (reducedMotion) {
        paint(1);
        return;
      }
      paint(0);
      const began = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - began) / 1700));
        paint(t * t * (3 - 2 * t));
        if (t < 1) raf = requestAnimationFrame(tick);
        else raf = 0;
      };
      raf = requestAnimationFrame(tick);
    };

    if (stats && values.length) {
      if (!("IntersectionObserver" in window)) {
        paint(1);
      } else {
        statsObserver = new IntersectionObserver(([entry]) => {
          const entered = entry.isIntersecting && entry.intersectionRatio >= 0.2;
          if (entered && !visible) start();
          if (!entered && visible) {
            stop();
            paint(1);
          }
          visible = entered;
        }, { threshold: 0.2 });
        statsObserver.observe(stats);
      }
    }

    return () => {
      revealObserver?.disconnect();
      statsObserver?.disconnect();
      stop();
      body.classList.remove("about-page", "about-motion-ready");
    };
  }, []);

  return null;
}
