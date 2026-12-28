"use client";
import "./holiday-catalogue.css";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Brand } from "./brand";
import {
  filterProducts,
  type Catalog,
} from "@/features/catalog/data";
import { ProductCard } from "./product-card";
import { useCart } from "@/features/cart/use-cart";
import { PromotionBanners } from "./promotion-banners";
import { categoryPresentationIndex } from "@/features/catalog/category-presentation";
import { matchesCatalogueSearch } from "@/features/catalog/search";
import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
    </svg>
  );
}
export function Storefront({
  initialLocale = "en",
  showHoliday = false,
}: {
  initialLocale?: Locale;
  showHoliday?: boolean;
}) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const t = dictionaries[locale];
  const cart = useCart();
  const cartCount = cart.ready ? cart.entries.reduce((count, item) => count + item.quantity, 0) : 0;
  const telegram = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
  const [catalog, setCatalog] = useState<Catalog>({
    categories: [],
    products: [],
  });
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [request, setRequest] = useState(0);
  const { categories, products } = catalog;
  // This must be initialized before evaluating a non-empty category list.
  // The first render has zero categories, hiding a TDZ crash until API data arrives.
  const categoryIndex = categoryPresentationIndex;
  // Default to MiFi, then the first available category. No "All products" tab.
  // Stable sorting keeps the six catalogue tabs in a natural shopping order,
  // regardless of their database insert order.
  const orderedCategories = [...categories].sort((a, b) => {
    const aIndex = categoryIndex(a.name_en);
    const bIndex = categoryIndex(b.name_en);
    return (aIndex < 0 ? 999 : aIndex) - (bIndex < 0 ? 999 : bIndex) || a.id - b.id;
  });
  const selectedFilter = filter ?? orderedCategories[0]?.id ?? "all";
  const categoryName = (category: Catalog["categories"][number]) => {
    const index = categoryIndex(category.name_en);
    return index >= 0 ? t.categoryNames[index] : category.name_en;
  };
  const searchTerm = query.trim();
  const shown = filterProducts(products, searchTerm ? "all" : selectedFilter)
    .filter((product) => matchesCatalogueSearch(
      product,
      categories.find((category) => category.id === product.category_id)?.name_en,
      searchTerm,
    ));
  const pageCopy = locale === "my" ? {
    searchLabel: "ပစ္စည်းရှာဖွေရန်",
    searchHint: "MiFi၊ Router၊ WiFi Card အမည်ဖြင့် ရှာပါ",
    clear: "ရှာဖွေမှု ရှင်းရန်",
    serviceNote: "COD နဲ့ MMQR ဖြင့် မှာယူနိုင်ပါသည်",
    catalogueTitle: "ပစ္စည်းများ",
    count: "ခု တွေ့ရှိ",
  } : {
    searchLabel: "Find a product",
    searchHint: "Search MiFi, routers, WiFi cards...",
    clear: "Clear search",
    serviceNote: "Order with COD or MMQR",
    catalogueTitle: "Shop products",
    count: "results",
  };
  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const response = await fetch("/api/catalog", { cache: "no-store" });
        if (!response.ok) throw new Error("Catalog unavailable");
        const result: Catalog = await response.json();
        if (active) {
          setCatalog(result);
          setStatus("ready");
        }
      } catch {
        if (active) {
          setCatalog({ categories: [], products: [] });
          setStatus("error");
        }
      }
    }
    void initialize();
    return () => {
      active = false;
    };
  }, [request]);
  useEffect(() => {
    document.documentElement.lang = locale === "my" ? "my" : "en";
  }, [locale]);
  const closeMenu = () => setMenuOpen(false);
  return (
    <>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <header id="top" className="header storefront-header catalogue-header">
        <div className="container header-inner">
          <a href="#top" aria-label="UNITSHOP" onClick={closeMenu}>
            <Brand />
          </a>
          <nav aria-label={t.menu} className="desktop-nav">
            <a href="#top">{t.home}</a>
            <a href="#featured">{t.shop}</a>
            <a href="#about">{t.about}</a>
          </nav>
          <div className="header-actions">
            <Link className="cart-nav account-shortcut" href={`/my-orders?lang=${locale}`}>{locale === "my" ? "ကျွန်ုပ်၏ အော်ဒါများ" : "My Orders"}</Link>
            <Link className="cart-nav cart-shortcut" href={`/cart?lang=${locale}`} aria-label={t.cartTitle} aria-describedby={cartCount > 0 ? "storefront-cart-count-label" : undefined} title={t.cartTitle}>
              <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 4h2l2 11h12l2-8H6" />
                <circle cx="9" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              <span className="cart-shortcut-text">{t.cartTitle}</span>
              {cartCount > 0 && (
                <>
                  <span className="cart-count" aria-hidden="true">{cartCount > 99 ? "99+" : cartCount}</span>
                  <span className="sr-only" id="storefront-cart-count-label">{t.cartQuantity}: {cartCount}</span>
                </>
              )}
            </Link>
            <a className="header-chat" href="https://t.me/UnitShopMMBot" target="_blank" rel="noopener noreferrer">
              {locale === "my" ? "ဆိုင်ကိုမေးရန်" : "Chat with us"}
            </a>
            <div
              className="language-switch"
              role="group"
              aria-label={t.language}
            >
              <button
                lang="en"
                aria-pressed={locale === "en"}
                onClick={() => setLocale("en")}
              >
                EN<span className="sr-only"> English</span>
              </button>
              <button
                lang="my"
                aria-pressed={locale === "my"}
                onClick={() => setLocale("my")}
              >
                မြန်မာ
              </button>
            </div>
            <button
              className="menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span className="menu-label">{menuOpen ? t.close : t.menu}</span>
              <MenuIcon open={menuOpen} />
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="mobile-navigation"
            className="mobile-nav container"
            aria-label={t.menu}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setMenuOpen(false);
                document
                  .querySelector<HTMLButtonElement>(".menu-toggle")
                  ?.focus();
              }
            }}
          >
            <a onClick={closeMenu} href="#top">
              {t.home}
            </a>
            <a onClick={closeMenu} href="#featured">
              {t.shop}
            </a>
            <a onClick={closeMenu} href="#about">
              {t.about}
            </a>
            <Link href={`/my-orders?lang=${locale}`} onClick={closeMenu}>
              {locale === "my" ? "ကျွန်ုပ်၏ အော်ဒါများ" : "My Orders"}
            </Link>
            <Link href={`/cart?lang=${locale}`} onClick={closeMenu}>
              {t.cartTitle}
            </Link>
          </nav>
        )}
      </header>
      <main id="main" className={showHoliday ? "catalogue-home holiday-catalogue" : "catalogue-home"}>
        <section className="catalogue-intro container" aria-labelledby="hero-title">
          <div className="catalogue-intro-copy">
            <h1 id="hero-title">{showHoliday ? <span lang="en">Merry Christmas</span> : pageCopy.catalogueTitle}</h1>
            {showHoliday && <span className="holiday-ornaments" aria-hidden="true"><i /><i /></span>}
            <div className="catalogue-service-note">
              <span aria-hidden="true" className="catalogue-service-dot" />
              {pageCopy.serviceNote}
              <a href="https://m.me/unitshop409" className="shop-messenger" target="_blank" rel="noopener noreferrer">{locale === "my" ? "Messenger မှာ မေးရန်" : "Ask on Messenger"}</a>
            </div>
          </div>
          <div role="search">
            <div className="catalogue-search-field">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 5 5" />
              </svg>
              <input
                id="catalogue-search"
                aria-label={pageCopy.searchLabel}
                type="search"
                value={query}
                onChange={(event) => { setQuery(event.target.value); setFilter(null); }}
                placeholder={pageCopy.searchHint}
                autoComplete="off"
              />
              {query && (
                <button className="catalogue-search-clear" type="button" onClick={() => setQuery("")} aria-label={pageCopy.clear}>×</button>
              )}
            </div>
          </div>
        </section>

        <section id="featured" className="featured-section catalogue-products" aria-label={pageCopy.catalogueTitle}>
          <div className="container">
            {cart.storageError && <p className="cart-inline-warning" role="alert">{t.cartStorageError}</p>}
            <div className="filters catalogue-filters" role="group" aria-label={t.filter}>
              {orderedCategories.map((category) => (
                <button
                  key={category.id}
                  aria-pressed={!searchTerm && selectedFilter === category.id}
                  onClick={() => { setFilter(category.id); setQuery(""); }}
                >
                  {categoryName(category)}
                </button>
              ))}
            </div>
            {status === "ready" && (
              <p className="catalogue-results-label" role="status" aria-live="polite">
                {shown.length} {pageCopy.count}
              </p>
            )}
            <div aria-busy={status === "loading"}>
              {status === "loading" && <p className="catalog-state" role="status">{t.loading}</p>}
              {status === "error" && (
                <div className="catalog-state" role="alert">
                  <p>{t.loadError}</p>
                  <button className="button-primary" onClick={() => {
                    setStatus("loading");
                    setFilter(null);
                    setQuery("");
                    setRequest((value) => value + 1);
                  }}>{t.retry}</button>
                </div>
              )}
              {status === "ready" && (shown.length === 0 ? (
                <p className="catalog-state" role="status">{searchTerm ? t.empty : t.emptyCategory}</p>
              ) : (
                <div className="product-grid">
                  {shown.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      locale={locale}
                      noImage={t.noImage}
                      detailsLabel={t.productDetails}
                      category={(() => {
                        const category = categories.find((entry) => entry.id === product.category_id);
                        return category ? categoryName(category) : t.uncategorized;
                      })()}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Admin-managed campaign banner slots follow the first product catalogue.
            Shopping and filtering stay first; promotions remain editable from admin. */}
        <PromotionBanners locale={locale} />

        <section id="about" className="about-section container">
          <div>
            <p className="eyebrow">{t.aboutEyebrow}</p>
            <h2>{t.aboutTitle}</h2>
          </div>
          <p>{t.aboutBody}</p>
          <div className="shop-visit">
            <h3>{locale === "my" ? "ဆိုင်သို့ လာရောက်ရန်" : "Visit the shop"}</h3>
            <p>{locale === "my" ? "GIG Company၊ အမှတ် 7A၊ အောင်ဇေယျ ၈ လမ်း၊ သုဝဏ္ဏဈေးအနီး၊ သင်္ဃန်းကျွန်း၊ ရန်ကုန်။" : "GIG Company, No. 7A, Aung Zeya 8th Street, near Thuwunna Market, Thingangyun, Yangon."}</p>
            <p>{locale === "my" ? "ဆိုင်ဖွင့်ချိန် · နံနက် ၉:၃၀ မှ ညနေ ၅:၃၀" : "Shop hours · 9:30 am to 5:30 pm"}</p>
            <a className="text-link" href="https://www.google.com/maps/search/?api=1&query=16.8287080,96.2102567">{locale === "my" ? "မြေပုံ ကြည့်ရန်" : "View map"}</a>
          </div>
          <div className="shop-visit">
            <h3>{locale === "my" ? "အမေးများသော မေးခွန်းများ" : "Frequently asked questions"}</h3>
            <details><summary>{locale === "my" ? "ပစ္စည်း ဘယ်နှရက်အတွင်း ရောက်မလဲ။" : "How long does delivery take?"}</summary><p>{locale === "my" ? "ရန်ကုန်မြို့တွင်း ၂–၃ ရက်၊ နယ်သို့ ၂–၄ ရက်ခန့် ကြာပါတယ်။ အိမ်အရောက် ငွေချေစနစ် (COD) ရပါတယ်။" : "Allow 2–3 days in Yangon and 2–4 days elsewhere. Cash on delivery is available."}</p></details>
            <details><summary>{locale === "my" ? "အာမခံနဲ့ လဲလှယ်ပေးပုံကို သိချင်ပါတယ်။" : "How does warranty service work?"}</summary><p>{locale === "my" ? "အာမခံကာလအတွင်း အသုံးပြုသူကြောင့် မဟုတ်တဲ့ စက်ချို့ယွင်းမှုကို ပြင်ပေးပါတယ်။ ပြင်မရပါက လဲပေးပါတယ်။ ငွေပြန်အမ်းခြင်း မရှိပါ။ မော်ဒယ်အလိုက် အာမခံကာလကို ဆိုင်မှာ မေးမြန်းနိုင်ပါတယ်။" : "During the warranty period we repair eligible faults and replace the item if it cannot be repaired. Customer-caused damage is excluded. No refunds. Ask us about the warranty period for your model."}</p></details>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <a href="#top" aria-label="UNITSHOP">
                <Brand />
              </a>
              <p>{t.footer}</p>
            </div>
            <a className="text-link" href="#top">
              {t.back} ↑
            </a>
          </div>
          <section
            className="footer-contact"
            aria-labelledby="footer-contact-title"
          >
            <h2 id="footer-contact-title">{t.contactTitle}</h2>
            <dl className="footer-contact-grid">
              {telegram && /^[a-z0-9_]+bot$/i.test(telegram) && (
                <div>
                  <dt>Telegram</dt>
                  <dd><a href={`https://t.me/${telegram}`}>{locale === "my" ? "Telegram မှာ မေးရန်" : "Ask on Telegram"}</a></dd>
                </div>
              )}
              <div>
                <dt>{t.contactPhone}</dt>
                <dd>
                  <a href="tel:09780078055" dir="ltr">
                    09780078055
                  </a>
                </dd>
              </div>
              <div>
                <dt>Viber</dt>
                <dd>
                  <span dir="ltr">09780078055</span>
                </dd>
              </div>
              <div>
                <dt>Facebook</dt>
                <dd>
                  <a href="https://www.facebook.com/share/1K2GiDideu/?mibextid=wwXIfr">
                    {t.contactFacebook}
                  </a>
                </dd>
              </div>
            </dl>
          </section>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} UNITSHOP</span>
            <span>{t.footerNote}</span>
          </div>
        </div>
      </footer>
    </>
  );
}
