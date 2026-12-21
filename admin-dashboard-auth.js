"use strict";

document.addEventListener("click", function (event) {
  var button = event.target.closest(".logout-btn");
  if (!button) return;
  button.disabled = true;
  fetch("/api/auth/logout", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: "{}"
  }).then(function (response) {
    if (!response.ok) throw new Error("Logout request failed.");
    window.location.replace("/login.html");
  }).catch(function () {
    button.disabled = false;
    window.alert("You could not be signed out. Please try again.");
  });
});
