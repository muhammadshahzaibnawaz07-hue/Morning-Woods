"use client";

import { useEffect } from "react";

/** Mirrors the prototype's showCatalogueTop(): product pages start at the top. */
export default function CatalogueScrollToTop() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);
  return null;
}
