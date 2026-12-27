import { notFound, redirect } from "next/navigation";
import { getCigaretteSnapshot, toPublicCigaretteState } from "../../lib/cigaretteFeed";
import type { Metadata } from "next";
import fs from "fs";
import path from "path";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import SixRedLeafTopBanner from "../../components/SixRedLeafTopBanner";
import CategoryCoreBanners from "../../components/CategoryCoreBanners";
import Footer from "../../components/Footer";
import SafeImage from "../../components/SafeImage";
import {
  getCategoryFromSlug,
  CATEGORY_CONFIG,
  type ItemProduct,
} from "../../lib/products";
import styles from "./items.module.css";
import { getCategoryGuideGroups } from "../../lib/guideRegistry";
import guideStyles from "../../guides/[slug]/guide.module.css";
import { buildCategoryCollectionJsonLd } from "../../lib/categoryStructuredData";
import seoContent from "../../lib/seoContent.generated.json";
import { liveItemsByCategory } from "../../lib/liveMenu";

// Read the live menu feed on every request (never a build-time snapshot).
export const dynamic = "force-dynamic";

/* ── Generate all category pages ── */
export function generateStaticParams() {
  return Object.values(CATEGORY_CONFIG).map((c) => ({ category: c.slug }));
}

/* ── SEO ── */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: catSlug } = await params;
  if (catSlug === "cigarettes" && !toPublicCigaretteState(await getCigaretteSnapshot()).web) redirect("/items/vapes");
  const catInfo = getCategoryFromSlug(catSlug);
  if (!catInfo) return {};
  const items = (await liveItemsByCategory(catInfo.key));

  return {
    title: catInfo.config.seoTitle || `${catInfo.config.name} — ${items.length} Products`,
    description: catInfo.config.seoIntro || `Shop ${items.length} ${catInfo.config.name.toLowerCase()} at OCONNOR SMOKE.`,
    alternates: {
      canonical: `https://www.oconnorsmokecannabis.com/items/${catSlug}`,
    },
  };
}

