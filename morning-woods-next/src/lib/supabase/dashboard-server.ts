import type { SupabaseClient } from "@supabase/supabase-js";
import type { Category, CustomerReview, DashboardData, Product, Reel, SocialLinks } from "@/types";
import {
  categoryPayload,
  productPayload,
  reelPayload,
  reviewPayload,
  toCategory,
  toProduct,
  toReel,
  toReview,
  toSocialLinks,
  type CategoryRow,
  type ProductRow,
  type ReelRow,
  type ReviewRow,
  type SettingsRow
} from "./mappers";

const EMPTY_SOCIALS: SocialLinks = { instagram: "", facebook: "", youtube: "", tiktok: "" };

async function nextSortOrder(client: SupabaseClient, table: "categories" | "products" | "reels"): Promise<number> {
  const { data } = await client
    .from(table)
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);
  const row = Array.isArray(data) && data[0] ? (data[0] as { sort_order?: number }) : null;
  return (Number(row?.sort_order) || 0) + 1;
}

/** Load every dashboard row (drafts included) with the service role client. */
export async function loadDashboardData(
  client: SupabaseClient,
  user: { id: string; email: string } | null = null
): Promise<DashboardData> {
  const [categoriesResult, productsResult, reviewsResult, reelsResult, settingsResult, profileResult] = await Promise.all([
    client.from("categories").select("*").order("sort_order", { ascending: true }).order("id", { ascending: true }),
    client.from("products").select("*").order("sort_order", { ascending: true }).order("id", { ascending: true }),
    client
      .from("customer_reviews")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false }),
    client.from("reels").select("*").order("sort_order", { ascending: true }).order("id", { ascending: true }),
    client.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    user
      ? client.from("owner_profiles").select("display_name, email").eq("user_id", user.id).maybeSingle()
      : Promise.resolve({ data: null, error: null })
  ]);

  if (categoriesResult.error) throw new Error(categoriesResult.error.message);
  if (productsResult.error) throw new Error(productsResult.error.message);
  if (reviewsResult.error) throw new Error(reviewsResult.error.message);
  if (reelsResult.error) throw new Error(reelsResult.error.message);
  if (settingsResult.error) throw new Error(settingsResult.error.message);
  if (profileResult.error) throw new Error(profileResult.error.message);

  const settingsRow = (settingsResult.data as SettingsRow | null) || null;
  const profile = (profileResult.data as { display_name: string | null; email: string | null } | null) || null;

  return {
    categories: ((categoriesResult.data || []) as CategoryRow[]).map(toCategory),
    products: ((productsResult.data || []) as ProductRow[]).map(toProduct),
    reviews: ((reviewsResult.data || []) as ReviewRow[]).map(toReview),
    reels: ((reelsResult.data || []) as ReelRow[]).map(toReel),
    owner: {
      displayName: profile?.display_name || settingsRow?.admin_display_name || "Admin",
      email: user?.email || profile?.email || ""
    },
    settings: settingsRow ? toSocialLinks(settingsRow) : { ...EMPTY_SOCIALS }
  };
}

