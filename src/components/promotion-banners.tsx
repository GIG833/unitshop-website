"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { shouldOptimizeShopImage } from "@/lib/image-delivery";
import type { Locale } from "@/lib/i18n/dictionaries";

type Promotion = {
  id: number;
  title_en: string;
  title_mm: string | null;
  body_en: string | null;
  body_mm: string | null;
  image_url: string | null;
};

export function PromotionBanners({ locale }: { locale: Locale }) {
  const [promotions, setPromotions] = useState<Promotion[]>([]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/promotions", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return; // A promotion outage must never break the shop.
        const payload: { promotions?: Promotion[] } = await response.json();
        if (active && Array.isArray(payload.promotions)) {
          setPromotions(payload.promotions.filter(
            (p) => p && Number.isSafeInteger(p.id) && typeof p.title_en === "string",
          ).slice(0, 6));
        }
      } catch { /* Keep the existing storefront usable without promotions. */ }
    }
    void load();
    return () => { active = false; controller.abort(); };
  }, []);

  if (promotions.length === 0) return null;
  const isMy = locale === "my";
  return (
    <section
      className="promotion-section container"
      aria-label={isMy ? "ပရိုမိုးရှင်းများ" : "Promotions"}
    >
      <div className="promotion-grid">
        {promotions.map((promotion) => {
          const title = (isMy ? promotion.title_mm?.trim() : null) || promotion.title_en;
          const body = (isMy ? promotion.body_mm?.trim() : null) || promotion.body_en;
          return (
            <article className="promotion-banner" key={promotion.id}>
              <div className="promotion-copy">
                <h3>{title}</h3>
                {body && <p className="promotion-body">{body}</p>}
                <p className="promotion-note">
                  {isMy
                    ? "လျှော့ဈေးကို ဆိုင်မှ အတည်ပြုပြီး နောက်ဆုံးဘောက်ချာတွင်သာ တွက်ချက်ပါမည်။ Website ဈေးနှုန်း မပြောင်းလဲပါ။"
                    : "Offer confirmed by the shop on the final invoice. Website checkout prices stay unchanged."}
                </p>
              </div>
              {promotion.image_url && (
                <div className="promotion-image-wrap">
                  {/* Preserve the uploaded artwork while serving responsive compressed bytes. */}
                  <Image
                    src={promotion.image_url}
                    alt=""
                    width={800}
                    height={500}
                    sizes="(max-width: 760px) 90vw, 40vw"
                    quality={70}
                    unoptimized={!shouldOptimizeShopImage(promotion.image_url)}
                    loading="lazy"
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
