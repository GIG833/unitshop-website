import type { Product } from "./data";

export function matchesCatalogueSearch(
  product: Pick<Product, "name_en" | "name_mm" | "description_en" | "description_mm">,
  categoryName: string | undefined,
  query: string,
): boolean {
  const term = query.trim().toLocaleLowerCase();
  if (!term) return true;
  return [product.name_en, product.name_mm, product.description_en,
    product.description_mm, categoryName].some((text) =>
    typeof text === "string" && text.toLocaleLowerCase().includes(term),
  );
}
