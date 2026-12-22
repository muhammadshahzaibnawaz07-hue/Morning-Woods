"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { navigation } from "@/lib/data/site";

export default function Header() {
  const pathname = usePathname();
  const mobileRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (mobileRef.current) mobileRef.current.open = false;
  }, [pathname]);

  function isActive(href: string): boolean {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <header>
      <Link href="/" aria-label="Morning Woods home">
        <img className="logo" src="/photos/embed/logosvg.svg" alt="Morning Woods" />
      </Link>
      <nav>
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={isActive(item.href) ? "active" : undefined}
            aria-current={isActive(item.href) ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Link className="btn" href="/products">
        Explore <span aria-hidden="true">↗</span>
      </Link>
      <details className="mobile" ref={mobileRef}>
        <summary aria-label="Navigation">☰</summary>
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={isActive(item.href) ? "active" : undefined}
            aria-current={isActive(item.href) ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </details>
    </header>
  );
}
