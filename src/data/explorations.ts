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

// Tab order follows Figma (Home › UI Exploration, node 10:105): Carousel 7 · Button 5 · WebGL 6.
export const CATEGORY_LABEL: Record<ExplorationCategory, string> = {
  carousel: 'Carousel',
  button: 'Button',
  webgl: 'WebGL',
};

export const explorations: Exploration[] = [
  // carousel (7)
  { slug: 'draggable-stack', title: 'Draggable stack', category: 'carousel', summary: 'Throw the top card away to reveal the next one underneath.' },
  { slug: 'infinite-marquee', title: 'Infinite marquee', category: 'carousel', summary: 'A looping row that slows down while you hover over it.' },
  { slug: 'snap-gallery', title: 'Snap gallery', category: 'carousel', summary: 'Swipe through images that settle neatly on each frame.' },
  { slug: 'coverflow', title: 'Coverflow', category: 'carousel', summary: 'Cards tilt away in 3D as they leave the centre of the row.' },
  { slug: 'scroll-pinned-row', title: 'Pinned row', category: 'carousel', summary: 'The page scroll moves the row sideways while the section stays put.' },
  { slug: 'thumbnail-strip', title: 'Thumbnail strip', category: 'carousel', summary: 'A small strip under the main image that follows along as you swipe.' },
  { slug: 'elastic-slider', title: 'Elastic slider', category: 'carousel', summary: 'Pull past the last slide and it stretches, then eases back.' },
  // button (5)
  { slug: 'magnetic-button', title: 'Magnetic button', category: 'button', summary: 'The button leans towards your cursor and springs back when you leave.' },
  { slug: 'elastic-toggle', title: 'Elastic toggle', category: 'button', summary: 'A switch that stretches as it moves, so the state change feels physical.' },
  { slug: 'hold-to-confirm', title: 'Hold to confirm', category: 'button', summary: 'Press and hold to fill the button. Let go early and nothing happens.' },
  { slug: 'copy-button', title: 'Copy button', category: 'button', summary: 'The icon morphs into a tick once the text is on your clipboard.' },
  { slug: 'split-button', title: 'Split button', category: 'button', summary: 'One main action, with a menu of the others tucked beside it.' },
  // webgl (6)
  { slug: 'liquid-gradient', title: 'Liquid gradient', category: 'webgl', summary: 'A slow gradient that ripples where your pointer passes.' },
  { slug: 'particle-globe', title: 'Particle globe', category: 'webgl', summary: 'Thousands of points forming a globe you can spin.' },
  { slug: 'noise-reveal', title: 'Noise reveal', category: 'webgl', summary: 'An image that dissolves in from grain as it scrolls into view.' },
  { slug: 'halftone-image', title: 'Halftone image', category: 'webgl', summary: 'A photo drawn as dots that grow and shrink with the light.' },
  { slug: 'glass-lens', title: 'Glass lens', category: 'webgl', summary: 'A round lens follows the pointer and bends what sits beneath it.' },
  { slug: 'ascii-shader', title: 'ASCII shader', category: 'webgl', summary: 'Video turned into moving characters, live in the browser.' },
];
