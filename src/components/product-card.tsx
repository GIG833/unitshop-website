"use client";
import { useState } from "react";
import Image from "next/image";
import { shouldOptimizeShopImage } from "@/lib/image-delivery";
import Link from "next/link";
import { AddToCart } from "./add-to-cart";
import {
  formatPrice,
  localizedText,
  type Product,
} from "@/features/catalog/data";
import type { Locale } from "@/lib/i18n/dictionaries";

export function ProductCard({
  product,
  category,
  locale,
  noImage,
  detailsLabel,
}: {
  product: Product;
  category: string;
  locale: Locale;
  noImage: string;
  detailsLabel: string;
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const name = localizedText(product.name_en, product.name_mm, locale);
  // The detail page retains the complete source description. On the catalogue
  // the preview is concise and cannot create extremely tall product cards.
  const description = localizedText(
    product.description_en,
    product.description_mm,
    locale,
  ).replace(/\s+/g, " ").trim();

  return (
    <article className="product-card">
      <Link
        className="product-card-link"
        href={`/products/${product.id}?lang=${locale}`}
        prefetch={false}
      >
        <div className="product-image">
          {product.image_url && failedImage !== product.image_url ? (
            // Serve a responsive, compressed thumbnail rather than the full-size upload.
            // The underlying image and its branding are not altered in storage.
            <Image
              src={product.image_url}
              alt={name}
              width={320}
              height={240}
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 280px"
              quality={75}
              unoptimized={!shouldOptimizeShopImage(product.image_url)}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setFailedImage(product.image_url)}
            />
          ) : (
            <span className="image-unavailable">{noImage}</span>
          )}
        </div>
        <div className="product-copy">
          <p className="product-category">{category}</p>
          <h3>{name}</h3>
          <p className="product-price">{formatPrice(product.price, locale)}</p>
          {description && <p className="product-card-summary">{description}</p>}
          <span className="product-card-cta">{detailsLabel}</span>
        </div>
      </Link>
      <AddToCart productId={product.id} locale={locale} variant="card" productName={name} />
    </article>
  );
}
