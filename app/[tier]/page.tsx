import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import fs from "fs";
import path from "path";
import Navbar from "../components/Navbar";
import SixRedLeafTopBanner from "../components/SixRedLeafTopBanner";
import CategoryCoreBanners from "../components/CategoryCoreBanners";
import Footer from "../components/Footer";
import FlowerCard from "../components/FlowerCard";
import {
  getTierFromSlug,
  TIER_CONFIG,
} from "../lib/products";
import { TIER_SEO } from "../lib/tierSeoContent";
import { buildTierCollectionJsonLd } from "../lib/tierStructuredData";
import seoContent from "../lib/seoContent.generated.json";
import styles from "./tier.module.css";
import { getTierGuideLinks } from "../lib/guideRegistry";
import guideStyles from "../guides/[slug]/guide.module.css";
import { liveFlowersByTier } from "../lib/liveMenu";
import { formatAsLowAsAfterPromos, formatPerGram, isBogoDeal, type BoardDeal } from "../lib/flowerDeals";
import { storeTierRange, tierRangeText } from "../lib/tierPriceRanges";
import nearMeFaq from "../lib/nearMeFaq.json";

// Read the live menu feed on every request (never a build-time snapshot).
export const dynamic = "force-dynamic";

/* -- Generate all tier pages at build -- */
export function generateStaticParams() {
  return Object.values(TIER_CONFIG).map((t) => ({ tier: t.slug }));
}

/* -- Dynamic SEO metadata -- */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ tier: string }>;
}): Promise<Metadata> {
  const { tier: tierSlug } = await params;
  const tierInfo = getTierFromSlug(tierSlug);
  if (!tierInfo) return {};
  const flowers = (await liveFlowersByTier(tierInfo.key));
  const seo = TIER_SEO[tierInfo.key];

  return {
    title: seo?.seoTitle || `${tierInfo.config.name} Cannabis Flower — ${flowers.length} Strains`,
    description: seo?.seoIntro || `Shop ${flowers.length} ${tierInfo.config.name.toLowerCase()} cannabis strains at OCONNOR SMOKE.`,
    alternates: {
      canonical: `https://www.oconnorsmokecannabis.com/${tierSlug}`,
    },
    openGraph: {
      title: `${tierInfo.config.name} Flower | OCONNOR SMOKE`,
      description: `${flowers.length} curated ${tierInfo.config.name.toLowerCase()} strains in stock now. From $${tierInfo.config.unitPrice}/g.`,
    },
  };
}