export async function saveCategory(client: SupabaseClient, category: Category): Promise<Category> {
  if (!category.name.trim()) throw new Error("Category name is required.");
  const payload = categoryPayload(category);
  if (!payload.slug) payload.slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  if (category.id) {
    const { data, error } = await client
      .from("categories")
      .update(payload)
      .eq("id", category.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    const saved = toCategory(data as CategoryRow);
    // Keep the product category labels in sync when a category is renamed.
    await client.from("products").update({ category_name: saved.name }).eq("category_id", saved.id);
    return saved;
  }

  const sortOrder = await nextSortOrder(client, "categories");
  const { data, error } = await client
    .from("categories")
    .insert({ ...payload, sort_order: sortOrder })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return toCategory(data as CategoryRow);
}

export async function deleteCategory(client: SupabaseClient, id: number): Promise<void> {
  const { error } = await client.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function saveProduct(client: SupabaseClient, product: Product): Promise<Product> {
  if (!product.name.trim()) throw new Error("Product name is required.");

  let categoryId: number | null = null;
  if (product.category) {
    const { data } = await client.from("categories").select("id").eq("name", product.category).maybeSingle();
    if (data) categoryId = Number((data as { id: number }).id);
  }
  const payload = productPayload(product, categoryId);

  if (product.id) {
    const { data, error } = await client
      .from("products")
      .update(payload)
      .eq("id", product.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return toProduct(data as ProductRow);
  }

  const sortOrder = await nextSortOrder(client, "products");
  const { data, error } = await client
    .from("products")
    .insert({ ...payload, sort_order: sortOrder })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return toProduct(data as ProductRow);
}

export async function deleteProduct(client: SupabaseClient, id: number): Promise<void> {
  const { error } = await client.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function saveReview(client: SupabaseClient, review: CustomerReview): Promise<CustomerReview> {
  if (!review.customerName.trim()) throw new Error("Customer name is required.");
  if (!review.reviewText.trim()) throw new Error("Review text is required.");

  let relatedName: string | null = null;
  if (review.relatedProductId) {
    const relatedId = Number(review.relatedProductId);
    if (Number.isFinite(relatedId) && relatedId > 0) {
      const { data } = await client.from("products").select("name").eq("id", relatedId).maybeSingle();
      if (data) relatedName = String((data as { name: string }).name);
    }
  }
  const payload = reviewPayload(review, relatedName);

  if (review.id) {
    const { data, error } = await client
      .from("customer_reviews")
      .update(payload)
      .eq("id", review.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return toReview(data as ReviewRow);
  }

  const { data, error } = await client.from("customer_reviews").insert(payload).select("*").single();
  if (error) throw new Error(error.message);
  return toReview(data as ReviewRow);
}

export async function patchReview(
  client: SupabaseClient,
  id: number,
  patch: { isFeatured?: boolean; status?: "published" | "draft" }
): Promise<CustomerReview> {
  const update: Record<string, unknown> = {};
  if (typeof patch.isFeatured === "boolean") update.is_featured = patch.isFeatured;
  if (patch.status === "published" || patch.status === "draft") update.status = patch.status;
  if (!Object.keys(update).length) throw new Error("Nothing to update.");
  const { data, error } = await client
    .from("customer_reviews")
    .update(update)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return toReview(data as ReviewRow);
}

export async function deleteReview(client: SupabaseClient, id: number): Promise<void> {
  const { error } = await client.from("customer_reviews").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function saveSocialLinks(client: SupabaseClient, socials: SocialLinks): Promise<SocialLinks> {
  const clean: SocialLinks = {
    instagram: (socials.instagram || "").trim(),
    facebook: (socials.facebook || "").trim(),
    youtube: (socials.youtube || "").trim(),
    tiktok: (socials.tiktok || "").trim()
  };
  const { data, error } = await client
    .from("site_settings")
    .upsert({ id: 1, ...clean }, { onConflict: "id" })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return toSocialLinks(data as SettingsRow);
}

export async function saveOwnerName(
  client: SupabaseClient,
  displayName: string,
  user?: { id: string; email: string }
): Promise<string> {
  const name = displayName.trim() || "Admin";
  const { error } = await client
    .from("site_settings")
    .upsert({ id: 1, admin_display_name: name }, { onConflict: "id" });
  if (error) throw new Error(error.message);
  if (user) {
    const { error: profileError } = await client.from("owner_profiles").upsert(
      { user_id: user.id, display_name: name, email: user.email, updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );
    if (profileError) console.error("Owner profile could not be updated.", profileError.message);
  }
  return name;
}

export async function saveReel(client: SupabaseClient, reel: Reel): Promise<Reel> {
  if (!reel.title.trim()) throw new Error("Reel topic is required.");
  if (!reel.video.trim()) throw new Error("Reel video is required.");
  const payload = reelPayload(reel);

  if (reel.id) {
    const { data, error } = await client
      .from("reels")
      .update(payload)
      .eq("id", reel.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return toReel(data as ReelRow);
  }

  const sortOrder =
    Number.isFinite(Number(reel.sortOrder)) && Number(reel.sortOrder) > 0
      ? Math.round(Number(reel.sortOrder))
      : await nextSortOrder(client, "reels");
  const { data, error } = await client
    .from("reels")
    .insert({ ...payload, sort_order: sortOrder })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return toReel(data as ReelRow);
}

export async function deleteReel(client: SupabaseClient, id: number): Promise<void> {
  const { error } = await client.from("reels").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
