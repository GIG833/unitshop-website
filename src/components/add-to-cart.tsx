"use client";

import "./product-chat.css";
import Link from "next/link";
import { useRef, useState } from "react";
import { loadPublicProduct } from "@/features/catalog/public-client";
import { useCart } from "@/features/cart/use-cart";
import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";

type AddStatus = "idle" | "adding" | "added" | "unavailable" | "error" | "limit";

export function AddToCart({
  productId,
  locale,
  variant = "detail",
  productName,
}: {
  productId: number;
  locale: Locale;
  variant?: "detail" | "card";
  productName?: string;
}) {
  const cart = useCart();
  const [status, setStatus] = useState<AddStatus>("idle");
  // Guard against double taps before React has committed the loading state.
  const inFlight = useRef(false);
  const t = dictionaries[locale];
  const isCard = variant === "card";

  async function add() {
    if (inFlight.current || !cart.ready) return;
    inFlight.current = true;
    setStatus("adding");
    try {
      // Always verify against the current public catalogue. Stale cards must not
      // add products that have since been deactivated.
      const product = await loadPublicProduct(String(productId));
      if (!product) {
        setStatus("unavailable");
        return;
      }
      try {
        cart.add(product);
      } catch {
        setStatus("limit");
        return;
      }
      setStatus("added");
    } catch {
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }

  const feedback =
    status === "added"
      ? t.cartAdded
      : status === "error"
        ? t.cartError
        : status === "unavailable"
          ? t.cartUnavailable
          : status === "limit"
            ? t.cartLimit
            : "";

  return (
    <div className={isCard ? "quick-cart-actions" : "cart-actions"}>
      <button
        type="button"
        className={isCard ? "quick-add-button" : "button-primary"}
        disabled={!cart.ready || status === "adding"}
        onClick={() => void add()}
        aria-label={isCard && productName ? `${t.addToCart}: ${productName}` : t.addToCart}
      >
        {status === "adding" ? t.cartChecking : t.addToCart}
      </button>
      <a
        className="product-chat-link"
        href="https://t.me/UnitShopMMBot"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={locale === "my" ? "Telegram မှ ဆိုင်ကို မေးရန်" : "Chat with us on Telegram"}
      >
        {locale === "my" ? "ဆိုင်ကိုမေးရန်" : "Chat with us"}
      </a>
      {!isCard && (
        <Link className="text-link" href={`/cart?lang=${locale}`}>
          {t.viewCart}
        </Link>
      )}
      <p
        className={isCard ? "quick-cart-feedback" : "cart-feedback"}
        role={status === "error" || status === "unavailable" || status === "limit" ? "alert" : "status"}
        aria-live="polite"
      >
        {feedback}
      </p>
      {cart.storageError && !isCard && <p className="cart-storage-warning" role="alert">{t.cartStorageError}</p>}
    </div>
  );
}
