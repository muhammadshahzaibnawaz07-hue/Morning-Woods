"use client";

import { useEffect } from "react";

/** Adds a body class for page-scoped CSS, like the prototype's <body class="...">. */
export default function BodyClass({ className }: { className: string }) {
  useEffect(() => {
    document.body.classList.add(className);
    return () => document.body.classList.remove(className);
  }, [className]);
  return null;
}
