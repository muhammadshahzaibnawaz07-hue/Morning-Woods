"use strict";

document.addEventListener("DOMContentLoaded", function () {
  const image = document.getElementById("mw-review-image");
  if (!image) return;

  const quote = document.getElementById("mw-review-quote");
  const rating = document.getElementById("mw-review-rating");
  const customerName = document.getElementById("mw-review-customer-name");
  const customerCity = document.getElementById("mw-review-customer-city");
  const customerImage = document.getElementById("mw-review-customer-image");
  const avatar = document.getElementById("mw-review-avatar");
  const productLabel = document.getElementById("mw-review-product-label");
  const productName = document.getElementById("mw-review-product-name");
  const currentCount = document.getElementById("mw-review-current");
  const totalCount = document.getElementById("mw-review-total");
  const previous = document.getElementById("mw-review-prev");
  const next = document.getElementById("mw-review-next");
  const section = document.getElementById("customer-reviews");
  const featuredStories = [
    {
      "customerName": "Sara Ahmed",
      "customerCity": "Lahore",
      "reviewText": "The deep seats are so comfortable. It’s where we end up every evening, long after the tea has gone cold.",
      "rating": 5,
      "furnitureImage": "/photos/9.jpg",
      "relatedProductName": "Ivory Corner Sofa"
    },
    {
      "customerName": "Ali Khan",
      "customerCity": "Islamabad",
      "reviewText": "The chair fits perfectly in my reading corner. Even on a grey day, the light fabric makes the room feel brighter.",
      "rating": 5,
      "furnitureImage": "/photos/7.jpg",
      "relatedProductName": "Loop Lounge Chair"
    },
    {
      "customerName": "Mina Raza",
      "customerCity": "Karachi",
      "reviewText": "We wanted a table with space for everyone. Sunday lunch is finally back at our house.",
      "rating": 5,
      "furnitureImage": "/photos/12.jpg",
      "relatedProductName": "Natural Dining Set"
    }
  ];
  let reviews = [];
  let index = 0;

  function initials(name) {
    return String(name || "").trim().split(/\s+/).slice(0, 2)
      .map(function (part) { return part.charAt(0); }).join("").toUpperCase();
  }

  function showReview(nextIndex) {
    const review = reviews[nextIndex];
    if (!review) return;
    index = nextIndex;
    section.classList.remove("is-changing");
    void section.offsetWidth;
    section.classList.add("is-changing");

    const fallbackImage = (featuredStories.find(function (story) { return story.relatedProductName === review.relatedProductName; }) || featuredStories[0]).furnitureImage;
    image.onerror = function () {
      image.onerror = null;
      image.src = fallbackImage;
    };
    image.src = review.furnitureImage || fallbackImage;
    image.alt = review.relatedProductName
      ? review.relatedProductName + " in a Morning Woods interior"
      : "Furniture in a Morning Woods customer interior";
    productLabel.textContent = review.relatedProductName ? "Related piece" : "Customer story";
    productName.textContent = review.relatedProductName || "Made for everyday living";
    quote.textContent = "“" + review.reviewText + "”";
    rating.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
    rating.setAttribute("aria-label", review.rating + " out of 5 stars");
    customerName.textContent = review.customerName;
    customerCity.textContent = review.customerCity || "";
    avatar.textContent = initials(review.customerName);
    customerImage.hidden = !review.customerImage;
    customerImage.alt = review.customerImage ? "" : "";
    customerImage.onerror = function () {
      customerImage.hidden = true;
      avatar.hidden = false;
    };
    avatar.hidden = Boolean(review.customerImage);
    if (review.customerImage) customerImage.src = review.customerImage;
    currentCount.textContent = String(index + 1).padStart(2, "0");
    totalCount.textContent = String(reviews.length).padStart(2, "0");
    previous.disabled = reviews.length < 2;
    next.disabled = reviews.length < 2;
  }

  function showEmptyMessage(message) {
    quote.textContent = message;
    rating.textContent = "";
    customerName.textContent = "";
    customerCity.textContent = "";
    avatar.textContent = "";
    productLabel.textContent = "Customer stories";
    productName.textContent = "A quieter kind of comfort";
    image.src = "/photos/9.jpg";
    image.alt = "Morning Woods furniture";
    currentCount.textContent = "—";
    totalCount.textContent = "—";
    previous.disabled = true;
    next.disabled = true;
  }

  previous.addEventListener("click", function () {
    if (reviews.length) showReview((index - 1 + reviews.length) % reviews.length);
  });
  next.addEventListener("click", function () {
    if (reviews.length) showReview((index + 1) % reviews.length);
  });

  fetch("/api/reviews", { credentials: "same-origin", headers: { Accept: "application/json" } })
    .then(function (response) {
      if (!response.ok) throw new Error("Reviews could not be loaded.");
      return response.json();
    })
    .then(function (payload) {
      if (!payload || !Array.isArray(payload.reviews)) {
        throw new Error("Reviews could not be loaded.");
      }
      reviews = payload.reviews.filter(function (review) {
        return review && typeof review.reviewText === "string" &&
          typeof review.customerName === "string" && Number.isInteger(review.rating) &&
          review.rating >= 1 && review.rating <= 5;
      });
      if (!reviews.length) {
        reviews = featuredStories;
      }
      showReview(0);
    })
    .catch(function () {
      reviews = featuredStories;
      showReview(0);
    });
});
