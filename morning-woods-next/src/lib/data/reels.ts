import type { Reel } from "@/types";

/**
 * "Inside Morning Woods" reels. Order and labels are taken from the
 * prototype reels.js clips list; media lives in /public/media/reels.
 */
export const reels: Reel[] = [
  { id: 0, title: "Living room", video: "/media/reels/reel-0.mp4", poster: "/media/reels/reel-0.jpg" },
  { id: 1, title: "Bedroom", video: "/media/reels/reel-1.mp4", poster: "/media/reels/reel-1.jpg" },
  { id: 3, title: "Dining room", video: "/media/reels/reel-3.mp4", poster: "/media/reels/reel-3.jpg" },
  { id: 2, title: "Chair study", video: "/media/reels/reel-2.mp4", poster: "/media/reels/reel-2.jpg" },
  { id: 4, title: "The lounge", video: "/media/reels/reel-4.mp4", poster: "/media/reels/reel-4.jpg" }
];
