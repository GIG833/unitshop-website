import "server-only";
import { createClient } from "@supabase/supabase-js";
import { loadCatalog, loadProduct, type Product } from "./data";

function publicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function withPublicImage(product: Product): Product {
  if (!product.image_url) return product;
  const url = new URL(product.image_url);
  if (url.origin === new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin && url.pathname.startsWith("/storage/v1/object/public/")) {
    return { ...product, image_url: `/api/product-image/product-${product.id}?path=${encodeURIComponent(url.pathname)}` };
  }
  return product;
}
export async function publicCatalog() {
  const catalog = await loadCatalog(publicClient());
  return { ...catalog, products: catalog.products.map(withPublicImage) };
}
export async function publicProduct(id: string) {
  const product = await loadProduct(publicClient(), id);
  return product && withPublicImage(product);
}
