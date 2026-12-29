/**
 * Server-side image upload for dashboard forms.
 *
 * Primary storage is ImageKit. If ImageKit is not configured (or fails) and the
 * Supabase connection is available, the public Supabase Storage "images" bucket
 * is used as a fallback. The browser only receives the hosted image URL.
 */

import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isImageKitConfigured, uploadImageToImageKit } from "./imagekit";

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const BUCKET = "images";
const FOLDERS = new Set(["products", "reviews", "categories", "reels", "profile", "general"]);

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};

export interface DashboardImageUploadResult {
  url: string;
  displayUrl: string;
  id: string;
  provider: "imagekit" | "supabase";
}

function safeFolder(folder?: string): string {
  return folder && FOLDERS.has(folder) ? folder : "general";
}

function safeName(name?: string): string {
  if (!name) return "image";
  const cleaned = name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || "image";
}

function validate(input: { buffer: Buffer; mimeType: string }): void {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(input.mimeType)) {
    throw new Error("Choose a JPG, PNG or WebP image.");
  }
  if (input.buffer.length === 0) {
    throw new Error("The image file is empty.");
  }
  if (input.buffer.length > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 5 MB or smaller.");
  }
}

async function uploadToImageKit(input: {
  buffer: Buffer;
  mimeType: string;
  name?: string;
  folder?: string;
}): Promise<DashboardImageUploadResult> {
  const result = await uploadImageToImageKit({
    buffer: input.buffer,
    mimeType: input.mimeType,
    name: `${safeName(input.name)}.${EXTENSIONS[input.mimeType]}`,
    folder: safeFolder(input.folder)
  });
  const url = result.url || result.displayUrl;
  return {
    url,
    displayUrl: url,
    id: result.fileId || result.filePath,
    provider: "imagekit"
  };
}

async function uploadToSupabase(input: {
  buffer: Buffer;
  mimeType: string;
  name?: string;
  folder?: string;
}): Promise<DashboardImageUploadResult> {
  const client = getSupabaseServerClient();
  if (!client) throw new Error("Supabase Storage is not configured.");

  const extension = EXTENSIONS[input.mimeType];
  const path = `${safeFolder(input.folder)}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName(input.name)}.${extension}`;
  const options = {
    contentType: input.mimeType,
    upsert: false,
    cacheControl: "3600"
  };

  let { error } = await client.storage.from(BUCKET).upload(path, input.buffer, options);

  // Self-heal on a fresh Supabase project where the migration has not been run yet.
  if (error && /bucket not found|not found/i.test(error.message)) {
    const created = await client.storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: MAX_IMAGE_BYTES,
      allowedMimeTypes: [...ALLOWED_IMAGE_TYPES]
    });
    if (!created.error) {
      ({ error } = await client.storage.from(BUCKET).upload(path, input.buffer, options));
    }
  }

  if (error) throw new Error(error.message);

  const { data } = client.storage.from(BUCKET).getPublicUrl(path);
  if (!data?.publicUrl) throw new Error("Could not get the public URL for the uploaded image.");

  return {
    url: data.publicUrl,
    displayUrl: data.publicUrl,
    id: path,
    provider: "supabase"
  };
}

/** Upload one validated dashboard image and return its public URL. */
export async function uploadDashboardImage(input: {
  buffer: Buffer;
  mimeType: string;
  name?: string;
  folder?: string;
}): Promise<DashboardImageUploadResult> {
  validate(input);

  const errors: string[] = [];

  if (isImageKitConfigured()) {
    try {
      return await uploadToImageKit(input);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "ImageKit upload failed.");
    }
  }

  try {
    return await uploadToSupabase(input);
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "Supabase Storage upload failed.");
  }

  throw new Error("Image upload failed. " + errors.join(" "));
}
