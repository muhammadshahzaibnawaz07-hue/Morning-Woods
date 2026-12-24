"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Reel } from "@/types";

/**
 * "Inside Morning Woods" reels. A rounded, full-bleed reel carousel inside
 * public/reels/filmstrip.html posts a "watch" message to open the #viewer
 * dialog with sound. The published reels come from Supabase on the server.
 */
export default function ReelsSection({ reels = [] }: { reels?: Reel[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const visibleRef = useRef(true);
  const viewerRef = useRef<HTMLDialogElement>(null);
  const playerRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLButtonElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);

  const sendControls = useCallback(() => {
    const frame = iframeRef.current;
    if (!frame) return;
    const paused = !visibleRef.current || document.hidden;
    frame.contentWindow?.postMessage(
      { type: "character-carousel-controls", controls: { speed: 1, scale: 1, paused } },
      "*"
    );
  }, []);

  // Pause the filmstrip when it leaves the viewport or the tab is hidden.
  useEffect(() => {
    const frame = iframeRef.current;
    if (!frame) return;
    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(([entry]) => {
            visibleRef.current = Boolean(entry?.isIntersecting);
            sendControls();
          })
        : null;
    observer?.observe(frame);
    const onVisibility = () => sendControls();
    document.addEventListener("visibilitychange", onVisibility);
    sendControls();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [sendControls]);

  // Send the published reels (topic, video, poster) to the filmstrip iframe.
  const sendReels = useCallback(() => {
    const frame = iframeRef.current;
    if (!frame) return;
    frame.contentWindow?.postMessage(
      {
        type: "reels",
        reels: reels.map((reel) => ({
          name: reel.title,
          title: reel.title,
          video: reel.video,
          poster: reel.poster
        }))
      },
      "*"
    );
  }, [reels]);

  // Viewer dialog and remote controls, from the prototype inline script.
  useEffect(() => {
    const d = viewerRef.current;
    const v = playerRef.current;
    const sound = audioRef.current;
    const playButton = playRef.current;
    const section = sectionRef.current;
    if (!d || !v || !sound || !section || !playButton) return;

    let clips: string[] | null = null;
    let index = 0;
    let last = 0;
    let touchStart = 0;

    function frameWindow() {
      return iframeRef.current?.contentWindow || null;
    }

    function hidePlayPrompt() {
      playButton!.hidden = true;
    }

    function showPlayPrompt() {
      d!.removeAttribute("data-loading");
      playButton!.hidden = false;
    }

    function play(direction: number) {
      if (!clips) return;
      index = (index + direction + clips.length) % clips.length;
      hidePlayPrompt();
      d!.setAttribute("data-loading", "");
      v!.src = clips[index];
      v!.muted = false;
      sound!.textContent = "Mute";
      if (direction && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        v!.animate(
          [{ transform: "translateY(" + direction * 100 + "%)" }, { transform: "translateY(0)" }],
          { duration: 420, easing: "ease-out" }
        );
      }
      const started = v!.play();
      if (!started) return;
      started.then(
        () => d!.removeAttribute("data-loading"),
        (error: DOMException) => {
          if (error && error.name === "AbortError") return;
          d!.removeAttribute("data-loading");
          if (error && error.name === "NotAllowedError") {
            // Sound was blocked. Play muted at once, and let the viewer tap Unmute.
            v!.muted = true;
            sound!.textContent = "Unmute";
            const retry = v!.play();
            if (retry) retry.catch(() => showPlayPrompt());
          } else {
            showPlayPrompt();
          }
        }
      );
    }

    function onPlaying() {
      d!.removeAttribute("data-loading");
      hidePlayPrompt();
    }

    function onVideoError() {
      showPlayPrompt();
    }

    function onPlayClick() {
      hidePlayPrompt();
      v!.muted = false;
      sound!.textContent = "Mute";
      if (!v!.getAttribute("src") && clips) v!.src = clips[index];
      const started = v!.play();
      if (started) started.catch(() => showPlayPrompt());
    }

    function step(direction: number) {
      if (Date.now() - last < 580) return;
      last = Date.now();
      play(direction);
    }

    function onMessage(event: MessageEvent) {
      if (event.source !== frameWindow() || event.data?.type !== "watch" || d!.open) return;
      const incoming = Array.isArray(event.data.clips) ? (event.data.clips as string[]) : [];
      if (!incoming.length) return;
      clips = incoming;
      index = Math.max(0, Math.min(clips.length - 1, Number(event.data.index) || 0));
      d!.showModal();
      v!.muted = false;
      sound!.textContent = "Mute";
      play(0);
    }

    function onWheel(event: WheelEvent) {
      if (!d!.open) return;
      event.preventDefault();
      if (Math.abs(event.deltaY) > 4) step(Math.sign(event.deltaY));
    }
    function onTouchStart(event: TouchEvent) {
      touchStart = event.touches[0].clientY;
    }
    function onTouchEnd(event: TouchEvent) {
      const dy = touchStart - event.changedTouches[0].clientY;
      if (Math.abs(dy) > 38) step(Math.sign(dy));
    }
    function onEnded() {
      play(1);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        step(event.key === "ArrowDown" ? 1 : -1);
      }
    }
    function onSound() {
      v!.muted = !v!.muted;
      sound!.textContent = v!.muted ? "Unmute" : "Mute";
      v!.play().catch(() => {});
    }
    function onDismiss() {
      d!.close();
    }
    function onBackdrop(event: MouseEvent) {
      if (event.target === d) d!.close();
    }
    function onClose() {
      v!.pause();
      v!.removeAttribute("src");
      v!.load();
      d!.removeAttribute("data-loading");
      hidePlayPrompt();
      frameWindow()?.postMessage({ type: "resume", clip: index }, "*");
      clips = null;
    }

    const remoteButtons = Array.from(section.querySelectorAll<HTMLButtonElement>(".remote button"));
    const remoteHandlers = remoteButtons.map((button, i) => {
      const handler = () => frameWindow()?.postMessage({ type: "step", delta: i ? 1 : -1 }, "*");
      button.addEventListener("click", handler);
      return handler;
    });
    const steps = Array.from(d.querySelectorAll<HTMLButtonElement>(".step"));
    const stepHandlers = steps.map((button, i) => {
      const handler = () => step(i ? 1 : -1);
      button.addEventListener("click", handler);
      return handler;
    });

    window.addEventListener("message", onMessage);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    v.addEventListener("touchstart", onTouchStart, { passive: true });
    v.addEventListener("touchend", onTouchEnd);
    v.addEventListener("ended", onEnded);
    v.addEventListener("playing", onPlaying);
    v.addEventListener("error", onVideoError);
    sound.addEventListener("click", onSound);
    playButton.addEventListener("click", onPlayClick);
    d.addEventListener("click", onBackdrop);
    d.addEventListener("close", onClose);
    const dismiss = d.querySelector<HTMLButtonElement>("#dismiss");
    dismiss?.addEventListener("click", onDismiss);
    const keyHandler = (event: KeyboardEvent) => onKeyDown(event);
    d.addEventListener("keydown", keyHandler);

    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      v.removeEventListener("touchstart", onTouchStart);
      v.removeEventListener("touchend", onTouchEnd);
      v.removeEventListener("ended", onEnded);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("error", onVideoError);
      sound.removeEventListener("click", onSound);
      playButton.removeEventListener("click", onPlayClick);
      d.removeEventListener("click", onBackdrop);
      d.removeEventListener("close", onClose);
      dismiss?.removeEventListener("click", onDismiss);
      d.removeEventListener("keydown", keyHandler);
      remoteButtons.forEach((button, i) => button.removeEventListener("click", remoteHandlers[i]));
      steps.forEach((button, i) => button.removeEventListener("click", stepHandlers[i]));
    };
  }, []);

  return (
    <>
      <section ref={sectionRef}>
        <h2>Inside Morning Woods</h2>
        <div id="reels">
          <div className="shader-frame">
            <div
              className="threeui-background character-carousel character-carousel--filmstrip"
              style={{ pointerEvents: "auto" }}
            >
              <iframe
                ref={iframeRef}
                title="Morning Woods reels"
                src="/reels/filmstrip.html"
                onLoad={() => {
                  sendReels();
                  sendControls();
                }}
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "block",
                  width: "100%",
                  height: "100%",
                  border: 0,
                  background: "transparent"
                }}
              />
            </div>
          </div>
        </div>
        <div className="remote">
          <button type="button" aria-label="Previous reel">
            ←
          </button>
          <span>Tap a reel to watch with sound</span>
          <button type="button" aria-label="Next reel">
            →
          </button>
        </div>
      </section>

      <dialog id="viewer" ref={viewerRef} aria-label="Furniture reels">
        <video ref={playerRef} playsInline preload="auto" />
        <button id="viewerPlay" ref={playRef} type="button" hidden>
          Play with sound
        </button>
        <button id="dismiss" type="button" aria-label="Close">
          ×
        </button>
        <button className="step" type="button" aria-label="Previous reel">
          ↑
        </button>
        <button className="step" type="button" aria-label="Next reel">
          ↓
        </button>
        <button id="audioToggle" ref={audioRef} type="button">
          Mute
        </button>
      </dialog>
    </>
  );
}