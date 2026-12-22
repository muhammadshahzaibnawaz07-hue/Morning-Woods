import type { CustomerReview } from "@/types";

/** Default homepage customer stories (reviews.js featuredStories). */
export const featuredReviews: CustomerReview[] = [
  {
    id: 1,
    customerName: "Sara Ahmed",
    customerCity: "Lahore",
    customerImage: null,
    reviewText:
      "The deep seats are so comfortable. It’s where we end up every evening, long after the tea has gone cold.",
    rating: 5,
    furnitureImage: "/photos/embed/photos6.webp",
    relatedProductName: "Ivory Corner Sofa",
    relatedProductId: "item0",
    isFeatured: true,
    status: "published",
    createdAt: "2026-01-10T09:00:00.000Z"
  },
  {
    id: 2,
    customerName: "Ali Khan",
    customerCity: "Islamabad",
    customerImage: null,
    reviewText:
      "The chair fits perfectly in my reading corner. Even on a grey day, the light fabric makes the room feel brighter.",
    rating: 5,
    furnitureImage: "/photos/embed/photos7.jpg",
    relatedProductName: "Loop Lounge Chair",
    relatedProductId: "item7",
    isFeatured: true,
    status: "published",
    createdAt: "2026-01-12T09:00:00.000Z"
  },
  {
    id: 3,
    customerName: "Mina Raza",
    customerCity: "Karachi",
    customerImage: null,
    reviewText: "We wanted a table with space for everyone. Sunday lunch is finally back at our house.",
    rating: 5,
    furnitureImage: "/photos/embed/photos12.jpg",
    relatedProductName: "Natural Dining Set",
    relatedProductId: "item5",
    isFeatured: true,
    status: "published",
    createdAt: "2026-01-14T09:00:00.000Z"
  }
];

export function getPublishedFeaturedReviews(): CustomerReview[] {
  return featuredReviews.filter((review) => review.status === "published" && review.isFeatured);
}
