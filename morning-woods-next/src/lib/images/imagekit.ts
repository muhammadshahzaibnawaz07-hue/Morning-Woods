/**
 * ImageKit upload helper. Server only.
 *
 * Dashboard forms send images to /api/upload. That route calls this helper,
 * and Supabase stores only the ImageKit URL. Keys never reach the browser.
 *
 * Required env values:
 *   IMAGEKIT_PRIVATE_KEY     server-only key that authorizes uploads
 *   IMAGEKIT_PUBLIC_KEY      public key (for URL-based transforms on the client)
 *   IMAGEKIT_URL_ENDPOINT    e.g. https://ik.imagekit.io/your_imagekit_id
 */

const IMAGEKIT_UPLOAD_ENDPOINT = "https://upload.imagekit.io/api/v1/files/upload";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export interface ImageKitUploadResult {
  url: string;
  displayUrl: string;
  fileId: string;
  filePath: string;
}

export function isImageKitConfigured(): boolean {
  return Boolean(process.env.IMAGEKIT_PRIVATE_KEY);
}

export async function uploadImageToImageKit(input: {
  buffer: Buffer;
  mimeType: string;
  name?: string;
  folder?: string;
}): Promise<ImageKitUploadResult> {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) {
    throw new Error("ImageKit is not configured. Set IMAGEKIT_PRIVATE_KEY in .env.local.");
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

  const fileName = input.name ? input.name.slice(0, 80) : "image";
  const body = new FormData();
  body.append("file", input.buffer.toString("base64"));
  body.append("fileName", fileName);
  body.append("useUniqueFileName", "true");
  if (input.folder) {
    const cleanFolder = "/" + input.folder.replace(/^\/+|\/+$/g, "");
    if (cleanFolder !== "/") body.append("folder", cleanFolder);
  }

  const auth = Buffer.from(privateKey + ":").toString("base64");

  let response: Response;
  try {
    response = await fetch(IMAGEKIT_UPLOAD_ENDPOINT, {
      method: "POST",
      headers: { Authorization: "Basic " + auth },
      body,
      cache: "no-store"
    });
  } catch {
    throw new Error("Could not reach ImageKit. Check the server connection.");
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.url) {
    throw new Error(payload?.message || "ImageKit upload failed.");
  }
  return {
    url: payload.url as string,
    displayUrl: (payload.thumbnailUrl as string) || (payload.url as string),
    fileId: (payload.fileId as string) || "",
    filePath: (payload.filePath as string) || ""
  };
}
