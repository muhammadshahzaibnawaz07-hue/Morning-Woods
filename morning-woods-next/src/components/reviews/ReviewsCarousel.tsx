"use client";

import { useEffect, useRef, useState } from "react";
import type { CustomerReview } from "@/types";

export default function ReviewsCarousel({ reviews }: { reviews: CustomerReview[] }) {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const total = reviews.length;

  useEffect(() => {
    const node = carouselRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (!total) return null;

  function move(direction: number) {
    setActive((index) => (index + direction + total) % total);
  }

  return (
    <section aria-label="Customer reviews" aria-roledescription="carousel">
      <div
        ref={carouselRef}
        className={"review review-carousel" + (inView ? " is-in-view" : "")}
      >
        <button
          type="button"
          className="review-nav review-nav--prev"
          aria-label="Previous customer story"
          onClick={() => move(-1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>

        <div className="review-slides">
          {reviews.map((review, index) => {
            const stars = "★".repeat(review.rating) + "☆".repeat(Math.max(0, 5 - review.rating));
            return (
              <div
                key={review.id}
                className={"review-slide" + (index === active ? " is-active" : "")}
                aria-hidden={index !== active}
                aria-roledescription="slide"
                aria-label={(index + 1) + " of " + total}
              >
                <div className="split">
                  <img src={review.furnitureImage || "/photos/embed/photos9.jpg"} alt="" />
                  <div>
                    <small>Customer stories</small>
                    <p className="stars" aria-label={review.rating + " out of 5 stars"}>{stars}</p>
                    <h3>“{review.reviewText}”</h3>
                    <p>{review.customerName + (review.customerCity ? " · " + review.customerCity : "")}</p>
                    <div className="mini">
                      <img src={review.furnitureImage || "/photos/embed/photos9.jpg"} alt="" />
                      {review.relatedProductName}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="review-nav review-nav--next"
          aria-label="Next customer story"
          onClick={() => move(1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <div className="controls">
          <span aria-live="polite">{String(active + 1).padStart(2, "0")}</span>
          <i style={{ "--percent": ((active + 1) / total) * 100 + "%" } as React.CSSProperties}></i>
          {String(total).padStart(2, "0")}
        </div>
      </div>
    </section>
  );
}
