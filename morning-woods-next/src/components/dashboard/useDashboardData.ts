"use client";

import { useCallback, useEffect, useState } from "react";
import type { Category, CustomerReview, DashboardData, Product, Reel, SocialLinks } from "@/types";

/** Prototype counts 16 catalogue photos in the "Total Media" card. */
export const PROTOTYPE_MEDIA_COUNT = 16;

const EMPTY_SOCIALS: SocialLinks = { instagram: "", facebook: "", youtube: "", tiktok: "" };

function emptyData(): DashboardData {
  return {
    categories: [],
    products: [],
    reviews: [],
    reels: [],
    owner: { displayName: "Admin", email: "" },
    settings: { ...EMPTY_SOCIALS }
  };
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) }
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.error || "The dashboard request failed.");
  }
  return payload as T;
}

/**
 * Dashboard content state, stored in Supabase.
 * Reads and writes go through the server routes in /api/dashboard,
 * so the service role key never reaches the browser.
 */
export function useDashboardData() {
  const [data, setData] = useState<DashboardData>(emptyData);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const payload = await api<DashboardData>("/api/dashboard");
        if (active) setData(payload);
      } catch (error) {
        console.error("Morning Woods dashboard data could not be loaded.", error);
      } finally {
        if (active) setLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const saveCategory = useCallback(async (category: Category): Promise<boolean> => {
    try {
      const saved = await api<Category>("/api/dashboard/categories", {
        method: "POST",
        body: JSON.stringify(category)
      });
      setData((current) => {
        const existing = current.categories.find((item) => item.id === saved.id);
        const categories = existing
          ? current.categories.map((item) => (item.id === saved.id ? saved : item))
          : [...current.categories, saved];
        const products =
          existing && existing.name !== saved.name
            ? current.products.map((product) =>
                product.category === existing.name ? { ...product, category: saved.name } : product
              )
            : current.products;
        return { ...current, categories, products };
      });
      return true;
    } catch (error) {
      console.error("Morning Woods category could not be saved.", error);
      return false;
    }
  }, []);

  const deleteCategory = useCallback(async (id: number): Promise<boolean> => {
    try {
      await api<{ ok: boolean }>("/api/dashboard/categories?id=" + encodeURIComponent(String(id)), {
        method: "DELETE"
      });
      setData((current) => ({
        ...current,
        categories: current.categories.filter((item) => item.id !== id)
      }));
      return true;
    } catch (error) {
      console.error("Morning Woods category could not be deleted.", error);
      return false;
    }
  }, []);

  const saveProduct = useCallback(async (product: Product): Promise<boolean> => {
    try {
      const saved = await api<Product>("/api/dashboard/products", {
        method: "POST",
        body: JSON.stringify(product)
      });
      setData((current) => {
        const existing = current.products.some((item) => item.id === saved.id);
        const products = existing
          ? current.products.map((item) => (item.id === saved.id ? saved : item))
          : [...current.products, saved];
        return { ...current, products };
      });
      return true;
    } catch (error) {
      console.error("Morning Woods product could not be saved.", error);
      return false;
    }
  }, []);

  const deleteProduct = useCallback(async (id: number): Promise<boolean> => {
    try {
      await api<{ ok: boolean }>("/api/dashboard/products?id=" + encodeURIComponent(String(id)), {
        method: "DELETE"
      });
      setData((current) => ({
        ...current,
        products: current.products.filter((item) => item.id !== id),
        reviews: current.reviews.map((review) =>
          review.relatedProductId === String(id) ? { ...review, relatedProductId: null } : review
        )
      }));
      return true;
    } catch (error) {
      console.error("Morning Woods product could not be deleted.", error);
      return false;
    }
  }, []);

  const saveReview = useCallback(async (review: CustomerReview): Promise<boolean> => {
    try {
      const saved = await api<CustomerReview>("/api/dashboard/reviews", {
        method: "POST",
        body: JSON.stringify(review)
      });
      setData((current) => {
        const existing = current.reviews.some((item) => item.id === saved.id);
        const reviews = existing
          ? current.reviews.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...current.reviews];
        return { ...current, reviews };
      });
      return true;
    } catch (error) {
      console.error("Morning Woods review could not be saved.", error);
      return false;
    }
  }, []);

  const updateReview = useCallback(
    async (id: number, patch: Partial<CustomerReview>): Promise<boolean> => {
      try {
        const saved = await api<CustomerReview>("/api/dashboard/reviews", {
          method: "PATCH",
          body: JSON.stringify({ id, patch })
        });
        setData((current) => ({
          ...current,
          reviews: current.reviews.map((item) => (item.id === id ? saved : item))
        }));
        return true;
      } catch (error) {
        console.error("Morning Woods review could not be updated.", error);
        return false;
      }
    },
    []
  );

  const deleteReview = useCallback(async (id: number): Promise<boolean> => {
    try {
      await api<{ ok: boolean }>("/api/dashboard/reviews?id=" + encodeURIComponent(String(id)), {
        method: "DELETE"
      });
      setData((current) => ({
        ...current,
        reviews: current.reviews.filter((item) => item.id !== id)
      }));
      return true;
    } catch (error) {
      console.error("Morning Woods review could not be deleted.", error);
      return false;
    }
  }, []);

  const saveReel = useCallback(async (reel: Reel): Promise<boolean> => {
    try {
      const saved = await api<Reel>("/api/dashboard/reels", {
        method: "POST",
        body: JSON.stringify(reel)
      });
      setData((current) => {
        const existing = current.reels.some((item) => item.id === saved.id);
        const reels = existing
          ? current.reels.map((item) => (item.id === saved.id ? saved : item))
          : [...current.reels, saved];
        reels.sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
        return { ...current, reels };
      });
      return true;
    } catch (error) {
      console.error("Morning Woods reel could not be saved.", error);
      return false;
    }
  }, []);

  const deleteReel = useCallback(async (id: number): Promise<boolean> => {
    try {
      await api<{ ok: boolean }>("/api/dashboard/reels?id=" + encodeURIComponent(String(id)), {
        method: "DELETE"
      });
      setData((current) => ({
        ...current,
        reels: current.reels.filter((item) => item.id !== id)
      }));
      return true;
    } catch (error) {
      console.error("Morning Woods reel could not be deleted.", error);
      return false;
    }
  }, []);

  const saveSettings = useCallback(async (settings: SocialLinks): Promise<boolean> => {
    try {
      const saved = await api<SocialLinks>("/api/dashboard/settings", {
        method: "POST",
        body: JSON.stringify(settings)
      });
      setData((current) => ({ ...current, settings: saved }));
      return true;
    } catch (error) {
      console.error("Morning Woods social links could not be saved.", error);
      return false;
    }
  }, []);

  const saveOwnerName = useCallback(async (displayName: string): Promise<boolean> => {
    try {
      const saved = await api<{ displayName: string }>("/api/dashboard/profile", {
        method: "POST",
        body: JSON.stringify({ displayName })
      });
      setData((current) => ({
        ...current,
        owner: { ...current.owner, displayName: saved.displayName }
      }));
      return true;
    } catch (error) {
      console.error("Morning Woods dashboard profile could not be saved.", error);
      return false;
    }
  }, []);

  return {
    data,
    loaded,
    saveCategory,
    deleteCategory,
    saveProduct,
    deleteProduct,
    saveReview,
    updateReview,
    deleteReview,
    saveReel,
    deleteReel,
    saveSettings,
    saveOwnerName
  };
}

export type DashboardStore = ReturnType<typeof useDashboardData>;
