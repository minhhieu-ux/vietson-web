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
  devToolbar: { enabled: false }, // the dev-only Astro toolbar at the bottom of the page (user: hide it)
  vite: {
    // The 3D scene is proprietary: ship minified code only, no source maps, with a copyright notice.
    build: {
      sourcemap: false,
      minify: 'esbuild',
      rollupOptions: {
        output: { banner: '/*! © Việt Sơn. All rights reserved. Copying or reuse of this code, including the 3D scene, is prohibited. */' },
      },
    },
    esbuild: { legalComments: 'eof' },
    define: {
      // The PNG export panel (?export) works locally and on Vercel preview deployments, never in production.
      __VS_EXPORT__: JSON.stringify(process.env.VERCEL_ENV !== 'production'),
    },
  },
});
