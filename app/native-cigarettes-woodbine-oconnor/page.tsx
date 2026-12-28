import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SafeImage from "../components/SafeImage";
import SixRedLeafTopBanner from "../components/SixRedLeafTopBanner";
import CigaretteSeasonalNotice from "../components/CigaretteSeasonalNotice";
import { getCigaretteSnapshot, toPublicCigaretteState } from "../lib/cigaretteFeed";
import { getLiveMenu } from "../lib/liveMenu";
import styles from "./page.module.css";

const ORIGIN = "https://www.oconnorsmokecannabis.com";
const PATH = "/native-cigarettes-woodbine-oconnor";
const CANONICAL = `${ORIGIN}${PATH}`;
const TITLE = "Native Cigarettes & Native Smokes Woodbine & O'Connor | O'Connor Smoke Cannabis";
const DESCRIPTION =
  "Native cigarettes and native smokes in sealed packs and cartons at O'Connor Smoke Cannabis, 132 O'Connor Dr Unit B, East York, near Woodbine Ave and Parkview Hills. Open 24 hours walk-in. Adults 19+.";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  if (!toPublicCigaretteState(await getCigaretteSnapshot()).web) redirect("/items/vapes");
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: CANONICAL },
    openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website" },
  };
}

const FAQS = [
  {
    q: "Does O'Connor Smoke Cannabis sell cigarettes as packs and cartons only near Woodbine and O'Connor?",
    a: "Yes. O'Connor Smoke Cannabis at 132 O'Connor Dr Unit B sells cigarettes strictly in sealed packs and cartons. Loose cigarettes are not sold. Adults 19+ need valid government photo ID.",
  },
  {
    q: "Is the Woodbine and O'Connor walk-in counter open 24 hours?",
    a: "Yes. The walk-in counter at 132 O'Connor Dr Unit B, East York, ON M4J 2S4 is open 24 hours daily for in-store pickup. Adults 19+ must bring valid government photo ID.",
  },
  {
    q: "How can I check live cigarette prices and availability near Parkview Hills?",
    a: "Use the live cigarette product cards on this page, or open the cigarette menu at /items/cigarettes. Names and prices come from the store's current live feed. Call +14377808378 or ask staff at 132 O'Connor Dr Unit B when one exact pack or carton matters.",
  },
  {
    q: "Do I need ID to buy native cigarettes near Woodbine Ave and Parkview Hills?",
    a: "Yes. O'Connor Smoke Cannabis is for adults 19+ with valid government photo ID. Bring ID for a walk-in visit at 132 O'Connor Dr Unit B.",
  },
  {
    q: "How do I buy cigarettes in store at 132 O'Connor Dr Unit B?",
    a: "Walk in at 132 O'Connor Dr Unit B, East York, near Woodbine Ave and O'Connor Dr / Parkview Hills. Choose a sealed pack or carton from the current in-store selection and complete the purchase at the counter. The store is open 24 hours daily. Adults 19+ with valid government photo ID.",
  },
] as const;

function isCigaretteCategory(category: string | undefined): boolean {
  const value = String(category || "").trim().toUpperCase();
  return value === "CIGARETTES" || value === "CIGARETTE";
}

function formatPrice(price: string | undefined): string {
  if (!price) return "";
  return price.startsWith("$") ? price : `$${price}`;
}

