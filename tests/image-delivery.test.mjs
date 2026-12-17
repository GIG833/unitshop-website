import assert from "node:assert/strict";
import { test } from "node:test";
import { shouldOptimizeShopImage } from "../src/lib/image-delivery.ts";

test("optimizes only our per-asset same-origin image proxy paths", () => {
  assert.equal(shouldOptimizeShopImage("/api/product-image/product-32?path=%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fproduct-images%2Fa.webp"), true);
  assert.equal(shouldOptimizeShopImage("/api/product-image/promotion-7?path=%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fproduct-images%2Fpromotions%2Fa.png"), true);
  for (const url of ["https://example.com/a.png", "//example.com/a.png", "/images/hero.png", "/api/product-image/product-32", "/api/admin/orders", "/api/product-image/promotion-nope?path=x"]) {
    assert.equal(shouldOptimizeShopImage(url), false, url);
  }
});
