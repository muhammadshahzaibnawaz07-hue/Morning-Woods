"use client";

import { useEffect } from "react";

const REVEAL_SELECTOR = [
  ".about-story-photos",
  ".about-story-copy",
  ".about-stat",
  ".about-mission-copy",
  ".about-mission-image",
  ".about-promise-heading",
  ".about-value",
  ".about-why-image",
  ".about-why-copy",
  ".about-expertise-heading",
  ".about-gallery-item",
  ".about-process-heading",
  ".about-process-step",
  ".about-statement > div",
  ".about-cta > div"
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

    if (stats && values.length) {
      const showFinalValues = () => {
        values.forEach((value) => {
          value.textContent = Number(value.dataset.count).toLocaleString() + "+";
        });
      };

      if (reducedMotion || !("IntersectionObserver" in window)) {
        showFinalValues();
      } else {
        statsObserver = new IntersectionObserver(
          (entries) => {
            if (!entries[0].isIntersecting) return;
            statsObserver?.disconnect();
            values.forEach((value) => {
              const target = Number(value.dataset.count);
              const start = performance.now();
              const animate = (now: number) => {
                const progress = Math.min((now - start) / 1800, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                value.textContent = Math.floor(target * eased).toLocaleString() + "+";
                if (progress < 1) raf = requestAnimationFrame(animate);
              };
              raf = requestAnimationFrame(animate);
            });
          },
          { threshold: 0.4 }
        );
        statsObserver.observe(stats);
      }
    }

    return () => {
      revealObserver?.disconnect();
      statsObserver?.disconnect();
      cancelAnimationFrame(raf);
      body.classList.remove("about-page", "about-motion-ready");
    };
  }, []);

  return null;
}
