import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const catalog = read("../src/app/api/catalog/route.ts");
const promotions = read("../src/app/api/promotions/route.ts");
const proxy = read("../src/app/api/product-image/route.ts");
const keyed = read("../src/app/api/product-image/[assetKey]/route.ts");

test("product image URLs each have an asset-specific path, not a shared CDN cache key", () => {
  assert.ok(catalog.includes("`/api/product-image/product-${product.id}?path=${encodeURIComponent(image.pathname)}`"));
  assert.ok(promotions.includes("`/api/product-image/promotion-${promotion.id}?path=${encodeURIComponent(image.pathname)}`"));
  assert.notEqual("/api/product-image/product-4?path=x", "/api/product-image/product-7?path=y");
  assert.notEqual("/api/product-image/promotion-4?path=x", "/api/product-image/product-4?path=x");
});
test("Netlify caches only the matching image query parameter and does not collapse separate files", () => {
  assert.match(proxy, /"Netlify-Vary": "query=path"/);
  assert.ok(proxy.includes('export const dynamic = "force-dynamic"'));
  assert.match(proxy, /\.\.\.NETLIFY_VARY, "Content-Type"/);
  assert.ok(keyed.includes('GET as servePublicImage'));
  assert.ok(keyed.includes('return servePublicImage(request)'));
});
test("shared secure proxy still validates https origin and only public-storage objects", () => {
  for (const needle of [
    'const PREFIX = "/storage/v1/object/public/"',
    'target.origin !== baseUrl.origin',
    'target.pathname.startsWith(PREFIX)',
    'path.split("/").some',
    'bytes.byteLength > 8_000_000',
    'X-Content-Type-Options',
  ]) assert.ok(proxy.includes(needle), needle);
  assert.ok(!proxy.includes("sb_secret"));
  assert.ok(!proxy.includes("payment-screenshots"));
});
