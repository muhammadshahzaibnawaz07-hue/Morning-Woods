/**
 * Client-side image preparation for dashboard uploads.
 * It resizes and converts the file to WebP before upload, so large phone photos
 * (including HEIC/HEIF on browsers that can decode them) upload reliably.
 * The browser sends the prepared image to /api/upload; only the hosted URL is stored.
 */

export interface PrepareImageOptions {
  maxDim?: number;
  quality?: number;
}

const CONVERTIBLE_TYPES = /^image\/(jpeg|png|webp|heic|heif|avif)$/;
const CONVERTIBLE_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif|avif)$/i;
const SERVER_TYPES = /^image\/(jpeg|png|webp)$/;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

async function renderToWebP(file: File, maxDim: number, quality: number): Promise<Blob | null> {
  let source: CanvasImageSource | null = null;
  let close: (() => void) | null = null;
  let objectUrl: string | null = null;

  try {
    let width = 0;
    let height = 0;

    if (typeof createImageBitmap === "function") {
      try {
        const bitmap = await createImageBitmap(file);
        source = bitmap;
        close = () => bitmap.close();
        width = bitmap.width;
        height = bitmap.height;
      } catch {
        // Some browsers cannot decode HEIC with createImageBitmap; try <img> below.
      }
    }

    if (!source) {
      objectUrl = URL.createObjectURL(file);
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error("The image could not be decoded."));
        element.src = objectUrl as string;
      });
      source = image;
      width = image.naturalWidth;
      height = image.naturalHeight;
    }

    if (!width || !height) return null;
    const scale = Math.min(1, maxDim / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
  } catch {
    return null;
  } finally {
    close?.();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

export async function prepareImageForUpload(
  file: File,
  options: PrepareImageOptions = {}
): Promise<File> {
  if (!file) throw new Error("Choose an image.");
  const typeAllowed =
    CONVERTIBLE_TYPES.test(file.type) ||
    (!file.type && CONVERTIBLE_EXTENSIONS.test(file.name || ""));
  if (!typeAllowed) {
    throw new Error("Choose a JPG, PNG or WebP image.");
  }
  if (file.size === 0) {
    throw new Error("The image file is empty.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const blob = await renderToWebP(file, options.maxDim ?? 1400, options.quality ?? 0.78);
  if (blob) {
    const base = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], base + ".webp", { type: "image/webp" });
  }
  if (!SERVER_TYPES.test(file.type)) {
    throw new Error("This image could not be read. Please choose a JPG, PNG or WebP image.");
  }
  // If the browser cannot resize the file, upload it as it is.
  return file;
}

export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "Price on request";
  return "PKR " + Number(value).toLocaleString("en-US");
}
