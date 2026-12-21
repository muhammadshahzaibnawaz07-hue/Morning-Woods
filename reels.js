"use strict";

(function () {
  const root = document.getElementById("reels");
  const viewer = document.getElementById("viewer");
  if (!root || !viewer) return;

  const clips = [
    [0, "Living room"], [1, "Bedroom"], [3, "Dining room"],
    [2, "Chair study"], [4, "The lounge"]
  ];
  const track = document.createElement("div");
  track.className = "reels-track";
  track.setAttribute("aria-label", "Morning Woods video cards");
  root.appendChild(track);
  const player = viewer.querySelector("video");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let selected = 0;
  let opener = null;

  function mediaPath(id, extension) {
    return "/media/reels/reel-" + id + "." + extension;
  }

  function move(direction) {
    active = (active + direction + clips.length) % clips.length;
    const card = track.children[active];
    track.scrollTo({ left: card.offsetLeft - track.children[0].offsetLeft, behavior: reducedMotion.matches ? "auto" : "smooth" });
  }

  function playSelected() {
    const id = clips[selected][0];
    player.poster = mediaPath(id, "jpg");
    player.src = mediaPath(id, "mp4");
    player.play().catch(function () {});
  }

  function stepViewer(direction) {
    selected = (selected + direction + clips.length) % clips.length;
    playSelected();
  }

  clips.forEach(function (clip, index) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "reel-card";
    card.setAttribute("aria-label", "Watch " + clip[1]);
    const preview = document.createElement("video");
    preview.muted = true;
    preview.playsInline = true;
    preview.loop = true;
    preview.preload = "metadata";
    preview.poster = mediaPath(clip[0], "jpg");
    preview.src = mediaPath(clip[0], "mp4");
    preview.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.textContent = clip[1] + " · Play ▶";
    card.append(preview, label);
    card.addEventListener("click", function () {
      selected = index;
      opener = card;
      viewer.showModal();
      track.querySelectorAll("video").forEach(function (video) { video.pause(); });
      playSelected();
    });
    track.appendChild(card);
  });

  const observer = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      const video = entry.target;
      if (entry.isIntersecting && !reducedMotion.matches && !viewer.open) video.play().catch(function () {});
      else video.pause();
    });
  }, { threshold: 0.55 }) : null;
  if (observer) track.querySelectorAll("video").forEach(function (video) { observer.observe(video); });

  const controls = root.parentElement.querySelector(".remote");
  if (controls) controls.querySelectorAll("button").forEach(function (button, index) {
    button.addEventListener("click", function () { move(index ? 1 : -1); });
  });
  viewer.querySelector("#dismiss").addEventListener("click", function () { viewer.close(); });
  viewer.querySelectorAll(".step").forEach(function (button, index) {
    button.addEventListener("click", function () { stepViewer(index ? 1 : -1); });
  });
  viewer.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      stepViewer(event.key === "ArrowDown" ? 1 : -1);
    }
  });
  viewer.addEventListener("close", function () {
    player.pause();
    player.removeAttribute("src");
    player.load();
    if (opener) opener.focus({ preventScroll: true });
    if (observer) track.querySelectorAll("video").forEach(function (video) { observer.unobserve(video); observer.observe(video); });
  });
})();
