// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import {
  DEFAULT_LOCALE,
  LOCALES,
  SITE_INDEXABLE,
  SITE_URL,
} from "./src/consts.ts";
import { modulePreload } from "./src/integrations/modulePreload.ts";
import { isNoindexRoute } from "./src/utils/seo.ts";

export default defineConfig({
  site: SITE_URL,
  i18n: { locales: Object.keys(LOCALES), defaultLocale: DEFAULT_LOCALE },
  prefetch: { prefetchAll: true },
  build: { inlineStylesheets: "always" },
  integrations: [
    modulePreload(),
    SITE_INDEXABLE &&
      sitemap({
        filter: (page) => !isNoindexRoute(new URL(page).pathname),
        i18n: {
          defaultLocale: DEFAULT_LOCALE,
          locales: Object.fromEntries(
            Object.entries(LOCALES).map(([code, { tag }]) => [code, tag]),
          ),
        },
      }),
  ],
  fonts: [
    {
      name: "Uncut Sans",
      cssVariable: "--font-uncut-sans",
      provider: fontProviders.local(),
      options: {
        variants: [
          {
            weight: 400,
            style: "normal",
            src: ["./src/assets/fonts/uncutsans-regular.woff2"],
          },
          {
            weight: 500,
            style: "normal",
            src: ["./src/assets/fonts/uncutsans-medium.woff2"],
          },
          {
            weight: 600,
            style: "normal",
            src: ["./src/assets/fonts/uncutsans-semibold.woff2"],
          },
          {
            weight: 700,
            style: "normal",
            src: ["./src/assets/fonts/uncutsans-bold.woff2"],
          },
        ],
      },
    },
  ],
  vite: { build: { cssTarget: "safari15.4" } },
});
