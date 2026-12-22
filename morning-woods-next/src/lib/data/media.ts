import type { MediaItem } from "@/types";

/** Media records seeded from the prototype: 16 photos and 5 reels. */
export const mediaItems: MediaItem[] = [
  ...Array.from({ length: 16 }, (_, index) => ({
    id: index + 1,
    name: "photo-" + index + ".jpg",
    url: "/photos/" + index + ".jpg",
    kind: "image" as const,
    source: "local" as const,
    createdAt: "2026-01-01T09:00:00.000Z"
  })),
  ...[0, 1, 2, 3, 4].map((id, index) => ({
    id: 17 + index,
    name: "reel-" + id + ".mp4",
    url: "/media/reels/reel-" + id + ".mp4",
    kind: "video" as const,
    source: "local" as const,
    createdAt: "2026-01-01T09:00:00.000Z"
  }))
];
