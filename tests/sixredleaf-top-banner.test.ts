import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("SixRedLeaf banner stays wired to the fleet switch and default delivery URL", () => {
  const banner = readFileSync(new URL("../app/components/SixRedLeafTopBanner.tsx", import.meta.url), "utf8");
  const bannerConfig = readFileSync(
    new URL("../app/components/useSixRedLeafBannerConfig.ts", import.meta.url),
    "utf8",
  );

  assert.match(banner, /useSixRedLeafBannerConfig\(\)/);
  assert.match(banner, /!srl\.visible/);
  assert.match(banner, /href=\{srl\.href\}/);
  assert.match(banner, /srl\.desktopImage \?\? DESKTOP_SRC/);
  assert.match(banner, /srl\.mobileImage \?\? MOBILE_SRC/);
  assert.match(banner, /pathname === "\/tv"/);
  assert.match(banner, /pathname === "\/tv2"/);
  assert.match(banner, /rel="sponsored noopener noreferrer"/);
  assert.match(bannerConfig, /"use client";/);
  assert.match(bannerConfig, /https:\/\/sixredleaf.com\/delivery/);
  assert.match(bannerConfig, /id=eq\.srl_top_banner/);
  assert.match(bannerConfig, /"OSC", "OSC01", "oconnor-smoke"/);
  assert.match(bannerConfig, /cache: "no-store"/);
  assert.match(bannerConfig, /4000/);
});
