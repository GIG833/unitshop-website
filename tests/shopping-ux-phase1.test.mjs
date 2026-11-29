import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { addItem } from "../src/features/cart/model.ts";
import { dictionaries } from "../src/lib/i18n/dictionaries.ts";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const card = read("../src/components/product-card.tsx");
const action = read("../src/components/add-to-cart.tsx");
const storefront = read("../src/components/storefront.tsx");
const detail = read("../src/components/product-details.tsx");
const styles = read("../src/app/globals.css");

test("quick add is a separate button outside the product-details link", () => {
  const closeDetailsLink = card.indexOf("</Link>");
  const add = card.indexOf('<AddToCart productId={product.id} locale={locale} variant="card" productName={name} />');
  assert.ok(closeDetailsLink > 0 && add > closeDetailsLink);
  assert.ok(card.includes("product-card-link"));
  assert.ok(card.includes("detailsLabel"));
  assert.ok(card.includes("src={product.image_url}"));
});
test("quick add reuses the existing public-product verification and cart store", () => {
  assert.ok(action.includes('loadPublicProduct(String(productId))'));
  assert.ok(action.includes('cart.add(product)'));
  assert.ok(action.includes("inFlight.current"));
  assert.ok(action.includes('status === "adding"'));
  assert.ok(action.includes('disabled={!cart.ready || status === "adding"}'));
  assert.ok(action.includes('variant = "detail"'));
  assert.ok(action.includes('variant === "card"'));
  assert.ok(action.includes("productName ?"));
  assert.ok(!action.includes("service_role"));
  assert.deepEqual(addItem([], {id: 42, is_active: true}), [{productId:42, quantity:1}]);
  assert.throws(() => addItem([], {id:42, is_active:false}));
});
test("product cards use large taps while preserving original product photography", () => {
  assert.match(styles, /\.quick-add-button\s*\{[^}]*min-height:\s*48px/s);
  assert.match(styles, /\.product-card\s*\{[^}]*flex-direction:\s*column/s);
  assert.match(styles, /\.product-card \.product-image img\s*\{[^}]*object-fit:\s*contain/s);
  assert.match(styles, /\.quick-cart-actions\s*\{[^}]*margin:\s*0 12px 12px/s);
  assert.ok(!card.includes("onClick={(event) => event.preventDefault()"));
});
test("header cart counter follows the same cart snapshot as product buttons", () => {
  assert.match(storefront, /const cart = useCart\(\);/);
  assert.match(storefront, /cart\.entries\.reduce\(\(count, item\) => count \+ item\.quantity, 0\)/);
  assert.match(storefront, /cartCount > 0/);
  assert.match(storefront, /className="cart-count"/);
  assert.match(styles, /\.storefront-header \.cart-count\s*\{/);
});
test("detail page retains its verified add and provides an accessible mobile sticky toolbar", () => {
  assert.ok(detail.includes("<AddToCart"));
  assert.match(styles, /@media \(max-width: 700px\)\s*\{[\s\S]*?\.detail-copy \.cart-actions\s*\{[^}]*position:\s*fixed/s);
  assert.match(styles, /\.detail-copy \.cart-actions \.button-primary\s*\{[^}]*min-height:\s*52px/s);
  for (const locale of ["en", "my"]) {
    assert.ok(dictionaries[locale].cartAdded.length > 0);
    assert.ok(dictionaries[locale].cartChecking.length > 0);
    assert.ok(dictionaries[locale].cartUnavailable.length > 0);
  }
});

test("storage failures surface once above the catalogue rather than 40 times in product cards", () => {
  assert.match(storefront, /cart\.storageError && <p className="cart-inline-warning"/);
  assert.match(action, /cart\.storageError && !isCard/);
  assert.match(styles, /\.cart-inline-warning\s*\{/);
});
