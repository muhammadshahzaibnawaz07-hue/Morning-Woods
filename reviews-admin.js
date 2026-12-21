"use strict";

(function () {
  let initialized = false;
  let reviews = [];
  let products = [];

  function request(url, options) {
    return fetch(url, options).then(function (response) {
      return response.text().then(function (text) {
        let payload = {};
        if (text) {
          try {
            payload = JSON.parse(text);
          } catch (error) {
            throw new Error("The server returned an unexpected response.");
          }
        }
        if (!response.ok) {
          throw new Error(payload.error || "The review request could not be completed.");
        }
        return payload;
      });
    });
  }

  function refreshStats() {
    return request("/api/admin/reviews/stats", {
    credentials: "same-origin",
    headers: { Accept: "application/json" }
    }).then(function (stats) {
    document.getElementById("stat-total-reviews").textContent = stats.totalCount;
    document.getElementById("stat-published-reviews").textContent = stats.publishedCount;
    });
  }

  function message(text, isError) {
    const output = document.getElementById("mw-review-message");
    output.textContent = text;
    output.classList.toggle("is-error", Boolean(isError));
  }

  function createAction(label, className, handler) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.addEventListener("click", handler);
    return button;
  }

  function addCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);
    return cell;
  }

  function renderRows() {
    const body = document.getElementById("mw-review-rows");
    body.replaceChildren();
    if (!reviews.length) {
      const row = document.createElement("tr");
      const cell = addCell(row, "No reviews match these filters.");
      cell.colSpan = 6;
      body.appendChild(row);
      return;
    }

    reviews.forEach(function (review) {
      const row = document.createElement("tr");
      const customer = document.createElement("td");
      customer.className = "mw-review-admin__customer";
      if (review.customerImage) {
        const photo = document.createElement("img");
        photo.src = review.customerImage;
        photo.alt = "";
        photo.width = 38;
        photo.height = 38;
        customer.appendChild(photo);
      }
      const name = document.createElement("strong");
      name.textContent = review.customerName;
      customer.appendChild(name);
      if (review.customerCity) {
        const location = document.createElement("small");
        location.textContent = review.customerCity;
        customer.appendChild(location);
      }
      row.appendChild(customer);

      const description = String(review.reviewText || "");
      addCell(row, description.length > 150 ? description.slice(0, 147) + "…" : description);
      addCell(row, "★".repeat(review.rating) + "☆".repeat(5 - review.rating));
      const featuredCell = document.createElement("td");
      featuredCell.appendChild(createAction(
        review.isFeatured ? "Featured" : "Feature",
        "mw-review-admin__badge" + (review.isFeatured ? " is-featured" : ""),
        function () { updateReview(review, { isFeatured: !review.isFeatured }); }
      ));
      row.appendChild(featuredCell);

      const statusCell = document.createElement("td");
      const statusBadge = document.createElement("span");
      statusBadge.className = "mw-review-admin__badge " +
        (review.status === "published" ? "is-published" : "is-draft");
      statusBadge.textContent = review.status === "published" ? "Published" : "Draft";
      statusCell.appendChild(statusBadge);
      row.appendChild(statusCell);

      const actions = document.createElement("td");
      actions.className = "mw-review-admin__row-actions";
      actions.appendChild(createAction("Edit", "mw-review-admin__text-action", function () {
        openEditor(review);
      }));
      actions.appendChild(createAction(
        review.status === "published" ? "Unpublish" : "Publish",
        "mw-review-admin__text-action",
        function () {
          updateReview(review, { status: review.status === "published" ? "draft" : "published" });
        }
      ));
      actions.appendChild(createAction("Delete", "mw-review-admin__text-action is-danger", function () {
        deleteReview(review);
      }));
      row.appendChild(actions);
      body.appendChild(row);
    });
  }

  function filterQuery() {
    const params = new URLSearchParams();
    const query = document.getElementById("mw-review-search").value.trim();
    const rating = document.getElementById("mw-review-rating-filter").value;
    const status = document.getElementById("mw-review-status-filter").value;
    if (query) params.set("q", query);
    if (rating) params.set("rating", rating);
    if (status) params.set("status", status);
    return params.toString();
  }

  function loadReviews() {
    const query = filterQuery();
    const url = "/api/admin/reviews" + (query ? "?" + query : "");
    return request(url, { credentials: "same-origin", headers: { Accept: "application/json" } })
      .then(function (payload) {
        reviews = payload.reviews;
        renderRows();
      });
  }

  function appendProductOptions() {
    const select = document.querySelector('#mw-review-editor [name="related_product_id"]');
    products.forEach(function (product) {
      const option = document.createElement("option");
      option.value = product.id;
      option.textContent = product.name;
      select.appendChild(option);
    });
  }

  function clearEditor() {
    const form = document.getElementById("mw-review-editor");
    form.reset();
    form.elements.id.value = "";
    form.elements.rating.value = "5";
    form.elements.status.value = "draft";
    form.hidden = true;
  }

  function openEditor(review) {
    const form = document.getElementById("mw-review-editor");
    form.reset();
    form.elements.id.value = review ? review.id : "";
    form.elements.customer_name.value = review ? review.customerName : "";
    form.elements.customer_city.value = review ? review.customerCity || "" : "";
    form.elements.review_text.value = review ? review.reviewText : "";
    form.elements.rating.value = review ? String(review.rating) : "5";
    form.elements.related_product_id.value = review ? review.relatedProductId || "" : "";
    form.elements.is_featured.checked = review ? review.isFeatured : false;
    form.elements.status.value = review ? review.status : "draft";
    document.getElementById("mw-review-editor-title").textContent = review ? "Edit review" : "Add review";
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    form.elements.customer_name.focus();
  }

  function formDataFor(review, overrides) {
    const data = new FormData();
    data.set("customer_name", review.customerName);
    data.set("customer_city", review.customerCity || "");
    data.set("review_text", review.reviewText);
    data.set("rating", String(review.rating));
    data.set("related_product_id", review.relatedProductId || "");
    data.set("is_featured", String(
      overrides.isFeatured === undefined ? review.isFeatured : overrides.isFeatured
    ));
    data.set("status", overrides.status || review.status);
    return data;
  }

  function updateReview(review, overrides) {
    message("Saving review…", false);
    request("/api/admin/reviews/" + encodeURIComponent(review.id), {
      method: "PUT",
      credentials: "same-origin",
      body: formDataFor(review, overrides)
    }).then(function () {
      message("Review updated.", false);
      return Promise.all([loadReviews(), refreshStats()]);
    }).catch(function (error) {
      message(error.message, true);
    });
  }

  function deleteReview(review) {
    if (!window.confirm("Delete this review? This cannot be undone.")) return;
    message("Deleting review…", false);
    request("/api/admin/reviews/" + encodeURIComponent(review.id), {
      method: "DELETE",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }).then(function () {
      message("Review deleted.", false);
      return Promise.all([loadReviews(), refreshStats()]);
    }).catch(function (error) {
      message(error.message, true);
    });
  }

  function initReviews() {
    if (initialized) return;
    initialized = true;

    const form = document.getElementById("mw-review-editor");
    document.getElementById("mw-review-add").addEventListener("click", function () {
      openEditor(null);
    });
    document.getElementById("mw-review-cancel").addEventListener("click", clearEditor);
    document.getElementById("mw-review-dismiss").addEventListener("click", clearEditor);
    document.getElementById("mw-review-search").addEventListener("input", function () {
      window.clearTimeout(initReviews.searchTimer);
      initReviews.searchTimer = window.setTimeout(function () {
        loadReviews().catch(function (error) { message(error.message, true); });
      }, 250);
    });
    ["mw-review-rating-filter", "mw-review-status-filter"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", function () {
        loadReviews().catch(function (error) { message(error.message, true); });
      });
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const save = document.getElementById("mw-review-save");
      const id = form.elements.id.value;
      const body = new FormData(form);
      body.delete("id");
      body.set("is_featured", String(form.elements.is_featured.checked));
      save.disabled = true;
      save.textContent = "Saving…";
      message("Saving review…", false);
      request(id ? "/api/admin/reviews/" + encodeURIComponent(id) : "/api/admin/reviews", {
        method: id ? "PUT" : "POST",
        credentials: "same-origin",
        body: body
      }).then(function () {
        clearEditor();
        message(id ? "Review updated." : "Review added.", false);
        return Promise.all([loadReviews(), refreshStats()]);
      }).catch(function (error) {
        message(error.message, true);
      }).finally(function () {
        save.disabled = false;
        save.textContent = "Save review";
      });
    });

    Promise.all([
      request("/api/admin/reviews/products", {
        credentials: "same-origin",
        headers: { Accept: "application/json" }
      }),
      loadReviews(),
      refreshStats()
    ]).then(function (results) {
      products = results[0].products;
      appendProductOptions();
    }).catch(function (error) {
      message(error.message, true);
    });
  }

  window.initReviews = initReviews;
  document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("module-reviews")) initReviews();
    if (window.location.hash === "#module-reviews" && typeof window.showModule === "function") {
      window.showModule("reviews");
    }
  });
})();
