/* ==========================================================================
   CasaNest — Browser Local Storage JSON CRUD & Corruption-Recovery Utility
   ========================================================================== */
(function initStorage(global) {
  "use strict";

  const KEYS = Object.freeze({
    CART: "casanest_cart",
    WISHLIST: "casanest_wishlist",
    ORDERS: "casanest_orders",
    CUSTOMER: "casanest_customer"
  });

  const MAX_ITEM_QTY = 10;
  const CUSTOMER_FIELDS = ["fullName", "email", "phone", "address", "city", "state", "pinCode"];
  const isNonEmptyStr = (v) => typeof v === "string" && v.trim().length > 0;

  function isAvailable() {
    try {
      const probe = "__casanest_storage_probe__";
      global.localStorage.setItem(probe, "1");
      global.localStorage.removeItem(probe);
      return true;
    } catch (_) {
      return false;
    }
  }

  function remove(key) {
    try {
      global.localStorage.removeItem(key);
    } catch (_) {}
  }

  function get(key, fallback, validator = null) {
    try {
      const raw = global.localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      if (typeof validator === "function" && !validator(parsed)) {
        remove(key);
        return fallback;
      }
      return parsed;
    } catch (_) {
      remove(key);
      return fallback;
    }
  }

  function set(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  const isValidCart = (v) =>
    Array.isArray(v) &&
    v.every(
      (i) =>
        i &&
        typeof i === "object" &&
        isNonEmptyStr(i.productId) &&
        Number.isInteger(i.quantity) &&
        i.quantity >= 1 &&
        i.quantity <= MAX_ITEM_QTY
    );

  const isValidWishlist = (v) => Array.isArray(v) && v.every(isNonEmptyStr);

  const isValidOrders = (v) =>
    Array.isArray(v) &&
    v.every(
      (o) =>
        o &&
        typeof o === "object" &&
        isNonEmptyStr(o.orderId) &&
        Array.isArray(o.items) &&
        typeof o.grandTotal === "number" &&
        Number.isFinite(o.grandTotal)
    );

  const isValidCustomer = (v) =>
    v === null || (typeof v === "object" && !Array.isArray(v) && typeof v.fullName === "string" && typeof v.email === "string");

  function getCart() {
    const raw = get(KEYS.CART, [], isValidCart);
    const catalog = global.CasaNest && global.CasaNest.Catalog;
    if (!catalog) return raw;
    const valid = raw.filter((item) => Boolean(catalog.getProductById(item.productId)));
    if (valid.length !== raw.length) set(KEYS.CART, valid);
    return valid;
  }

  function saveCart(cartItems) {
    if (!Array.isArray(cartItems)) return set(KEYS.CART, []);
    const sanitized = cartItems
      .filter((item) => item && isNonEmptyStr(item.productId))
      .map((item) => ({
        productId: item.productId.trim(),
        quantity: Math.min(MAX_ITEM_QTY, Math.max(1, parseInt(item.quantity, 10) || 1)),
        addedAt: item.addedAt || new Date().toISOString()
      }));
    return set(KEYS.CART, sanitized);
  }

  function getWishlist() {
    const raw = get(KEYS.WISHLIST, [], isValidWishlist);
    const catalog = global.CasaNest && global.CasaNest.Catalog;
    const unique = Array.from(new Set(raw.map((id) => id.trim())));
    const valid = catalog ? unique.filter((id) => Boolean(catalog.getProductById(id))) : unique;
    if (valid.length !== raw.length) set(KEYS.WISHLIST, valid);
    return valid;
  }

  function saveWishlist(ids) {
    const deduped = Array.isArray(ids)
      ? Array.from(new Set(ids.filter(isNonEmptyStr).map((id) => id.trim())))
      : [];
    return set(KEYS.WISHLIST, deduped);
  }

  function saveCustomer(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return false;
    const sanitized = {};
    CUSTOMER_FIELDS.forEach((k) => {
      sanitized[k] = String(obj[k] || "").trim();
    });
    return set(KEYS.CUSTOMER, sanitized);
  }

  global.CasaNest = global.CasaNest || {};
  global.CasaNest.Storage = Object.freeze({
    KEYS,
    MAX_ITEM_QTY,
    isAvailable,
    get,
    set,
    remove,
    getCart,
    saveCart,
    clearCart: () => remove(KEYS.CART),
    getWishlist,
    saveWishlist,
    getOrders: () => get(KEYS.ORDERS, [], isValidOrders),
    saveOrders: (orders) => set(KEYS.ORDERS, Array.isArray(orders) ? orders : []),
    getCustomer: () => get(KEYS.CUSTOMER, null, isValidCustomer),
    saveCustomer
  });
})(window);
