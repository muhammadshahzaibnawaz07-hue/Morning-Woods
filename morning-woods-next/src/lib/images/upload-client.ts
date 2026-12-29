"use client";

/** Result of a dashboard image upload (through /api/upload). */
export interface UploadedImage {
  url: string;
  displayUrl: string;
  id: string;
  provider?: "supabase" | "imagekit";
}

/** Upload one image file through the server route and get its hosted URL. */
export async function uploadImageFile(file: File, folder?: string): Promise<UploadedImage> {
  const body = new FormData();
  body.append("file", file, file.name || "image.webp");
  if (folder) body.append("folder", folder);

  let response: Response;
  try {
    response = await fetch("/api/upload", { method: "POST", body });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.url) {
    throw new Error(payload?.error || "Image upload failed. Try again.");
  }
  return payload as UploadedImage;
}
