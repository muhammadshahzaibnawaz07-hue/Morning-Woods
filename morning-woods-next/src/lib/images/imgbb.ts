/**
 * ImgBB upload helper. Server only.
 *
 * Dashboard forms send images to /api/upload. That route calls this helper,
 * and Supabase stores only the ImgBB URL. The API key never reaches the browser.
 */

const IMGBB_ENDPOINT = "https://api.imgbb.com/1/upload";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export interface ImgBBUploadResult {
  url: string;
  displayUrl: string;
  deleteUrl: string;
  id: string;
}

export function isImgBBConfigured(): boolean {
  return Boolean(process.env.IMGBB_API_KEY);
}

export async function uploadImageToImgBB(input: {
  buffer: Buffer;
  mimeType: string;
  name?: string;
}): Promise<ImgBBUploadResult> {
  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error("ImgBB is not configured. Set IMGBB_API_KEY in .env.local.");
  }
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(input.mimeType)) {
    throw new Error("Choose a JPG, PNG or WebP image.");
  }
  if (input.buffer.length === 0) {
    throw new Error("The image file is empty.");
  }
  if (input.buffer.length > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const body = new FormData();
  body.append("image", input.buffer.toString("base64"));
  if (input.name) {
    body.append("name", input.name.replace(/\.[^.]+$/, "").slice(0, 80));
  }

  let response: Response;
  try {
    response = await fetch(IMGBB_ENDPOINT + "?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      body,
      cache: "no-store"
    });
  } catch {
    throw new Error("Could not reach ImgBB. Check the server connection.");
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success || !payload?.data?.url) {
    throw new Error(payload?.error?.message || "ImgBB upload failed.");
  }
  return {
    url: payload.data.url as string,
    displayUrl: (payload.data.display_url as string) || (payload.data.url as string),
    deleteUrl: (payload.data.delete_url as string) || "",
    id: (payload.data.id as string) || ""
  };
}
