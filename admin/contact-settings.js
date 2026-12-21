(function () {
  "use strict";

  var key = "mw-contact-settings-v1";
  var form = document.getElementById("mw-contact-settings");
  var status = document.getElementById("mw-contact-status");
  var preview = document.getElementById("mw-contact-image-preview");
  var reset = document.getElementById("mw-contact-reset");
  var originalImage = "../photos/0.jpg";
  var fields = ["phone", "whatsapp", "email", "address", "instagram", "facebook", "youtube", "tiktok", "mapsLocation", "mapsUrl"];
  var current = {};

  function report(message, isError) {
    status.textContent = message;
    status.classList.toggle("is-error", !!isError);
  }

  function load() {
    try {
      var saved = window.localStorage.getItem(key);
      current = saved ? JSON.parse(saved) : {};
      if (!current || typeof current !== "object" || Array.isArray(current)) current = {};
      fields.forEach(function (name) {
        form.elements[name].value = current[name] || "";
      });
      preview.src = current.imageDataUrl || originalImage;
      report("Settings are stored in this browser only.", false);
    } catch (error) {
      console.error("Could not load Morning Woods contact settings.", error);
      report("Saved settings could not be read. Clear them or try another browser.", true);
    }
  }

  function digits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function isHttps(value, hosts) {
    if (!value) return true;
    try {
      var url = new URL(value);
      return url.protocol === "https:" && (!hosts || hosts.some(function (host) {
        return url.hostname === host || url.hostname.endsWith("." + host);
      }));
    } catch (error) {
      return false;
    }
  }

  function validate() {
    var phone = digits(form.elements.phone.value);
    var whatsapp = digits(form.elements.whatsapp.value);
    if (form.elements.phone.value.trim() && phone.length < 7) {
      form.elements.phone.focus();
      report("Enter a valid public phone number with its country code.", true);
      return false;
    }
    if (form.elements.whatsapp.value.trim() && whatsapp.length < 7) {
      form.elements.whatsapp.focus();
      report("Enter a valid WhatsApp number with its country code.", true);
      return false;
    }
    var platforms = {
      instagram: ["instagram.com"],
      facebook: ["facebook.com", "fb.com"],
      youtube: ["youtube.com", "youtu.be"],
      tiktok: ["tiktok.com"]
    };
    for (var name in platforms) {
      if (!isHttps(form.elements[name].value.trim(), platforms[name])) {
        form.elements[name].focus();
        report("Use the official HTTPS profile URL for " + name + ".", true);
        return false;
      }
    }
    if (!isHttps(form.elements.mapsUrl.value.trim(), ["google.com", "maps.google.com", "maps.app.goo.gl"])) {
      form.elements.mapsUrl.focus();
      report("Use an official Google Maps HTTPS directions URL.", true);
      return false;
    }
    var mapLocation = form.elements.mapsLocation.value.trim();
    if (/^https?:/i.test(mapLocation) && !isHttps(mapLocation, ["google.com", "maps.google.com"])) {
      form.elements.mapsLocation.focus();
      report("Use a Google Maps HTTPS embed URL or enter the verified location.", true);
      return false;
    }
    var email = form.elements.email.value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      form.elements.email.focus();
      report("Enter a valid public email address.", true);
      return false;
    }
    return true;
  }

  function compressImage(file) {
    return createImageBitmap(file).then(function (bitmap) {
      var scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
      var canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      var context = canvas.getContext("2d");
      if (!context) {
        bitmap.close();
        throw new Error("Could not create an image preview.");
      }
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      return canvas.toDataURL("image/webp", 0.78);
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validate()) return;

    var next = {};
    fields.forEach(function (name) {
      next[name] = form.elements[name].value.trim();
    });
    next.imageDataUrl = form.elements.removeImage.checked ? "" : current.imageDataUrl || "";
    var file = form.elements.image.files[0];
    var task = file ? compressImage(file) : Promise.resolve(next.imageDataUrl);

    task.then(function (imageDataUrl) {
      next.imageDataUrl = imageDataUrl;
      window.localStorage.setItem(key, JSON.stringify(next));
      current = next;
      preview.src = next.imageDataUrl || originalImage;
      form.elements.image.value = "";
      form.elements.removeImage.checked = false;
      report("Contact settings saved in this browser. Reload the website pages to preview them.", false);
    }).catch(function (error) {
      console.error("Could not save Morning Woods contact settings.", error);
      report("Settings could not be saved. Check browser storage and try a smaller image.", true);
    });
  });

  reset.addEventListener("click", function () {
    try {
      window.localStorage.removeItem(key);
      current = {};
      form.reset();
      preview.src = originalImage;
      report("Contact settings cleared from this browser.", false);
    } catch (error) {
      console.error("Could not clear Morning Woods contact settings.", error);
      report("Settings could not be cleared. Check browser storage and try again.", true);
    }
  });

  load();
}());
