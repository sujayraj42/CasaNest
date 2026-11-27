/* ==========================================================================
   CasaNest — Shared Cart & Wishlist Business Logic + Cart Page Controller
   Loaded Order: products.js -> storage.js -> cart.js -> app.js
   ========================================================================== */
(function initCartAndWishlist(global) {
  "use strict";

  const FREE_SHIPPING_THRESHOLD = 4999;
  const STANDARD_SHIPPING_FEE = 299;
  const MAX_QTY_PER_ITEM = 10;

  const getStorage = () => global.CasaNest && global.CasaNest.Storage;
  const getCatalog = () => global.CasaNest && global.CasaNest.Catalog;
  const notifyUIUpdate = () => {
    if (global.CasaNest && global.CasaNest.App && typeof global.CasaNest.App.syncBadges === "function") {
      global.CasaNest.App.syncBadges();
    }
  };

  const Cart = {
    FREE_SHIPPING_THRESHOLD,
    STANDARD_SHIPPING_FEE,
    MAX_QTY_PER_ITEM,

    getItems() {
      const storage = getStorage();
      return storage ? storage.getCart() : [];
    },

    getEnrichedItems() {
      const catalog = getCatalog();
      if (!catalog) return [];
      return this.getItems()
        .map((entry) => {
          const product = catalog.getProductById(entry.productId);
          if (!product) return null;
          const displayImage =
            typeof catalog.getPrimaryImage === "function"
              ? catalog.getPrimaryImage(product.id) || product.image
              : product.image;
          return {
            productId: entry.productId,
            quantity: entry.quantity,
            addedAt: entry.addedAt,
            product,
            displayImage,
            lineTotal: product.price * entry.quantity
          };
        })
        .filter(Boolean);
    },

    getItemCount() {
      return this.getItems().reduce((sum, item) => sum + item.quantity, 0);
    },

    calculateTotals() {
      const enriched = this.getEnrichedItems();
      const subtotal = enriched.reduce((sum, e) => sum + e.lineTotal, 0);
      const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
      return {
        itemCount: enriched.reduce((sum, e) => sum + e.quantity, 0),
        subtotal,
        shipping,
        grandTotal: subtotal + shipping,
        remainingForFreeShipping: subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD ? FREE_SHIPPING_THRESHOLD - subtotal : 0
      };
    },

    addItem(productId, quantityToAdd = 1) {
      const storage = getStorage();
      const catalog = getCatalog();
      if (!storage || !catalog) return { ok: false, reason: "Modules unavailable." };

      const product = catalog.getProductById(productId);
      if (!product) return { ok: false, reason: "Product not found." };
      if (product.stockStatus === "Out of Stock") {
        return { ok: false, reason: "This product is currently out of stock." };
      }

      const qty = Math.max(1, parseInt(quantityToAdd, 10) || 1);
      const cart = this.getItems();
      const existing = cart.find((item) => item.productId === product.id);

      if (existing && existing.quantity >= MAX_QTY_PER_ITEM) {
        return {
          ok: false,
          reason: `Maximum quantity (${MAX_QTY_PER_ITEM}) already in cart for "${product.name}".`
        };
      }

      const nextQty = Math.min(MAX_QTY_PER_ITEM, (existing ? existing.quantity : 0) + qty);
      const capped = (existing ? existing.quantity : 0) + qty > MAX_QTY_PER_ITEM;
      const updatedCart = existing
        ? cart.map((item) => (item.productId === product.id ? { ...item, quantity: nextQty } : item))
        : [...cart, { productId: product.id, quantity: nextQty, addedAt: new Date().toISOString() }];

      if (!storage.saveCart(updatedCart)) {
        return { ok: false, reason: "Unable to save cart to browser storage." };
      }

      notifyUIUpdate();
      return { ok: true, product, capped };
    },

    updateQuantity(productId, nextQuantity) {
      const storage = getStorage();
      const parsed = parseInt(nextQuantity, 10);
      if (!storage || Number.isNaN(parsed)) return false;

      const cart = this.getItems();
      if (!cart.some((item) => item.productId === productId)) return false;

      const clamped = Math.min(MAX_QTY_PER_ITEM, Math.max(1, parsed));
      const saved = storage.saveCart(
        cart.map((item) => (item.productId === productId ? { ...item, quantity: clamped } : item))
      );
      if (saved) notifyUIUpdate();
      return saved;
    },

    incrementItem(productId) {
      const item = this.getItems().find((e) => e.productId === productId);
      return Boolean(item && item.quantity < MAX_QTY_PER_ITEM && this.updateQuantity(productId, item.quantity + 1));
    },

    decrementItem(productId) {
      const item = this.getItems().find((e) => e.productId === productId);
      return Boolean(item && item.quantity > 1 && this.updateQuantity(productId, item.quantity - 1));
    },

    removeItem(productId) {
      const storage = getStorage();
      if (!storage) return false;
      const saved = storage.saveCart(this.getItems().filter((item) => item.productId !== productId));
      if (saved) notifyUIUpdate();
      return saved;
    },

    clear() {
      const storage = getStorage();
      if (!storage) return;
      storage.clearCart();
      notifyUIUpdate();
    },

    initCartPage() {
      const root = document.getElementById("cart-root");
      const mount = document.getElementById("cart-content-mount");
      if (!root || !mount) return;
      this.renderCartView(mount);
      this.bindCartPageEvents(mount);
      root.dataset.cartState = "ready";
    },

    renderCartView(mount) {
      const utils = global.CasaNest && global.CasaNest.Utils;
      if (!utils) return;

      const items = this.getEnrichedItems();
      if (!items.length) {
        mount.innerHTML = `
          <div class="empty-state" id="cart-empty-state">
            <div class="empty-state__icon" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
            </div>
            <h2 class="empty-state__title">Your Shopping Cart Is Empty</h2>
            <p class="empty-state__desc">
              Looks like you haven't added any home decor pieces yet. Explore our curated furniture, lighting, wall art, and textiles to get started.
            </p>
            <div class="empty-state__actions">
              <a href="shop.html" class="btn btn-primary btn-inline">Browse Home Decor &rarr;</a>
            </div>
          </div>`;
        return;
      }

      const totals = this.calculateTotals();
      const totalSavings = items.reduce(
        (sum, e) => sum + Math.max(0, (e.product.originalPrice - e.product.price) * e.quantity),
        0
      );
      const isFreeShipping = totals.shipping === 0;
      const progressPercent = Math.min(100, Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100));

      const rowsHTML = items
        .map(({ product, quantity, lineTotal, displayImage }) => {
          const safeId = utils.escapeHTML(product.id);
          const safeName = utils.escapeHTML(product.name);
          const detailUrl = `product.html?id=${encodeURIComponent(product.id)}`;
          return `
            <article class="cart-item" data-cart-row="${safeId}">
              <a href="${detailUrl}" class="cart-item__thumb" aria-label="View ${safeName}">
                <img src="${utils.escapeHTML(displayImage)}" alt="${safeName}" loading="lazy"
                  onerror="this.onerror=null;this.src='${utils.getCategoryFallback(product.categorySlug)}';">
              </a>
              <div class="cart-item__info">
                <span class="cart-item__category">${utils.escapeHTML(product.category)}</span>
                <h3 class="cart-item__title"><a href="${detailUrl}">${safeName}</a></h3>
                <div class="cart-item__unit-price">
                  Unit Price: <strong>${utils.formatINR(product.price)}</strong>
                  ${product.originalPrice > product.price ? `<span class="cart-item__strike">${utils.formatINR(product.originalPrice)}</span>` : ""}
                </div>
              </div>
              <div class="cart-item__controls">
                <div class="qty-stepper" role="group" aria-label="Quantity for ${safeName}">
                  <button type="button" class="qty-stepper__btn" data-qty-dec="${safeId}" aria-label="Decrease quantity for ${safeName}" ${quantity <= 1 ? "disabled" : ""}>&minus;</button>
                  <input type="number" class="qty-stepper__input" data-qty-input="${safeId}" value="${quantity}" min="1" max="${MAX_QTY_PER_ITEM}" aria-label="Quantity for ${safeName}">
                  <button type="button" class="qty-stepper__btn" data-qty-inc="${safeId}" aria-label="Increase quantity for ${safeName}" ${quantity >= MAX_QTY_PER_ITEM ? "disabled" : ""}>&#43;</button>
                </div>
              </div>
              <div class="cart-item__end">
                <span class="cart-item__total">${utils.formatINR(lineTotal)}</span>
                <button type="button" class="cart-item__remove" data-cart-remove="${safeId}" aria-label="Remove ${safeName} from cart">
                  <span aria-hidden="true">&times;</span><span>Remove</span>
                </button>
              </div>
            </article>`;
        })
        .join("");

      mount.innerHTML = `
        <div class="cart-layout">
          <div>
            <div class="shipping-progress${isFreeShipping ? " is-unlocked" : ""}">
              <div class="shipping-progress__text">
                ${
                  isFreeShipping
                    ? "&#10003; Congratulations! Your order qualifies for Free Demo Shipping (₹0)."
                    : `Add <strong>${utils.formatINR(totals.remainingForFreeShipping)}</strong> more to unlock <strong>Free Demo Shipping</strong> (orders &ge; ${utils.formatINR(FREE_SHIPPING_THRESHOLD)}).`
                }
              </div>
              <div class="shipping-progress__track" role="progressbar" aria-label="Free shipping progress" aria-valuenow="${progressPercent}" aria-valuemin="0" aria-valuemax="100">
                <div class="shipping-progress__fill" style="width: ${progressPercent}%;"></div>
              </div>
            </div>

            <div class="cart-items-panel">
              <div class="cart-items__header">
                <span class="cart-items__count">
                  ${totals.itemCount} ${totals.itemCount === 1 ? "Item" : "Items"} (${items.length} ${items.length === 1 ? "Product" : "Products"})
                </span>
                <button type="button" class="btn btn-ghost btn-inline btn-compact" data-cart-clear>Clear Cart</button>
              </div>
              <div class="cart-items__list">${rowsHTML}</div>
            </div>
          </div>

          <aside class="summary-card" aria-labelledby="cart-summary-heading">
            <h2 id="cart-summary-heading" class="summary-card__title">Order Summary</h2>
            <div class="summary-card__rows">
              <div class="summary-row">
                <span>Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? "item" : "items"})</span>
                <strong id="cart-subtotal-val">${utils.formatINR(totals.subtotal)}</strong>
              </div>
              <div class="summary-row${isFreeShipping ? " summary-row--free" : ""}">
                <span>Shipping (Standard)</span>
                <strong id="cart-shipping-val">${isFreeShipping ? "Free (₹0)" : utils.formatINR(totals.shipping)}</strong>
              </div>
              ${
                totalSavings > 0
                  ? `<div class="summary-row summary-row--free"><span>Catalogue Discount Savings</span><strong>&minus;${utils.formatINR(totalSavings)}</strong></div>`
                  : ""
              }
              <div class="summary-row summary-row--total">
                <span>Grand Total</span>
                <strong id="cart-grand-total-val">${utils.formatINR(totals.grandTotal)}</strong>
              </div>
            </div>
            <div class="summary-card__actions">
              <a href="checkout.html" class="btn btn-primary btn-full">Proceed to Checkout &rarr;</a>
              <a href="shop.html" class="btn btn-outline btn-full">Continue Shopping</a>
            </div>
            <p class="summary-card__note">Taxes included. Demonstration checkout only — no real payment required.</p>
          </aside>
        </div>`;
    },

    bindCartPageEvents(mount) {
      const toast = global.CasaNest && global.CasaNest.Toast;
      const catalog = getCatalog();

      mount.addEventListener("click", (event) => {
        const incBtn = event.target.closest("[data-qty-inc]");
        if (incBtn) {
          if (this.incrementItem(incBtn.getAttribute("data-qty-inc"))) this.renderCartView(mount);
          return;
        }
        const decBtn = event.target.closest("[data-qty-dec]");
        if (decBtn) {
          if (this.decrementItem(decBtn.getAttribute("data-qty-dec"))) this.renderCartView(mount);
          return;
        }
        const removeBtn = event.target.closest("[data-cart-remove]");
        if (removeBtn) {
          const id = removeBtn.getAttribute("data-cart-remove");
          const product = catalog ? catalog.getProductById(id) : null;
          if (this.removeItem(id)) {
            this.renderCartView(mount);
            if (toast) toast.show(product ? `Removed "${product.name}" from cart.` : "Removed item from cart.", "info");
          }
          return;
        }
        if (event.target.closest("[data-cart-clear]")) {
          this.clear();
          this.renderCartView(mount);
          if (toast) toast.show("Shopping cart cleared.", "info");
        }
      });

      mount.addEventListener("change", (event) => {
        const qtyInput = event.target.closest("[data-qty-input]");
        if (!qtyInput) return;
        const nextVal = parseInt(qtyInput.value, 10);
        this.updateQuantity(qtyInput.getAttribute("data-qty-input"), Number.isNaN(nextVal) ? 1 : nextVal);
        this.renderCartView(mount);
      });

      global.addEventListener("storage", (event) => {
        const keys = getStorage() && getStorage().KEYS;
        if (keys && (event.key === keys.CART || event.key === null)) this.renderCartView(mount);
      });
    }
  };

  const Wishlist = {
    getIds() {
      const storage = getStorage();
      return storage ? storage.getWishlist() : [];
    },
    getCount() {
      return this.getIds().length;
    },
    has(productId) {
      return this.getIds().includes(productId);
    },
    toggle(productId) {
      const storage = getStorage();
      const catalog = getCatalog();
      if (!storage || !catalog) return { ok: false, wishlisted: false };

      const product = catalog.getProductById(productId);
      if (!product) return { ok: false, wishlisted: false };

      const current = this.getIds();
      const exists = current.includes(product.id);
      const next = exists ? current.filter((id) => id !== product.id) : [...current, product.id];
      if (!storage.saveWishlist(next)) return { ok: false, wishlisted: exists };

      notifyUIUpdate();
      return { ok: true, wishlisted: !exists, product };
    }
  };

  global.CasaNest = global.CasaNest || {};
  global.CasaNest.Cart = Cart;
  global.CasaNest.Wishlist = Wishlist;

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body && document.body.dataset.page === "cart") Cart.initCartPage();
  });
})(window);
