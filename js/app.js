/* ==========================================================================
   CasaNest — Global Application Runtime, Navigation/Footer & UI Utilities
   Loaded Order: products.js -> storage.js -> cart.js -> app.js
   ========================================================================== */
(function initApp(global) {
  "use strict";

  const FALLBACK_IMAGE = "assets/images/product-fallback.svg";
  const MAX_VISIBLE_TOASTS = 3;
  const TOAST_DURATION_MS = 3200;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  });

  const VALID_CAT_SLUGS = new Set([
    "furniture",
    "lighting",
    "wall-art",
    "home-decor",
    "rugs-and-carpets",
    "decorative-accessories"
  ]);

  const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  const Utils = Object.freeze({
    FALLBACK_IMAGE,
    EMAIL_RE,
    getCategoryFallback: (slug) => (slug && VALID_CAT_SLUGS.has(slug) ? `assets/images/cat-${slug}.svg` : FALLBACK_IMAGE),
    formatINR(amount) {
      const n = Number(amount);
      return Number.isFinite(n) ? INR_FORMATTER.format(Math.round(n)) : "₹0";
    },
    escapeHTML: (str) => String(str ?? "").replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]),
    debounce(fn, waitMs = 200) {
      let timerId = null;
      return function debounced(...args) {
        clearTimeout(timerId);
        timerId = setTimeout(() => fn.apply(this, args), waitMs);
      };
    },
    getQueryParam: (name) => new URLSearchParams(global.location.search).get(name)
  });

  const Toast = {
    getContainer() {
      let el = document.getElementById("toast-container");
      if (!el && document.body) {
        el = document.createElement("div");
        el.id = "toast-container";
        el.className = "toast-container";
        el.setAttribute("aria-live", "polite");
        el.setAttribute("aria-atomic", "true");
        document.body.appendChild(el);
      }
      return el;
    },
    show(message, type = "info") {
      const container = this.getContainer();
      if (!container) return;
      const validType = ["success", "error", "info"].includes(type) ? type : "info";
      while (container.children.length >= MAX_VISIBLE_TOASTS) {
        container.removeChild(container.firstElementChild);
      }

      const toastEl = document.createElement("div");
      toastEl.className = `toast toast--${validType}`;
      toastEl.setAttribute("role", validType === "error" ? "alert" : "status");
      toastEl.innerHTML = `<span>${Utils.escapeHTML(message)}</span><button type="button" class="toast__close" aria-label="Dismiss notification">&times;</button>`;

      let timerId = null;
      const dismiss = () => {
        clearTimeout(timerId);
        if (toastEl.parentNode) toastEl.parentNode.removeChild(toastEl);
      };
      toastEl.querySelector(".toast__close").addEventListener("click", dismiss);
      container.appendChild(toastEl);
      timerId = setTimeout(dismiss, TOAST_DURATION_MS);
    }
  };

  const HEART_PATH = '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>';
  const Icons = Object.freeze({
    emblem: `<svg class="brand-logo__emblem" viewBox="0 0 40 40" fill="none" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#1F3A2E"/><path d="M9 20.5L20 11L31 20.5" stroke="#FAF7F2" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 18.5V29.5H27.5V18.5" stroke="#FAF7F2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 29.5C20 24.5 23 21.5 25.5 20C23.5 20.2 21.3 21.2 20 23.2C18.7 21.2 16.5 20.2 14.5 20C17 21.5 20 24.5 20 29.5Z" fill="#C4633E"/></svg>`,
    heart: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HEART_PATH}</svg>`,
    heartFilled: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HEART_PATH}</svg>`,
    cart: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
    menu: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    close: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
  });

  const NAV_ITEMS = [
    { key: "home", label: "Home", href: "index.html" },
    { key: "shop", label: "Shop", href: "shop.html" },
    { key: "categories", label: "Categories", href: "index.html#categories" },
    { key: "orders", label: "Orders", href: "orders.html" }
  ];

  const getCurrentPageKey = () => (document.body && document.body.dataset.page) || "home";

  function renderHeader() {
    const headerHost = document.getElementById("site-header");
    if (!headerHost) return;

    const activePage = getCurrentPageKey();
    const categories = (global.CasaNest.Catalog && global.CasaNest.Catalog.CATEGORIES) || [];

    const desktopNavHTML = NAV_ITEMS.map(({ key, label, href }) => {
      const isActive = key === activePage;
      return `<li><a href="${href}" class="nav-link${isActive ? " is-active" : ""}"${isActive ? ' aria-current="page"' : ""}>${label}</a></li>`;
    }).join("");

    const mobileNavHTML = NAV_ITEMS.map(({ key, label, href }) => {
      const isActive = key === activePage;
      return `<a href="${href}" class="mobile-drawer__link${isActive ? " is-active" : ""}"${isActive ? ' aria-current="page"' : ""}><span>${label}</span><span aria-hidden="true">&rarr;</span></a>`;
    }).join("");

    const mobileCategoryHTML = categories
      .map((cat) => `<a href="shop.html?category=${encodeURIComponent(cat.slug)}" class="mobile-drawer__cat-link">${Utils.escapeHTML(cat.name)}</a>`)
      .join("");

    headerHost.innerHTML = `
      <div class="container navbar">
        <a href="index.html" class="brand-logo" aria-label="CasaNest Home">
          ${Icons.emblem}
          <span class="brand-logo__text">
            <span class="brand-logo__name">CasaNest</span>
            <span class="brand-logo__tagline">Thoughtful Living, Beautiful Spaces.</span>
          </span>
        </a>
        <nav aria-label="Primary Navigation"><ul class="nav-links">${desktopNavHTML}</ul></nav>
        <div class="nav-actions">
          <a href="shop.html?wishlist=1" class="icon-btn" aria-label="Saved Wishlist items">
            ${Icons.heart}<span class="icon-btn__badge is-zero" data-wishlist-badge>0</span>
          </a>
          <a href="cart.html" class="icon-btn" aria-label="Shopping Cart">
            ${Icons.cart}<span class="icon-btn__badge is-zero" data-cart-badge>0</span>
          </a>
          <button type="button" class="icon-btn nav-toggle" id="mobile-menu-toggle" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-drawer">
            ${Icons.menu}
          </button>
        </div>
      </div>`;

    if (!document.getElementById("mobile-drawer")) {
      const frag = document.createElement("div");
      frag.innerHTML = `
        <div class="drawer-backdrop" id="drawer-backdrop" aria-hidden="true"></div>
        <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation" aria-hidden="true">
          <div class="mobile-drawer__header">
            <a href="index.html" class="brand-logo">${Icons.emblem}<span class="brand-logo__name">CasaNest</span></a>
            <button type="button" class="icon-btn" id="mobile-menu-close" aria-label="Close navigation menu">${Icons.close}</button>
          </div>
          <nav class="mobile-drawer__nav" aria-label="Mobile Pages">${mobileNavHTML}</nav>
          <div class="mobile-drawer__categories">
            <span class="eyebrow">Shop Categories</span>
            <div class="mobile-drawer__cat-list">${mobileCategoryHTML}</div>
          </div>
        </aside>`;
      while (frag.firstElementChild) document.body.appendChild(frag.firstElementChild);
    }

    bindMobileDrawerEvents();
  }

  function bindMobileDrawerEvents() {
    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const closeBtn = document.getElementById("mobile-menu-close");
    const drawer = document.getElementById("mobile-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (!toggleBtn || !closeBtn || !drawer || !backdrop) return;

    const setDrawer = (open, restoreFocus = true) => {
      if (!open && !drawer.classList.contains("is-open")) return;
      drawer.classList.toggle("is-open", open);
      backdrop.classList.toggle("is-open", open);
      document.body.classList.toggle("drawer-open", open);
      toggleBtn.setAttribute("aria-expanded", String(open));
      drawer.setAttribute("aria-hidden", String(!open));
      backdrop.setAttribute("aria-hidden", String(!open));
      if (restoreFocus) (open ? closeBtn : toggleBtn).focus();
    };

    toggleBtn.addEventListener("click", () => setDrawer(toggleBtn.getAttribute("aria-expanded") !== "true"));
    closeBtn.addEventListener("click", () => setDrawer(false));
    backdrop.addEventListener("click", () => setDrawer(false));
    // Close drawer when clicking any link (including same-page #categories anchor)
    drawer.addEventListener("click", (e) => {
      if (e.target.closest("a[href]")) setDrawer(false, false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setDrawer(false);
    });
    if (global.matchMedia) {
      global.matchMedia("(min-width: 768px)").addEventListener("change", (e) => {
        if (e.matches) setDrawer(false, false);
      });
    }
  }

  function renderFooter() {
    const footerHost = document.getElementById("site-footer");
    if (!footerHost) return;
    const categories = (global.CasaNest.Catalog && global.CasaNest.Catalog.CATEGORIES) || [];
    const categoryLinksHTML = categories
      .map((cat) => `<li><a href="shop.html?category=${encodeURIComponent(cat.slug)}">${Utils.escapeHTML(cat.name)}</a></li>`)
      .join("");

    footerHost.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="footer-brand__name">CasaNest</div>
            <p class="footer-brand__tagline">Thoughtful Living, Beautiful Spaces.</p>
            <p class="footer-brand__desc">Curated furniture, warm lighting, artisanal wall art, and tactile home accents designed to elevate everyday living spaces.</p>
          </div>
          <div>
            <h2 class="footer-col__title">Quick Links</h2>
            <ul class="footer-links">
              <li><a href="index.html">Homepage</a></li>
              <li><a href="shop.html">Shop All Decor</a></li>
              <li><a href="cart.html">Shopping Cart</a></li>
              <li><a href="checkout.html">Checkout (Demo)</a></li>
              <li><a href="orders.html">Order History</a></li>
            </ul>
          </div>
          <div>
            <h2 class="footer-col__title">Categories</h2>
            <ul class="footer-links">${categoryLinksHTML}</ul>
          </div>
          <div>
            <h2 class="footer-col__title">Academic Demo Notice</h2>
            <p class="footer-disclaimer">CasaNest is a client-side academic e-commerce project built exclusively with HTML5, CSS3, Vanilla JavaScript, and Browser Local Storage. No real payments or backend transactions are processed.</p>
          </div>
        </div>
        <div class="footer-bottom">
          <span>&copy; 2026 CasaNest Home Decor. Academic Demonstration Project.</span>
          <span>Free demo shipping on orders above ${Utils.formatINR(4999)}</span>
        </div>
      </div>`;
  }

  function renderProductCard(product, isWishlisted = false) {
    const safeId = Utils.escapeHTML(product.id);
    const safeName = Utils.escapeHTML(product.name);
    const catalogApi = global.CasaNest && global.CasaNest.Catalog;
    const primaryImage =
      catalogApi && typeof catalogApi.getPrimaryImage === "function"
        ? catalogApi.getPrimaryImage(product.id)
        : product.image;
    const detailUrl = `product.html?id=${encodeURIComponent(product.id)}`;

    return `
      <article class="product-card" data-product-id="${safeId}">
        <div class="product-card__media">
          ${product.discountPercent > 0 ? `<span class="badge badge--accent product-card__discount">-${product.discountPercent}%</span>` : ""}
          <button type="button" class="product-card__wishlist${isWishlisted ? " is-active" : ""}"
            data-wishlist-toggle="${safeId}" aria-pressed="${isWishlisted}"
            aria-label="${isWishlisted ? "Remove from wishlist" : "Add to wishlist"}: ${safeName}">
            ${isWishlisted ? Icons.heartFilled : Icons.heart}
          </button>
          <a href="${detailUrl}" aria-label="View details for ${safeName}">
            <img src="${Utils.escapeHTML(primaryImage)}" alt="${safeName}" class="product-card__img" loading="lazy"
              onerror="this.onerror=null;this.src='${Utils.getCategoryFallback(product.categorySlug)}';">
          </a>
        </div>
        <div class="product-card__body">
          <span class="product-card__category">${Utils.escapeHTML(product.category)}</span>
          <h3 class="product-card__title"><a href="${detailUrl}">${safeName}</a></h3>
          <div class="product-card__meta">
            <span class="product-card__rating">
              <span class="product-card__rating-star" aria-hidden="true">&#9733;</span>
              <span>${product.rating.toFixed(1)}</span>
            </span>
            <span class="badge ${product.stockStatus === "Low Stock" ? "badge--warn" : "badge--success"}">${Utils.escapeHTML(product.stockStatus)}</span>
          </div>
          <div class="product-card__pricing">
            <span class="product-card__price">${Utils.formatINR(product.price)}</span>
            ${product.originalPrice > product.price ? `<span class="product-card__original">${Utils.formatINR(product.originalPrice)}</span>` : ""}
          </div>
          <div class="product-card__actions">
            <button type="button" class="btn btn-primary btn-full" data-add-cart="${safeId}">Add to Cart</button>
          </div>
        </div>
      </article>`;
  }

  function syncBadges() {
    const cartCount = global.CasaNest.Cart ? global.CasaNest.Cart.getItemCount() : 0;
    const wishlistCount = global.CasaNest.Wishlist ? global.CasaNest.Wishlist.getCount() : 0;
    document.querySelectorAll("[data-cart-badge]").forEach((b) => {
      b.textContent = String(cartCount);
      b.classList.toggle("is-zero", cartCount === 0);
    });
    document.querySelectorAll("[data-wishlist-badge]").forEach((b) => {
      b.textContent = String(wishlistCount);
      b.classList.toggle("is-zero", wishlistCount === 0);
    });
  }

  function updateWishlistButtonDOM(btn, isSaved) {
    const catalog = global.CasaNest && global.CasaNest.Catalog;
    const pid = btn.getAttribute("data-wishlist-toggle");
    const product = catalog && pid ? catalog.getProductById(pid) : null;
    btn.classList.toggle("is-active", isSaved);
    btn.setAttribute("aria-pressed", String(isSaved));
    if (btn.classList.contains("product-card__wishlist")) {
      btn.innerHTML = isSaved ? Icons.heartFilled : Icons.heart;
      if (product) {
        btn.setAttribute("aria-label", `${isSaved ? "Remove from wishlist" : "Add to wishlist"}: ${product.name}`);
      }
    }
  }

  function syncWishlistButtons() {
    const wishlist = global.CasaNest && global.CasaNest.Wishlist;
    if (!wishlist) return;
    const savedSet = new Set(wishlist.getIds());
    document.querySelectorAll("[data-wishlist-toggle]").forEach((btn) => {
      updateWishlistButtonDOM(btn, savedSet.has(btn.getAttribute("data-wishlist-toggle")));
    });
  }

  function bindGlobalActions() {
    document.addEventListener("click", (event) => {
      const addBtn = event.target.closest("[data-add-cart]");
      if (addBtn && global.CasaNest.Cart) {
        const result = global.CasaNest.Cart.addItem(
          addBtn.getAttribute("data-add-cart"),
          parseInt(addBtn.getAttribute("data-add-qty") || "1", 10)
        );
        if (result.ok) {
          Toast.show(`Added "${result.product.name}" to cart${result.capped ? " (max quantity 10 reached)" : ""}.`, "success");
        } else {
          Toast.show(result.reason || "Could not add item to cart.", "error");
        }
        return;
      }

      const wishBtn = event.target.closest("[data-wishlist-toggle]");
      if (wishBtn && global.CasaNest.Wishlist) {
        const productId = wishBtn.getAttribute("data-wishlist-toggle");
        const result = global.CasaNest.Wishlist.toggle(productId);
        if (result.ok) {
          document
            .querySelectorAll(`[data-wishlist-toggle="${CSS.escape(productId)}"]`)
            .forEach((btn) => updateWishlistButtonDOM(btn, result.wishlisted));
          Toast.show(
            `${result.wishlisted ? "Saved" : "Removed"} "${result.product.name}" ${result.wishlisted ? "to" : "from"} wishlist.`,
            "info"
          );
          global.dispatchEvent(new CustomEvent("casanest:wishlist-updated", { detail: result }));
        } else {
          Toast.show("Unable to update wishlist in browser storage.", "error");
        }
      }
    });

    global.addEventListener("storage", (event) => {
      const keys = global.CasaNest.Storage && global.CasaNest.Storage.KEYS;
      if (!keys) return;
      if (event.key === keys.CART || event.key === keys.WISHLIST || event.key === null) {
        syncBadges();
      }
      if (event.key === keys.WISHLIST || event.key === null) {
        syncWishlistButtons();
        global.dispatchEvent(new CustomEvent("casanest:wishlist-updated", { detail: { external: true } }));
      }
    });
  }

  function initHomepage() {
    const catalog = global.CasaNest && global.CasaNest.Catalog;
    const wishlist = global.CasaNest && global.CasaNest.Wishlist;
    if (!catalog) return;

    const categoriesHost = document.getElementById("home-categories-grid");
    if (categoriesHost) {
      categoriesHost.innerHTML = catalog.CATEGORIES.map((cat) => {
        const count = catalog.getProductsByCategory(cat.slug).length;
        const safeName = Utils.escapeHTML(cat.name);
        return `
          <a href="shop.html?category=${encodeURIComponent(cat.slug)}" class="category-card">
            <div class="category-card__media">
              <img src="${Utils.escapeHTML(cat.image)}" alt="${safeName}" class="category-card__img" loading="lazy"
                onerror="this.onerror=null;this.src='${Utils.getCategoryFallback(cat.slug)}';">
            </div>
            <div class="category-card__body">
              <div>
                <h3 class="category-card__title">${safeName}</h3>
                <p class="category-card__meta">${Utils.escapeHTML(cat.tagline)}</p>
                <p class="category-card__meta"><strong>${count} Products</strong> &middot; ${Utils.escapeHTML(cat.priceBand)}</p>
              </div>
              <span class="category-card__arrow" aria-hidden="true">&rarr;</span>
            </div>
          </a>`;
      }).join("");
    }

    const featuredHost = document.getElementById("home-featured-grid");
    if (featuredHost) {
      featuredHost.innerHTML = catalog
        .getFeaturedProducts()
        .map((p) => renderProductCard(p, wishlist ? wishlist.has(p.id) : false))
        .join("");
    }

    const newsletterForm = document.getElementById("newsletter-form");
    const newsletterInput = document.getElementById("newsletter-email");
    const newsletterGroup = document.getElementById("newsletter-group");
    const newsletterError = document.getElementById("newsletter-error");

    if (newsletterForm && newsletterInput && newsletterGroup) {
      newsletterInput.addEventListener("input", () => newsletterGroup.classList.remove("is-invalid"));
      newsletterForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const email = newsletterInput.value.trim();
        if (!EMAIL_RE.test(email)) {
          newsletterGroup.classList.add("is-invalid");
          if (newsletterError) {
            newsletterError.textContent = email
              ? "Please enter a valid email address (e.g., name@domain.com)."
              : "Email address is required to subscribe.";
          }
          Toast.show("Please enter a valid email address.", "error");
          newsletterInput.focus();
          return;
        }
        newsletterGroup.classList.remove("is-invalid");
        Toast.show(`Welcome to CasaNest! Demo subscription recorded for ${email}.`, "success");
        newsletterForm.reset();
      });
    }
  }

  const App = {
    init() {
      renderHeader();
      renderFooter();
      syncBadges();
      bindGlobalActions();
      if (getCurrentPageKey() === "home") initHomepage();
      if (global.CasaNest.Storage && !global.CasaNest.Storage.isAvailable()) {
        Toast.show("Browser Local Storage is unavailable. Cart and wishlist will not persist.", "error");
      }
    },
    syncBadges,
    syncWishlistButtons,
    renderProductCard,
    Icons
  };

  global.CasaNest = global.CasaNest || {};
  global.CasaNest.Utils = Utils;
  global.CasaNest.Toast = Toast;
  global.CasaNest.App = App;

  document.addEventListener("DOMContentLoaded", () => App.init());
})(window);