/* -- Page component -- */
export default async function TierPage({
  params,
}: {
  params: Promise<{ tier: string }>;
}) {
  const { tier: tierSlug } = await params;
  const tierInfo = getTierFromSlug(tierSlug);
  if (!tierInfo) notFound();

  const flowers = (await liveFlowersByTier(tierInfo.key));
  const { config } = tierInfo;
  const isCoreWeedTier = ["exotic", "premium", "aaa"].includes(tierSlug);
  const seo = TIER_SEO[tierInfo.key];
  const flowerCopy = seoContent.flowerTiers;
  const tierLinks = Object.values(TIER_CONFIG);

  const saleFlowers = flowers.filter((f) => f.isSale);
  const regularFlowers = flowers.filter((f) => !f.isSale);
  const hotFlowers = flowers.filter((f) => f.isHot);
  const rangeLine = tierRangeText(storeTierRange(flowers, tierInfo.key));
  const guideLinks = getTierGuideLinks(`/${config.slug}`);
  const displayFlowers = [...saleFlowers, ...regularFlowers];
  const tierJsonLd = buildTierCollectionJsonLd({
    canonicalPath: `/${tierSlug}`,
    name: seo?.seoTitle || config.name,
    description: seo?.seoIntro || `${config.name} cannabis flower at O'Connor Smoke Cannabis in East York.`,
    flowers: displayFlowers,
  });

  // Check if banner file exists in the public folder
  const bannerExists = config.banner
    ? fs.existsSync(path.join(process.cwd(), "public", config.banner))
    : false;

  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(tierJsonLd) }} />
    <main className={styles.main}>
      <Navbar />
      {isCoreWeedTier && <SixRedLeafTopBanner />}
      {isCoreWeedTier && <CategoryCoreBanners kind="weed" storeName="O'Connor Smoke Cannabis" weedHref="/exotic" vapeHref="/items/vapes" cigaretteHref="/items/cigarettes" />}

      {/* ── Banner Image (standalone, no overlay text) ── */}
      {bannerExists && !isCoreWeedTier && (
        <section className={styles.bannerSection}>
          <SixRedLeafTopBanner />
          <img
            src={config.banner}
            alt={`${config.name} Cannabis Flower — ${config.tagline}`}
            className={styles.bannerImg}
          />
        </section>
      )}
      {!bannerExists && !isCoreWeedTier && <SixRedLeafTopBanner />}

      {/* ── Hero Content BELOW banner ── */}
      <section
        className={styles.heroInfo}
        style={{ "--tier-color": config.color } as React.CSSProperties}
      >
        <div className={styles.heroInfoInner}>
          <div className={styles.heroLeft}>
            <div className={styles.heroTitleRow}>
              <span className={styles.heroIcon}>{config.icon}</span>
              <h1 className={styles.heroTitle}>
                <span style={{ color: config.color }}>{config.name}</span>
              </h1>
            </div>
            <p className={styles.heroTagline}>{config.tagline}</p>
            {rangeLine ? <p className={styles.tierRange}>{rangeLine}</p> : null}
            <div className={styles.heroStats}>
              <span className={styles.stat}>
                <strong>{flowers.length}</strong> strains
              </span>
              {saleFlowers.length > 0 && (
                <span className={styles.statSale}>
                  🔥 {saleFlowers.length} on sale
                </span>
              )}
              {hotFlowers.length > 0 && (
                <span className={styles.statHot}>
                  ⚡ {hotFlowers.length} hot picks
                </span>
              )}
            </div>
          </div>

          <div className={styles.heroRight}>
            {isBogoDeal(config.deal6g) ? <><p className={styles.asLowAsBanner}>{formatAsLowAsAfterPromos(config.deal6g.price, config.deal6g.grams)}</p><p className={styles.listAnchor}>List ${config.unitPrice}/g</p></> : <div className={styles.unitPriceBox}><span className={styles.unitPriceLabel}>Starting at</span><span className={styles.unitPriceValue}>${config.unitPrice}/g</span></div>}

            {(config.deal3g || config.deal6g) && (
            <div className={styles.dealRow}>
              {[config.deal3g, config.deal6g].filter((deal): deal is BoardDeal => deal !== null).map((deal) => <div className={styles.dealBox} key={deal.total}><div className={styles.dealLabel}>{isBogoDeal(deal) ? deal.label : `🎁 ${deal.label}`}</div><div className={styles.dealPrice}>{isBogoDeal(deal) ? <>Pay <strong>${deal.price}</strong> = {deal.grams}g</> : <>= <strong>${deal.price}</strong> / {deal.total}</>}</div>{isBogoDeal(deal) ? <div className={styles.dealMeta}>{formatPerGram(deal.price, deal.grams)} · {deal.equals}</div> : null}</div>)}
            </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Product grid ── */}
      <section className={styles.products}>
        <div className={styles.container}>
          {saleFlowers.length > 0 && (
            <>
              <h2 className={styles.sectionTitle}>
                🔥 <span style={{ color: "#f43f5e" }}>On Sale</span>
              </h2>
              <div className={styles.grid}>
                {saleFlowers.map((f) => (
                  <FlowerCard
                    key={`${f.sku}-${f.slug}`}
                    flower={f}
                    tierKey={tierInfo.key}
                  />
                ))}
              </div>
            </>
          )}

          <h2 className={styles.sectionTitle}>
            All{" "}
            <span style={{ color: config.color }}>{config.name}</span>{" "}
            Strains
          </h2>
          <div className={styles.grid}>
            {regularFlowers.map((f) => (
              <FlowerCard
                key={`${f.sku}-${f.slug}`}
                flower={f}
                tierKey={tierInfo.key}
              />
            ))}
          </div>
        </div>
      </section>

      {guideLinks.length > 0 && <section className={`${styles.container} ${guideStyles.guideStrip}`} aria-label="Popular strain guides"><h2>Popular strain guides</h2><div className={guideStyles.guideLinks}>{guideLinks.map((guide) => <Link key={guide.slug} href={`/guides/${guide.slug}`}>{guide.name}</Link>)}</div></section>}

      {/* ── SEO Content ── */}
      {seo && (
        <section className={styles.seoSection}>
          <div className={styles.container}>
            <h2 className={styles.seoMainTitle}>{seo.seoTitle}</h2>
            <p className={styles.seoIntro}>{seo.seoIntro}</p>
            {/^(exotic|premium|aaa)(-weed)?$/.test(tierSlug) ? <p className={styles.seoIntro} data-tier-near-line="">{nearMeFaq.tierLine}</p> : null}

            {seo.sections.map((s, i) => (
              <div key={i} className={styles.seoBlock}>
                <h3 className={styles.seoHeading}>{s.heading}</h3>
                <p className={styles.seoBody}>{s.body}</p>
              </div>
            ))}

            <div className={styles.seoBlock}>
              <h3 className={styles.seoHeading}>{config.name} at O&apos;Connor Smoke Cannabis</h3>
              {flowerCopy.paragraphs.map((paragraph) => <p key={paragraph} className={styles.seoBody}>{paragraph}</p>)}
              <p className={styles.seoBody}>{flowerCopy.links.map((label, index) => {
                const destination = tierLinks[index]?.slug || tierSlug;
                return <span key={label}>{index ? " · " : ""}<Link href={`/${destination}`}>{label}</Link></span>;
              })}</p>
            </div>

            {/* FAQ Accordion */}
            {seo.faqs.length > 0 && (
              <div className={styles.faqSection}>
                <h3 className={styles.seoHeading}>Frequently Asked Questions</h3>
                {seo.faqs.map((faq, i) => (
                  <details key={i} className={styles.faqItem}>
                    <summary className={styles.faqQuestion}>{faq.q}</summary>
                    <p className={styles.faqAnswer}>{faq.a}</p>
                  </details>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <Footer />
    </main>
    </>
  );
}
