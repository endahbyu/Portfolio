// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // TODO: ganti dengan domain final sebelum deploy
  site: 'https://example.com',
  integrations: [sitemap()],
  prefetch: true,
});
