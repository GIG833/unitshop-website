/**
 * Use Next.js image optimization only for validated, same-origin public image
 * routes. External image URLs retain the existing unoptimized fallback, so no
 * arbitrary remote host is added to the image optimization allowlist.
 */
export function shouldOptimizeShopImage(source: string): boolean {
  return /^\/api\/product-image\/(?:product|promotion)-[1-9]\d*\?path=/.test(source);
}
