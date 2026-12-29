import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  HIDDEN_SRL_BANNER_CONFIG,
  resolveSixRedLeafBannerConfig,
  SRL_STORE_IDS,
} from "../app/components/useSixRedLeafBannerConfig.ts";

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
  assert.match(bannerConfig, /visible: false/);
  assert.match(bannerConfig, /record\.enabled !== true/);
  assert.equal(HIDDEN_SRL_BANNER_CONFIG.visible, false);
});

test("SixRedLeaf banner stays hidden unless the fleet row explicitly enables this store", () => {
  assert.deepEqual(resolveSixRedLeafBannerConfig(null), HIDDEN_SRL_BANNER_CONFIG);
  assert.deepEqual(resolveSixRedLeafBannerConfig([]), HIDDEN_SRL_BANNER_CONFIG);
  assert.deepEqual(resolveSixRedLeafBannerConfig([{ enabled: false }]), HIDDEN_SRL_BANNER_CONFIG);
  assert.deepEqual(resolveSixRedLeafBannerConfig([{ enabled: "true" }]), HIDDEN_SRL_BANNER_CONFIG);
  assert.deepEqual(resolveSixRedLeafBannerConfig([{ href: "https://sixredleaf.com/delivery" }]), HIDDEN_SRL_BANNER_CONFIG);
  assert.deepEqual(
    resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: "OSC01" }]),
    HIDDEN_SRL_BANNER_CONFIG,
  );
  assert.deepEqual(
    resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: ["osc01"] }]),
    HIDDEN_SRL_BANNER_CONFIG,
  );
  assert.deepEqual(
    resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: ["OSC"] }]),
    HIDDEN_SRL_BANNER_CONFIG,
  );
  assert.deepEqual(
    resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: ["oconnor-smoke"] }]),
    HIDDEN_SRL_BANNER_CONFIG,
  );

  const shown = resolveSixRedLeafBannerConfig([
    {
      enabled: true,
      disabled_stores: ["other-store"],
      href: " https://sixredleaf.com/custom ",
      desktop_image: " https://cdn.example/desktop.webp ",
      mobile_image: "https://cdn.example/mobile.webp",
    },
  ]);
  assert.equal(shown.visible, true);
  assert.equal(shown.href, "https://sixredleaf.com/custom");
  assert.equal(shown.desktopImage, "https://cdn.example/desktop.webp");
  assert.equal(shown.mobileImage, "https://cdn.example/mobile.webp");

  const defaults = resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: [] }], SRL_STORE_IDS);
  assert.equal(defaults.visible, true);
  assert.equal(defaults.href, "https://sixredleaf.com/delivery");
  assert.equal(defaults.desktopImage, null);
  assert.equal(defaults.mobileImage, null);
});
