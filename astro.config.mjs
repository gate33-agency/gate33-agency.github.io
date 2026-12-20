import { defineConfig } from 'astro/config';
import siteOverrides from './integrations/site-overrides.mjs';

// Static output for Cloudflare Pages. Nothing is published from this repo in Phase 1.
export default defineConfig({
  site: 'https://gate33.net',
  output: 'static',
  integrations: [siteOverrides()],
  trailingSlash: 'always',
  // Old checkout pages (removed 19 Dec) send visitors to the campaigns page; on Cloudflare Pages public/_redirects makes them 301s.
  redirects: { '/': '/en/', '/en/checkout/brand-starter': '/en/packages/', '/en/checkout/brand-system': '/en/packages/', '/en/checkout/ecommerce-launch': '/en/packages/', '/en/checkout/content-production': '/en/packages/', '/en/checkout/success': '/en/packages/', '/en/checkout/failed': '/en/packages/', '/ar/checkout/brand-starter': '/ar/packages/', '/ar/checkout/brand-system': '/ar/packages/', '/ar/checkout/ecommerce-launch': '/ar/packages/', '/ar/checkout/content-production': '/ar/packages/', '/ar/checkout/success': '/ar/packages/', '/ar/checkout/failed': '/ar/packages/' },
  build: { inlineStylesheets: 'never' }, // keeps the CSP free of 'unsafe-inline'
  vite: { build: { assetsInlineLimit: 0 } },
});
