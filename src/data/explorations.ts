/**
 * UI Exploration items shown on the Home carousel (and later /ui-exploration/).
 * Placeholder copy — replace with the real components.
 */
export type ExplorationCategory = 'button' | 'carousel' | 'webgl';

export interface Exploration {
  slug: string;
  title: string;
  category: ExplorationCategory;
  summary: string;
}

export const CATEGORY_LABEL: Record<ExplorationCategory, string> = {
  button: 'Button',
  carousel: 'Carousel',
  webgl: 'WebGL',
};

export const explorations: Exploration[] = [
  { slug: 'magnetic-button', title: 'Magnetic button', category: 'button', summary: 'The button leans towards your cursor and springs back when you leave.' },
  { slug: 'elastic-toggle', title: 'Elastic toggle', category: 'button', summary: 'A switch that stretches as it moves, so the state change feels physical.' },
  { slug: 'hold-to-confirm', title: 'Hold to confirm', category: 'button', summary: 'Press and hold to fill the button. Let go early and nothing happens.' },
  { slug: 'draggable-stack', title: 'Draggable stack', category: 'carousel', summary: 'Throw the top card away to reveal the next one underneath.' },
  { slug: 'infinite-marquee', title: 'Infinite marquee', category: 'carousel', summary: 'A looping row that slows down while you hover over it.' },
  { slug: 'snap-gallery', title: 'Snap gallery', category: 'carousel', summary: 'Swipe through images that settle neatly on each frame.' },
  { slug: 'liquid-gradient', title: 'Liquid gradient', category: 'webgl', summary: 'A slow gradient that ripples where your pointer passes.' },
  { slug: 'particle-globe', title: 'Particle globe', category: 'webgl', summary: 'Thousands of points forming a globe you can spin.' },
  { slug: 'noise-reveal', title: 'Noise reveal', category: 'webgl', summary: 'An image that dissolves in from grain as it scrolls into view.' },
];
