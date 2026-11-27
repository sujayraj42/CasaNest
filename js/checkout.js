/* ==========================================================================
   CasaNest — Checkout & Form Validation Controller (FR-14 to FR-17)
   Loaded Order: products.js -> storage.js -> cart.js -> app.js -> checkout.js
   ========================================================================== */
(function initCheckoutController(global) {
  "use strict";

  const makeRule = (inputId, groupId, errorId, validate) => Object.freeze({ inputId, groupId, errorId, validate });
  const getEmailRe = () => (global.CasaNest && global.CasaNest.Utils && global.CasaNest.Utils.EMAIL_RE) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const VALIDATION_RULES = Object.freeze({
    fullName: makeRule("checkout-name", "group-fullName", "error-fullName", (v) =>
      !v
        ? "Full name is required."
        : v.length < 3 || !/^[A-Za-z][A-Za-z\s.'-]{2,}$/.test(v)
          ? "Please enter a valid full name (at least 3 alphabetic characters)."
          : ""
    ),
    email: makeRule("checkout-email", "group-email", "error-email", (v) =>
      !v ? "Email address is required." : !getEmailRe().test(v) ? "Please enter a valid email address (e.g., name@domain.com)." : ""
    ),
    phone: makeRule("checkout-phone", "group-phone", "error-phone", (v) =>
      !v ? "Phone number is required." : !/^[6-9]\d{9}$/.test(v) ? "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9." : ""
    ),
    address: makeRule("checkout-address", "group-address", "error-address", (v) =>
      !v ? "Complete street address is required." : v.length < 10 ? "Please enter a complete street address (at least 10 characters)." : ""
    ),
    city: makeRule("checkout-city", "group-city", "error-city", (v) =>
      !v ? "City is required." : v.length < 2 || !/^[A-Za-z][A-Za-z\s.'-]{1,}$/.test(v) ? "Please enter a valid alphabetic city name." : ""
    ),
    state: makeRule("checkout-state", "group-state", "error-state", (v) => (!v ? "Please select your state." : "")),
    pinCode: makeRule("checkout-pin", "group-pinCode", "error-pinCode", (v) =>
      !v ? "PIN code is required." : !/^[1-9][0-9]{5}$/.test(v) ? "Please enter a valid 6-digit Indian PIN code (cannot start with 0)." : ""
    )
  });

  const FIELD_KEYS = Object.keys(VALIDATION_RULES);

  const CheckoutController = {
    submitting: false,

    init() {
      const root = document.getElementById("checkout-root");
      const form = document.getElementById("checkout-form");
      if (!root || !form) return;
      this.renderOrderSummary();
      this.prefillCustomerProfile();
      this.bindEvents(form);
      root.dataset.checkoutState = "ready";
    },

    generateOrderId(existingOrders = []) {
      const now = new Date();
      const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      const existingIds = new Set(existingOrders.map((o) => o.orderId));
      let candidate = "";
      for (let i = 0; i < 50; i += 1) {
        candidate = `CN-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
        if (!existingIds.has(candidate)) break;
      }
      return candidate;
    },

    renderOrderSummary() {
      const cart = global.CasaNest && global.CasaNest.Cart;
      const utils = global.CasaNest && global.CasaNest.Utils;
      if (!cart || !utils) return;

      const items = cart.getEnrichedItems();
      const totals = cart.calculateTotals();
      const emptyWarning = document.getElementById("checkout-empty-warning");
      if (emptyWarning) emptyWarning.hidden = items.length > 0;

      const itemsHost = document.getElementById("checkout-summary-items");
      if (itemsHost) {
        itemsHost.innerHTML = !items.length
          ? `<p class="text-muted summary-empty-note">No products in cart yet. <a href="shop.html" class="link-primary">Add items from Shop</a>.</p>`
          : items
              .map(({ product, quantity, lineTotal, displayImage }) => {
                const safeName = utils.escapeHTML(product.name);
                return `
                  <div class="summary-item">
                    <div class="summary-item__thumb">
                      <img src="${utils.escapeHTML(displayImage)}" alt="${safeName}" loading="lazy"
                        onerror="this.onerror=null;this.src='${utils.getCategoryFallback(product.categorySlug)}';">
                    </div>
                    <div>
                      <div class="summary-item__title">${safeName}</div>
                      <div class="summary-item__qty">Qty: ${quantity} &times; ${utils.formatINR(product.price)}</div>
                    </div>
                    <div class="summary-item__price">${utils.formatINR(lineTotal)}</div>
                  </div>`;
              })
              .join("");
      }

      const byId = (id) => document.getElementById(id);
      const isFreeShipping = totals.shipping === 0;
      const subtotalLabel = byId("checkout-subtotal-label");
      const subtotalVal = byId("checkout-subtotal-val");
      const shippingRow = byId("checkout-shipping-row");
      const shippingVal = byId("checkout-shipping-val");
      const grandTotalVal = byId("checkout-grand-total-val");

      if (subtotalLabel) subtotalLabel.textContent = `Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? "item" : "items"})`;
      if (subtotalVal) subtotalVal.textContent = utils.formatINR(totals.subtotal);
      if (shippingRow) shippingRow.classList.toggle("summary-row--free", isFreeShipping && totals.subtotal > 0);
      if (shippingVal) shippingVal.textContent = totals.subtotal === 0 ? "₹0" : isFreeShipping ? "Free (₹0)" : utils.formatINR(totals.shipping);
      if (grandTotalVal) grandTotalVal.textContent = utils.formatINR(totals.grandTotal);
    },

    prefillCustomerProfile() {
      const storage = global.CasaNest && global.CasaNest.Storage;
      if (!storage) return;
      const customer = storage.getCustomer();
      const clearBtn = document.getElementById("checkout-clear-prefill");
      if (!customer) {
        if (clearBtn) clearBtn.hidden = true;
        return;
      }
      FIELD_KEYS.forEach((key) => {
        const input = document.getElementById(VALIDATION_RULES[key].inputId);
        if (input && customer[key]) input.value = customer[key];
      });
      if (clearBtn) clearBtn.hidden = false;
    },

    validateSingleField(fieldKey) {
      const rule = VALIDATION_RULES[fieldKey];
      if (!rule) return { valid: true, input: null };

      const input = document.getElementById(rule.inputId);
      const group = document.getElementById(rule.groupId);
      const errorEl = document.getElementById(rule.errorId);
      if (!input || !group) return { valid: true, input: null };

      const errorMessage = rule.validate(input.value.trim());
      group.classList.toggle("is-invalid", Boolean(errorMessage));
      group.classList.toggle("is-valid", !errorMessage);
      input.setAttribute("aria-invalid", String(Boolean(errorMessage)));
      if (errorMessage && errorEl) errorEl.textContent = errorMessage;
      return { valid: !errorMessage, input };
    },

    validatePaymentSelection() {
      const group = document.getElementById("group-paymentMethod");
      const container = document.getElementById("checkout-payment-methods");
      const checked = document.querySelector('input[name="paymentMethod"]:checked');
      const invalid = !checked;
      if (group) group.classList.toggle("is-invalid", invalid);
      if (container) container.classList.toggle("is-invalid", invalid);
      return {
        valid: !invalid,
        input: checked || document.querySelector('input[name="paymentMethod"]'),
        value: checked ? checked.value : ""
      };
    },

    validateForm() {
      let firstInvalidInput = null;
      let allValid = true;
      const customer = {};

      FIELD_KEYS.forEach((key) => {
        const res = this.validateSingleField(key);
        if (!res.valid) {
          allValid = false;
          if (!firstInvalidInput && res.input) firstInvalidInput = res.input;
        } else if (res.input) {
          customer[key] = res.input.value.trim();
        }
      });

      const payRes = this.validatePaymentSelection();
      if (!payRes.valid) {
        allValid = false;
        if (!firstInvalidInput && payRes.input) firstInvalidInput = payRes.input;
      }

      return { valid: allValid, firstInvalidInput, customer, paymentMethod: payRes.value };
    },

    bindEvents(form) {
      const toast = global.CasaNest && global.CasaNest.Toast;
      const storage = global.CasaNest && global.CasaNest.Storage;
      const cart = global.CasaNest && global.CasaNest.Cart;

      FIELD_KEYS.forEach((key) => {
        const rule = VALIDATION_RULES[key];
        const input = document.getElementById(rule.inputId);
        const group = document.getElementById(rule.groupId);
        if (!input || !group) return;
        input.addEventListener("input", () => {
          if (group.classList.contains("is-invalid")) this.validateSingleField(key);
        });
        input.addEventListener("blur", () => {
          if (input.value.trim() || group.classList.contains("is-invalid")) this.validateSingleField(key);
        });
      });

      document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
        radio.addEventListener("change", () => {
          document.querySelectorAll(".payment-option").forEach((label) => {
            const inp = label.querySelector('input[name="paymentMethod"]');
            label.classList.toggle("is-selected", Boolean(inp && inp.checked));
          });
          this.validatePaymentSelection();
        });
      });

      const clearBtn = document.getElementById("checkout-clear-prefill");
      if (clearBtn && storage) {
        clearBtn.addEventListener("click", () => {
          storage.remove(storage.KEYS.CUSTOMER);
          form.reset();
          document.querySelectorAll(".form-group").forEach((g) => g.classList.remove("is-invalid", "is-valid"));
          form.querySelectorAll("[aria-invalid]").forEach((el) => el.setAttribute("aria-invalid", "false"));
          const payContainer = document.getElementById("checkout-payment-methods");
          if (payContainer) payContainer.classList.remove("is-invalid");
          document.querySelectorAll(".payment-option").forEach((l) => l.classList.remove("is-selected"));
          clearBtn.hidden = true;
          if (toast) toast.show("Cleared saved customer profile.", "info");
        });
      }

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (this.submitting) return;

        const validation = this.validateForm();
        if (!validation.valid) {
          if (toast) toast.show("Please correct the highlighted fields before placing your order.", "error");
          if (validation.firstInvalidInput) validation.firstInvalidInput.focus();
          return;
        }

        if (!cart || !storage) return;
        const enrichedItems = cart.getEnrichedItems();
        if (!enrichedItems.length) {
          if (toast) toast.show("Your shopping cart is empty. Please add at least one product before placing an order.", "error");
          return;
        }

        this.submitting = true;
        const totals = cart.calculateTotals();
        const existingOrders = storage.getOrders();
        const orderId = this.generateOrderId(existingOrders);

        const orderSnapshot = {
          orderId,
          createdAt: new Date().toISOString(),
          status: "Confirmed (Demo)",
          paymentMethod: validation.paymentMethod,
          customer: validation.customer,
          items: enrichedItems.map(({ product, quantity, displayImage }) => ({
            productId: product.id,
            name: product.name,
            category: product.category,
            categorySlug: product.categorySlug,
            price: product.price,
            quantity,
            image: displayImage
          })),
          subtotal: totals.subtotal,
          shipping: totals.shipping,
          grandTotal: totals.grandTotal
        };

        if (!storage.saveOrders([orderSnapshot, ...existingOrders])) {
          this.submitting = false;
          if (toast) toast.show("Unable to save order to browser storage.", "error");
          return;
        }
        storage.saveCustomer(validation.customer);
        cart.clear();

        if (toast) toast.show(`Order ${orderId} confirmed! Redirecting to Order History...`, "success");
        const submitBtn = document.getElementById("checkout-submit-btn");
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = `Order ${orderId} Placed — Redirecting...`;
        }

        setTimeout(() => {
          global.location.href = `orders.html?placed=${encodeURIComponent(orderId)}`;
        }, 450);
      });

      global.addEventListener("storage", (event) => {
        if (storage && (event.key === storage.KEYS.CART || event.key === null)) {
          this.renderOrderSummary();
        }
      });
    }
  };

  global.CasaNest = global.CasaNest || {};
  global.CasaNest.Checkout = CheckoutController;

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body && document.body.dataset.page === "checkout") CheckoutController.init();
  });
})(window);
