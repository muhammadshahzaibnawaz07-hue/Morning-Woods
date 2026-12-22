/**
 * Client-side image preparation for dashboard uploads.
 * It resizes and converts the file to WebP before ImgBB upload.
 * Supabase stores only the hosted URL, never the image bytes.
 */

export interface PrepareImageOptions {
  maxDim?: number;
  quality?: number;
}

const ALLOWED_TYPES = /^image\/(jpeg|png|webp)$/;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export async function prepareImageForUpload(
  file: File,
  options: PrepareImageOptions = {}
): Promise<File> {
  if (!file) throw new Error("Choose an image.");
  if (!ALLOWED_TYPES.test(file.type)) {
    throw new Error("Choose a JPG, PNG or WebP image.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Image must be 5 MB or smaller.");
  }
  if (typeof createImageBitmap !== "function") return file;

  const maxDim = options.maxDim ?? 1400;
  const quality = options.quality ?? 0.78;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      return file;
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
    if (!blob) return file;
    const base = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], base + ".webp", { type: "image/webp" });
  } catch {
    // If the browser cannot decode or resize the file, upload it as it is.
    return file;
  }
}

export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "Price on request";
  return "PKR " + Number(value).toLocaleString("en-US");
}
