# Gamma Presentation Prompt — CasaNest

Paste the prompt below into [Gamma](https://gamma.app) → **Create new → Generate** to produce a presentation deck for the project.

---

Create a 12–13 slide professional project presentation titled **"CasaNest — Home Decor E-Commerce Website"** with the tagline *"Thoughtful Living, Beautiful Spaces."*

**Visual style:** Warm, minimal, editorial interior-design look. Palette: cream `#F5F1EA`, charcoal `#1F2421`, terracotta `#B85D3B`, brass `#C9A45C`, sage `#4F6D5A`. Serif headings (Playfair Display / Georgia), clean sans-serif body (DM Sans / Segoe UI). Use generous whitespace, rounded cards, and browser-frame mockups for screenshots.

**Slides:**
1. **Title** — CasaNest, tagline, "HTML5 · CSS3 · Vanilla JavaScript · Local Storage", 6 pages / 24 products / 41 automated checks passed.
2. **Project Overview & Objectives** — client-side home decor store with zero backend; objectives: curated storefront, discovery & inspection, local persistence, accessible responsive UX.
3. **Problem Statement** — static mockups lack interactivity/state; framework apps fail over `file://`; CasaNest proves a full stateful store with native web tech only.
4. **Key Features (6 pages)** — Home (hero, categories, featured, guide table, newsletter), Shop (search, filters, 5 sorts, wishlist), Product (5-angle gallery, spec table, quantity), Cart (₹4,999 free-shipping bar, ₹299 shipping), Checkout (validated form, order ID), Orders (history ledger).
5. **Technologies Used** — HTML5 (semantic tags, forms, tables, lists), CSS3 (custom properties, Flexbox, Grid, 3 breakpoints), Vanilla JS ES6+ (8 modules), Local Storage (4 JSON keys with corruption recovery). No React, Bootstrap, jQuery, or backend.
6. **Rubric Compliance** — table mapping: HTML5 structure, CSS3 layouts, JavaScript & 2–3+ pages (6 delivered), Form Validation, Local Storage, Navigation.
7. **Architecture & Working** — script pipeline `products.js → storage.js → cart.js → app.js → page controller`; storage keys `casanest_cart`, `casanest_wishlist`, `casanest_orders`, `casanest_customer`; user flow Discover → Inspect → Add to Cart → Review → Checkout → Confirm.
8–13. **Webpage Showcase** — one slide each for Home, Shop, Product Details, Cart, Checkout, and Order History, with a screenshot placeholder and 4 bullet highlights per page.
14. **Conclusion & Future Scope** — demo-only disclaimer, localStorage limits; roadmap: complete studio images, backend + auth, UPI/Razorpay payments, 360°/AR preview.

Keep text concise (max ~40 words per slide body), use icons for features, and end with a "Thank You" closing card.
