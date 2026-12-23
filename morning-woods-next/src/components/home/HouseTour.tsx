"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { tourEnd, tourGifFrames, tourHdFrames, tourIntro, tourItems, tourMark } from "@/lib/data/tour";
import { defaultSettings, whatsappLink } from "@/lib/data/site";

const MARKS = [0, 0.105, 0.17, 0.24, 0.31, 0.425, 0.54, 0.66, 0.775, 0.88, 1];
const ANCHORS: [number, number][] = [
  [47, 56], [50, 52], [55, 61], [50, 59], [26, 69],
  [48, 60], [50, 61], [68, 64], [26, 70], [50, 58]
];
// Only these five product stops display banners. Other frames carry the opening and closing transitions.
const HD_BANNER_FRAMES = [4, 5, 6, 7, 8] as const;
const STOPS: [number, number, number][] = [
  [0, 4, -1], [6, 11, 0], [11, 14, 1], [14, 20, 2], [20, 25, 3], [25, 29, 4]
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
    const gallery = q<HTMLElement>("#originals");
    const clearTour = q<HTMLElement>("#clearTour");
    const toggle = q<HTMLButtonElement>("#switchTour");
    const bar = q<HTMLElement>("#tourBar");
    if (!house || !copy || !gallery || !clearTour || !toggle || !bar) return;

    const frames = Array.from(gallery.children) as HTMLImageElement[];
    const photos = Array.from(clearTour.children) as HTMLImageElement[];
    const dlg = q<HTMLDialogElement>("#tourInfo");
    const headerOffset = () => (document.querySelector("header") as HTMLElement | null)?.offsetHeight || 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let current = -1;
    function show(i: number) {
      current = i;
      const p = tourItems[i] || (i < 0 ? tourIntro : tourEnd);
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
    let original = false;
    let raf = 0;
    let shown = -1;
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
      let t = Math.min(34, p * 36);
      let stop: [number, number, number] | undefined;
      let finish = 0;
      let reverse = false;

      if (original) {
        const index = Math.round(t);
        if (index !== shown) {
          if (shown >= 0 && frames[shown]) frames[shown].style.opacity = "0";
          if (frames[index]) frames[index].style.opacity = "1";
          shown = index;
        }
        stop = STOPS.find(([a, b]) => a <= t && t < b);
        reverse = (t >= 6 && t < 11) || (t >= 25 && t < 29);
        finish = smooth((t - 31) / 3);
      } else {
        let n = 0;
        for (let i = MARKS.length - 1; i >= 0; i--) {
          if (MARKS[i] <= p) {
            n = i;
            break;
          }
        }
        const u = n === MARKS.length - 1 ? 1 : (p - MARKS[n]) / (MARKS[n + 1] - MARKS[n]);
        const edge = quiet ? 0 : smooth((u - 0.75) / 0.25);
        photos.forEach((im, k) => {
          const visible = k === n || (k === n + 1 && edge > 0);
          im.style.visibility = visible ? "visible" : "hidden";
          if (!visible) return;
          const [x, y] = ANCHORS[k];
          const v = k === n ? u : 0;
          im.style.objectPosition = x + "% " + y + "%";
          im.style.transformOrigin = x + "% " + y + "%";
          im.style.transform = quiet
            ? "none"
            : "scale(" + (k === 9 ? 1.12 - 0.12 * smooth(v) : 1 + smooth(v) * (k < 3 ? 0.18 : 0.075)) + ")";
          im.style.clipPath = k === n ? "none" : "inset(0 " + (100 - edge * 100) + "% 0 0)";
        });
        const bannerIndex = HD_BANNER_FRAMES.findIndex((frameIndex) => frameIndex === n);
        if (n === 0 || bannerIndex >= 0) stop = [n ? 0 : -2, 3.2, bannerIndex];
        t = u * 4;
        reverse = n === 4 || n === 8;
        finish = n === 9 ? smooth((u - 0.22) / 0.62) : 0;
      }

      let f = 0;
      if (stop) {
        const [a, b, i] = stop;
        if (current !== i) show(i);
        f = quiet ? 1 : Math.min(a < 0 || p === 0 ? 1 : smooth((t - a) / 0.72), smooth((b - t) / 0.72));
      }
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

    function onToggle() {
      previousProgress = -1;
      original = !original;
      if (original) {
        frames.forEach((im) => {
          if (im.dataset.src) {
            im.src = im.dataset.src;
            delete im.dataset.src;
          }
        });
      }
      gallery!.hidden = !original;
      clearTour!.hidden = original;
      toggle!.textContent = original ? "Show HD tour" : "Original GIF";
      frame();
    }

    function schedule() {
      if (!raf) raf = requestAnimationFrame(frame);
    }

    const legacyFrames = frames.slice();
    const viewBtn = copy.querySelector("button");
    viewBtn?.addEventListener("click", onViewDetails);
    const dialogClose = dlg?.querySelector(".close");
    dialogClose?.addEventListener("click", onCloseDialog);
    toggle.addEventListener("click", onToggle);
    const events: (keyof WindowEventMap)[] = ["scroll", "resize", "hashchange", "pageshow", "load"];
    events.forEach((event) => window.addEventListener(event, schedule, { passive: true }));
    frame();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      events.forEach((event) => window.removeEventListener(event, schedule));
      viewBtn?.removeEventListener("click", onViewDetails);
      dialogClose?.removeEventListener("click", onCloseDialog);
      toggle.removeEventListener("click", onToggle);
      house.classList.remove("activeTour");
      // Restore initial frame sources if the tour is switched to GIF mode.
      legacyFrames.forEach((im, index) => {
        if (im.dataset.src) im.src = tourGifFrames[index] || im.src;
      });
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
            {tourHdFrames.map((frame, index) => (
              <img key={index} alt="" src={frame.src} />
            ))}
          </div>
          <div hidden id="originals" aria-hidden="true">
            {tourGifFrames.map((src, index) => (
              <img key={index} alt="" data-src={src} />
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
            <button id="switchTour">Original GIF</button>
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
