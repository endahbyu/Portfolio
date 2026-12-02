// Metadata global situs — edit di sini, dipakai di seluruh halaman.
export const SITE = {
  title: 'Endah',
  description: 'Editorial & UI/UX designer — selected work and case studies.',
  author: 'Endah',
  locale: 'en_GB',
};

// Site paths without the base; wrap with withBase() when rendering.
export const NAV = [
  { href: '/work/', label: 'Work' },
  { href: '/about/', label: 'About' },
];

export const DISCIPLINES = ['editorial', 'ui-ux'] as const;
export type Discipline = (typeof DISCIPLINES)[number];

export const DISCIPLINE_LABEL: Record<Discipline, string> = {
  editorial: 'Editorial',
  'ui-ux': 'UI/UX',
};
