/**
 * Base-path helpers.
 *
 * The site is served from a sub-folder on GitHub Pages (`/Portfolio/`) and from
 * the root on the VPS later. Every internal link and every file in `public/`
 * must go through `withBase()` so switching hosts only means changing
 * `BASE_PATH` (see astro.config.mjs). Never hardcode a leading `/`.
 *
 * Images imported through `astro:assets` already include the base; don't wrap them.
 */

const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** `withBase('/work/')` → `/Portfolio/work/` on GitHub Pages, `/work/` at the root. */
export function withBase(path = '/'): string {
  if (/^([a-z][a-z\d+.-]*:|#)/i.test(path)) return path; // https:, mailto:, #anchor
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${clean}`;
}

/** Turns a URL pathname back into a site path: `/Portfolio/work/` → `/work/`. */
export function stripBase(pathname: string): string {
  if (BASE && pathname.startsWith(BASE)) return pathname.slice(BASE.length) || '/';
  return pathname;
}
