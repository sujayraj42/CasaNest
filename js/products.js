/* ==========================================================================
   CasaNest — Isolated 24-Product Catalogue Database & Query Helpers (FR-01)
   ========================================================================== */
(function initCatalog(global) {
  "use strict";

  const IMG = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;
  const calcDiscount = (orig, price) => (!orig || orig <= price ? 0 : Math.round(((orig - price) / orig) * 100));

  const CAT_DEFS = [
    ["Furniture", "furniture", "Sculpted teak, mango wood & cane silhouettes", "₹7,999 – ₹18,999", "1567538096630-e0c55bd6374c"],
    ["Lighting", "lighting", "Warm brass, woven rattan & ceramic luminance", "₹2,499 – ₹8,499", "1507473885765-e6ed057f782c"],
    ["Wall Art", "wall-art", "Botanical canvases, plaster textures & brass mirrors", "₹2,199 – ₹6,499", "1513519245088-0e12902e5a38"],
    ["Home Decor", "home-decor", "Stoneware vases, travertine accents & hand-carved wood", "₹1,299 – ₹3,499", "1612196808214-b8e1d6145a8c"],
    ["Rugs and Carpets", "rugs-and-carpets", "Hand-tufted wool, braided jute & cotton kilims", "₹3,299 – ₹11,499", "1600166898405-da9535204843"],
    ["Decorative Accessories", "decorative-accessories", "Bouclé cushions, waffle throws, bookends & planters", "₹1,199 – ₹2,799", "1584100936595-c0654b55a2e2"]
  ];

  const CATEGORIES = Object.freeze(
    CAT_DEFS.map(([name, slug, tagline, priceBand, photo]) =>
      Object.freeze({ name, slug, tagline, priceBand, image: IMG(photo) })
    )
  );
  const CAT_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

  const SKU_DEFS = [
    // Furniture
    ["CN-FUR-001", "Aurelia Mid-Century Teak Accent Chair", "furniture", "Solid teak frame lounge chair with breathable oatmeal linen cushioning.", 14999, 18999, "1567538096630-e0c55bd6374c", 4.8, "In Stock", true],
    ["CN-FUR-002", "Verve Solid Mango Wood Coffee Table", "furniture", "Low-profile organic coffee table with warm walnut polish and lower shelf.", 11499, 14499, "1533090481720-856c6e3c1fdc", 4.7, "In Stock", false],
    ["CN-FUR-003", "Sienna Cane-Back Dining Chair Set (2)", "furniture", "Handwoven natural rattan backrest paired with kiln-dried beechwood legs.", 12999, 16500, "1580480055273-228ff5388ef8", 4.9, "In Stock", true],
    ["CN-FUR-004", "Nordic Fluted Oak Entryway Console", "furniture", "Slim fluted-front oak console table with brushed brass pulls for hallways.", 16499, 21999, "1555041469-a586c61ea9bc", 4.6, "Low Stock", false],
    // Lighting
    ["CN-LIT-001", "Solstice Brushed Brass Arc Floor Lamp", "lighting", "Weighted white marble base with sweeping satin-brass arm and linen shade.", 7999, 10499, "1507473885765-e6ed057f782c", 4.9, "In Stock", true],
    ["CN-LIT-002", "Kora Handwoven Rattan Pendant Light", "lighting", "Artisan-braided dome pendant casting warm ambient patterns over dining tables.", 4299, 5499, "1513506003901-1e6a229e2d15", 4.7, "In Stock", false],
    ["CN-LIT-003", "Lumina Ribbed Ceramic Table Lamp", "lighting", "Matte cream stoneware bedside lamp topped with a pleated cotton drum shade.", 3499, 4499, "1540932239986-30128078f3c5", 4.6, "In Stock", false],
    ["CN-LIT-004", "Obsidian Minimalist Globe Wall Sconce", "lighting", "Matte charcoal fixture with frosted opal glass globe for warm hallway glow.", 2799, 3699, "1524484485831-a92ffc0de03f", 4.5, "In Stock", false],
    // Wall Art
    ["CN-WAL-001", "Botanical Arch Framed Canvas Duo", "wall-art", "Museum-grade cotton canvas prints in sage and terracotta with oak frames.", 3899, 4999, "1513519245088-0e12902e5a38", 4.8, "In Stock", true],
    ["CN-WAL-002", "Terracotta Horizon Textured Painting", "wall-art", "Hand-layered plaster relief abstract artwork celebrating earthy desert tones.", 5499, 7299, "1579783902614-a3fb3927b6a5", 4.9, "Low Stock", false],
    ["CN-WAL-003", "Helios Antique Brass Arch Wall Mirror", "wall-art", "Distortion-free beveled mirror framed in slim hand-burnished antique brass.", 6199, 7999, "1618220179428-22790b461013", 4.8, "In Stock", true],
    ["CN-WAL-004", "Minimalist Charcoal Line Art Triptych", "wall-art", "Set of three gallery-wrapped monochrome line drawings for modern living rooms.", 2699, 3499, "1582053433976-25c00369fc93", 4.6, "In Stock", false],
    // Home Decor
    ["CN-DEC-001", "Kanso Matte Stoneware Ceramic Vase Trio", "home-decor", "Three sculptural organic vases in chalk, sand, and olive matte glazes.", 2499, 3299, "1612196808214-b8e1d6145a8c", 4.9, "In Stock", true],
    ["CN-DEC-002", "Travertine Marble Pillar Candle Holders", "home-decor", "Pair of honed natural travertine holders showcasing unique stone veining.", 1899, 2499, "1603006905003-be475563bc59", 4.7, "In Stock", false],
    ["CN-DEC-003", "Hand-Carved Acacia Pedestal Bowl", "home-decor", "Sculptural centrepiece bowl turned from sustainably sourced acacia wood.", 1699, 2199, "1610701596007-11502861dcfa", 4.6, "In Stock", false],
    ["CN-DEC-004", "Amber Ribbed Glass Hurricane Lantern", "home-decor", "Mouth-blown fluted amber glass sleeve with blackened iron carry handle.", 2199, 2899, "1602874801007-bd458bb1b8b6", 4.8, "In Stock", false],
    // Rugs and Carpets
    ["CN-RUG-001", "Atlas Hand-Tufted Wool Area Rug (5×8 ft)", "rugs-and-carpets", "Plush New Zealand wool rug featuring subtle geometric ivory-and-charcoal lines.", 10999, 14999, "1600166898405-da9535204843", 4.9, "In Stock", true],
    ["CN-RUG-002", "Savannah Braided Natural Jute Round Rug", "rugs-and-carpets", "Reversible 5-foot circular jute rug adding organic warmth to reading nooks.", 4499, 5999, "1586023492125-27b2c045efd7", 4.7, "In Stock", false],
    ["CN-RUG-003", "Marrakech Vintage Diamond Hall Runner", "rugs-and-carpets", "Soft low-pile cotton-wool runner with hand-knotted tassels for corridors.", 3699, 4899, "1598928506311-c55ded91a20c", 4.6, "In Stock", false],
    ["CN-RUG-004", "Jaipur Flatweave Cotton Kilim Carpet", "rugs-and-carpets", "Handloom reversible kilim woven in muted terracotta, cream, and forest tones.", 5999, 7999, "1600585154340-be6161a56a0c", 4.8, "Low Stock", false],
    // Decorative Accessories
    ["CN-ACC-001", "Cloud Bouclé Textured Cushion Covers (2)", "decorative-accessories", "Tactile ivory bouclé cushion covers with concealed brass zipper closures.", 1599, 2199, "1584100936595-c0654b55a2e2", 4.8, "In Stock", false],
    ["CN-ACC-002", "Heirloom Waffle-Weave Cotton Throw", "decorative-accessories", "Pre-washed organic cotton sofa throw in warm terracotta with fringed edges.", 2299, 2999, "1540518614846-7eded433c457", 4.9, "In Stock", true],
    ["CN-ACC-003", "Verde Marble & Brass Arch Bookends", "decorative-accessories", "Heavyweight green-veined marble bookends inlaid with brushed brass trim.", 2499, 3199, "1505691938895-1758d7feb511", 4.7, "In Stock", false],
    ["CN-ACC-004", "Terra Ceramic Planter with Teak Stand", "decorative-accessories", "Matte terracotta indoor planter elevated on an interlocking solid wood stand.", 1999, 2599, "1485955900006-10f4d324d411", 4.8, "In Stock", false]
  ];

  const PRODUCTS = Object.freeze(
    SKU_DEFS.map(([id, name, categorySlug, description, price, originalPrice, photo, rating, stockStatus, featured]) =>
      Object.freeze({
        id,
        name,
        category: CAT_BY_SLUG.get(categorySlug).name,
        categorySlug,
        description,
        price,
        originalPrice,
        image: IMG(photo),
        rating,
        stockStatus,
        featured,
        discountPercent: calcDiscount(originalPrice, price)
      })
    )
  );

  const GALLERY_ANGLES = Object.freeze([
    Object.freeze({ key: "angle-45", label: "45° View" }),
    Object.freeze({ key: "front", label: "Front View" }),
    Object.freeze({ key: "side", label: "Side View" }),
    Object.freeze({ key: "back", label: "Back View" }),
    Object.freeze({ key: "top", label: "Top View" })
  ]);

  const FULL_ANGLES = Object.freeze(["front", "side", "back", "top", "angle-45"]);
  const PRODUCT_GALLERY_MAP = Object.freeze({
    "CN-FUR-001": FULL_ANGLES,
    "CN-FUR-002": FULL_ANGLES,
    "CN-FUR-003": FULL_ANGLES,
    "CN-FUR-004": FULL_ANGLES,
    "CN-LIT-001": FULL_ANGLES,
    "CN-LIT-002": FULL_ANGLES,
    "CN-LIT-003": FULL_ANGLES,
    "CN-LIT-004": FULL_ANGLES,
    "CN-WAL-001": FULL_ANGLES,
    "CN-WAL-002": FULL_ANGLES,
    "CN-WAL-003": FULL_ANGLES,
    "CN-WAL-004": FULL_ANGLES,
    "CN-DEC-001": FULL_ANGLES,
    "CN-DEC-002": FULL_ANGLES,
    "CN-DEC-003": FULL_ANGLES,
    "CN-DEC-004": FULL_ANGLES
  });

  const PRODUCT_MAP = new Map(PRODUCTS.map((p) => [p.id, p]));

  function getGalleryImages(productId) {
    const keys = PRODUCT_GALLERY_MAP[productId];
    if (!keys || !keys.length) return [];
    return GALLERY_ANGLES.filter((a) => keys.includes(a.key)).map((a) => ({
      key: a.key,
      label: a.label,
      src: `assets/images/products/${productId}/${a.key}.png`
    }));
  }

  global.CasaNest = global.CasaNest || {};
  global.CasaNest.Catalog = Object.freeze({
    PRODUCTS,
    CATEGORIES,
    GALLERY_ANGLES,
    getAllProducts: () => [...PRODUCTS],
    getProductById: (id) => (typeof id === "string" ? PRODUCT_MAP.get(id.trim()) || null : null),
    getProductsByCategory: (slug) => (!slug || slug === "all" ? [...PRODUCTS] : PRODUCTS.filter((p) => p.categorySlug === slug)),
    getFeaturedProducts: () => PRODUCTS.filter((p) => p.featured),
    getRelatedProducts(productId, limit = 4) {
      const target = this.getProductById(productId);
      return target ? PRODUCTS.filter((p) => p.categorySlug === target.categorySlug && p.id !== target.id).slice(0, limit) : [];
    },
    getGalleryImages,
    getPrimaryImage(productId) {
      const gallery = getGalleryImages(productId);
      if (gallery.length) {
        const front = gallery.find((img) => img.key === "front");
        return (front || gallery[0]).src;
      }
      const product = this.getProductById(productId);
      return product ? product.image : "";
    },
    getCategoryBySlug: (slug) => CAT_BY_SLUG.get(slug) || null,
    isValidCategorySlug: (slug) => typeof slug === "string" && CAT_BY_SLUG.has(slug)
  });
})(window);
