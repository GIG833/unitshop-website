"use client";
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

function Arrow() {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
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
  const [filter, setFilter] = useState<number | "all">("all");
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
  const selectedFilter = filter;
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
    kicker: "UNITSHOP · အွန်လိုင်းပစ္စည်းစာရင်း",
    title: "လိုအပ်တဲ့ နည်းပညာပစ္စည်းတွေကို အလွယ်တကူ ရှာဖွေပါ။",
    subtitle: "MiFi၊ Router၊ WiFi Card၊ CCTV နဲ့ Gadgets များကို ဈေးနှုန်းနဲ့တကွ တစ်နေရာတည်းမှာ ကြည့်ရှုဝယ်ယူနိုင်ပါပြီ။",
    searchLabel: "ပစ္စည်းရှာဖွေရန်",
    searchHint: "MiFi၊ Router၊ WiFi Card အမည်ဖြင့် ရှာပါ",
    searchButton: "ရလဒ်များ ကြည့်ရန်",
    clear: "ရှာဖွေမှု ရှင်းရန်",
    serviceNote: "COD နဲ့ MMQR ဖြင့် မှာယူနိုင်ပါသည်",
    seasonTag: "UNITSHOP · ပွဲတော်ရာသီ",
    seasonTitle: "Christmas 2026 & New Year 2027",
    seasonBody: "နှစ်သစ်အတွက် WiFi နဲ့ နေ့စဉ်သုံးနည်းပညာပစ္စည်းများကို ရှာဖွေကြည့်ရှုပါ။",
    seasonLink: "ပစ္စည်းများ ကြည့်ရန်",
    categoryLabel: "အမျိုးအစားအလိုက်",
    categoryTitle: "ပစ္စည်းအမျိုးအစားများ",
    categorySubtitle: "လိုချင်တဲ့ ပစ္စည်းကို တိုက်ရိုက်ရွေးချယ်နိုင်ပါတယ်။",
    itemCount: "မျိုး",
    catalogueLabel: "UNITSHOP CATALOGUE",
    catalogueTitle: "ပစ္စည်းအားလုံး",
    catalogueBody: "လက်ရှိတင်ထားတဲ့ ပစ္စည်းနဲ့ ဈေးနှုန်းများ",
    count: "ခု တွေ့ရှိ",
  } : {
    kicker: "UNITSHOP / ONLINE CATALOGUE",
    title: "Find the right tech for everyday life.",
    subtitle: "Shop portable WiFi, SIM routers, WiFi cards, CCTV and useful gadgets. Compare products and prices in one place.",
    searchLabel: "Find a product",
    searchHint: "Search MiFi, routers, WiFi cards...",
    searchButton: "View results",
    clear: "Clear search",
    serviceNote: "Order with COD or MMQR",
    seasonTag: "UNITSHOP / HOLIDAY EDITION",
    seasonTitle: "Christmas 2026 & New Year 2027",
    seasonBody: "Explore everyday essentials for the season, from portable WiFi to home tech.",
    seasonLink: "Explore products",
    categoryLabel: "BROWSE",
    categoryTitle: "Shop by category",
    categorySubtitle: "Jump straight to what you need.",
    itemCount: "items",
    catalogueLabel: "THE UNITSHOP CATALOGUE",
    catalogueTitle: "Explore products",
    catalogueBody: "Currently listed products and prices",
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
            <a href="#categories">{t.shop}</a>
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
            <div
              className="language-switch"
              role="group"
              aria-label={t.language}
            >
              <button
                lang="my"
                aria-pressed={locale === "my"}
                onClick={() => setLocale("my")}
              >
                မြန်မာ
              </button>
              <button
                lang="en"
                aria-pressed={locale === "en"}
                onClick={() => setLocale("en")}
              >
                EN<span className="sr-only"> English</span>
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
            <a onClick={closeMenu} href="#categories">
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
      <main id="main" className="catalogue-home">
        <section className="catalogue-intro container" aria-labelledby="hero-title">
          <div className="catalogue-intro-copy">
            <p className="catalogue-kicker">{pageCopy.kicker}</p>
            <h1 id="hero-title">{pageCopy.title}</h1>
            <p className="catalogue-intro-text">{pageCopy.subtitle}</p>
            <div className="catalogue-service-note">
              <span aria-hidden="true" className="catalogue-service-dot" />
              {pageCopy.serviceNote}
            </div>
          </div>
          <div className="catalogue-search-panel">
            <label htmlFor="catalogue-search">{pageCopy.searchLabel}</label>
            <div className="catalogue-search-field">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 5 5" />
              </svg>
              <input
                id="catalogue-search"
                type="search"
                value={query}
                onChange={(event) => { setQuery(event.target.value); setFilter("all"); }}
                placeholder={pageCopy.searchHint}
                autoComplete="off"
              />
              {query && (
                <button className="catalogue-search-clear" type="button" onClick={() => setQuery("")} aria-label={pageCopy.clear}>×</button>
              )}
            </div>
            <a className="catalogue-search-cta" href="#featured">
              {pageCopy.searchButton}
              <Arrow />
            </a>
          </div>
        </section>

        {showHoliday && (
          <section className="catalogue-season container" aria-label={pageCopy.seasonTitle}>
            <div className="catalogue-season-copy">
              <p>{pageCopy.seasonTag}</p>
              <h2>{pageCopy.seasonTitle}</h2>
              <span>{pageCopy.seasonBody}</span>
            </div>
            <a href="#featured" className="catalogue-season-link">
              {pageCopy.seasonLink}
              <Arrow />
            </a>
          </section>
        )}

        <section id="categories" className="catalogue-category-section container" aria-labelledby="category-title">
          <div className="catalogue-section-heading">
            <div>
              <p className="catalogue-kicker">{pageCopy.categoryLabel}</p>
              <h2 id="category-title">{pageCopy.categoryTitle}</h2>
            </div>
            <p>{pageCopy.categorySubtitle}</p>
          </div>
          <div className="catalogue-category-grid">
            {categories.map((category) => (
              <a
                href="#featured"
                className="catalogue-category-tile"
                key={category.id}
                onClick={() => { setQuery(""); setFilter(category.id); }}
                aria-label={categoryName(category)}
              >
                <span>{categoryName(category)}</span>
                <span className="catalogue-category-count">
                  {products.filter((product) => product.category_id === category.id).length} {pageCopy.itemCount}
                </span>
                <Arrow />
              </a>
            ))}
          </div>
        </section>

        {/* Up to six real, admin-managed banner slots. No fabricated promotions or images. */}
        <PromotionBanners locale={locale} />

        <section id="featured" className="featured-section catalogue-products" aria-labelledby="featured-title">
          <div className="container">
            <div className="catalogue-section-heading catalogue-products-heading">
              <div>
                <p className="catalogue-kicker">{pageCopy.catalogueLabel}</p>
                <h2 id="featured-title">{pageCopy.catalogueTitle}</h2>
              </div>
              <p>{pageCopy.catalogueBody}</p>
            </div>
            {cart.storageError && <p className="cart-inline-warning" role="alert">{t.cartStorageError}</p>}
            <div className="filters catalogue-filters" role="group" aria-label={t.filter}>
              <button aria-pressed={selectedFilter === "all"} onClick={() => { setFilter("all"); setQuery(""); }}>{t.all}</button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  aria-pressed={selectedFilter === category.id}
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
                    setFilter("all");
                    setQuery("");
                    setRequest((value) => value + 1);
                  }}>{t.retry}</button>
                </div>
              )}
              {status === "ready" && (shown.length === 0 ? (
                <p className="catalog-state" role="status">{searchTerm ? t.empty : selectedFilter === "all" ? t.empty : t.emptyCategory}</p>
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
        <section id="about" className="about-section container">
          <div>
            <p className="eyebrow">{t.aboutEyebrow}</p>
            <h2>{t.aboutTitle}</h2>
          </div>
          <p>{t.aboutBody}</p>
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
