import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Category, CustomerReview, Product, ProductSpecs, Reel, SocialLinks } from "@/types";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/supabase/auth-server";
import {
  deleteCategory,
  deleteProduct,
  deleteReel,
  deleteReview,
  patchReview,
  saveCategory,
  saveOwnerName,
  saveProduct,
  saveReel,
  saveReview,
  saveSocialLinks
} from "@/lib/supabase/dashboard-server";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ resource: string }> };

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function num(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function optionalNum(value: unknown): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function bool(value: unknown): boolean {
  return value === true || value === "true";
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function readClient(): SupabaseClient | null {
  return getSupabaseServerClient();
}

function toCategoryInput(body: Record<string, unknown>): Category {
  return {
    id: num(body.id),
    name: text(body.name),
    slug: text(body.slug),
    description: text(body.description),
    parentId: text(body.parentId),
    status: body.status === "draft" ? "draft" : "published",
    image: text(body.image)
  };
}

function toProductInput(body: Record<string, unknown>): Product {
  const rawSpecs =
    body.specs && typeof body.specs === "object" ? (body.specs as Record<string, unknown>) : {};
  const specs: ProductSpecs = {
    height: optionalNum(rawSpecs.height),
    width: optionalNum(rawSpecs.width),
    length: optionalNum(rawSpecs.length),
    material: text(rawSpecs.material),
    colors: text(rawSpecs.colors)
  };
  return {
    id: num(body.id),
    slug: text(body.slug),
    name: text(body.name),
    category: text(body.category),
    price:
      body.price === null || body.price === undefined || body.price === "" ? null : num(body.price),
    priceLabel: text(body.priceLabel),
    description: text(body.description),
    shortDescription: text(body.shortDescription),
    material: text(body.material),
    dimensions: text(body.dimensions),
    colors: text(body.colors),
    image: text(body.image),
    gallery: Array.isArray(body.gallery)
      ? body.gallery.filter((url): url is string => typeof url === "string" && url.trim() !== "")
      : [],
    discountPercent:
      body.discountPercent === null || body.discountPercent === undefined || body.discountPercent === ""
        ? null
        : optionalNum(body.discountPercent) ?? null,
    featured: bool(body.featured),
    status: body.status === "published" ? "published" : "draft",
    rating: optionalNum(body.rating) ?? 5,
    specs
  };
}

function toReviewInput(body: Record<string, unknown>): CustomerReview {
  return {
    id: num(body.id),
    customerName: text(body.customerName),
    customerCity: text(body.customerCity),
    customerImage: text(body.customerImage) || null,
    reviewText: text(body.reviewText),
    rating: Math.min(5, Math.max(1, Math.round(num(body.rating) || 5))),
    furnitureImage: text(body.furnitureImage) || null,
    relatedProductId: text(body.relatedProductId) || null,
    relatedProductName: text(body.relatedProductName) || null,
    isFeatured: bool(body.isFeatured),
    status: body.status === "published" ? "published" : "draft",
    createdAt: text(body.createdAt) || new Date().toISOString()
  };
}

function toReelInput(body: Record<string, unknown>): Reel {
  return {
    id: num(body.id),
    title: text(body.title),
    video: text(body.video),
    poster: text(body.poster),
    sortOrder: num(body.sortOrder),
    isPublished: body.isPublished === undefined ? true : bool(body.isPublished)
  };
}

/** POST /api/dashboard/{categories|products|reviews|reels|settings|profile} - create or update. */
export async function POST(request: Request, context: RouteContext) {
  const user = await getAuthUser();
  if (!user) return fail("Sign in is required.", 401);
  const client = readClient();
  if (!client) return fail("Supabase is not configured. Set the env values in .env.local.", 503);
  const { resource } = await context.params;
  const body = await readBody(request);

  try {
    if (resource === "categories") {
      return NextResponse.json(await saveCategory(client, toCategoryInput(body)));
    }
    if (resource === "products") {
      return NextResponse.json(await saveProduct(client, toProductInput(body)));
    }
    if (resource === "reviews") {
      return NextResponse.json(await saveReview(client, toReviewInput(body)));
    }
    if (resource === "reels") {
      return NextResponse.json(await saveReel(client, toReelInput(body)));
    }
    if (resource === "settings") {
      const socials: SocialLinks = {
        instagram: text(body.instagram),
        facebook: text(body.facebook),
        youtube: text(body.youtube),
        tiktok: text(body.tiktok)
      };
      return NextResponse.json(await saveSocialLinks(client, socials));
    }
    if (resource === "profile") {
      const displayName = await saveOwnerName(client, text(body.displayName), {
        id: user.id,
        email: user.email || ""
      });
      return NextResponse.json({ displayName });
    }
    return fail("Unknown dashboard resource.", 404);
  } catch (error) {
    console.error("Dashboard save failed.", error);
    return fail(error instanceof Error ? error.message : "The change could not be saved.");
  }
}

/** PATCH /api/dashboard/reviews - update only the featured flag or publish status. */
export async function PATCH(request: Request, context: RouteContext) {
  const user = await getAuthUser();
  if (!user) return fail("Sign in is required.", 401);
  const client = readClient();
  if (!client) return fail("Supabase is not configured. Set the env values in .env.local.", 503);
  const { resource } = await context.params;
  if (resource !== "reviews") return fail("Unknown dashboard resource.", 404);
  const body = await readBody(request);
  const id = num(body.id);
  if (!id) return fail("Review id is required.");
  const rawPatch =
    body.patch && typeof body.patch === "object" ? (body.patch as Record<string, unknown>) : {};
  const patch: { isFeatured?: boolean; status?: "published" | "draft" } = {};
  if (typeof rawPatch.isFeatured === "boolean") patch.isFeatured = rawPatch.isFeatured;
  if (rawPatch.status === "published" || rawPatch.status === "draft") patch.status = rawPatch.status;

  try {
    return NextResponse.json(await patchReview(client, id, patch));
  } catch (error) {
    console.error("Dashboard review update failed.", error);
    return fail(error instanceof Error ? error.message : "The review could not be updated.");
  }
}

/** DELETE /api/dashboard/{categories|products|reviews|reels}?id=123 */
export async function DELETE(request: Request, context: RouteContext) {
  const user = await getAuthUser();
  if (!user) return fail("Sign in is required.", 401);
  const client = readClient();
  if (!client) return fail("Supabase is not configured. Set the env values in .env.local.", 503);
  const { resource } = await context.params;
  const id = num(new URL(request.url).searchParams.get("id"));
  if (!id) return fail("A valid id is required.");

  try {
    if (resource === "categories") {
      await deleteCategory(client, id);
      return NextResponse.json({ ok: true });
    }
    if (resource === "products") {
      await deleteProduct(client, id);
      return NextResponse.json({ ok: true });
    }
    if (resource === "reviews") {
      await deleteReview(client, id);
      return NextResponse.json({ ok: true });
    }
    if (resource === "reels") {
      await deleteReel(client, id);
      return NextResponse.json({ ok: true });
    }
    return fail("Unknown dashboard resource.", 404);
  } catch (error) {
    console.error("Dashboard delete failed.", error);
    return fail(error instanceof Error ? error.message : "The item could not be deleted.");
  }
}
