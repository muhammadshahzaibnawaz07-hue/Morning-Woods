(function () {
  "use strict";

  var settingsKey = "mw-contact-settings-v1";
  var settings = {};
  var path = window.location.pathname;
  var inItemsFolder = /[\\/](?:items|pages)[\\/]/i.test(path);
  var prefix = inItemsFolder ? "../" : "";
  var isHome = !!document.querySelector("#index") || /(?:^|[\\/])index\.html$/i.test(path);
  var socialNames = ["instagram", "facebook", "youtube", "tiktok"];
  var socialHosts = {
    instagram: ["instagram.com"],
    facebook: ["facebook.com", "fb.com"],
    youtube: ["youtube.com", "youtu.be"],
    tiktok: ["tiktok.com"]
  };
  var socialIcons = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="18" cy="6" r=".7"/>',
    facebook: '<path d="M14 21v-8h3l.5-3H14V8c0-1 .4-1.6 1.7-1.6H18V3.5c-.7-.1-1.7-.2-2.8-.2-2.8 0-4.7 1.7-4.7 4.9V10H8v3h2.5v8"/>',
    youtube: '<path d="M22 12s0-3.1-.4-4.5a2.8 2.8 0 0 0-2-2C17.9 5 12 5 12 5s-5.9 0-7.6.5a2.8 2.8 0 0 0-2 2C2 8.9 2 12 2 12s0 3.1.4 4.5a2.8 2.8 0 0 0 2 2C6.1 19 12 19 12 19s5.9 0 7.6-.5a2.8 2.8 0 0 0 2-2C22 15.1 22 12 22 12Z"/><path d="m10 9 5 3-5 3z"/>',
    tiktok: '<path d="M14 4v10.5a4 4 0 1 1-3.2-3.9"/><path d="M14 4c.5 2.5 2.2 4 5 4"/>'
  };

  document.querySelectorAll("img[data-image]").forEach(function (image) {
    var match = /^url\((["']?)(.*?)\1\)$/.exec(window.getComputedStyle(image).content);
    if (!match || !match[2]) return;
    image.src = match[2];
    image.removeAttribute("data-image");
  });

  function readSettings() {
    try {
      var value = window.localStorage.getItem(settingsKey);
      return value ? JSON.parse(value) : {};
    } catch (error) {
      console.error("Morning Woods contact settings could not be loaded.", error);
      return {};
    }
  }

  function digits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function configured(value) {
    return String(value || "").trim();
  }

  function safeHttpsUrl(value, allowedHosts) {
    try {
      var url = new URL(value);
      if (url.protocol !== "https:") return "";
      if (allowedHosts && !allowedHosts.some(function (host) {
        return url.hostname === host || url.hostname.endsWith("." + host);
      })) return "";
      return url.href;
    } catch (error) {
      return "";
    }
  }

  function mapEmbedUrl() {
    var location = configured(settings.mapsLocation) || configured(settings.address);
    if (!location) return "";
    var directEmbed = safeHttpsUrl(location);
    if (directEmbed && /(?:^|\.)google\.[^/]+$/.test(new URL(directEmbed).hostname) && /\/maps\/embed/.test(new URL(directEmbed).pathname)) {
      return directEmbed;
    }
    return "https://www.google.com/maps?q=" + encodeURIComponent(location) + "&output=embed";
  }

  function directionsUrl() {
    var url = safeHttpsUrl(settings.mapsUrl);
    if (url && /(?:^|\.)google\.[^/]+$/.test(new URL(url).hostname)) return url;
    var location = configured(settings.mapsLocation) || configured(settings.address);
    return location ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(location) : "";
  }

  function iconMarkup(name) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = socialIcons[name];
    return svg;
  }

  function addSocialLinks(container, className) {
    var links = document.createElement("div");
    links.className = className;
    var count = 0;
    socialNames.forEach(function (name) {
      var url = safeHttpsUrl(settings[name], socialHosts[name]);
      if (!url) return;
      var link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", "Morning Woods on " + name);
      link.appendChild(iconMarkup(name));
      links.appendChild(link);
      count += 1;
    });
    if (count) container.appendChild(links);
  }

  function makeLink(text, href, className) {
    var link = document.createElement("a");
    link.textContent = text;
    link.href = href;
    if (className) link.className = className;
    return link;
  }

  function renderFooter(oldFooter) {
    var footer = document.createElement("footer");
    footer.className = "site-footer";
    var inner = document.createElement("div");
    inner.className = "site-footer-inner";

    var brand = document.createElement("div");
    brand.className = "site-footer-brand";
    var logoLink = makeLink("", isHome ? "#index" : prefix + "index.html#index");
    var logo = document.createElement("img");
    logo.src = prefix + "logo.svg";
    logo.alt = "Morning Woods";
    logoLink.appendChild(logo);
    brand.appendChild(logoLink);
    var tagline = document.createElement("p");
    tagline.textContent = "Furniture for slow mornings, shared meals and quiet evenings at home.";
    brand.appendChild(tagline);
    addSocialLinks(brand, "site-footer-socials");

    var quickLinks = document.createElement("div");
    quickLinks.className = "site-footer-links";
    var quickTitle = document.createElement("h2");
    quickTitle.textContent = "Quick Links";
    quickLinks.appendChild(quickTitle);
    [
      ["Home", isHome ? "#index" : prefix + "index.html#index"],
      ["About Us", prefix + "pages/about.html"],
      ["Categories", prefix + "categories.html"],
      ["Products", prefix + "products.html"],
      ["Contact", prefix + "pages/contact.html"]
    ].forEach(function (item) {
      quickLinks.appendChild(makeLink(item[0], item[1]));
    });
    quickLinks.appendChild(makeLink("Admin dashboard ↗", prefix + "dashboard.html"));

    var contact = document.createElement("div");
    contact.className = "site-footer-contact";
    var contactTitle = document.createElement("h2");
    contactTitle.textContent = "Get in Touch";
    contact.appendChild(contactTitle);
    var phone = digits(settings.phone);
    var whatsapp = digits(settings.whatsapp);
    if (phone) contact.appendChild(makeLink(configured(settings.phone), "tel:+" + phone));
    if (whatsapp) contact.appendChild(makeLink("WhatsApp " + configured(settings.whatsapp), "https://wa.me/" + whatsapp));
    if (configured(settings.email) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email)) {
      contact.appendChild(makeLink(settings.email, "mailto:" + settings.email));
    }
    if (configured(settings.address)) {
      var address = document.createElement("span");
      address.textContent = settings.address;
      contact.appendChild(address);
    }
    if (!phone && !whatsapp && !configured(settings.address) && !configured(settings.email)) {
      var pending = document.createElement("span");
      pending.textContent = "Contact details have not been configured yet.";
      contact.appendChild(pending);
    }

    var showroom = document.createElement("div");
    showroom.className = "site-footer-map";
    var showroomTitle = document.createElement("h2");
    showroomTitle.textContent = "Our Showroom";
    showroom.appendChild(showroomTitle);
    var embed = mapEmbedUrl();
    if (embed) {
      var frame = document.createElement("iframe");
      frame.src = embed;
      frame.title = "Morning Woods showroom map";
      frame.loading = "lazy";
      frame.referrerPolicy = "no-referrer-when-downgrade";
      showroom.appendChild(frame);
    } else {
      var missing = document.createElement("p");
      missing.textContent = "Showroom location has not been configured yet.";
      showroom.appendChild(missing);
    }
    var directions = directionsUrl();
    if (directions) {
      var directionLink = makeLink("Get directions ↗", directions, "site-directions");
      directionLink.target = "_blank";
      directionLink.rel = "noopener noreferrer";
      showroom.appendChild(directionLink);
    }

    inner.append(brand, quickLinks, contact, showroom);
    var bottom = document.createElement("div");
    bottom.className = "site-footer-bottom";
    bottom.appendChild(document.createTextNode("© 2026 Morning Woods | Developed by "));
    var credit = makeLink("NexVeins", "https://www.nexveins.com/");
    credit.target = "_blank";
    credit.rel = "noopener noreferrer";
    bottom.appendChild(credit);
    footer.append(inner, bottom);
    oldFooter.replaceWith(footer);
  }

  function updateExistingContactLinks() {
    var phone = digits(settings.phone);
    document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
      if (!phone) {
        link.hidden = true;
        link.removeAttribute("href");
        return;
      }
      link.hidden = false;
      link.href = "tel:+" + phone;
    });

    var whatsapp = digits(settings.whatsapp);
    document.querySelectorAll('a[href*="wa.me"]').forEach(function (link) {

      var message = "";
      try {
        message = new URL(link.href).searchParams.get("text") || "";
      } catch (error) {
        message = "";
      }
      link.hidden = false;
      link.href = "https://wa.me/" + whatsapp + (message ? "?text=" + encodeURIComponent(message) : "");
    });
  }

  function renderContactPage() {
    var image = document.querySelector("[data-contact-image]");
    if (image && configured(settings.imageDataUrl)) image.src = settings.imageDataUrl;

    var phone = digits(settings.phone);
    var phoneLink = document.querySelector("[data-contact-phone]");
    if (phoneLink && phone) {
      phoneLink.href = "tel:+" + phone;
      phoneLink.querySelector("[data-contact-value]").textContent = configured(settings.phone);
      phoneLink.hidden = false;
    }

    var whatsapp = digits(settings.whatsapp);
    var whatsappLink = document.querySelector("[data-contact-whatsapp]");
    if (whatsappLink) {
      whatsappLink.href = whatsappURL();
      whatsappLink.hidden = false;
    }

    var email = configured(settings.email);
    var emailLink = document.querySelector("[data-contact-email]");
    if (emailLink && email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailLink.href = "mailto:" + email;
      emailLink.querySelector("[data-contact-email-value]").textContent = email;
      emailLink.hidden = false;
    }

    var address = document.querySelector("[data-contact-address]");
    if (address && configured(settings.address)) {
      address.textContent = settings.address;
      address.hidden = false;
    }

    var socialContainer = document.querySelector("[data-contact-socials]");
    if (socialContainer) {
      socialNames.forEach(function (name) {
        var link = socialContainer.querySelector('[data-social="' + name + '"]');
        var url = safeHttpsUrl(settings[name], socialHosts[name]);
        if (!link || !url) return;
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.hidden = false;
      });
      var socialCount = socialContainer.querySelectorAll('a:not([hidden])').length;
      socialContainer.hidden = socialCount === 0;
    }

    var mapSection = document.querySelector("[data-contact-map-section]");
    var frame = document.querySelector("[data-contact-map]");
    var directions = document.querySelector("[data-contact-directions]");
    var embed = mapEmbedUrl();
    if (mapSection && embed && frame) {
      frame.src = embed;
      mapSection.hidden = false;
      if (directions) {
        var url = directionsUrl();
        if (url) {
          directions.href = url;
          directions.hidden = false;
        }
      }
    }

    var hasContact = !!(whatsappLink || phone || whatsapp || emailLink && !emailLink.hidden || (socialContainer && !socialContainer.hidden) || configured(settings.address) || embed);
    var notice = document.querySelector("[data-contact-empty]");
    if (notice) notice.hidden = hasContact;
    var methods = document.querySelector(".contact-methods");
    if (methods) methods.hidden = !hasContact;
  }

  function addWhatsAppBubble() {
    var number = digits(settings.whatsapp);
    if (document.querySelector(".mw-whatsapp")) return;
    var link = document.createElement("a");
    link.className = "mw-whatsapp";
    link.href = whatsappURL();
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", "Chat with Morning Woods on WhatsApp");
    link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.5 0 .1 5.4.1 12c0 2.1.6 4.1 1.6 5.9L0 24l6.3-1.7a12 12 0 0 0 5.8 1.5h.1c6.6 0 12-5.4 12-12 0-3.2-1.3-6.1-3.7-8.3ZM12.1 21.7a9.7 9.7 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.6 9.6 0 0 1-1.5-5.1c0-5.4 4.4-9.8 9.8-9.8a9.7 9.7 0 0 1 6.9 2.9 9.7 9.7 0 0 1 2.9 6.9c0 5.3-4.4 9.7-9.8 9.7Zm5.4-7.3c-.3-.1-1.6-.8-1.9-.9-.2-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.6.1a7.9 7.9 0 0 1-2.3-1.4 8.5 8.5 0 0 1-1.6-2c-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.8 1.6.7 2.2.7 3 .6.5-.1 1.6-.6 1.8-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3Z"/></svg>';
    document.body.appendChild(link);
  }

  function appendHomeProducts() {
    var heading = Array.from(document.querySelectorAll("h2")).find(function (node) {
      return node.textContent.trim() === "Featured pieces";
    });
    var grid = heading && heading.closest("section") && heading.closest("section").querySelector(".grid");
    if (!grid) return;

    [6, 10, 4].forEach(function (id) {
      if (grid.querySelector('[data-home-feature="' + id + '"]')) return;
      var detail = document.querySelector("#item" + id + " .detail");
      if (!detail) return;
      var title = detail.querySelector("h2");
      var image = detail.querySelector("img");
      if (!title || !image) return;

      var article = document.createElement("article");
      article.className = "home-feature-card";
      article.dataset.homeFeature = String(id);
      var picture = document.createElement("div");
      picture.className = "pic";
      var imageLink = makeLink("", "#item" + id);
      var cardImage = document.createElement("img");
      cardImage.src = image.currentSrc || image.src;
      cardImage.alt = title.textContent;
      cardImage.loading = "lazy";
      imageLink.appendChild(cardImage);
      picture.appendChild(imageLink);
      article.appendChild(picture);
      var titleLink = makeLink("", "#item" + id);
      var titleHeading = document.createElement("h3");
      titleHeading.textContent = title.textContent;
      titleLink.appendChild(titleHeading);
      article.appendChild(titleLink);
      var detailLink = makeLink("View details", "#item" + id, "viewProduct");
      detailLink.setAttribute("aria-label", "View details for " + title.textContent);
      article.appendChild(detailLink);
      grid.appendChild(article);
    });
  }


  function whatsappURL(name) {
    var message = "Hello Morning Woods, " + (name ? "please share details about " + name : "I would like to know more about your furniture.");
    return "https://wa.me/" + digits(settings.whatsapp) + "?text=" + encodeURIComponent(message);
  }

  function setupCards() {
    var bubble = document.querySelector(".mw-whatsapp");
    var dialog = document.createElement("dialog");
    dialog.className = "mw-product";
    dialog.setAttribute("aria-labelledby", "mw-product-title");
    dialog.innerHTML = '<button type="button" aria-label="Close product details" class="close">×</button><img alt=""><div><small></small><h2 id="mw-product-title"></h2><p></p><p class="specs"></p><a class="btn" target="_blank" rel="noopener">WhatsApp ↗</a> <a class="btn" hidden>Call us</a></div>';
    document.body.append(dialog);
    dialog.querySelector("button").onclick = function () { dialog.close(); };
    dialog.onclick = function (event) { if (event.target === dialog) dialog.close(); };
    document.querySelectorAll("article .pic").forEach(function (pic) {
      var card = pic.closest("article");
      var heading = card.querySelector("h3");
      if (!heading) return;
      var name = heading.textContent.trim();
      var target = pic.querySelector("a").getAttribute("href");
      var source = target.startsWith("#item") ? document.querySelector(target + " .detail") : card.querySelector("[popover] .split");
      if (!source) return;
      var chat = bubble.cloneNode(true);
      chat.className = "mw-card-chat";
      chat.href = whatsappURL(name);
      chat.setAttribute("aria-label", "Ask about " + name + " on WhatsApp");
      card.querySelectorAll(".chat, .pic button").forEach(function (old) { old.remove(); });
      Array.from(card.childNodes).forEach(function (node) {
        if (node.nodeType === 3 && /PKR|price on request/i.test(node.textContent)) node.remove();
      });
      var view = card.querySelector(".viewProduct") || makeLink("View details",target,"viewProduct");
      var actions = document.createElement("div");
      actions.className = "mw-actions";
      actions.append(view,chat);
      card.append(actions);
      card.querySelectorAll("a").forEach(function (link) {
        if (link.getAttribute("href") !== target) return;
        link.setAttribute("aria-haspopup","dialog");
        link.addEventListener("click", function (event) {
          if (event.ctrlKey || event.metaKey || event.shiftKey) return;
          event.preventDefault();
          var image = dialog.querySelector("img");
          image.src = pic.querySelector("img").src;
          image.alt = name;
          dialog.querySelector("small").textContent = source.querySelector("small").textContent;
          dialog.querySelector("h2").textContent = name;
          var text = source.querySelectorAll("p");
          dialog.querySelector("p").textContent = text[0].textContent;
          dialog.querySelector(".specs").replaceChildren(...Array.from(text[1].childNodes, function (node) { return node.cloneNode(true); }));
          var buttons = dialog.querySelectorAll("a");
          buttons[0].href = chat.href;
          buttons[1].hidden = !digits(settings.phone);
          buttons[1].href = "tel:+" + digits(settings.phone);
          dialog.showModal();
          dialog.scrollTop = 0;
        });
      });
    });
  }

  settings = readSettings();
  var commonCss = document.createElement("link");
  commonCss.rel = "stylesheet";
  commonCss.href = prefix + "site-common.css";
  document.head.appendChild(commonCss);

  document.querySelectorAll("footer").forEach(renderFooter);
  updateExistingContactLinks();
  renderContactPage();
  addWhatsAppBubble();

  if (document.querySelector("#index")) {
    var standaloneRoutes = { "#about": "pages/about.html", "#contact": "pages/contact.html" };
    document.querySelectorAll('a[href="#about"]').forEach(function (link) {
      link.href = prefix + "pages/about.html";
    });
    document.querySelectorAll('a[href="#contact"]').forEach(function (link) {
      link.href = prefix + "pages/contact.html";
    });
    if (standaloneRoutes[window.location.hash]) {
      window.location.replace(prefix + standaloneRoutes[window.location.hash]);
      return;
    }

    var intro = document.querySelector("#tourCopy");
    if (intro) {
      intro.querySelector("small").textContent = "Morning Woods • House Tour";
      intro.querySelector("h1").textContent = "Live in the Details";
      intro.querySelector("p").textContent = "Walk through our spaces and discover furniture designed for everyday living.";
    }
    
    
    appendHomeProducts();
  }
  setupCards();
}());
