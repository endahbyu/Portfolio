// Metadata global situs — edit di sini, dipakai di seluruh halaman.
export const SITE = {
  title: 'Endah',
  description: 'Graphic & UI/UX designer — selected work and case studies.',
  author: 'Endah',
  locale: 'en_GB',
};

// Site paths without the base; wrap with withBase() when rendering.
// `about` opens the About slide panel (URL /about/) instead of a separate page.
export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about/', label: 'About me', panel: true },
  { href: '/work/', label: 'Work' },
  { href: '/#ui-exploration', label: 'UI Exploration' },
] as const;

// Placeholder contact details — replace with the real ones.
export const CONTACT = {
  newProject: 'hello@example.com',
  sayHello: 'hi@example.com',
  city: 'Kuala Lumpur, Malaysia',
  timeZone: 'Asia/Kuala_Lumpur',
  /** Replace public/cv.pdf with the real CV (placeholder for now). */
  cv: '/cv.pdf',
};

export const SOCIAL = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  { label: 'Instagram', href: 'https://www.instagram.com/' },
  { label: 'Dribbble', href: 'https://dribbble.com/' },
  { label: 'Read.cv', href: 'https://read.cv/' },
];

export const DISCIPLINES = ['ui-ux', 'web', 'editorial'] as const;
export type Discipline = (typeof DISCIPLINES)[number];

export const DISCIPLINE_LABEL: Record<Discipline, string> = {
  'ui-ux': 'UI/UX Design',
  web: 'Web Design',
  editorial: 'Graphic Design',
};

/**
 * Which page transition runs between pages:
 * - 'grid': wireframe collapse/expand after heronaiapp.com (PageTransitionGrid.astro)
 * - 'blocks': black/orange block reveal (PageTransition.astro)
 */
export const PAGE_TRANSITION: 'grid' | 'blocks' = 'grid';