export default async function NativeCigarettesWoodbineOconnorPage() {
  if (!toPublicCigaretteState(await getCigaretteSnapshot()).web) redirect("/items/vapes");

  const { items } = await getLiveMenu();
  const cigarettes = items.filter((item) => isCigaretteCategory(item.category));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: ORIGIN },
          { "@type": "ListItem", position: 2, name: "Native Cigarettes Woodbine & O'Connor", item: CANONICAL },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    ],
  };

  return (
    <main className={styles.main}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <SixRedLeafTopBanner />
      <CigaretteSeasonalNotice sticky />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Native Cigarettes Woodbine &amp; O&apos;Connor</span>
          </nav>
          <p className={styles.eyebrow}>Woodbine Ave &amp; O&apos;Connor Dr · Parkview Hills · Adults 19+</p>
          <h1 className={styles.heroTitle}>Native Cigarettes &amp; Native Smokes Near Woodbine &amp; O&apos;Connor</h1>
          <p className={styles.heroLead}>
            O&apos;Connor Smoke Cannabis at 132 O&apos;Connor Dr Unit B (near Woodbine Ave &amp; O&apos;Connor Dr / Parkview Hills, East York)
            lists native cigarettes and native smokes for adults 19+ with valid government photo ID. The walk-in counter is
            open 24 hours daily. Cigarettes are sold strictly in sealed packs and cartons. Loose cigarettes are not sold.
          </p>
          <div className={styles.napCard}>
            <strong>O&apos;Connor Smoke Cannabis</strong>
            <p>
              132 O&apos;Connor Dr Unit B
              <br />
              East York, ON M4J 2S4
            </p>
            <p>
              <a href="tel:+14377808378">+14377808378</a>
            </p>
            <p>Open 24 hours daily</p>
            <p>Walk-in and in-store pickup only. Adults 19+ with valid government photo ID.</p>
          </div>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section} aria-labelledby="live-cigarettes-heading">
          <h2 id="live-cigarettes-heading">Live cigarette listings</h2>
          <p>
            Names, photos, and prices below come from the current live menu. Packs and cartons only. A listed item can
            sell before you arrive.
          </p>
          {cigarettes.length > 0 ? (
            <div className={styles.grid}>
              {cigarettes.map((item) => {
                const price = formatPrice(item.price);
                return (
                  <Link key={item.sku} href={`/item/${item.slug}`} className={styles.card}>
                    <div className={styles.cardMedia}>
                      {item.image ? (
                        <SafeImage src={item.image} alt={item.name} loading="lazy" className={styles.cardImg} />
                      ) : (
                        <div className={styles.cardPlaceholder}>{item.name[0]}</div>
                      )}
                    </div>
                    <div className={styles.cardBody}>
                      <h3 className={styles.cardName}>{item.name}</h3>
                      {price ? <p className={styles.cardPrice}>{price}</p> : null}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className={styles.fallback}>
              The live cigarette feed is empty right now. Open the{" "}
              <Link href="/items/cigarettes">cigarette menu</Link> or call{" "}
              <a href="tel:+14377808378">+14377808378</a> to confirm current packs and cartons.
            </p>
          )}
        </section>

        <section className={styles.section} aria-labelledby="packs-visit-heading">
          <h2 id="packs-visit-heading">Packs &amp; Cartons + Local Walk-In Details</h2>
          <p>
            O&apos;Connor Smoke Cannabis sells cigarettes strictly as sealed packs and cartons. Loose cigarettes are not
            sold. Walk in at 132 O&apos;Connor Dr Unit B, East York, ON M4J 2S4. Hours: open 24 hours daily. Call{" "}
            <a href="tel:+14377808378">+14377808378</a>.
          </p>
          <p>
            The shop is on O&apos;Connor Drive near Woodbine Ave and Parkview Hills in East York. Purchase is walk-in and
            in-store pickup at this counter. Adults 19+ with valid government photo ID.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="related-heading">
          <h2 id="related-heading">Related pages</h2>
          <div className={styles.relatedGrid}>
            <Link href="/items/cigarettes" className={styles.relatedCard}>
              <strong>Cigarette menu</strong>
              <small>Current cigarette category listings, packs and cartons.</small>
            </Link>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="faq-heading">
          <h2 id="faq-heading">Woodbine &amp; O&apos;Connor cigarette FAQ</h2>
          {FAQS.map((faq) => (
            <details key={faq.q} className={styles.faqItem}>
              <summary className={styles.faqQuestion}>{faq.q}</summary>
              <p className={styles.faqAnswer}>{faq.a}</p>
            </details>
          ))}
        </section>
      </div>

      <Footer />
    </main>
  );
}
