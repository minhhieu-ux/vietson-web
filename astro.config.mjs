// @ts-check
import { defineConfig } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://vietson.vn',
  // Static output: Vercel serves the dist/ folder, no adapter needed.
  output: 'static',
  trailingSlash: 'ignore',
  i18n: {
    defaultLocale: 'vi',
    locales: ['vi', 'en'],
    routing: { prefixDefaultLocale: false }, // vi at /, en at /en/
  },
  build: { inlineStylesheets: 'auto' },
});
