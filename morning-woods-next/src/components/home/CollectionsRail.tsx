"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Category } from "@/types";

/**
 * "Browse by category" rail. On scroll the rail slides sideways while the
 * section is pinned, like the prototype (#track + #collections).
 */
export default function CollectionsRail({ categories }: { categories: Category[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const rail = track.querySelector<HTMLElement>(".rail");
    if (!rail) return;

    function update() {
      const stage = track!.querySelector<HTMLElement>(".tourPin") || document.querySelector<HTMLElement>(".tourPin");
      if (!stage || !stage.offsetHeight) return;
      const header = document.querySelector("header") as HTMLElement | null;
      const top = header?.offsetHeight || 0;
      const last = rail!.lastElementChild as HTMLElement | null;
      if (!last) return;
      const dist = Math.max(
        0,
        last.offsetLeft + last.offsetWidth + window.innerWidth * 0.06 - rail!.clientWidth
      );
      const height = stage.offsetHeight + dist + "px";
      if (track!.style.height !== height) track!.style.height = height;
      const shift = Math.min(dist, Math.max(0, top - track!.getBoundingClientRect().top));
      rail!.style.transform = "translateX(-" + shift + "px)";
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rail.style.transform = "none";
      return;
    }

    // The original script measures the tour pin as the stage; reuse the
    // #track height and rail offset logic on every scroll/resize.
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    const events: (keyof WindowEventMap)[] = ["scroll", "resize", "hashchange", "load"];
    events.forEach((event) => window.addEventListener(event, update));
    update();

    return () => {
      observer.disconnect();
      events.forEach((event) => window.removeEventListener(event, update));
    };
  }, []);

  return (
    <div id="track" ref={trackRef}>
      <section id="collections">
        <div className="heading">
          <h2>Browse by category</h2>
          <Link className="more" href="/categories">
            View all categories <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="rail">
          {categories.map((category) => (
            <Link className="category" href={"/products#" + category.name} key={category.id}>
              <img src={category.image} alt={category.name} />
              <h3>{category.name}</h3>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
