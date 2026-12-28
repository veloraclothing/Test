(() => {
  "use strict";

  const CONTACT_EMAIL = "veloraclothing.admin@gmail.com";
  const products = Array.isArray(window.VELORA_PRODUCTS) ? window.VELORA_PRODUCTS.filter((item) => item && typeof item === "object" && item.id) : [];
  const placeholderImage = "./images/products/product-placeholder.svg";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Editable announcement and moving ticker content lives in site-content.js.
  const siteContent = window.VELORA_SITE_CONTENT || {};
  const announcement = $(".announcement-bar p");
  const announcementLink = $(".announcement-bar a");
  if (announcement && siteContent.announcementText) announcement.textContent = siteContent.announcementText;
  if (announcementLink && siteContent.announcementLinkText) announcementLink.textContent = siteContent.announcementLinkText;
  const tickerTrack = $(".ticker-track");
  if (tickerTrack && Array.isArray(siteContent.tickerItems) && siteContent.tickerItems.length) {
    tickerTrack.replaceChildren();
    const items = [...siteContent.tickerItems, ...siteContent.tickerItems];
    items.forEach((label, index) => {
      const item = createElement("span", "", label);
      tickerTrack.append(item);
      const separator = createElement("b", "", "✳");
      separator.setAttribute("aria-hidden", "true");
      tickerTrack.append(separator);
    });
  }

  const productGrid = $("#productGrid");
  const productFilters = $("#productFilters");
  const productCount = $("#productCount");
  const productDialog = $("#productDialog");
  const modalImage = $("#modalImage");
  modalImage?.addEventListener("error", () => {
    if (modalImage.dataset.fallbackApplied !== "true") {
      modalImage.dataset.fallbackApplied = "true";
      modalImage.src = placeholderImage;
    }
  });
  let activeProduct = null;
  let selectedColourIndex = 0;
  let selectedSize = "";
  let activeFilter = "All";

  function formatPrice(price) {
    if (price === null || price === undefined || price === "") return "Price on request";
    const amount = Number(price);
    return Number.isFinite(amount) && amount >= 0
      ? new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(amount)
      : "Price on request";
  }

  function safeColour(value) {
    return typeof value === "string" && /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value)
      ? value
      : "#d4cabb";
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
  }

  function makeImage(source, alt, className) {
    const image = document.createElement("img");
    image.src = source || placeholderImage;
    image.alt = alt || "VELORA product image";
    image.loading = "lazy";
    image.decoding = "async";
    if (className) image.className = className;
    image.addEventListener("error", () => {
      if (!image.dataset.fallbackApplied) {
        image.dataset.fallbackApplied = "true";
        image.src = placeholderImage;
      }
    });
    return image;
  }

  function buildProductCard(product) {
    const card = createElement("button", "product-card");
    card.type = "button";
    card.setAttribute("aria-label", `View ${product.name || "VELORA product"} details`);
    card.dataset.productId = String(product.id || "");

    const photo = createElement("span", "product-image");
    const image = makeImage(product.image, `${product.name || "VELORA"} product preview`);
    photo.append(image);
    photo.append(createElement("span", "product-tag", product.tag || product.category || "VELORA"));
    photo.append(createElement("span", "product-view", "↗"));

    const info = createElement("span", "product-info");
    const top = createElement("span", "product-info-top");
    top.append(createElement("span", "product-info-title", product.name || "Untitled product"));
    top.append(createElement("span", "product-price", formatPrice(product.price)));
    const meta = createElement("span", "product-meta");
    meta.append(createElement("span", "", product.category || "Clothing"));
    meta.append(createElement("span", "", "View details"));
    const swatches = createElement("span", "mini-swatches");
    (Array.isArray(product.colours) ? product.colours : []).slice(0, 6).forEach((colour) => {
      const swatch = createElement("span", "mini-swatch");
      swatch.style.backgroundColor = safeColour(colour && colour.hex);
      swatch.title = String((colour && colour.name) || "Colour option");
      swatches.append(swatch);
    });
    info.append(top, meta, swatches);
    card.append(photo, info);
    card.addEventListener("click", () => openProduct(product.id));
    return card;
  }

  function renderFilters() {
    if (!productFilters) return;
    productFilters.replaceChildren();
    const categories = Array.from(new Set(products
      .map((product) => String(product.category || "Other").trim())
      .filter(Boolean)));
    ["All", ...categories].forEach((category) => {
      const button = createElement("button", "filter-button", category === "All" ? "All pieces" : category);
      button.type = "button";
      button.setAttribute("aria-pressed", String(activeFilter === category));
      button.addEventListener("click", () => {
        activeFilter = category;
        renderFilters();
        renderProducts();
      });
      productFilters.append(button);
    });
  }

  function renderProducts() {
    if (!productGrid) return;
    const shown = products.filter((product) => activeFilter === "All" || String(product.category || "Other").trim() === activeFilter);
    productGrid.replaceChildren();
    if (!shown.length) {
      productGrid.append(createElement("p", "loading-note", "No pieces are listed in this category just yet."));
    } else {
      shown.forEach((product) => productGrid.append(buildProductCard(product)));
    }
    if (productCount) productCount.textContent = `${shown.length} ${shown.length === 1 ? "PIECE" : "PIECES"}`;
  }

  function renderDialogOptions() {
    if (!activeProduct) return;
    const colours = Array.isArray(activeProduct.colours) ? activeProduct.colours : [];
    const sizes = Array.isArray(activeProduct.sizes) ? activeProduct.sizes : [];
    const modalSwatches = $("#modalSwatches");
    const modalSizes = $("#modalSizes");
    modalSwatches.replaceChildren();
    modalSizes.replaceChildren();

    colours.forEach((colour, index) => {
      const swatch = createElement("button", "dialog-swatch");
      swatch.type = "button";
      swatch.style.backgroundColor = safeColour(colour && colour.hex);
      swatch.title = String((colour && colour.name) || `Colour ${index + 1}`);
      swatch.setAttribute("aria-label", swatch.title);
      swatch.setAttribute("aria-pressed", String(index === selectedColourIndex));
      swatch.addEventListener("click", () => {
        selectedColourIndex = index;
        const chosen = colours[selectedColourIndex];
        if (chosen && chosen.image) {
          modalImage.dataset.fallbackApplied = "";
          modalImage.src = chosen.image;
        } else if (activeProduct && activeProduct.image) {
          modalImage.dataset.fallbackApplied = "";
          modalImage.src = activeProduct.image;
        }
        renderDialogOptions();
      });
      modalSwatches.append(swatch);
    });
    const selectedColour = colours[selectedColourIndex];
    const selectedColourLabel = $("#selectedColour");
    if (selectedColourLabel) selectedColourLabel.textContent = selectedColour ? `· ${selectedColour.name || "Selected colour"}` : "· Enquire for options";

    sizes.forEach((size) => {
      const button = createElement("button", "dialog-size", size);
      button.type = "button";
      button.setAttribute("aria-pressed", String(selectedSize === size));
      button.addEventListener("click", () => {
        selectedSize = size;
        const sizeLabel = $("#selectedSizeLabel");
        if (sizeLabel) sizeLabel.textContent = size;
        renderDialogOptions();
      });
      modalSizes.append(button);
    });
    if (!sizes.length) modalSizes.append(createElement("span", "dialog-availability", "Ask us about available sizes."));
    const sizeLabel = $("#selectedSizeLabel");
    if (sizeLabel) sizeLabel.textContent = selectedSize || (sizes.length ? "Choose your size" : "Ask us about sizing");
  }

  function openProduct(id) {
    const product = products.find((item) => String(item.id) === String(id));
    if (!product || !productDialog) return;
    activeProduct = product;
    selectedColourIndex = 0;
    selectedSize = "";
    $("#modalCategory").textContent = String(product.category || "VELORA / PRODUCT").toUpperCase();
    $("#modalTitle").textContent = product.name || "VELORA piece";
    $("#modalPrice").textContent = formatPrice(product.price);
    $("#modalDescription").textContent = product.description || "Contact VELORA for product information and availability.";
    $("#modalAvailability").textContent = product.availability || "Please enquire for availability.";
    modalImage.alt = `${product.name || "VELORA"} product preview`;
    modalImage.dataset.fallbackApplied = "";
    const firstColour = Array.isArray(product.colours) ? product.colours[0] : null;
    modalImage.src = (firstColour && firstColour.image) || product.image || placeholderImage;
    renderDialogOptions();
    if (typeof productDialog.showModal === "function") {
      productDialog.showModal();
      $("#modalClose").focus();
    } else {
      productDialog.setAttribute("open", "");
    }
  }

  function closeProduct() {
    if (!productDialog) return;
    if (typeof productDialog.close === "function" && productDialog.open) productDialog.close();
    else productDialog.removeAttribute("open");
  }

  $("#modalClose")?.addEventListener("click", closeProduct);
  productDialog?.addEventListener("click", (event) => {
    if (event.target !== productDialog) return;
    const rect = productDialog.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) closeProduct();
  });

  $("#modalEnquire")?.addEventListener("click", () => {
    if (!activeProduct) return;
    const sizes = Array.isArray(activeProduct.sizes) ? activeProduct.sizes : [];
    if (sizes.length && !selectedSize) {
      $("#selectedSizeLabel").textContent = "Please choose a size";
      $("#modalAvailability").textContent = "Choose your preferred size, or contact us if you need sizing advice.";
      $("#modalSizes").scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    const colours = Array.isArray(activeProduct.colours) ? activeProduct.colours : [];
    const colour = colours[selectedColourIndex];
    const details = [
      `Product: ${activeProduct.name || "VELORA piece"}`,
      `Price: ${formatPrice(activeProduct.price)}`,
      `Colour: ${colour ? colour.name : "Please advise"}`,
      `Size: ${selectedSize || "Please advise"}`,
      `Availability: ${activeProduct.availability || "Please confirm"}`
    ].join("\n");
    closeProduct();
    $("#contactSubject").value = "Product enquiry";
    $("#contactMessage").value = `Hello VELORA,\n\nI am interested in the following piece:\n${details}\n\nPlease let me know more about availability and the next steps.\n\nThank you.`;
    $("#contact").scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => $("#contactMessage").focus({ preventScroll: true }), 450);
  });

  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      mainNav?.classList.remove("is-open");
    }
  });
  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    mainNav?.classList.toggle("is-open", open);
  });
  function closeMobileNav() {
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation");
    mainNav?.classList.remove("is-open");
  }
  $$("#mainNav a").forEach((link) => link.addEventListener("click", closeMobileNav));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileNav();
  });

  $("#year") && ($("#year").textContent = String(new Date().getFullYear()));

  // The contact form prepares an email. It does not send or store enquiries on the site.
  $("#contactForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    const subject = `VELORA website enquiry — ${String(formData.get("subject") || "General question")}`;
    const body = [
      `Name: ${formData.get("name") || ""}`,
      `Email: ${formData.get("email") || ""}`,
      `Enquiry type: ${formData.get("subject") || "General question"}`,
      "",
      String(formData.get("message") || "")
    ].join("\n");
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $("#contactStatus").textContent = `Your email app should open with the enquiry ready to send. If it does not, email ${CONTACT_EMAIL}. The message is not sent automatically.`;
    window.location.href = mailto;
  });

  // Reviews are served by Cloudflare Pages Functions and stored in D1.
  const reviewForm = $("#reviewForm");
  const reviewList = $("#reviewList");
  const reviewStatus = $("#reviewStatus");
  let chosenRating = 5;

  function setReviewRating(value) {
    chosenRating = Math.max(1, Math.min(5, Number(value) || 5));
    $("#reviewRating").value = String(chosenRating);
    $$(".rating-star").forEach((button) => {
      const rating = Number(button.dataset.rating);
      button.classList.toggle("is-selected", rating <= chosenRating);
      button.setAttribute("aria-pressed", String(rating === chosenRating));
    });
  }

  $$(".rating-star").forEach((button) => button.addEventListener("click", () => setReviewRating(button.dataset.rating)));

  const reviewProduct = $("#reviewProduct");
  if (reviewProduct) {
    products.forEach((product) => {
      const option = document.createElement("option");
      option.value = String(product.id || "");
      option.textContent = String(product.name || "VELORA product");
      reviewProduct.append(option);
    });
  }

  function parseReviewDate(value) {
    if (!value) return null;
    const raw = String(value);
    // SQLite datetime('now') returns UTC without a timezone marker. Make that explicit for Safari/iOS.
    const normalised = raw.includes("T") ? raw : `${raw.replace(" ", "T")}Z`;
    const date = new Date(normalised);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function renderReviews(reviews) {
    if (!reviewList) return;
    const valid = Array.isArray(reviews) ? reviews.filter((item) => Number(item.rating) >= 1 && Number(item.rating) <= 5) : [];
    const average = valid.length ? valid.reduce((sum, item) => sum + Number(item.rating), 0) / valid.length : 0;
    $("#reviewAverage").textContent = valid.length ? average.toFixed(1) : "—";
    $("#reviewCount").textContent = valid.length
      ? `${valid.length} published ${valid.length === 1 ? "review" : "reviews"}`
      : "No published reviews yet";
    reviewList.replaceChildren();
    if (!valid.length) {
      reviewList.append(createElement("p", "review-empty", "Be the first to share your VELORA experience."));
      return;
    }
    valid.forEach((review) => {
      const card = createElement("article", "review-card");
      const top = createElement("div", "review-card-top");
      const rating = Math.max(1, Math.min(5, Number(review.rating) || 0));
      top.append(createElement("span", "review-card-stars", "★".repeat(rating)));
      const date = parseReviewDate(review.created_at);
      if (date) {
        const time = createElement("time", "", date.toLocaleDateString("en-GB", { month: "short", year: "numeric" }));
        time.dateTime = date.toISOString();
        top.append(time);
      }
      card.append(top, createElement("p", "", review.review || ""));
      const author = createElement("div", "review-author");
      author.append(document.createTextNode(String(review.name || "VELORA customer")));
      if (review.product_name) author.append(createElement("span", "", ` · ${review.product_name}`));
      card.append(author);
      reviewList.append(card);
    });
  }

  async function loadReviews() {
    if (!reviewList) return;
    try {
      const response = await fetch("/api/reviews", { headers: { Accept: "application/json" }, cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Reviews are not available right now.");
      renderReviews(result.reviews || []);
    } catch (error) {
      reviewList.replaceChildren(createElement("p", "review-empty", "Customer reviews will appear here once the review service is connected."));
      if (reviewStatus) reviewStatus.textContent = "Review submissions are being prepared. Please contact VELORA directly for now.";
    }
  }

  reviewForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!reviewForm.reportValidity()) return;
    const submit = $("button[type='submit']", reviewForm);
    if (!submit || !reviewStatus) return;
    const formData = new FormData(reviewForm);
    const product = products.find((item) => String(item.id) === String(formData.get("product") || ""));
    const payload = {
      name: String(formData.get("name") || "").trim(),
      product_name: product ? String(product.name) : "",
      rating: chosenRating,
      review: String(formData.get("review") || "").trim(),
      consent: formData.get("consent") === "on",
      website: String(formData.get("website") || "")
    };
    submit.disabled = true;
    reviewStatus.textContent = "Sending your review…";
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "We could not submit your review. Please try again.");
      reviewForm.reset();
      setReviewRating(5);
      reviewStatus.textContent = "Thank you. Your review has been received and is awaiting approval before it appears on the website.";
    } catch (error) {
      reviewStatus.textContent = error.message || "We could not submit your review. Please contact VELORA.";
    } finally {
      submit.disabled = false;
    }
  });

  renderFilters();
  renderProducts();
  setReviewRating(5);
  loadReviews();
})();
