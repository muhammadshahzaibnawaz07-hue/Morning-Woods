"use client";

import { useState } from "react";
import type { CustomerReview } from "@/types";

export default function ReviewsCarousel({ reviews }: { reviews: CustomerReview[] }) {
  const [active, setActive] = useState(0);
  const total = reviews.length;
  if (!total) return null;

  function move(direction: number) {
    setActive((index) => (index + direction + total) % total);
  }

  return (
    <section aria-label="Customer reviews" aria-roledescription="carousel">
      <div className="review review-carousel">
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
        <div className="controls">
          <button type="button" aria-label="Previous review" onClick={() => move(-1)}>←</button>
          <button type="button" aria-label="Next review" onClick={() => move(1)}>→</button>
          <span aria-live="polite">{String(active + 1).padStart(2, "0")}</span>
          <i style={{ "--percent": ((active + 1) / total) * 100 + "%" } as React.CSSProperties}></i>
          {String(total).padStart(2, "0")}
        </div>
      </div>
    </section>
  );
}
