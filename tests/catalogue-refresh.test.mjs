import assert from "node:assert/strict";
import { test } from "node:test";
import { isHolidaySeason } from "../src/features/storefront/holiday-season.ts";
import { matchesCatalogueSearch } from "../src/features/catalog/search.ts";

test("the 2026/27 holiday treatment expires automatically", () => {
  assert.equal(isHolidaySeason(new Date("2026-12-19T23:59:59Z")), false);
  assert.equal(isHolidaySeason(new Date("2026-12-24T00:00:00Z")), true);
  assert.equal(isHolidaySeason(new Date("2027-01-01T12:00:00Z")), true);
  assert.equal(isHolidaySeason(new Date("2027-01-08T00:00:00Z")), false);
  assert.equal(isHolidaySeason(new Date("2027-12-24T00:00:00Z")), false);
});

test("catalogue search works across English, Myanmar and category names", () => {
  const product = {
    name_en: "Portable WiFi MiFi",
    name_mm: "ပေါ့ပါးသော WiFi",
    description_en: "LTE router",
    description_mm: "ဆင်းမ်ကတ် အသုံးပြုနိုင်",
  };
  assert.equal(matchesCatalogueSearch(product, "Routers", "mifi"), true);
  assert.equal(matchesCatalogueSearch(product, "Routers", "  LTE  "), true);
  assert.equal(matchesCatalogueSearch(product, "Routers", "ROUTERS"), true);
  assert.equal(matchesCatalogueSearch(product, "Routers", "ဆင်းမ်ကတ်"), true);
  assert.equal(matchesCatalogueSearch(product, "Routers", "camera"), false);
  assert.equal(matchesCatalogueSearch(product, "Routers", "  "), true);
});
