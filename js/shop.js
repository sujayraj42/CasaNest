/* ==========================================================================
   CasaNest — Shop Catalogue Page Controller (FR-02 to FR-06, FR-11)
   Loaded Order: products.js -> storage.js -> cart.js -> app.js -> shop.js
   ========================================================================== */
(function initShopController(global) {
  "use strict";

  const PRICE_LABELS = Object.freeze({
    "0-2500": "Under ₹2,500",
    "2500-6000": "₹2,500 – ₹6,000",
    "6000-12000": "₹6,000 – ₹12,000",
    "12000-999999": "Above ₹12,000"
  });

  const SORT_FNS = Object.freeze({
    featured: null,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    discount: (a, b) => b.discountPercent - a.discountPercent || a.price - b.price,
    rating: (a, b) => b.rating - a.rating || a.price - b.price
  });

  const DEFAULT_STATE = Object.freeze({
    search: "",
    category: "all",
    priceRange: "all",
    sort: "featured",
    wishlistOnly: false
  });

  const ShopController = {
    state: { ...DEFAULT_STATE },
    elements: {},

    init() {
      const root = document.getElementById("shop-root");
      if (!root) return;
      this.cacheElements();
      this.hydrateStateFromURL();
      this.renderCategoryPills();
      this.syncControlsWithState();
      this.bindEvents();
      this.renderCatalogue();
      root.dataset.shopState = "ready";
    },

    cacheElements() {
      const byId = (id) => document.getElementById(id);
      this.elements = {
        heading: byId("shop-page-heading"),
        eyebrow: byId("shop-page-eyebrow"),
        desc: byId("shop-page-desc"),
        breadcrumbCurrent: byId("shop-breadcrumb-current"),
        resultsCount: byId("shop-results-count"),
        searchInput: byId("shop-search"),
        priceSelect: byId("shop-price-select"),
        sortSelect: byId("shop-sort-select"),
        wishlistToggle: byId("shop-wishlist-toggle"),
        resetBtn: byId("shop-reset-btn"),
        categoryPills: byId("shop-category-pills"),
        activeFilters: byId("shop-active-filters"),
        grid: byId("shop-products-grid"),
        emptyState: byId("shop-empty-state"),
        emptyTitle: byId("shop-empty-title"),
        emptyDesc: byId("shop-empty-desc"),
        emptyResetBtn: byId("shop-empty-reset-btn")
      };
    },

    hydrateStateFromURL() {
      const utils = global.CasaNest && global.CasaNest.Utils;
      const catalog = global.CasaNest && global.CasaNest.Catalog;
      if (!utils || !catalog) return;

      const urlCat = utils.getQueryParam("category");
      this.state.category = urlCat && catalog.isValidCategorySlug(urlCat) ? urlCat : "all";

      const urlSort = utils.getQueryParam("sort");
      if (urlSort && Object.prototype.hasOwnProperty.call(SORT_FNS, urlSort)) {
        this.state.sort = urlSort;
      }

      const urlSearch = utils.getQueryParam("q");
      if (urlSearch && urlSearch.trim()) this.state.search = urlSearch.trim();
      if (utils.getQueryParam("wishlist") === "1") this.state.wishlistOnly = true;
    },

    renderCategoryPills() {
      const host = this.elements.categoryPills;
      const catalog = global.CasaNest && global.CasaNest.Catalog;
      const utils = global.CasaNest && global.CasaNest.Utils;
      if (!host || !catalog || !utils) return;

      const pillHTML = (slug, label, count) => {
        const isActive = this.state.category === slug;
        return `<button type="button" class="category-pill${isActive ? " is-active" : ""}" data-category-slug="${utils.escapeHTML(slug)}" aria-pressed="${isActive}">${utils.escapeHTML(label)} (${count})</button>`;
      };

      host.innerHTML =
        pillHTML("all", "All Decor", catalog.PRODUCTS.length) +
        catalog.CATEGORIES.map((cat) =>
          pillHTML(cat.slug, cat.name, catalog.getProductsByCategory(cat.slug).length)
        ).join("");
    },

    syncControlsWithState() {
      const { searchInput, priceSelect, sortSelect, wishlistToggle, categoryPills } = this.elements;
      if (searchInput) searchInput.value = this.state.search;
      if (priceSelect) priceSelect.value = this.state.priceRange;
      if (sortSelect) sortSelect.value = this.state.sort;

      if (wishlistToggle) {
        wishlistToggle.classList.toggle("is-active", this.state.wishlistOnly);
        wishlistToggle.setAttribute("aria-pressed", String(this.state.wishlistOnly));
        wishlistToggle.innerHTML = `<span aria-hidden="true">${this.state.wishlistOnly ? "&#9829;" : "&#9825;"}</span><span>Wishlist Only</span>`;
      }

      if (categoryPills) {
        categoryPills.querySelectorAll("[data-category-slug]").forEach((btn) => {
          const isActive = btn.getAttribute("data-category-slug") === this.state.category;
          btn.classList.toggle("is-active", isActive);
          btn.setAttribute("aria-pressed", String(isActive));
        });
      }
    },

    bindEvents() {
      const utils = global.CasaNest && global.CasaNest.Utils;
      const { searchInput, priceSelect, sortSelect, wishlistToggle, resetBtn, emptyResetBtn, categoryPills, activeFilters } = this.elements;

      if (searchInput && utils) {
        const applySearch = (val) => {
          const next = val.trim();
          if (this.state.search !== next) {
            this.state.search = next;
            this.renderCatalogue();
          }
        };
        const debouncedSearch = utils.debounce(applySearch, 200);
        searchInput.addEventListener("input", (e) => debouncedSearch(e.target.value));
        searchInput.addEventListener("search", (e) => applySearch(e.target.value));
      }

      if (categoryPills) {
        categoryPills.addEventListener("click", (e) => {
          const pill = e.target.closest("[data-category-slug]");
          if (!pill) return;
          this.state.category = pill.getAttribute("data-category-slug") || "all";
          this.syncControlsWithState();
          this.renderCatalogue();
        });
      }

      if (priceSelect) {
        priceSelect.addEventListener("change", (e) => {
          this.state.priceRange = e.target.value || "all";
          this.renderCatalogue();
        });
      }

      if (sortSelect) {
        sortSelect.addEventListener("change", (e) => {
          this.state.sort = e.target.value || "featured";
          this.renderCatalogue();
        });
      }

      if (wishlistToggle) {
        wishlistToggle.addEventListener("click", () => {
          this.state.wishlistOnly = !this.state.wishlistOnly;
          this.syncControlsWithState();
          this.renderCatalogue();
        });
      }

      const handleReset = () => {
        this.state = { ...DEFAULT_STATE };
        try {
          if (global.location.search) global.history.replaceState(null, "", global.location.pathname);
        } catch (_) {}
        this.syncControlsWithState();
        this.renderCatalogue();
      };

      if (resetBtn) resetBtn.addEventListener("click", handleReset);
      if (emptyResetBtn) emptyResetBtn.addEventListener("click", handleReset);

      if (activeFilters) {
        activeFilters.addEventListener("click", (e) => {
          const chipBtn = e.target.closest("[data-clear-filter]");
          if (!chipBtn) return;
          const key = chipBtn.getAttribute("data-clear-filter");
          if (key in DEFAULT_STATE) this.state[key] = DEFAULT_STATE[key];
          try {
            if (global.location.search) global.history.replaceState(null, "", global.location.pathname);
          } catch (_) {}
          this.syncControlsWithState();
          this.renderCatalogue();
        });
      }

      global.addEventListener("casanest:wishlist-updated", () => {
        if (this.state.wishlistOnly) this.renderCatalogue();
      });
    },

    getFilteredAndSortedProducts() {
      const catalog = global.CasaNest && global.CasaNest.Catalog;
      const wishlist = global.CasaNest && global.CasaNest.Wishlist;
      if (!catalog) return [];

      const query = this.state.search.trim().toLowerCase();
      const { category, priceRange, sort, wishlistOnly } = this.state;
      const wishlistSet = wishlistOnly && wishlist ? new Set(wishlist.getIds()) : null;

      let minPrice = 0;
      let maxPrice = Infinity;
      if (priceRange !== "all" && priceRange.includes("-")) {
        const [minS, maxS] = priceRange.split("-");
        minPrice = Number(minS) || 0;
        maxPrice = Number(maxS) || Infinity;
      }

      const filtered = catalog.PRODUCTS.filter((p) => {
        if (category !== "all" && p.categorySlug !== category) return false;
        if (p.price < minPrice || p.price > maxPrice) return false;
        if (wishlistSet && !wishlistSet.has(p.id)) return false;
        if (
          query &&
          !p.name.toLowerCase().includes(query) &&
          !p.category.toLowerCase().includes(query) &&
          !p.description.toLowerCase().includes(query)
        ) {
          return false;
        }
        return true;
      });

      const comparator = SORT_FNS[sort];
      return comparator ? [...filtered].sort(comparator) : [...filtered];
    },

    updateBannerHeading() {
      const catalog = global.CasaNest && global.CasaNest.Catalog;
      const { heading, eyebrow, desc, breadcrumbCurrent } = this.elements;
      if (!catalog) return;

      const setBanner = (eb, h, d, bc) => {
        if (eyebrow) eyebrow.textContent = eb;
        if (heading) heading.textContent = h;
        if (desc) desc.textContent = d;
        if (breadcrumbCurrent) breadcrumbCurrent.textContent = bc;
      };

      if (this.state.wishlistOnly && this.state.category === "all") {
        setBanner(
          "Personal Curation",
          "Saved Wishlist Items",
          "Your curated CasaNest favourites saved in Browser Local Storage.",
          "Wishlist"
        );
        return;
      }

      const cat = this.state.category !== "all" ? catalog.getCategoryBySlug(this.state.category) : null;
      if (cat) {
        setBanner(`Category · ${cat.priceBand}`, cat.name, cat.tagline, cat.name);
        return;
      }

      setBanner(
        "Complete Catalogue",
        "All Home Decor",
        "Browse 24 artisan-crafted pieces across Furniture, Lighting, Wall Art, Home Decor, Rugs and Carpets, and Decorative Accessories.",
        "Shop All Decor"
      );
    },

    renderActiveFilterChips() {
      const host = this.elements.activeFilters;
      const catalog = global.CasaNest && global.CasaNest.Catalog;
      const utils = global.CasaNest && global.CasaNest.Utils;
      if (!host || !catalog || !utils) return;

      const chips = [];
      if (this.state.category !== "all") {
        const cat = catalog.getCategoryBySlug(this.state.category);
        chips.push({ key: "category", label: `Category: ${cat ? cat.name : this.state.category}` });
      }
      if (this.state.priceRange !== "all" && PRICE_LABELS[this.state.priceRange]) {
        chips.push({ key: "priceRange", label: `Price: ${PRICE_LABELS[this.state.priceRange]}` });
      }
      if (this.state.search) chips.push({ key: "search", label: `Search: "${this.state.search}"` });
      if (this.state.wishlistOnly) chips.push({ key: "wishlistOnly", label: "Wishlist Saved Only" });

      host.innerHTML = chips
        .map(
          (c) => `<span class="filter-chip"><span>${utils.escapeHTML(c.label)}</span><button type="button" class="filter-chip__remove" data-clear-filter="${c.key}" aria-label="Remove ${utils.escapeHTML(c.label)} filter">&times;</button></span>`
        )
        .join("");
    },

    renderCatalogue() {
      const catalog = global.CasaNest && global.CasaNest.Catalog;
      const wishlist = global.CasaNest && global.CasaNest.Wishlist;
      const app = global.CasaNest && global.CasaNest.App;
      if (!catalog || !app) return;

      this.updateBannerHeading();
      this.renderActiveFilterChips();

      const results = this.getFilteredAndSortedProducts();
      if (this.elements.resultsCount) {
        this.elements.resultsCount.textContent = `Showing ${results.length} of ${catalog.PRODUCTS.length} products`;
      }

      const { grid, emptyState, emptyTitle, emptyDesc } = this.elements;
      if (!grid || !emptyState) return;

      if (!results.length) {
        grid.innerHTML = "";
        grid.hidden = true;
        emptyState.hidden = false;
        const emptyWishlist = this.state.wishlistOnly && wishlist && wishlist.getCount() === 0;
        if (emptyTitle) {
          emptyTitle.textContent = emptyWishlist ? "Your Wishlist Is Currently Empty" : "No Matching Products Found";
        }
        if (emptyDesc) {
          emptyDesc.textContent = emptyWishlist
            ? "Tap the heart icon on any product card to save your favourite furniture, lighting, and decor pieces here."
            : "We couldn't find any home decor items matching your current search or filter criteria. Try broadening your filters or resetting the catalogue.";
        }
        return;
      }

      emptyState.hidden = true;
      grid.hidden = false;
      grid.innerHTML = results
        .map((p) => app.renderProductCard(p, wishlist ? wishlist.has(p.id) : false))
        .join("");
    }
  };

  global.CasaNest = global.CasaNest || {};
  global.CasaNest.Shop = ShopController;

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body && document.body.dataset.page === "shop") ShopController.init();
  });
})(window);
