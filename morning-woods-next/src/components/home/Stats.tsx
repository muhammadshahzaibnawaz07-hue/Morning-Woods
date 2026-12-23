"use client";

import { useEffect, useRef } from "react";
import type { StatItem } from "@/types";

/** Replay the count whenever the statistics enter the viewport. */
export default function Stats({ items }: { items: StatItem[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const numbers = Array.from(root.querySelectorAll<HTMLElement>("[data-count]"));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let visible = false;

    const paint = (progress: number) => {
      numbers.forEach((node, index) => {
        node.textContent = Math.round(items[index].end * progress).toLocaleString("en-US");
      });
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const start = () => {
      stop();
      if (motion.matches) {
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
    if (!("IntersectionObserver" in window)) {
      paint(1);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      const entered = entry.isIntersecting && entry.intersectionRatio >= 0.2;
      if (entered && !visible) start();
      if (!entered && visible) {
        stop();
        paint(1);
      }
      visible = entered;
    }, { threshold: 0.2 });
    const onMotionChange = () => {
      if (motion.matches) {
        stop();
        paint(1);
      }
    };
    observer.observe(root);
    motion.addEventListener("change", onMotionChange);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", onMotionChange);
      stop();
    };
  }, [items]);

  return (
    <div className="stats" ref={ref}>
      {items.map((stat) => (
        <div key={stat.label}>
          <b aria-hidden="true" data-count>{stat.end.toLocaleString("en-US")}</b>
          <span className="sr">{stat.end.toLocaleString("en-US")} </span>
          {stat.label}
        </div>
      ))}
    </div>
  );
}
