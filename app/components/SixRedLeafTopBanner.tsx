"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSixRedLeafBannerConfig } from "./useSixRedLeafBannerConfig";
import styles from "./SixRedLeafTopBanner.module.css";

const DESKTOP_SRC = "/images/sixredleaf-delivery-desktop.webp";
const MOBILE_SRC = "/images/sixredleaf-delivery-mobile.webp";
const IMAGE_ALT = "Native cigarette carton delivery Toronto - Six Red Leaf (Sponsored)";

function isTvBoardPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname === "/tv" ||
    pathname === "/tv2" ||
    pathname.startsWith("/tv/") ||
    pathname.startsWith("/tv2/")
  );
}

export default function SixRedLeafTopBanner() {
  const pathname = usePathname();
  const bannerRef = useRef<HTMLElement>(null);
  const [navClearance, setNavClearance] = useState<number | null>(null);
  const hideOnTvBoard = isTvBoardPath(pathname);
  const srl = useSixRedLeafBannerConfig();

  useEffect(() => {
    if (hideOnTvBoard || !srl.visible) return;
    const banner = bannerRef.current;
    const nav = document.getElementById("main-nav");
    if (!banner || !nav) {
      setNavClearance(0);
      return;
    }

    let frame = 0;
    const updateClearance = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const currentMargin = Number.parseFloat(window.getComputedStyle(banner).marginTop) || 0;
        const flowTopDoc = banner.getBoundingClientRect().top + window.scrollY - currentMargin;
        const navIsFixed = window.getComputedStyle(nav).position === "fixed";
        const nextClearance = navIsFixed
          ? Math.min(400, Math.max(0, Math.ceil(nav.getBoundingClientRect().bottom - flowTopDoc)))
          : 0;
        setNavClearance((current) => (current === nextClearance ? current : nextClearance));
      });
    };

    updateClearance();
    const resizeObserver = new ResizeObserver(updateClearance);
    resizeObserver.observe(nav);
    window.addEventListener("resize", updateClearance);
    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateClearance);
    };
  }, [hideOnTvBoard, pathname, srl.visible]);

  if (hideOnTvBoard || !srl.visible) return null;

  return (
    <aside
      ref={bannerRef}
      className={styles.wrap}
      data-sixredleaf-top-banner=""
      aria-label="Sponsored"
      style={{ marginTop: navClearance === null ? undefined : navClearance }}
    >
      <a
        className={styles.link}
        href={srl.href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        aria-label="SixRedLeaf Smoke Shop - Native Smoke Delivery (Sponsored)"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={`${styles.image} ${styles.desktop}`}
          src={srl.desktopImage ?? DESKTOP_SRC}
          alt={IMAGE_ALT}
          width={1440}
          height={480}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={`${styles.image} ${styles.mobile}`}
          src={srl.mobileImage ?? MOBILE_SRC}
          alt={IMAGE_ALT}
          width={800}
          height={800}
        />
      </a>
    </aside>
  );
}
