/* ==========================================================================
   CasaNest — Product Details Page Controller (Section 3.3)
   Loaded Order: products.js -> storage.js -> cart.js -> app.js -> product.js
   ========================================================================== */
(function initProductController(global) {
  "use strict";

  const MIN_QTY = 1;
  const MAX_QTY = 10;

  const ProductController = {
    currentProduct: null,
    quantity: 1,

    init() {
      const root = document.getElementById("product-root");
      const utils = global.CasaNest && global.CasaNest.Utils;
      const catalog = global.CasaNest && global.CasaNest.Catalog;
      if (!root || !utils || !catalog) return;

      const productId = utils.getQueryParam("id");
      const product = productId ? catalog.getProductById(productId) : null;

      if (!product) {
        this.renderNotFound(productId);
        root.dataset.productState = "not-found";
        return;
      }

      this.currentProduct = product;
      this.quantity = 1;
      document.title = `${product.name} — CasaNest`;
      this.renderBreadcrumb(product);
      this.renderProductDetail(product);
      this.renderRelatedProducts(product);
      this.bindEvents();
      root.dataset.productState = "ready";
    },

    renderBreadcrumb(product) {
      const breadcrumb = document.getElementById("product-breadcrumb");
      const utils = global.CasaNest && global.CasaNest.Utils;
      if (!breadcrumb || !utils) return;

      breadcrumb.innerHTML = `
        <a href="index.html">Home</a><span aria-hidden="true">/</span>
        <a href="shop.html">Shop</a><span aria-hidden="true">/</span>
        <a href="shop.html?category=${encodeURIComponent(product.categorySlug)}">${utils.escapeHTML(product.category)}</a><span aria-hidden="true">/</span>
        <span class="breadcrumb__current" aria-current="page">${utils.escapeHTML(product.name)}</span>`;
    },

    renderNotFound(invalidId) {
      const container = document.getElementById("product-detail-container");
      const relatedSection = document.getElementById("related-products-section");
      const utils = global.CasaNest && global.CasaNest.Utils;
      if (!container || !utils) return;

      if (relatedSection) relatedSection.hidden = true;
      document.title = "Product Not Found — CasaNest";

      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <h1 class="empty-state__title">Product Not Found</h1>
          <p class="empty-state__desc">
            We couldn't locate a CasaNest product matching ID <code>${utils.escapeHTML(invalidId || "Unknown")}</code>.
            It may have been moved or the link may be incomplete.
          </p>
          <div class="empty-state__actions">
            <a href="shop.html" class="btn btn-primary btn-inline">Browse Full Catalogue</a>
            <a href="index.html" class="btn btn-outline btn-inline">Return to Homepage</a>
          </div>
        </div>`;
    },

    renderProductDetail(product) {
      const container = document.getElementById("product-detail-container");
      const utils = global.CasaNest && global.CasaNest.Utils;
      const wishlist = global.CasaNest && global.CasaNest.Wishlist;
      const catalog = global.CasaNest && global.CasaNest.Catalog;
      if (!container || !utils) return;

      const isWishlisted = wishlist ? wishlist.has(product.id) : false;
      const savingsAmount = Math.max(0, product.originalPrice - product.price);
      const safeName = utils.escapeHTML(product.name);
      const safeCategory = utils.escapeHTML(product.category);
      const safeId = utils.escapeHTML(product.id);
      const gallery = catalog && typeof catalog.getGalleryImages === "function" ? catalog.getGalleryImages(product.id) : [];
      const mainImageSrc = gallery.length ? gallery[0].src : product.image;
      const fallbackSrc = utils.getCategoryFallback(product.categorySlug);

      const galleryThumbsHTML = gallery.length
        ? `<div class="product-gallery__thumbs" role="group" aria-label="Product views">
            ${gallery
              .map(
                (img, idx) => `
                  <button type="button" class="product-gallery__thumb${idx === 0 ? " is-active" : ""}"
                    data-gallery-src="${utils.escapeHTML(img.src)}" data-gallery-label="${utils.escapeHTML(img.label)}"
                    aria-pressed="${idx === 0}" aria-label="Show ${utils.escapeHTML(img.label)}">
                    <img src="${utils.escapeHTML(img.src)}" alt="" loading="lazy" data-thumb-img>
                    <span class="product-gallery__thumb-label">${utils.escapeHTML(img.label)}</span>
                  </button>`
              )
              .join("")}
          </div>`
        : "";

      container.innerHTML = `
        <article class="product-detail__grid">
          <div class="product-gallery">
            <div class="product-detail__media">
              ${product.discountPercent > 0 ? `<span class="badge badge--accent product-detail__badge">-${product.discountPercent}% OFF</span>` : ""}
              <img src="${utils.escapeHTML(mainImageSrc)}"
                alt="${safeName}${gallery.length ? ` — ${utils.escapeHTML(gallery[0].label)}` : ""}"
                class="product-detail__img" id="product-main-image"
                onerror="this.onerror=null;this.src='${fallbackSrc}';">
            </div>
            ${galleryThumbsHTML}
          </div>

          <div class="product-detail__info">
            <a href="shop.html?category=${encodeURIComponent(product.categorySlug)}" class="eyebrow eyebrow--flush">${safeCategory}</a>
            <h1 class="product-detail__title">${safeName}</h1>

            <div class="product-detail__meta-row">
              <span class="product-card__rating">
                <span class="product-card__rating-star" aria-hidden="true">&#9733;</span>
                <span>${product.rating.toFixed(1)} / 5.0</span>
              </span>
              <span class="badge ${product.stockStatus === "Low Stock" ? "badge--warn" : "badge--success"}">${utils.escapeHTML(product.stockStatus)}</span>
              <span class="product-detail__sku">SKU: <code>${safeId}</code></span>
            </div>

            <div class="product-detail__pricing">
              <span class="product-detail__price">${utils.formatINR(product.price)}</span>
              ${
                product.originalPrice > product.price
                  ? `<span class="product-detail__original">${utils.formatINR(product.originalPrice)}</span>
                     <span class="product-detail__savings">You save ${utils.formatINR(savingsAmount)} (${product.discountPercent}%)</span>`
                  : ""
              }
            </div>

            <p class="product-detail__description">
              ${utils.escapeHTML(product.description)} Thoughtfully proportioned for contemporary Indian homes, combining
              enduring natural materials with warm artisanal character.
            </p>

            <div class="form-group">
              <label for="product-qty-input" class="form-label">Quantity (Max ${MAX_QTY})</label>
              <div class="product-detail__purchase">
                <div class="qty-stepper" role="group" aria-label="Select product quantity">
                  <button type="button" class="qty-stepper__btn" id="product-qty-dec" aria-label="Decrease quantity">&minus;</button>
                  <input type="number" id="product-qty-input" class="qty-stepper__input" value="1" min="${MIN_QTY}" max="${MAX_QTY}" aria-label="Quantity">
                  <button type="button" class="qty-stepper__btn" id="product-qty-inc" aria-label="Increase quantity">&#43;</button>
                </div>

                <button type="button" id="product-add-cart-btn" class="btn btn-primary product-detail__add-btn" data-add-cart="${safeId}" data-add-qty="1">
                  Add to Cart &middot; ${utils.formatINR(product.price)}
                </button>

                <button type="button" id="product-wishlist-btn"
                  class="btn btn-outline btn-inline product-detail__wishlist-btn${isWishlisted ? " is-active" : ""}"
                  data-wishlist-toggle="${safeId}" aria-pressed="${isWishlisted}">
                  <span aria-hidden="true">${isWishlisted ? "&#9829;" : "&#9825;"}</span>
                  <span id="product-wishlist-label">${isWishlisted ? "Saved" : "Wishlist"}</span>
                </button>
              </div>
            </div>

            <table class="spec-table" aria-label="Product Specifications">
              <tbody>
                <tr><th scope="row">SKU Code</th><td><code>${safeId}</code></td></tr>
                <tr><th scope="row">Category</th><td>${safeCategory}</td></tr>
                <tr><th scope="row">Availability</th><td>${utils.escapeHTML(product.stockStatus)}</td></tr>
                <tr><th scope="row">Shipping Policy</th><td>Free Demo Shipping &ge; ₹4,999 (₹299 below)</td></tr>
                <tr><th scope="row">Craft &amp; Care</th><td>Hand-finished &middot; Wipe with soft dry cloth</td></tr>
              </tbody>
            </table>
          </div>
        </article>`;
    },

    renderRelatedProducts(product) {
      const section = document.getElementById("related-products-section");
      const grid = document.getElementById("related-products-grid");
      const catLink = document.getElementById("related-category-link");
      const catalog = global.CasaNest && global.CasaNest.Catalog;
      const wishlist = global.CasaNest && global.CasaNest.Wishlist;
      const app = global.CasaNest && global.CasaNest.App;
      if (!section || !grid || !catalog || !app) return;

      const related = catalog.getRelatedProducts(product.id, 4);
      section.hidden = !related.length;
      if (!related.length) return;

      if (catLink) {
        catLink.href = `shop.html?category=${encodeURIComponent(product.categorySlug)}`;
        catLink.textContent = `All ${product.category}`;
      }
      grid.innerHTML = related.map((item) => app.renderProductCard(item, wishlist ? wishlist.has(item.id) : false)).join("");
    },

    syncQuantityUI(nextQty, updateInputValue = true) {
      const utils = global.CasaNest && global.CasaNest.Utils;
      const clamped = Math.min(MAX_QTY, Math.max(MIN_QTY, parseInt(nextQty, 10) || MIN_QTY));
      this.quantity = clamped;

      const input = document.getElementById("product-qty-input");
      const decBtn = document.getElementById("product-qty-dec");
      const incBtn = document.getElementById("product-qty-inc");
      const addBtn = document.getElementById("product-add-cart-btn");

      if (input && updateInputValue) input.value = String(clamped);
      if (decBtn) decBtn.disabled = clamped <= MIN_QTY;
      if (incBtn) incBtn.disabled = clamped >= MAX_QTY;

      if (addBtn && this.currentProduct && utils) {
        addBtn.setAttribute("data-add-qty", String(clamped));
        addBtn.innerHTML = `Add to Cart &middot; ${utils.formatINR(this.currentProduct.price * clamped)}`;
      }
    },

    bindEvents() {
      const decBtn = document.getElementById("product-qty-dec");
      const incBtn = document.getElementById("product-qty-inc");
      const input = document.getElementById("product-qty-input");
      this.syncQuantityUI(1);

      const thumbsHost = document.querySelector(".product-gallery__thumbs");
      const mainImage = document.getElementById("product-main-image");
      if (thumbsHost && mainImage && this.currentProduct) {
        const utils = global.CasaNest && global.CasaNest.Utils;
        const productName = this.currentProduct.name;
        const fallbackSrc = utils ? utils.getCategoryFallback(this.currentProduct.categorySlug) : "";
        const armMainFallback = () => {
          mainImage.onerror = () => {
            mainImage.onerror = null;
            if (fallbackSrc) mainImage.src = fallbackSrc;
          };
        };
        const activateThumb = (thumb) => {
          armMainFallback();
          mainImage.src = thumb.getAttribute("data-gallery-src");
          mainImage.alt = `${productName} — ${thumb.getAttribute("data-gallery-label")}`;
          thumbsHost.querySelectorAll("[data-gallery-src]").forEach((btn) => {
            const isActive = btn === thumb;
            btn.classList.toggle("is-active", isActive);
            btn.setAttribute("aria-pressed", String(isActive));
          });
        };

        thumbsHost.addEventListener("click", (e) => {
          const thumb = e.target.closest("[data-gallery-src]");
          if (thumb && !thumb.hidden) activateThumb(thumb);
        });

        thumbsHost.querySelectorAll("[data-thumb-img]").forEach((imgEl) => {
          imgEl.addEventListener("error", () => {
            const btn = imgEl.closest("button");
            if (!btn) return;
            btn.hidden = true;
            const visibleThumbs = Array.from(thumbsHost.querySelectorAll("[data-gallery-src]")).filter((b) => !b.hidden);
            if (!visibleThumbs.length) {
              thumbsHost.hidden = true;
              armMainFallback();
              mainImage.src = this.currentProduct.image || fallbackSrc;
              mainImage.alt = productName;
            } else if (btn.classList.contains("is-active")) {
              activateThumb(visibleThumbs[0]);
            }
          });
        });
      }

      if (decBtn) decBtn.addEventListener("click", () => this.syncQuantityUI(this.quantity - 1));
      if (incBtn) incBtn.addEventListener("click", () => this.syncQuantityUI(this.quantity + 1));
      if (input) {
        input.addEventListener("input", () => {
          const parsed = parseInt(input.value, 10);
          if (!Number.isNaN(parsed) && parsed >= MIN_QTY && parsed <= MAX_QTY) {
            this.syncQuantityUI(parsed, false);
          }
        });
        input.addEventListener("change", () => this.syncQuantityUI(input.value, true));
      }

      global.addEventListener("casanest:wishlist-updated", () => {
        const wishlist = global.CasaNest && global.CasaNest.Wishlist;
        const wishBtn = document.getElementById("product-wishlist-btn");
        if (!this.currentProduct || !wishlist || !wishBtn) return;
        const isSaved = wishlist.has(this.currentProduct.id);
        wishBtn.classList.toggle("is-active", isSaved);
        wishBtn.setAttribute("aria-pressed", String(isSaved));
        wishBtn.innerHTML = `<span aria-hidden="true">${isSaved ? "&#9829;" : "&#9825;"}</span><span id="product-wishlist-label">${isSaved ? "Saved" : "Wishlist"}</span>`;
      });
    }
  };

  global.CasaNest = global.CasaNest || {};
  global.CasaNest.ProductPage = ProductController;

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body && document.body.dataset.page === "product") ProductController.init();
  });
})(window);
