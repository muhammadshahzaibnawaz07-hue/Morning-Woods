"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { tourPhotos, tourIntro, tourItems, tourMark } from "@/lib/data/tour";
import { defaultSettings, whatsappLink } from "@/lib/data/site";

const ANCHORS: [number, number][] = [
  [50, 59], [26, 69], [48, 60], [50, 61], [68, 64]
];

function smooth(x: number): number {
  const v = Math.max(0, Math.min(1, x));
  return v * v * (3 - 2 * v);
}

/**
 * Homepage "Live in the Details" house tour.
 * Markup and animation logic are ported from the prototype index.html.
 */
export default function HouseTour() {
  const rootRef = useRef<HTMLDivElement>(null);
  const phone = defaultSettings.phone.replace(/\D/g, "");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = <T extends Element>(selector: string) => root.querySelector<T>(selector) || document.querySelector<T>(selector);
    const house = q<HTMLElement>("#house");
    const copy = q<HTMLElement>("#tourCopy");
    const clearTour = q<HTMLElement>("#clearTour");
    const bar = q<HTMLElement>("#tourBar");
    if (!house || !copy || !clearTour || !bar) return;

    const photos = Array.from(clearTour.children) as HTMLImageElement[];
    const dlg = q<HTMLDialogElement>("#tourInfo");
    const headerOffset = () => (document.querySelector("header") as HTMLElement | null)?.offsetHeight || 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let current = -1;
    function show(i: number) {
      current = i;
      const p = tourItems[i] || tourIntro;
      const item = p as { category: string; name: string; description: string; material?: string; dimensions?: string };
      const small = copy!.querySelector("small");
      const h1 = copy!.querySelector("h1");
      const desc = copy!.querySelector("p");
      const aside = copy!.querySelector("aside");
      const viewBtn = copy!.querySelector("button");
      const explore = copy!.querySelector("a");
      if (small) small.textContent = item.category;
      if (h1) h1.textContent = item.name;
      if (desc) desc.textContent = item.description;
      if (aside) {
        aside.textContent = item.material
          ? [item.material, item.dimensions === "Please enquire" ? "Ask about sizes" : item.dimensions].filter(Boolean).join("  •  ")
          : "";
      }
      if (viewBtn) viewBtn.hidden = !item.material;
      if (explore) explore.hidden = !!item.material;
    }
    show(-1);

    function onViewDetails() {
      if (!dlg || current < 0) return;
      const p = tourItems[current];
      if (!p) return;
      const title = dlg.querySelector("h2");
      const text = dlg.querySelector("p");
      const specs = dlg.querySelector("article");
      if (title) title.textContent = p.name;
      if (text) text.textContent = p.details || p.description;
      if (specs) specs.textContent = [p.material, p.dimensions, p.colors].filter(Boolean).join(" · ");
      const gal = dlg.querySelector("div");
      if (gal) {
        gal.replaceChildren();
        const img = new Image();
        img.src = p.productImage;
        img.alt = p.name;
        gal.append(img);
        for (const url of p.images) {
          const extra = new Image();
          extra.src = url;
          gal.append(extra);
        }
      }
      const link = dlg.querySelector("a.btn");
      if (link) {
        link.setAttribute(
          "href",
          whatsappLink("Hello Morning Woods, please share details about " + p.name)
        );
      }
      if (!dlg.open) dlg.showModal();
    }
    function onCloseDialog() {
      dlg?.close();
    }

    house.classList.add("activeTour");
    let raf = 0;
    let previousProgress = -1;

    function frame() {
      raf = 0;
      if (!house!.offsetHeight) return;
      const p = Math.max(
        0,
        Math.min(
          1,
          (headerOffset() - house!.getBoundingClientRect().top) /
            (house!.offsetHeight - (house!.firstElementChild as HTMLElement).offsetHeight)
        )
      );
      if (previousProgress === p) return;
      previousProgress = p;
      const quiet = reducedMotion.matches;
      const position = Math.min(p * tourPhotos.length, tourPhotos.length);
      const index = Math.min(Math.floor(position), tourPhotos.length - 1);
      const local = Math.min(1, position - index);
      const edge = quiet || index === tourPhotos.length - 1 ? 0 : smooth((local - 0.75) / 0.25);
      const finish = index === tourPhotos.length - 1 ? smooth((local - 0.72) / 0.28) : 0;

      photos.forEach((im, k) => {
        const visible = k === index || (k === index + 1 && edge > 0);
        im.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        const [x, y] = ANCHORS[k];
        im.style.objectPosition = x + "% " + y + "%";
        im.style.transformOrigin = x + "% " + y + "%";
        im.style.transform = quiet ? "none" : "scale(" + (1 + smooth(k === index ? local : 0) * 0.075) + ")";
        im.style.clipPath = k === index ? "none" : "inset(0 " + (100 - edge * 100) + "% 0 0)";
      });

      const intro = index === 0 && local < 0.18;
      const banner = intro ? -1 : index;
      if (current !== banner) show(banner);
      const f = quiet ? 1 - finish : Math.min(
        intro ? 1 : index === 0 ? smooth((local - 0.18) / 0.08) : smooth(local / 0.15),
        1 - smooth((local - (index === tourPhotos.length - 1 ? 0.72 : 0.82)) / 0.18)
      );
      const reverse = index === 0 || index === 4;
      house!.classList.toggle("reverse", reverse);
      copy!.inert = f < 0.35;
      copy!.style.opacity = String(f);
      Array.from(copy!.children).forEach((el, j) => {
        const node = el as HTMLElement;
        node.style.opacity = String(Math.min(1, Math.max(0, f * 1.4 - j * 0.075)));
        node.style.transform = "translateY(" + (1 - f) * (12 + j * 4) + "px)";
      });
      house!.style.setProperty("--finish", String(finish));
      bar!.style.transform = "scaleX(" + p + ")";
    }

    function schedule() {
      if (!raf) raf = requestAnimationFrame(frame);
    }

    const viewBtn = copy.querySelector("button");
    viewBtn?.addEventListener("click", onViewDetails);
    const dialogClose = dlg?.querySelector(".close");
    dialogClose?.addEventListener("click", onCloseDialog);
    const events: (keyof WindowEventMap)[] = ["scroll", "resize", "hashchange", "pageshow", "load"];
    events.forEach((event) => window.addEventListener(event, schedule, { passive: true }));
    frame();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      events.forEach((event) => window.removeEventListener(event, schedule));
      viewBtn?.removeEventListener("click", onViewDetails);
      dialogClose?.removeEventListener("click", onCloseDialog);
      house.classList.remove("activeTour");
    };
  }, []);

  function onSkipTour(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    const target = document.querySelector("#track");
    if (!target) return;
    const header = document.querySelector("header") as HTMLElement | null;
    window.scrollTo({
      top: window.scrollY + target.getBoundingClientRect().top - (header?.offsetHeight || 0),
      behavior: "auto"
    });
  }

  return (
    <>
      <div id="house" ref={rootRef}>
        <div className="tourPin">
          <div id="clearTour" aria-hidden="true">
            {tourPhotos.map((src, index) => (
              <img key={src} alt="" src={src} />
            ))}
          </div>
          <div id="tourCopy">
            <small>{tourIntro.category}</small>
            <h1>{tourIntro.name}</h1>
            <p>{tourIntro.description}</p>
            <aside></aside>
            <button className="btn" hidden>
              View details ↗
            </button>
            <Link className="btn" href="/products">
              Explore collection ↗
            </Link>
          </div>
          <div id="tourNav">
            <span>Scroll to explore ↓</span>
            <a href="#track" onClick={onSkipTour}>
              Skip tour ↓
            </a>
          </div>
          <div id="tourMark">
            <img alt="Morning Woods" src={tourMark} />
          </div>
          <div id="tourBar"></div>
        </div>
      </div>
      <dialog id="tourInfo" aria-label="Product details">
        <button className="close" aria-label="Close">
          ×
        </button>
        <h2></h2>
        <div></div>
        <p></p>
        <article></article>
        <a className="btn" target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>{" "}
        {phone && (
          <a className="btn" href={"tel:+" + phone}>
            Call us
          </a>
        )}
      </dialog>
    </>
  );
}
