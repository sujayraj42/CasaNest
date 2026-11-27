/* ==========================================================================
   CasaNest — Order History Ledger Controller (Section 3.6, FR-16)
   Loaded Order: products.js -> storage.js -> cart.js -> app.js -> orders.js
   ========================================================================== */
(function initOrdersController(global) {
  "use strict";

  const DATE_FORMATTER = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

  function formatOrderDate(isoString) {
    const d = new Date(isoString);
    return Number.isNaN(d.getTime()) ? String(isoString || "Recently") : DATE_FORMATTER.format(d);
  }

  const OrdersController = {
    init() {
      const root = document.getElementById("orders-root");
      const mount = document.getElementById("orders-content-mount");
      if (!root || !mount) return;
      this.checkPlacedBanner();
      this.renderOrders(mount);
      this.bindEvents(mount);
      root.dataset.ordersState = "ready";
    },

    checkPlacedBanner() {
      const utils = global.CasaNest && global.CasaNest.Utils;
      const storage = global.CasaNest && global.CasaNest.Storage;
      const banner = document.getElementById("orders-placed-banner");
      const title = document.getElementById("orders-placed-title");
      const text = document.getElementById("orders-placed-text");
      if (!utils || !banner) return;

      const placedOrderId = utils.getQueryParam("placed");
      const exists = Boolean(placedOrderId && storage && storage.getOrders().some((o) => o.orderId === placedOrderId));
      banner.hidden = !exists;
      if (!exists) return;

      if (title) title.textContent = `Order ${placedOrderId} Confirmed (Demonstration)`;
      if (text) {
        text.textContent =
          "Thank you for shopping with CasaNest! Your demonstration order has been saved to your browser's Local Storage ledger below.";
      }
    },

    getSortedOrders() {
      const storage = global.CasaNest && global.CasaNest.Storage;
      if (!storage) return [];
      return [...storage.getOrders()].sort(
        (a, b) => (new Date(b.createdAt || 0).getTime() || 0) - (new Date(a.createdAt || 0).getTime() || 0)
      );
    },

    renderOrders(mount) {
      const utils = global.CasaNest && global.CasaNest.Utils;
      const catalog = global.CasaNest && global.CasaNest.Catalog;
      if (!utils) return;

      const orders = this.getSortedOrders();
      if (!orders.length) {
        mount.innerHTML = `
          <div class="empty-state" id="orders-empty-state">
            <div class="empty-state__icon" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
            </div>
            <h2 class="empty-state__title">You Haven't Placed Any Orders Yet</h2>
            <p class="empty-state__desc">
              Once you complete a demonstration checkout, your order ID, itemized products, and delivery summary will appear here.
            </p>
            <div class="empty-state__actions">
              <a href="shop.html" class="btn btn-primary btn-inline">Start Shopping &rarr;</a>
            </div>
          </div>`;
        return;
      }

      const cardsHTML = orders
        .map((order) => {
          const safeOrderId = utils.escapeHTML(order.orderId);
          const customer = order.customer || {};

          const itemsHTML = (order.items || [])
            .map((item) => {
              const safeName = utils.escapeHTML(item.name || "CasaNest Product");
              const pid = item.productId || "";
              const qty = Number(item.quantity) || 1;
              const price = Number(item.price) || 0;
              const detailHref = pid ? `product.html?id=${encodeURIComponent(pid)}` : "shop.html";
              const liveProduct = catalog && pid ? catalog.getProductById(pid) : null;
              const resolvedImg =
                (catalog && pid && typeof catalog.getPrimaryImage === "function" && catalog.getPrimaryImage(pid)) ||
                item.image ||
                utils.FALLBACK_IMAGE;
              const fallbackImg = utils.getCategoryFallback(item.categorySlug || (liveProduct && liveProduct.categorySlug));

              return `
                <div class="order-item">
                  <a href="${detailHref}" class="order-item__thumb" aria-label="View ${safeName}">
                    <img src="${utils.escapeHTML(resolvedImg)}" alt="${safeName}" loading="lazy"
                      onerror="this.onerror=null;this.src='${fallbackImg}';">
                  </a>
                  <div>
                    <div class="order-item__title"><a href="${detailHref}">${safeName}</a></div>
                    <div class="order-item__meta">Qty: <strong>${qty}</strong> &times; ${utils.formatINR(price)}</div>
                  </div>
                  <div class="order-item__total">${utils.formatINR(price * qty)}</div>
                </div>`;
            })
            .join("");

          const subtotal = Number(order.subtotal) || 0;
          const shipping = Number(order.shipping) || 0;
          const grandTotal = Number(order.grandTotal) || subtotal + shipping;
          const totalUnits = (order.items || []).reduce((sum, i) => sum + (Number(i.quantity) || 1), 0);

          return `
            <article class="order-card" data-order-id="${safeOrderId}">
              <div class="order-card__header">
                <div class="order-card__meta-group">
                  <div><span class="order-card__meta-label">Order ID</span><span class="order-card__meta-value order-card__id">${safeOrderId}</span></div>
                  <div><span class="order-card__meta-label">Order Date</span><span class="order-card__meta-value">${utils.escapeHTML(formatOrderDate(order.createdAt))}</span></div>
                  <div><span class="order-card__meta-label">Payment Method</span><span class="order-card__meta-value">${utils.escapeHTML(order.paymentMethod || "Demonstration Payment")}</span></div>
                </div>
                <span class="order-status order-status--confirmed">
                  <span aria-hidden="true">&#10003;</span><span>${utils.escapeHTML(order.status || "Confirmed (Demo)")}</span>
                </span>
              </div>

              <div class="order-card__body">
                <div class="order-items" aria-label="Ordered Products">${itemsHTML}</div>
                <aside class="order-address" aria-label="Delivery Address">
                  <div class="order-address__title">Delivery Details</div>
                  <div class="order-address__name">${utils.escapeHTML(customer.fullName || "Demo Customer")}</div>
                  <div>${utils.escapeHTML(customer.address || "")}</div>
                  <div>
                    ${utils.escapeHTML(customer.city || "")}${customer.state ? `, ${utils.escapeHTML(customer.state)}` : ""}
                    ${customer.pinCode ? ` &mdash; ${utils.escapeHTML(customer.pinCode)}` : ""}
                  </div>
                  ${
                    customer.phone || customer.email
                      ? `<div class="order-address__contact">
                          ${customer.phone ? `<div>Phone: ${utils.escapeHTML(customer.phone)}</div>` : ""}
                          ${customer.email ? `<div>Email: ${utils.escapeHTML(customer.email)}</div>` : ""}
                        </div>`
                      : ""
                  }
                </aside>
              </div>

              <div class="order-card__footer">
                <div class="order-card__breakdown">
                  <span>Items: <strong>${totalUnits}</strong></span>
                  <span>Subtotal: <strong>${utils.formatINR(subtotal)}</strong></span>
                  <span>Shipping: <strong>${shipping === 0 ? "Free (₹0)" : utils.formatINR(shipping)}</strong></span>
                </div>
                <div class="order-card__grand-total">Total Amount: ${utils.formatINR(grandTotal)}</div>
              </div>
            </article>`;
        })
        .join("");

      mount.innerHTML = `
        <div class="orders-header">
          <div>
            <span class="eyebrow">Persistent Demo Ledger</span>
            <h2>${orders.length} ${orders.length === 1 ? "Order" : "Orders"} Placed</h2>
          </div>
          <div class="orders-header__actions">
            <a href="shop.html" class="btn btn-outline btn-inline">Continue Shopping</a>
            <button type="button" id="orders-clear-btn" class="btn btn-ghost btn-inline btn-compact">Clear Order History</button>
          </div>
        </div>
        <div class="orders-list">${cardsHTML}</div>`;
    },

    bindEvents(mount) {
      const storage = global.CasaNest && global.CasaNest.Storage;
      const toast = global.CasaNest && global.CasaNest.Toast;

      mount.addEventListener("click", (event) => {
        if (!event.target.closest("#orders-clear-btn") || !storage) return;
        storage.remove(storage.KEYS.ORDERS);
        const banner = document.getElementById("orders-placed-banner");
        if (banner) banner.hidden = true;
        try {
          if (global.location.search) global.history.replaceState(null, "", global.location.pathname);
        } catch (_) {}
        this.renderOrders(mount);
        if (toast) toast.show("Demonstration order history cleared.", "info");
      });

      global.addEventListener("storage", (event) => {
        if (storage && (event.key === storage.KEYS.ORDERS || event.key === null)) {
          this.renderOrders(mount);
        }
      });
    }
  };

  global.CasaNest = global.CasaNest || {};
  global.CasaNest.Orders = OrdersController;

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body && document.body.dataset.page === "orders") OrdersController.init();
  });
})(window);
