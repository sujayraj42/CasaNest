# CasaNest — Home Decor E-Commerce Website

> **Tagline:** *Thoughtful Living, Beautiful Spaces.*

CasaNest is a client-side home decor e-commerce web application built strictly with native web standards (**HTML5**, **CSS3**, **Vanilla JavaScript ES6+**, and **Browser Local Storage**). It runs directly in any modern browser via `file://` with zero backend servers, zero external frameworks, and zero build tools.

---

## Core Features & Rubric Coverage

- **HTML5 Semantic Architecture:** Structured with `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<figure>`, and `<footer>`, including interactive `<form>` elements, static and dynamic `<table>` views (`index.html#atelier-guide` and `product.html` spec table), and `<ul>`/`<li>` lists.
- **CSS3 Design System (`css/style.css`, `css/responsive.css`):** Custom Properties (`:root` tokens), Flexbox and CSS Grid layouts, responsive breakpoints (`1023px`, `767px`, `479px`), and `prefers-reduced-motion` accessibility rules.
- **6 Functional Pages & Modular ES6+ JavaScript:**
  1. **`index.html` (`js/app.js`):** Editorial Hero, 6-card Shop by Category grid, dynamic 8-SKU Featured grid, 3-tile Trending bento, Catalogue & Delivery Guide `<table>` + `<ul>`, Testimonials, and validated Newsletter `<form>`.
  2. **`shop.html` (`js/shop.js`):** Real-time debounced search, category filter pills, INR price range filter, 5-mode sorting, wishlist-only toggle, removable filter chips, and clean URL query sync.
  3. **`product.html` (`js/product.js`):** Dynamic `?id=` routing, 5-angle studio image gallery (`Front`, `45° View`, `Side`, `Back`, `Top`), semantic `<table class="spec-table">`, `1–10` quantity stepper, discount savings badge, and 4 related SKUs.
  4. **`cart.html` (`js/cart.js`):** Per-item `1–10` quantity steppers, item removal, accessible ARIA free-shipping progress bar (`₹4,999` threshold; `₹299` standard shipping below), and sticky INR Order Summary.
  5. **`checkout.html` (`js/checkout.js`):** Client-side validation for Full Name, Email, 10-digit Indian mobile (`^[6-9]\d{9}$`), Street Address, City, State, 6-digit Indian PIN (`^[1-9][0-9]{5}$`), and demo payment radio, plus profile pre-fill and `CN-YYYYMMDD-XXXX` Order ID generation.
  6. **`orders.html` (`js/orders.js`):** Verified order confirmation banner and persistent chronological Order History ledger.
- **Browser Local Storage (`js/storage.js`):** Safe JSON serialization, schema validation, automatic corruption recovery, and cross-tab `storage` synchronization across `casanest_cart`, `casanest_wishlist`, `casanest_orders`, and `casanest_customer`.

---

## Quick Start (Zero Build Step)

1. Extract or open the `CasaNest` folder.
2. Double-click **`index.html`** to open directly via `file://` in Chrome, Edge, Firefox, or Safari.
3. *(Optional)* Open in VS Code and launch **Live Server** on `index.html`.

---

## Project Structure

```text
CasaNest/
├── index.html                  # Homepage (Hero, Categories, Featured, Guide Table, Newsletter)
├── shop.html                   # 24-SKU Catalogue (Search, Category/Price Filters, 5-Mode Sort)
├── product.html                # Product Details (?id=...), 5-Angle Gallery & Spec Table
├── cart.html                   # Shopping Cart (1–10 Steppers, Free-Shipping Bar, Totals)
├── checkout.html               # Validated Demo Checkout Form & Order Placement
├── orders.html                 # Order History Ledger
├── css/
│   ├── style.css               # Design tokens (:root), Flexbox/Grid layouts & components
│   └── responsive.css          # Tablet (<1024px), Mobile (<768px) & Small Mobile (<480px)
├── js/
│   ├── products.js             # 24-SKU catalogue & gallery map (CasaNest.Catalog)
│   ├── storage.js              # Local Storage JSON CRUD & auto-recovery (CasaNest.Storage)
│   ├── cart.js                 # Cart & Wishlist state/pricing + cart page controller
│   ├── app.js                  # Shared header, mobile drawer, footer, badges & toasts
│   ├── shop.js                 # Shop search, filter & sort controller
│   ├── product.js              # Product detail, gallery & spec table controller
│   ├── checkout.js             # Form validation & order ID generator
│   └── orders.js               # Order confirmation & history controller
├── assets/
│   ├── icons/logo-emblem.svg   # Brand emblem & favicon
│   └── images/
│       ├── *.svg               # Hero, category & fallback artwork
│       └── products/<SKU>/     # Studio renders (front, side, back, top, angle-45)
├── docs/                       # Project deliverables
│   ├── CasaNest_Project_Report.pdf
│   ├── CasaNest_Project_Report.docx
│   ├── CasaNest_Project_Presentation.pptx
│   └── CasaNest_Website_Development_Plan.pdf
├── prompts/                    # AI prompts used during the project
│   ├── product-image-prompts.md
│   ├── CasaNest_Product_Image_Prompts.pdf
│   └── gamma-presentation-prompt.md
├── .nojekyll                   # Serve as plain static site on GitHub Pages
└── README.md
```

---

## Deploy on GitHub Pages

1. Push this folder to a **public** GitHub repository.
2. Go to **Settings → Pages → Build and deployment**, choose branch **`main`** and folder **`/ (root)`**, then **Save**.
3. The site goes live at `https://<username>.github.io/<repo-name>/`.

---

## Deterministic Deferred Script Pipeline

Every HTML page loads ordered `<script defer>` tags attached to `window.CasaNest` for `file://` compatibility without ES Module CORS errors:

| Page | Deferred Script Load Order |
| :--- | :--- |
| `index.html`, `cart.html` | `products.js` → `storage.js` → `cart.js` → `app.js` |
| `shop.html` | `products.js` → `storage.js` → `cart.js` → `app.js` → `shop.js` |
| `product.html` | `products.js` → `storage.js` → `cart.js` → `app.js` → `product.js` |
| `checkout.html` | `products.js` → `storage.js` → `cart.js` → `app.js` → `checkout.js` |
| `orders.html` | `products.js` → `storage.js` → `cart.js` → `app.js` → `orders.js` |

---

## Academic Disclaimer

CasaNest is a client-side academic demonstration project. No real financial transactions or backend server requests are processed; enter fictional or test customer details during checkout demonstrations.
