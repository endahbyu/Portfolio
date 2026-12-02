// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Where the site is hosted. Defaults are the GitHub Pages preview
// (https://endahbyu.github.io/Portfolio/). For the VPS later, set
// SITE_URL=https://<domain> and BASE_PATH=/ in the deploy workflow.
const SITE_URL = process.env.SITE_URL ?? 'https://endahbyu.github.io';
const BASE_PATH = process.env.BASE_PATH ?? '/Portfolio';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  integrations: [sitemap()],
  prefetch: true,
});
