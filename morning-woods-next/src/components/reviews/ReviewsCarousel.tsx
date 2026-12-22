import type { CustomerReview } from "@/types";

/**
 * Homepage reviews carousel from the prototype index.html: radio inputs plus
 * labels, animated only with CSS (.sr:checked + .review).
 */
export default function ReviewsCarousel({ reviews }: { reviews: CustomerReview[] }) {
  const total = reviews.length;
  if (!total) return null;

  function quote(text: string): string {
    return "“" + text + "”";
  }

  return (
    <section>
      {reviews.map((review, index) => {
        const prev = (index - 1 + total) % total;
        const next = (index + 1) % total;
        const stars = "★".repeat(review.rating) + "☆".repeat(Math.max(0, 5 - review.rating));
        return (
          <div key={review.id} style={{ display: "contents" }}>
            <input
              className="sr"
              type="radio"
              name="review"
              id={"review" + index}
              defaultChecked={index === 0}
            />
            <div className="review">
              <label className="split" htmlFor={"review" + next}>
                <img src={review.furnitureImage || "/photos/embed/photos9.jpg"} alt="" />
                <div>
                  <small>Customer stories</small>
                  <p className="stars">{stars}</p>
                  <h3>{quote(review.reviewText)}</h3>
                  <p>{review.customerName + (review.customerCity ? " · " + review.customerCity : "")}</p>
                  <div className="mini">
                    <img src={review.furnitureImage || "/photos/embed/photos9.jpg"} alt="" />
                    {review.relatedProductName}
                  </div>
                </div>
              </label>
              <div className="controls">
                <label aria-label="Previous" htmlFor={"review" + prev}>
                  ←
                </label>
                <label aria-label="Next" htmlFor={"review" + next}>
                  →
                </label>
                {String(index + 1).padStart(2, "0")}
                <i style={{ "--percent": ((index + 1) / total) * 100 + "%" } as React.CSSProperties}></i>
                {String(total).padStart(2, "0")}
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
