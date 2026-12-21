"use strict";

function renderHome(html) {
    const reviewStart = html.indexOf('<section><input class="sr" type="radio" name="review"');
    const followingSection = html.indexOf("<section><h2>Inside Morning Woods", reviewStart);
    const reviewEnd = followingSection < 0 ? -1 : html.lastIndexOf("</section>", followingSection);
    if (reviewStart < 0 || reviewEnd < reviewStart) {
      throw new Error("Homepage review section could not be located.");
    }
    const reviewMarkup = [
      '<section class="mw-reviews" id="customer-reviews" aria-labelledby="mw-reviews-title">',
      '<div class="mw-reviews__image-panel"><img id="mw-review-image" src="/photos/6.jpg" alt="Morning Woods furniture" loading="lazy">',
      '<div class="mw-reviews__piece"><span id="mw-review-product-label">Customer story</span>',
      '<strong id="mw-review-product-name"></strong></div></div>',
      '<div class="mw-reviews__content"><p class="mw-reviews__eyebrow" id="mw-reviews-title">What our customers say</p>',
      '<div class="mw-reviews__rating" id="mw-review-rating" aria-label="Rating"></div>',
      '<blockquote id="mw-review-quote" aria-live="polite">Loading customer stories…</blockquote>',
      '<div class="mw-reviews__customer"><span class="mw-reviews__avatar" id="mw-review-avatar" aria-hidden="true"></span>',
      '<img id="mw-review-customer-image" alt="" hidden><div><strong id="mw-review-customer-name"></strong>',
      '<span id="mw-review-customer-city"></span></div></div>',
      '<div class="mw-reviews__navigation"><button type="button" id="mw-review-prev" aria-label="Previous review" disabled>←</button>',
      '<span><b id="mw-review-current">—</b> / <span id="mw-review-total">—</span></span>',
      '<button type="button" id="mw-review-next" aria-label="Next review" disabled>→</button></div>',
      '</div></section>'
    ].join("");
    html = html.slice(0, reviewStart) + reviewMarkup + html.slice(reviewEnd + "</section>".length);
    const legacyAdminReviewsStart = html.indexOf('<div class="route" id="admin5">');
    const legacyAdminMediaStart = html.indexOf('<div class="route" id="admin6">', legacyAdminReviewsStart);
    if (legacyAdminReviewsStart < 0 || legacyAdminMediaStart < 0) {
      throw new Error("Legacy embedded review route could not be located.");
    }
    const legacyAdminReviews = [
      '<div class="route" id="admin5"><main class="mw-review-admin-redirect">',
      '<h2>Review management has moved</h2>',
      '<p>Manage customer reviews from the protected owner dashboard.</p>',
      '<a class="btn" href="/dashboard.html#module-reviews">Open Reviews dashboard ↗</a>',
      '</main></div>'
    ].join("");
    html = html.slice(0, legacyAdminReviewsStart) + legacyAdminReviews + html.slice(legacyAdminMediaStart);
    html = html.replace("</head>", '<link rel="stylesheet" href="/reviews.css"></head>');
    const bodyEnd = html.lastIndexOf("</body>");
    if (bodyEnd < 0) throw new Error("Homepage body could not be located.");
    html = html.slice(0, bodyEnd) + '<script src="/reviews.js"></script>' + html.slice(bodyEnd);
    return html;
}

module.exports = renderHome;