export default async function ItemsCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: catSlug } = await params;
  if (catSlug === "cigarettes" && !toPublicCigaretteState(await getCigaretteSnapshot()).web) redirect("/items/vapes");
  const catInfo = getCategoryFromSlug(catSlug);
  if (!catInfo) notFound();

  /* Pre-Rolls also shows accessories (ADD ONS) */
  let items = (await liveItemsByCategory(catInfo.key));
  if (catInfo.key === "PREROLLS") {
    const accessories = (await liveItemsByCategory("ADD ONS"));
    const existingIds = new Set(items.map(i => i.sku));
    const uniqueAccessories = accessories.filter(a => !existingIds.has(a.sku));
    items = [...items, ...uniqueAccessories];
  }
  const { config } = catInfo;
  const coreKind = catSlug === "cigarettes" ? "cigarettes" : (catSlug === "vapes" || catSlug === "vape-disposables") ? "vapes" : null;
  const guideGroups = getCategoryGuideGroups(`/items/${config.slug}`);
  const seoKey = config.name.toLowerCase().includes("thc") ? "vape-disposables" : config.name.toLowerCase().includes("nic") ? "vapes" : catSlug;
  const seoCopy = seoContent.categories[seoKey as keyof typeof seoContent.categories];
  const categoryLinkHrefs = [`/items/${catSlug}`, "/weed-dispensary-east-york", "/exotic", "/premium"];

  // Check if banner file exists in the public folder
  const bannerExists = config.banner
    ? fs.existsSync(path.join(process.cwd(), "public", config.banner))
    : false;
  const categoryJsonLd = buildCategoryCollectionJsonLd({ canonicalPath: `/items/${catSlug}`, name: config.seoTitle || config.name, description: seoCopy?.paragraphs.join(" ") || config.seoDescription || config.seoIntro, items });

  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryJsonLd) }} />
    <main className={styles.main}>
      <Navbar />
      {coreKind && <SixRedLeafTopBanner />}
      {coreKind && <CategoryCoreBanners kind={coreKind} storeName="O'Connor Smoke Cannabis" weedHref="/exotic" vapeHref="/items/vapes" cigaretteHref="/items/cigarettes" />}

      {/* Hero Banner */}
      <section style={{ width: "100%", overflow: "hidden", marginTop: "92px", marginBottom: "24px" }}>
        {!coreKind && <SixRedLeafTopBanner />}
        {config.banner && bannerExists && !coreKind ? (
          <img
            src={config.banner}
            alt={config.name}
            style={{ width: "100%", height: "auto", display: "block", objectFit: "contain" }}
          />
        ) : (
          <div className={styles.heroContent} style={{ background: config.color, padding: "60px 24px", textAlign: "center" }}>
            <span className={styles.heroIcon}>{config.icon}</span>
            <h1 className={styles.heroTitle}>
              <span style={{ color: "#fff" }}>{config.name}</span>
            </h1>
            <p className={styles.heroSub} style={{ color: "rgba(255,255,255,0.8)" }}>{items.length} products available</p>
          </div>
        )}
      </section>

      {/* Product Grid */}
      <section className={styles.products}>
        <div className={styles.container}>
          {items.length > 0 ? (
            <div className={styles.grid}>
              {items.map((item) => (
                <ItemCard key={item.sku} item={item} catColor={config.color} />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>🌱</span>
              <h3>Coming Soon</h3>
              <p>We&apos;re stocking this category. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {guideGroups.map((group) => group.guides.length > 0 && <section key={group.label} className={`${styles.container} ${guideStyles.guideStrip}`} aria-label={group.label}><h2>{group.label}</h2><div className={guideStyles.guideLinks}>{group.guides.map((guide) => <Link key={guide.slug} href={`/guides/${guide.slug}`}>{guide.name}</Link>)}</div></section>)}

      {/* SEO Content */}
      <section className={styles.seoSection}>
        <div className={styles.container}>
          <h2 className={styles.seoTitle}>{seoCopy?.heading || config.seoTitle}</h2>
          {seoCopy ? seoCopy.paragraphs.map((paragraph) => (
            <p key={paragraph} className={styles.seoBody}>{paragraph}</p>
          )) : <p className={styles.seoBody}>{config.seoDescription}</p>}
          {seoCopy?.links.length ? (
            <p className={styles.seoBody}>
              {seoCopy.links.map((label, index) => (
                <span key={label}>{index ? " · " : ""}<Link href={categoryLinkHrefs[index] || "/weed-dispensary-east-york"}>{label}</Link></span>
              ))}
            </p>
          ) : null}

          {/* FAQ */}
          {config.faqs.length > 0 && (
            <div className={styles.faqBlock}>
              <h3 className={styles.faqTitle}>Frequently Asked Questions</h3>
              {config.faqs.map((faq, i) => (
                <details key={i} className={styles.faqItem}>
                  <summary className={styles.faqQuestion}>{faq.q}</summary>
                  <p className={styles.faqAnswer}>{faq.a}</p>
                </details>
              ))}
            </div>
          )}

          {/* Visit CTA */}
          <div className={styles.visitCta}>
            <h3 className={styles.visitTitle}>Visit OCONNOR SMOKE</h3>
            <p className={styles.visitText}>
              132 O'Connor Dr Unit B, East York, ON M4J 2S4 · Open 24 hours
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
    </>
  );
}

function ItemCard({ item, catColor }: { item: ItemProduct; catColor: string }) {
  return (
    <Link href={`/item/${item.slug}`} className={styles.card} style={{ "--cat-color": catColor } as React.CSSProperties}>
      <div className={styles.cardMedia}>
        {item.image ? (
          <SafeImage src={item.image} alt={item.name} loading="lazy" className={styles.cardImg} />
        ) : (
          <div className={styles.cardPlaceholder}>
            {item.name[0]}
          </div>
        )}
        <div className={styles.cardBadges}>
          {item.thc && <span className={styles.badgeThc}>{item.thc}</span>}
          {item.mg && <span className={styles.badgeMg}>{item.mg}</span>}
        </div>
      </div>
      <div className={styles.cardBody}>
        <span className={styles.cardCategory}>{item.category}</span>
        <h3 className={styles.cardName}>{item.name}</h3>
        {item.price && (
          <div className={styles.cardPrice}>
            <span className={styles.priceVal}>{item.price.startsWith('$') ? item.price : `$${item.price}`}</span>
            <span className={styles.priceUnit}>each</span>
          </div>
        )}
        <span className={styles.skuTag}>SKU {item.sku}</span>
      </div>
    </Link>
  );
}
