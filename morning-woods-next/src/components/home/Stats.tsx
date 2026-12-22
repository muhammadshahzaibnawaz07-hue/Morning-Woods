"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import type { StatItem } from "@/types";

/**
 * Stats band. The prototype animates the numbers with a small
 * IntersectionObserver script (@end -> textContent), and CSS adds the "+".
 */
export default function Stats({ items }: { items: StatItem[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const nums = Array.from(root.querySelectorAll<HTMLElement>("b"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (x: number) => Math.max(0, Math.min(1, x));
    const ease = (x: number) => {
      x = clamp(x);
      return x * x * (3 - 2 * x);
    };

    const showFinal = () => {
      nums.forEach((n) => {
        n.textContent = Math.round(Number(n.style.getPropertyValue("--end"))).toLocaleString("en-US");
      });
    };

    if (!("IntersectionObserver" in window)) {
      showFinal();
      return;
    }

    let raf = 0;
    const observer = new IntersectionObserver(
      ([entry], obs) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        const start = performance.now();
        const count = (now: number) => {
          const f = reduced ? 1 : ease((now - start) / 1700);
          nums.forEach((n) => {
            n.textContent = Math.round(Number(n.style.getPropertyValue("--end")) * f).toLocaleString("en-US");
          });
          if (f < 1) raf = requestAnimationFrame(count);
        };
        raf = requestAnimationFrame(count);
      },
      { threshold: 0.2 }
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="stats" ref={ref}>
      {items.map((stat) => (
        <div key={stat.label}>
          <b style={{ "--end": stat.end } as CSSProperties}></b>
          {stat.label}
        </div>
      ))}
    </div>
  );
}
