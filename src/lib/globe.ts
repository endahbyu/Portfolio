/**
 * Work globe (ref. labs.griflan.com, rebuilt in WebGL/Three.js instead of WebGPU).
 *
 * A flat, endlessly repeating wall of project clusters is wrapped over a huge globe
 * that rolls away from the viewer and falls off to the sides (like standing on a planet
 * and looking at its horizon). A tilted perspective camera makes rows shrink towards the horizon and
 * columns converge, as on Griflan; tiles fade out as they turn away from the camera. Each project = one cluster of 6 tiles (2 rows × 3).
 * The project block repeats (shifted sideways) so the wall is endless and duplicates never sit together.
 *
 * Browse: drag with inertia that decays straight into an endless drift (never pauses), wheel / shift+wheel, arrow keys.
 * Focus: click a cluster → the camera flies in until it fills the view; wheel / arrows
 * step to the next project; Esc or clicking empty space flies back out.
 */
import * as THREE from 'three';

export interface GlobeProject {
  id: string;
  title: string;
  label: string;
  year: number;
  tags: string[];
  images: string[];
}

export interface GlobeColors {
  bg: string;
  line: string;
  accent: string;
  text: string;
  textInverse: string;
  muted: string;
  tiles: string[];
}

interface Options {
  canvas: HTMLCanvasElement;
  projects: GlobeProject[];
  colors: GlobeColors;
  reducedMotion: boolean;
  /** dir is set when stepping between projects (1 = next/down, -1 = previous/up). */
  onFocus: (index: number | null, dir?: 1 | -1, mode?: StepMode) => void;
  onMove: (x: number, y: number) => void;
}

// ---- layout (world units) ----
// Everything snaps to the globe grid (like Griflan): a tile fills whole grid cells,
// inset by GAP so the grid lines stay visible between tiles.
const GRID_X = 150;
const GRID_Y = 175;
const TILE_H = GRID_Y;
const GAP = 8;
/** Cluster = 4 cells wide × 2 rows; cluster pitch = 6 × 4 cells (2-cell gaps). */
const CLUSTER_UNITS = 4;
const CELL_W = GRID_X * 6;
const CELL_H = GRID_Y * 4;
const COLS = 6;
/** Tile widths in grid cells per row (each row sums to CLUSTER_UNITS); picked by project index. */
const PATTERNS = [
  [[2, 1, 1], [1, 1, 2]],
  [[1, 2, 1], [2, 1, 1]],
  [[1, 1, 2], [1, 2, 1]],
  [[2, 1, 1], [1, 2, 1]],
];
const CLUSTER_W = CLUSTER_UNITS * GRID_X;
const CLUSTER_H = TILE_H * 2;
/** Globe radii. RADIUS: forward roll-off towards the horizon. RADIUS_X: sideways
    fall-off, so clusters at the left/right edges tilt away and fade like on a ball. */
/** Blank band between projects while rolling, as a fraction of the cluster height. */
const ROLL_GAP = 0.16;
const RADIUS = 2625;
const RADIUS_X = 16000;
/** Sideways radius at the horizon. Rows bend round ever tighter towards the far edge,
    so the far rows wrap away and fade at their ends: the globe narrows like a cone. */
const RADIUS_X_FAR = 1100;
/** Meridian convergence: latitude (rad) under the camera, pole beyond the horizon.
    Kept mild so far rows are not crowded with clusters. */
const LAT0 = 0.5;
/** Forward angles (rad) over which the sideways radius tightens: rows before RHO_A0 stay flat. */
const RHO_A0 = 0.38;
const RHO_A1 = 0.9;
/** The wall repeats sideways too, so the narrowed far rows never reveal the wrap seam. */
const HCOPIES = 3;
/** Wheel / keyboard speed: world units per CSS pixel. */
const WORLD_PER_PX = 1.6;
/** Endless drift speed (world units per 60 fps frame). */
const DRIFT_SPEED = 2.2;
const FOV = 48;
/** Browse pose, relative to the surface point under the view (top of the curve):
    camera height, z offset, pitch in degrees. Tuned so the horizon sits near the top. */
const BROWSE = { h: 1050, z: 0, pitch: 66 };

// ---- atlas ----
const CELL_PX_W = 640;
const CELL_PX_H = 344;

const SPHERE = /* glsl */ `
  #define RHO_A0 ${RHO_A0.toFixed(3)}
  #define RHO_A1 ${RHO_A1.toFixed(3)}
  uniform float uR;
  uniform float uRx;
  uniform float uRxFar;
  uniform float uLat0;
  uniform vec3 uCam;
  // 0 = globe, 1 = flat tangent plane at the view centre (focus mode lays the surface
  // flat, so the focused cluster is a true rectangle like the slider's plane).
  uniform float uFlat;
  // Meridian convergence: sideways scale shrinks towards the pole like cos(latitude).
  float kx(float a) {
    return max(cos(uLat0 + a), 0.0) / cos(uLat0);
  }
  // Sideways radius: nearly flat close by, tight near the horizon (cone silhouette).
  float rho(float a) {
    return mix(uRx, uRxFar, smoothstep(RHO_A0, RHO_A1, a));
  }
  // Cone-shaped vignette in screen space: near the bottom only the extreme edges fade,
  // towards the horizon the visible band narrows, so the globe reads as a cone (Griflan).
  float coneFade(vec4 clip) {
    vec2 n = clip.xy / clip.w;
    float t = clamp((n.y + 1.0) * 0.5, 0.0, 1.0);
    float halfW = mix(1.2, 0.5, t * t);
    return 1.0 - smoothstep(halfW * 0.62, halfW, abs(n.x));
  }
  // Angle round the row's circle.
  float phiOf(vec2 p) {
    float a = p.y / uR;
    return p.x * kx(a) / rho(a);
  }
  // Outward surface normal (towards the sky) at plane point p.
  vec3 surfNormal(vec2 p) {
    float a = p.y / uR;
    float b = phiOf(p);
    return normalize(mix(vec3(sin(b), cos(b) * cos(a), -cos(b) * sin(a)), vec3(0.0, 1.0, 0.0), uFlat));
  }
  // Globe surface with its top at the origin: x bends down sideways (radius uRx),
  // then everything rolls forward over radius uR. Equal radii = a true sphere.
  vec3 sphere(vec2 p) {
    float a = p.y / uR;
    float rr = rho(a);
    float b = p.x * kx(a) / rr;
    float r = uR + rr * (cos(b) - 1.0);
    return mix(vec3(rr * sin(b), r * cos(a) - uR, -r * sin(a)), vec3(p.x, 0.0, -p.y), uFlat);
  }
  // 1 when the surface faces the camera, 0 at grazing angles / beyond the horizon or edge.
  float facing(vec2 p, vec3 s) {
    return dot(surfNormal(p), normalize(uCam - s));
  }
`;

const TILE_VERT = /* glsl */ `
  attribute vec2 iCenter;
  attribute vec2 iSize;
  attribute vec4 iUv;
  attribute float iProject;
  attribute float iTile;
  attribute vec4 iLocal;
  uniform vec2 uOffset;
  uniform vec2 uPeriod;
  uniform float uFocus;
  uniform float uFocusMix;
  uniform float uBend;
  uniform float uScale;
  uniform float uFrom;
  uniform vec4 uFromUv[6];
  uniform float uRoll;
  varying vec2 vUv;
  varying vec2 vLocal;
  varying vec4 vOwn;
  varying vec4 vFrom;
  varying float vWipe;
  varying float vRoll;
  varying float vAlpha;
  ${SPHERE}
  void main() {
    vec2 c = iCenter - uOffset;
    c = mod(c + 0.5 * uPeriod, uPeriod) - 0.5 * uPeriod;
    float isFocus = 1.0 - step(0.5, abs(iProject - uFocus));
    float isStep = isFocus * step(0.0, uFrom);
    // Roll focus (the slider): the focused cluster is drawn as ONE plane (tile 0 grows to
    // the whole cluster, tiles 1-5 collapse) textured with the composed cluster image,
    // so its content can scroll vertically through the frame like the attached slider.
    float isFirst = 1.0 - step(0.5, iTile);
    float roll = isFocus * uRoll;
    vec4 rect = mix(iLocal, vec4(0.0, 0.0, 1.0, 1.0), roll * isFirst);
    vec2 clusterSize = vec2(${CLUSTER_W.toFixed(1)}, ${CLUSTER_H.toFixed(1)});
    vec2 cc = c - (iLocal.xy + iLocal.zw * 0.5 - 0.5) * clusterSize;
    vec2 size = mix(iSize, (clusterSize - ${GAP.toFixed(1)}) * isFirst, roll);
    vec2 p = cc + (rect.xy + rect.zw * 0.5 - 0.5) * clusterSize + position.xy * size;
    // Scale with the cushion (set per frame): scrolling up shrinks it like the slider;
    // scrolling down the outline is held inside the frame while the middle swells
    // towards the camera, so the full-bleed cluster never spills off screen.
    p = cc + (p - cc) * mix(1.0, uScale, isFocus);
    vec3 s = sphere(p);
    // Fade towards the horizon / sides (Griflan: far rows dissolve into the background),
    // and hide the wrap-around seam half a period away.
    float fade = smoothstep(0.0, 0.14, facing(p, s));
    fade *= 1.0 - smoothstep(0.36 * uPeriod.x, 0.47 * uPeriod.x, abs(c.x));
    fade *= 1.0 - smoothstep(0.95, 1.4, abs(phiOf(p)));
    vAlpha = fade * mix(1.0, mix(0.1 * (1.0 - uRoll), 1.0, isFocus), uFocusMix);
    vAlpha *= 1.0 - roll * (1.0 - isFirst);
    vRoll = roll * isFirst;
    vUv = mix(iUv.xy, iUv.zw, uv);
    vLocal = uv;
    vOwn = iUv;
    vFrom = uFromUv[int(iTile + 0.5)];
    vWipe = isStep;
    // Pillow bend while the focused cluster is in motion (the slider's vertex shader):
    // positive bulges towards the camera, negative bows away from it.
    vec2 cu = rect.xy + uv * rect.zw;
    float cushion = sin(cu.y * 3.14159) * 0.5 + sin(cu.x * 3.14159) * 0.2;
    s += surfNormal(p) * cushion * uBend * isFocus * ${(CLUSTER_W * 0.12).toFixed(1)};
    gl_Position = projectionMatrix * viewMatrix * vec4(s, 1.0);
    // Clusters dissolve towards the left/right edges of the view, as on Griflan.
    vAlpha *= mix(coneFade(gl_Position), 1.0, uFocusMix);
  }
`;

const TILE_FRAG = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uWipe;
  uniform float uDir;
  uniform sampler2D uCur;
  uniform sampler2D uNext;
  uniform float uRollPos;
  varying vec2 vUv;
  varying vec2 vLocal;
  varying vec4 vOwn;
  varying vec4 vFrom;
  varying float vWipe;
  varying float vRoll;
  varying float vAlpha;
  void main() {
    if (vRoll > 0.5) {
      // The slider's fragment shader, as is: below the scroll line the next cluster,
      // above it the current one, both shifted by the scroll position. No fades.
      // Projects sit on one vertical strip with a blank band between them, so each
      // reads as a separate piece as it passes: [current][gap][next].
      float P = 1.0 + ${ROLL_GAP.toFixed(3)};
      float u = (1.0 - vLocal.y) + uRollPos * P;
      vec4 t = vec4(0.0);
      if (u < 1.0) t = texture2D(uCur, vec2(vLocal.x, 1.0 - u));
      else if (u >= P) t = texture2D(uNext, vec2(vLocal.x, 1.0 - (u - P)));
      // Textures are premultiplied (transparent gaps between tiles filter cleanly).
      gl_FragColor = vec4(t.a > 0.0 ? t.rgb / t.a : vec3(0.0), t.a * vAlpha);
      return;
    }
    vec2 uv = vUv;
    // Project step: the previous project's tile rolls up and out while the new one
    // rolls in from below (a vertical wipe through each tile).
    // Scrolling down rolls the content up (new enters from below); scrolling up
    // rolls it down (new enters from above), like the slider.
    if (vWipe > 0.5 && uWipe < 1.0) {
      float y = uDir > 0.0 ? vLocal.y : 1.0 - vLocal.y;
      float ny = y < uWipe ? mod(y + 1.0 - uWipe, 1.0) : mod(y - uWipe, 1.0);
      ny = uDir > 0.0 ? ny : 1.0 - ny;
      uv = y < uWipe
        ? mix(vOwn.xy, vOwn.zw, vec2(vLocal.x, ny))
        : mix(vFrom.xy, vFrom.zw, vec2(vLocal.x, ny));
    }
    vec3 c = texture2D(uAtlas, uv).rgb;
    gl_FragColor = vec4(c, vAlpha);
  }
`;

const GRID_VERT = /* glsl */ `
  uniform vec2 uOffset;
  uniform float uFocusMix;
  varying vec2 vWorld;
  varying float vFade;
  ${SPHERE}
  void main() {
    vec2 p = position.xy;
    vec3 s = sphere(p);
    vWorld = p + uOffset;
    vFade = smoothstep(0.0, 0.35, facing(p, s)) * (1.0 - smoothstep(0.95, 1.4, abs(phiOf(p))));
    gl_Position = projectionMatrix * viewMatrix * vec4(s, 1.0);
    // Grid follows the cone vignette too, but never vanishes completely.
    vFade *= mix(mix(0.2, 1.0, coneFade(gl_Position)), 1.0, uFocusMix);
  }
`;

const GRID_FRAG = /* glsl */ `
  uniform vec2 uCell;
  uniform vec3 uLine;
  uniform vec3 uAccent;
  uniform float uFocusMix;
  varying vec2 vWorld;
  varying float vFade;
  void main() {
    vec2 g = vWorld / uCell;
    vec2 d = abs(fract(g - 0.5) - 0.5) / fwidth(g);
    float lx = 1.0 - min(d.x, 1.0);
    float ly = 1.0 - min(d.y, 1.0);
    vec2 gi = floor(g + 0.5);
    float ax = step(abs(mod(gi.x, 15.0) - 7.0), 0.1) * lx;
    float ay = step(abs(mod(gi.y, 8.0) - 3.0), 0.1) * ly;
    // Accents hide in focus mode so a step (which jumps the view by whole cells) is seamless.
    float accent = max(ax, ay) * (1.0 - uFocusMix);
    float line = max(lx, ly);
    vec3 col = mix(uLine, uAccent, accent);
    gl_FragColor = vec4(col, line * vFade * (1.0 - 0.6 * uFocusMix));
  }
`;

/** JS twin of the shader's rho(): sideways radius at forward angle a. */
const rho = (a: number) => {
  const t = Math.min(1, Math.max(0, (a - RHO_A0) / (RHO_A1 - RHO_A0)));
  return RADIUS_X + (RADIUS_X_FAR - RADIUS_X) * t * t * (3 - 2 * t);
};
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const wrap = (v: number, p: number) => ((((v + p / 2) % p) + p) % p) - p / 2;

type AnimKind = 'in' | 'step' | 'out';
export type StepMode = 'roll' | 'fly';
/** Peak cushion strength per transition (1 = the attached slider's full bend). */
const BEND: Record<AnimKind, number> = { in: 0.7, step: 1, out: 0.35 };

interface Slot {
  project: number;
  cx: number;
  cy: number;
}

export function createGlobe(o: Options) {
  const { canvas, projects, colors } = o;
  const n = projects.length;
  const rowsHalf = Math.max(1, Math.ceil(n / COLS));
  // Repeat the project block often enough that the vertical wrap seam stays far behind
  // the horizon (otherwise the farthest visible row jumps behind the camera).
  const COPIES = Math.max(2, Math.ceil(10 / rowsHalf));
  const ROWS = rowsHalf * COPIES;
  const PW = COLS * CELL_W * HCOPIES;
  const PH = ROWS * CELL_H;

  // Slots: each copy of the block is shifted sideways so duplicates never line up.
  const slots: Slot[] = [];
  projects.forEach((_, k) => {
    const c = k % COLS;
    const r = Math.floor(k / COLS);
    const at = (col: number, row: number) => ({
      cx: col * CELL_W + CELL_W / 2,
      cy: -(row * CELL_H + CELL_H / 2),
    });
    for (let copy = 0; copy < COPIES; copy++) {
      const shift = (copy * (COLS / 2) + Math.floor(copy / 2)) % COLS;
      for (let h = 0; h < HCOPIES; h++) {
        slots.push({ project: k, ...at(((c + shift) % COLS) + h * COLS, r + copy * rowsHalf) });
      }
    }
  });

  // ---- renderer ----
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(new THREE.Color(colors.bg), 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 30000);
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const look = new THREE.Vector3();

  // ---- atlas ----
  const tilesTotal = n * 6;
  const perRow = Math.floor(4096 / CELL_PX_W);
  const atlas = document.createElement('canvas');
  atlas.width = perRow * CELL_PX_W;
  atlas.height = Math.ceil(tilesTotal / perRow) * CELL_PX_H;
  const ctx = atlas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(atlas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;

  const tileRect = (p: number, t: number) => {
    const i = p * 6 + t;
    const w = PATTERNS[p % PATTERNS.length][t < 3 ? 0 : 1][t % 3] * GRID_X - GAP;
    const aspect = w / (TILE_H - GAP);
    const pw = Math.min(CELL_PX_W, Math.round(CELL_PX_H * aspect));
    const x = (i % perRow) * CELL_PX_W;
    const y = Math.floor(i / perRow) * CELL_PX_H;
    return { x, y, w: pw, h: CELL_PX_H };
  };

  const font = (px: number, mono = false, weight = 400) =>
    `${weight} ${px}px ${mono ? '"Geist Mono Variable", ui-monospace, monospace' : '"Geist Variable", system-ui, sans-serif'}`;

  type Box = { x: number; y: number; w: number; h: number };

  /** Draws a tile into any canvas: content is laid out at atlas scale (CELL_PX_H tall)
      and scaled to the box, so the composed focus clusters get crisper copies. */
  function drawPlaceholder(p: number, t: number, g = ctx, box: Box = tileRect(p, t)) {
    const sc = box.h / CELL_PX_H;
    const r = { x: 0, y: 0, w: box.w / sc, h: CELL_PX_H };
    const pr = projects[p];
    const palette = colors.tiles;
    const bg = palette[(p + t) % palette.length];
    const dark = bg === colors.text;
    const fg = dark ? colors.textInverse : colors.text;
    g.save();
    g.translate(box.x, box.y);
    g.scale(sc, sc);
    g.beginPath();
    g.rect(r.x, r.y, r.w, r.h);
    g.clip();
    g.fillStyle = bg;
    g.fillRect(r.x, r.y, r.w, r.h);
    g.fillStyle = fg;
    g.strokeStyle = fg;
    const pad = 22;
    switch (t) {
      case 0: {
        g.font = font(52, false, 500);
        wrapText(g, pr.title, r.x + pad, r.y + pad + 46, r.w - pad * 2, 56);
        g.font = font(20, true);
        g.fillText(`${pr.label.toUpperCase()} · ${pr.year}`, r.x + pad, r.y + r.h - pad);
        break;
      }
      case 1: {
        g.globalAlpha = 0.85;
        g.beginPath();
        g.arc(r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.32, 0, Math.PI * 2);
        g.fill();
        break;
      }
      case 2:
      case 5: {
        g.lineWidth = 2;
        g.globalAlpha = 0.5;
        for (let k = 0; k < 6; k++) {
          const y = r.y + pad + 20 + k * 44;
          g.fillRect(r.x + pad, y, (r.w - pad * 2) * (0.35 + ((k * 37 + p * 13) % 60) / 100), 14);
        }
        break;
      }
      case 3: {
        g.font = font(20, true);
        g.fillText(pr.tags.slice(0, 3).join(' · ').toUpperCase(), r.x + pad, r.y + pad + 12);
        g.font = font(84, false, 500);
        g.fillText(String(pr.year), r.x + pad, r.y + r.h - pad);
        break;
      }
      default: {
        g.lineWidth = 1.5;
        g.globalAlpha = 0.45;
        for (let x = r.x; x < r.x + r.w; x += 32) {
          g.beginPath();
          g.moveTo(x + 0.5, r.y);
          g.lineTo(x + 0.5, r.y + r.h);
          g.stroke();
        }
        for (let y = r.y; y < r.y + r.h; y += 32) {
          g.beginPath();
          g.moveTo(r.x, y + 0.5);
          g.lineTo(r.x + r.w, y + 0.5);
          g.stroke();
        }
      }
    }
    g.restore();
  }

  function wrapText(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
    const words = text.split(' ');
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (g.measureText(test).width > max && line) {
        g.fillText(line, x, y);
        line = w;
        y += lh;
      } else line = test;
    }
    g.fillText(line, x, y);
  }

  function drawImage(p: number, t: number, img: HTMLImageElement, g = ctx, r: Box = tileRect(p, t)) {
    const s = Math.max(r.w / img.naturalWidth, r.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.save();
    g.beginPath();
    g.rect(r.x, r.y, r.w, r.h);
    g.clip();
    g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
    g.restore();
  }

  const images: (HTMLImageElement | null)[][] = projects.map(() => Array(6).fill(null));
  projects.forEach((pr, p) => {
    for (let t = 0; t < 6; t++) {
      drawPlaceholder(p, t);
      const src = pr.images.length ? pr.images[t % pr.images.length] : null;
      if (src) {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          images[p][t] = img;
          drawImage(p, t, img);
          texture.needsUpdate = true;
          recompose(p);
          requestRender();
        };
        img.src = src;
      }
    }
  });
  texture.needsUpdate = true;
  // Redraw once web fonts are ready so placeholder labels use Geist.
  document.fonts?.ready.then(() => {
    projects.forEach((pr, p) => {
      for (let t = 0; t < 6; t++) if (!pr.images.length) drawPlaceholder(p, t);
    });
    texture.needsUpdate = true;
    rollTex.forEach((r) => r.project >= 0 && compose(r, r.project));
    requestRender();
  });

  /** A project's tile rect inside its cluster, [x0, y0, w, h] in 0..1 (y up). */
  const localRect = (p: number, t: number) => {
    const row = t < 3 ? 0 : 1;
    const units = PATTERNS[p % PATTERNS.length][row];
    const x0 = units.slice(0, t % 3).reduce((a, b) => a + b, 0) / CLUSTER_UNITS;
    return [x0, row === 0 ? 0.5 : 0, units[t % 3] / CLUSTER_UNITS, 0.5];
  };

  // ---- composed clusters for roll focus (two canvases: current + next) ----
  const CL_PX_W = 1800;
  const clK = CL_PX_W / (CLUSTER_W - GAP);
  const CL_PX_H = Math.round((CLUSTER_H - GAP) * clK);
  const rollTex = [0, 1].map(() => {
    const c = document.createElement('canvas');
    c.width = CL_PX_W;
    c.height = CL_PX_H;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.NoColorSpace;
    tex.premultiplyAlpha = true;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return { g: c.getContext('2d')!, tex, project: -1 };
  });

  function compose(r: (typeof rollTex)[number], p: number) {
    r.project = p;
    r.g.clearRect(0, 0, CL_PX_W, CL_PX_H);
    for (let t = 0; t < 6; t++) {
      const [x0, y0, w, h] = localRect(p, t);
      const box = {
        x: x0 * CLUSTER_W * clK,
        y: (1 - y0 - h) * CLUSTER_H * clK,
        w: (w * CLUSTER_W - GAP) * clK,
        h: (h * CLUSTER_H - GAP) * clK,
      };
      drawPlaceholder(p, t, r.g, box);
      const img = images[p]?.[t];
      if (img) drawImage(p, t, img, r.g, box);
    }
    r.tex.needsUpdate = true;
  }

  function recompose(p: number) {
    rollTex.forEach((r) => r.project === p && compose(r, p));
  }

  /** Texture showing project p, reusing a canvas that already has it. */
  function texFor(p: number, keep: number) {
    const hit = rollTex.find((r) => r.project === p);
    if (hit) return hit.tex;
    const free = rollTex.find((r) => r.project !== keep) ?? rollTex[0];
    compose(free, p);
    return free.tex;
  }

  /** Atlas rect of a project's tile as [u0, v0, u1, v1]. */
  const atlasUv = (p: number, t: number) => {
    const r = tileRect(p, t);
    return [r.x / atlas.width, 1 - (r.y + r.h) / atlas.height, (r.x + r.w) / atlas.width, 1 - r.y / atlas.height];
  };

  // ---- tiles (one instanced mesh) ----
  const count = slots.length * 6;
  const geo = new THREE.InstancedBufferGeometry();
  // Enough segments for the single-plane cushion in roll focus (the slider uses 32×32).
  const base = new THREE.PlaneGeometry(1, 1, 24, 12);
  geo.index = base.index;
  geo.setAttribute('position', base.getAttribute('position'));
  geo.setAttribute('uv', base.getAttribute('uv'));
  const aCenter = new Float32Array(count * 2);
  const aSize = new Float32Array(count * 2);
  const aUv = new Float32Array(count * 4);
  const aProject = new Float32Array(count);
  const aTile = new Float32Array(count);
  const aLocal = new Float32Array(count * 4);
  let k = 0;
  for (const s of slots) {
    const pat = PATTERNS[s.project % PATTERNS.length];
    for (let row = 0; row < 2; row++) {
      let x = s.cx - CLUSTER_W / 2;
      const y = s.cy + (row === 0 ? 1 : -1) * (TILE_H / 2);
      pat[row].forEach((units, col) => {
        const w = units * GRID_X;
        const t = row * 3 + col;
        aCenter.set([x + w / 2, y], k * 2);
        aSize.set([w - GAP, TILE_H - GAP], k * 2);
        aUv.set(atlasUv(s.project, t), k * 4);
        aProject[k] = s.project;
        aTile[k] = t;
        aLocal.set(
          [(x - (s.cx - CLUSTER_W / 2)) / CLUSTER_W, row === 0 ? 0.5 : 0, w / CLUSTER_W, 0.5],
          k * 4,
        );
        x += w;
        k++;
      });
    }
  }
  geo.setAttribute('iCenter', new THREE.InstancedBufferAttribute(aCenter, 2));
  geo.setAttribute('iSize', new THREE.InstancedBufferAttribute(aSize, 2));
  geo.setAttribute('iUv', new THREE.InstancedBufferAttribute(aUv, 4));
  geo.setAttribute('iProject', new THREE.InstancedBufferAttribute(aProject, 1));
  geo.setAttribute('iTile', new THREE.InstancedBufferAttribute(aTile, 1));
  geo.setAttribute('iLocal', new THREE.InstancedBufferAttribute(aLocal, 4));
  geo.instanceCount = count;

  const uniforms = {
    uR: { value: RADIUS },
    uRx: { value: RADIUS_X },
    uRxFar: { value: RADIUS_X_FAR },
    uLat0: { value: LAT0 },
    uFlat: { value: 0 },
    uCam: { value: new THREE.Vector3() },
    uOffset: { value: new THREE.Vector2() },
    uPeriod: { value: new THREE.Vector2(PW, PH) },
    uFocus: { value: -1 },
    uFocusMix: { value: 0 },
    uBend: { value: 0 },
    uScale: { value: 1 },
    uWipe: { value: 1 },
    uFrom: { value: -1 },
    uFromUv: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) },
    uDir: { value: 1 },
    uRoll: { value: 0 },
    uRollPos: { value: 0 },
    uCur: { value: rollTex[0].tex },
    uNext: { value: rollTex[1].tex },
    uAtlas: { value: texture },
  };
  const tileMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: TILE_VERT,
    fragmentShader: TILE_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const tiles = new THREE.Mesh(geo, tileMat);
  tiles.frustumCulled = false;
  tiles.renderOrder = 1;

  const gridMat = new THREE.ShaderMaterial({
    uniforms: {
      uR: uniforms.uR,
      uRx: uniforms.uRx,
      uRxFar: uniforms.uRxFar,
      uLat0: uniforms.uLat0,
      uFlat: uniforms.uFlat,
      uCam: uniforms.uCam,
      uOffset: uniforms.uOffset,
      uFocusMix: uniforms.uFocusMix,
      uCell: { value: new THREE.Vector2(GRID_X, GRID_Y) },
      uLine: { value: new THREE.Color(colors.line) },
      uAccent: { value: new THREE.Color(colors.accent) },
    },
    vertexShader: GRID_VERT,
    fragmentShader: GRID_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const gridGeo = new THREE.PlaneGeometry(RADIUS_X * Math.PI, RADIUS * 2.4, 240, 200);
  gridGeo.translate(0, RADIUS * 0.6, 0);
  const grid = new THREE.Mesh(gridGeo, gridMat);
  grid.frustumCulled = false;
  scene.add(grid, tiles);

  // ---- state ----
  const off = new THREE.Vector2(slots[0].cx, slots[0].cy);
  const vel = new THREE.Vector2();
  const drift = new THREE.Vector2(1, 0.35).normalize();
  let zoom = 1;
  let width = 1;
  let height = 1;
  let focus: number | null = null;
  let anim: null | {
    from: { x: number; y: number; z: number; m: number };
    to: { x: number; y: number; z: number; m: number };
    t0: number;
    dur: number;
    kind: AnimKind;
  } = null;
  let raf = 0;
  let running = true;

  function resize() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    pose(uniforms.uFocusMix.value);
    requestRender();
  }

  /** Camera between the browse pose (m=0) and straight above the focused cluster (m=1). */
  let focusDist = 1000;
  function pose(m: number) {
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const aspect = width / height;
    // Focused cluster runs full bleed like Griflan: ~97% of the width, or nearly the full
    // height on wide screens; the pill floats over its top edge.
    const d = Math.max(CLUSTER_W / (0.97 * aspect * 2 * t), CLUSTER_H / (0.985 * 2 * t));
    focusDist = d;
    const L = THREE.MathUtils.lerp;
    const pr = THREE.MathUtils.degToRad(BROWSE.pitch);
    const by = BROWSE.h - Math.sin(pr) * 1000;
    const bz = BROWSE.z - Math.cos(pr) * 1000;
    camera.position.set(0, L(BROWSE.h, d, m), L(BROWSE.z, 0, m));
    look.set(0, L(by, 0, m), L(bz, 0, m));
    camera.up.set(0, 1 - m, -m).normalize();
    camera.lookAt(look);
    camera.updateMatrixWorld();
    uniforms.uCam.value.copy(camera.position);
  }

  /** Screen point → plane point relative to the offset (ray vs. curved surface). */
  function planeAt(px: number, py: number) {
    ndc.set((px / width) * 2 - 1, -(py / height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const { origin: o, direction: d } = raycaster.ray;
    // Height of a world point above the globe surface (negative = below).
    const fl = uniforms.uFlat.value;
    const above = (t: number) => {
      const x = o.x + t * d.x;
      const y = o.y + t * d.y + RADIUS;
      const z = o.z + t * d.z;
      const rr = rho(Math.atan2(-z, y));
      const sb = Math.max(-1, Math.min(1, x / rr));
      const curved = Math.hypot(y, z) - RADIUS - rr * (Math.sqrt(1 - sb * sb) - 1);
      return curved * (1 - fl) + (y - RADIUS) * fl;
    };
    // March along the ray to the first crossing, then bisect.
    let t0 = 0;
    let t1 = 0;
    const far = RADIUS * 4;
    const stepT = far / 160;
    for (let t = stepT; t <= far; t += stepT) {
      if (above(t) < 0) {
        t0 = t - stepT;
        t1 = t;
        break;
      }
    }
    if (!t1) return null;
    for (let i = 0; i < 24; i++) {
      const tm = (t0 + t1) / 2;
      if (above(tm) > 0) t0 = tm;
      else t1 = tm;
    }
    const x = o.x + t1 * d.x;
    const y = o.y + t1 * d.y;
    const z = o.z + t1 * d.z;
    const a = Math.atan2(-z, y + RADIUS);
    const rr = rho(a);
    const b = Math.asin(Math.max(-1, Math.min(1, x / rr)));
    const k = Math.max(Math.cos(LAT0 + a), 1e-3) / Math.cos(LAT0);
    return { x: ((b * rr) / k) * (1 - fl) + x * fl, y: a * RADIUS * (1 - fl) - z * fl };
  }

  function pick(px: number, py: number) {
    const p = planeAt(px, py);
    return p && { x: p.x + off.x, y: p.y + off.y };
  }

  function hit(px: number, py: number): number | null {
    const w = pick(px, py);
    if (!w) return null;
    for (const s of slots) {
      const dx = wrap(w.x - s.cx, PW);
      const dy = wrap(w.y - s.cy, PH);
      if (Math.abs(dx) < CLUSTER_W / 2 + 8 && Math.abs(dy) < CLUSTER_H / 2 + 8) return s.project;
    }
    return null;
  }

  /** Nearest copy of a project to the current view, as an absolute offset target. */
  function nearest(project: number) {
    let best = { x: 0, y: 0, d: Infinity };
    for (const s of slots) {
      if (s.project !== project) continue;
      const dx = wrap(s.cx - off.x, PW);
      const dy = wrap(s.cy - off.y, PH);
      const d = dx * dx + dy * dy;
      if (d < best.d) best = { x: off.x + dx, y: off.y + dy, d };
    }
    return best;
  }

  function animateTo(x: number, y: number, z: number, m: number, kind: AnimKind) {
    const dur = o.reducedMotion ? 0 : kind === 'step' ? 1050 : 950;
    anim = {
      from: { x: off.x, y: off.y, z: zoom, m: uniforms.uFocusMix.value },
      to: { x, y, z, m },
      t0: performance.now(),
      dur,
      kind,
    };
    vel.set(0, 0);
    requestRender();
  }

  /** How focus mode steps between projects: 'roll' keeps the cluster in place and rolls
      its content vertically; 'fly' sends the camera across to the next cluster
      (the List view slider). Chosen when focus mode is entered. */
  let stepMode: StepMode = 'roll';

  // Roll state, straight from the slider: wheel adds to a target position (1 = one
  // project), the position eases after it, and when it catches up it snaps to the
  // nearest whole project. Intensity (signed) drives the cushion and scale.
  const roll = { pos: 0, target: 0, i: 0, iTarget: 0, moving: false, snapping: false, settled: 0 };
  const modn = (v: number) => ((Math.round(v) % n) + n) % n;

  function startRoll(project: number) {
    Object.assign(roll, { pos: project, target: project, i: 0, iTarget: 0, moving: false, snapping: false, settled: project });
    uniforms.uRoll.value = 1;
  }

  /** At rest on a whole project: swap to that project's own cluster copy. The jump is
      whole grid cells, so the grid is identical and nothing visibly moves. */
  function settleRoll() {
    roll.pos = roll.target = Math.round(roll.pos);
    roll.moving = roll.snapping = false;
    roll.settled = roll.pos;
    const p = modn(roll.pos);
    if (uniforms.uFocus.value !== p) {
      const t = nearest(p);
      off.set(t.x, t.y);
      uniforms.uFocus.value = p;
    }
  }

  function rollBy(delta: number, kick: number) {
    roll.target += delta;
    roll.iTarget = Math.max(-1, Math.min(1, roll.iTarget + kick));
    roll.moving = true;
    roll.snapping = false;
    // Whole-project moves (wheel notch, keys) already know where they land: name the
    // project right away instead of waiting for the slow ease to finish.
    const whole = Math.round(roll.target);
    if (Math.abs(roll.target - whole) < 1e-6) {
      roll.target = whole;
      roll.snapping = true;
      const p = modn(whole);
      if (p !== focus) {
        const dir = whole > roll.settled ? 1 : -1;
        focus = p;
        o.onFocus(p, dir, stepMode);
      }
    }
    requestRender();
  }

  function setFocus(project: number | null, dir?: 1 | -1, mode?: StepMode, fly = false) {
    const prevFocus = focus;
    focus = project;
    if (mode) stepMode = mode;
    else if (prevFocus === null) stepMode = 'roll';
    if (project === null) {
      if (uniforms.uRoll.value) settleRoll();
      uniforms.uFrom.value = -1;
      animateTo(off.x, off.y, 1, 0, 'out');
      o.onFocus(null);
      return;
    }
    const stepping = prevFocus !== null && prevFocus !== project;
    const d: 1 | -1 = dir ?? (stepping && project < prevFocus ? -1 : 1);
    const t = nearest(project);
    if (stepping && (fly || stepMode === 'fly')) {
      // Fly step (List view): the camera travels to the next cluster, which starts out
      // showing the project we left and wipes to its own content on the way.
      if (stepMode === 'roll') startRoll(project);
      else {
        uniforms.uFrom.value = prevFocus;
        uniforms.uDir.value = d;
        uniforms.uFromUv.value.forEach((v, i) => v.fromArray(atlasUv(prevFocus, i)));
      }
      uniforms.uFocus.value = project;
      animateTo(t.x, t.y, 1, 1, 'step');
    } else if (stepping) {
      // Roll step (keys / select): scroll the slider by whole projects, shortest way round.
      let delta = project - modn(roll.target);
      if (delta > n / 2) delta -= n;
      if (delta < -n / 2) delta += n;
      if (o.reducedMotion) {
        roll.target = roll.pos = Math.round(roll.target) + delta;
        settleRoll();
        requestRender();
      } else rollBy(Math.round(roll.target) + delta - roll.target, Math.sign(delta) * 0.6);
    } else {
      uniforms.uFrom.value = -1;
      uniforms.uFocus.value = project;
      if (stepMode === 'roll') startRoll(project);
      animateTo(t.x, t.y, 1, 1, 'in');
    }
    o.onFocus(project, stepping ? d : undefined, stepMode);
  }

  function step(dir: 1 | -1) {
    if (focus === null) return;
    if (stepMode === 'roll' && uniforms.uRoll.value) {
      // Relative to where the slider is heading, so quick repeats keep stacking.
      setFocus(((modn(roll.target) + dir) % n + n) % n, dir);
      return;
    }
    setFocus((focus + dir + n) % n, dir);
  }

  // ---- input ----
  let dragging = false;
  let moved = 0;
  let last = { x: 0, y: 0, t: 0 };
  let downAt = { x: 0, y: 0 };
  let grab: { x: number; y: number } | null = null;
  const grabOff = new THREE.Vector2();

  function onDown(e: PointerEvent) {
    if (e.button !== 0) return;
    dragging = true;
    moved = 0;
    last = { x: e.clientX, y: e.clientY, t: performance.now() };
    downAt = { x: e.clientX, y: e.clientY };
    const rect = canvas.getBoundingClientRect();
    grab = planeAt(e.clientX - rect.left, e.clientY - rect.top);
    grabOff.copy(off);
    vel.set(0, 0);
    canvas.setPointerCapture(e.pointerId);
  }

  function onMove(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    if (!dragging) {
      canvas.style.cursor = hit(e.clientX - rect.left, e.clientY - rect.top) !== null ? 'pointer' : 'grab';
      return;
    }
    const now = performance.now();
    moved = Math.max(moved, Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y));
    const cur = planeAt(e.clientX - rect.left, e.clientY - rect.top);
    if (moved > 4 && focus === null && grab && cur) {
      canvas.style.cursor = 'grabbing';
      // Keep the grabbed point under the pointer (true "grab" under perspective).
      const nx = grabOff.x + (grab.x - cur.x);
      const ny = grabOff.y + (grab.y - cur.y);
      const dt = Math.max(1, now - last.t);
      const ddx = Math.max(-300, Math.min(300, nx - off.x));
      const ddy = Math.max(-300, Math.min(300, ny - off.y));
      vel.set(ddx / dt, ddy / dt).multiplyScalar(16);
      off.set(off.x + ddx, off.y + ddy);
      grabOff.set(off.x - (grab.x - cur.x), off.y - (grab.y - cur.y));
      if (vel.lengthSq() > 0.01) drift.copy(vel).normalize();
      requestRender();
    }
    last = { x: e.clientX, y: e.clientY, t: now };
  }

  function onUp(e: PointerEvent) {
    if (!dragging) return;
    dragging = false;
    canvas.releasePointerCapture(e.pointerId);
    if (performance.now() - last.t > 80) vel.set(0, 0);
    if (moved <= 4) {
      const rect = canvas.getBoundingClientRect();
      const p = hit(e.clientX - rect.left, e.clientY - rect.top);
      if (p !== null && p !== focus) setFocus(p, undefined, undefined, focus !== null);
      else if (p === null && focus !== null) setFocus(null);
    }
    canvas.style.cursor = 'grab';
    requestRender(); // hand the throw straight to the loop (inertia → drift)
  }

  let wheelAcc = 0;
  let wheelLock = 0;
  function onWheel(e: WheelEvent) {
    e.preventDefault();
    if (focus !== null && stepMode === 'roll' && !o.reducedMotion) {
      const raw = e.deltaY + e.deltaX;
      // A mouse-wheel notch (line mode, or one big delta) moves a whole project at once;
      // trackpads send many small deltas and keep the slider's continuous scrub.
      if (e.deltaMode === 1 || Math.abs(raw) >= 50) {
        const dir = Math.sign(raw);
        rollBy(Math.round(roll.target) + dir - roll.target, dir * 0.5);
      } else {
        const d = raw * 0.0025;
        rollBy(d, d);
      }
      return;
    }
    if (focus !== null) {
      if (performance.now() < wheelLock) return;
      wheelAcc += e.deltaY + e.deltaX;
      if (Math.abs(wheelAcc) > 40) {
        step(wheelAcc > 0 ? 1 : -1);
        wheelAcc = 0;
        wheelLock = performance.now() + (o.reducedMotion ? 300 : 1050); // let each wipe land
      }
      return;
    }
    const k = WORLD_PER_PX * (e.deltaMode === 1 ? 16 : 1);
    const dx = e.shiftKey ? e.deltaY : e.deltaX;
    const dy = e.shiftKey ? 0 : e.deltaY;
    off.x += dx * k;
    off.y -= dy * k;
    requestRender();
  }

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.style.cursor = 'grab';
  canvas.style.touchAction = 'none';

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  // Start with the first cluster just below the middle of the view, like Griflan.
  const start = planeAt(width / 2, height * 0.86);
  if (start) off.set(slots[0].cx - start.x, slots[0].cy - start.y);

  // ---- loop ----
  let prev = performance.now();
  function frame(now: number) {
    raf = 0;
    if (!running) return;
    const dt = Math.min(64, now - prev) / 16.67;
    prev = now;
    let active = false;

    if (anim) {
      const t = anim.dur ? Math.min(1, (now - anim.t0) / anim.dur) : 1;
      const e = ease(t);
      off.x = anim.from.x + (anim.to.x - anim.from.x) * e;
      off.y = anim.from.y + (anim.to.y - anim.from.y) * e;
      // Zoom eases in log space so the fly-in feels even.
      zoom = Math.exp(Math.log(anim.from.z) + (Math.log(anim.to.z) - Math.log(anim.from.z)) * e);
      uniforms.uFocusMix.value = anim.from.m + (anim.to.m - anim.from.m) * e;
      // Cushion swells mid-flight and settles flat on landing; the wipe trails the
      // camera slightly so the old content is seen leaving before the new arrives.
      uniforms.uBend.value = Math.sin(Math.PI * t) * BEND[anim.kind];
      uniforms.uWipe.value = anim.kind === 'step' ? ease(Math.min(1, Math.max(0, (t - 0.08) / 0.82))) : 1;
      if (t >= 1) {
        anim = null;
        uniforms.uBend.value = 0;
        uniforms.uWipe.value = 1;
        uniforms.uFrom.value = -1;
        if (focus === null) {
          uniforms.uFocus.value = -1;
          uniforms.uRoll.value = 0;
        }
      }
      active = true;
    } else if (!dragging && focus === null) {
      // The globe never stops (Griflan): a throw's momentum decays straight into the
      // endless drift, in the direction it was thrown. No idle wait.
      const tx = o.reducedMotion ? 0 : drift.x * DRIFT_SPEED;
      const ty = o.reducedMotion ? 0 : drift.y * DRIFT_SPEED;
      const decay = Math.pow(0.93, dt);
      vel.set(tx + (vel.x - tx) * decay, ty + (vel.y - ty) * decay);
      off.addScaledVector(vel, dt);
      active = !o.reducedMotion || vel.lengthSq() > 0.0004;
    } else if (dragging) {
      active = true;
    }

    if (focus !== null && uniforms.uRoll.value) {
      // The slider's animate(): intensity chases its target fast (0.5), position slowly
      // (0.05); the intensity target decays (0.98) so the cushion relaxes on its own.
      roll.i += (roll.iTarget - roll.i) * (1 - Math.pow(0.5, dt));
      roll.pos += (roll.target - roll.pos) * (1 - Math.pow(0.95, dt));
      roll.iTarget *= Math.pow(0.98, dt);
      const delta = Math.abs(roll.target - roll.pos);
      if (delta < 0.001 && roll.moving && !roll.snapping) {
        roll.snapping = true;
        roll.target = Math.round(roll.pos);
        const p = modn(roll.target);
        if (p !== focus) {
          focus = p;
          o.onFocus(p, roll.target > roll.settled ? 1 : -1, stepMode);
        }
      }
      if (delta < 0.0001 && roll.moving) settleRoll();
      if (Math.abs(roll.iTarget) < 0.0005 && Math.abs(roll.i) < 0.0005) roll.i = roll.iTarget = 0;
      const cur = ((Math.floor(roll.pos) % n) + n) % n;
      const next = (cur + 1) % n;
      uniforms.uCur.value = texFor(cur, next);
      uniforms.uNext.value = texFor(next, cur);
      uniforms.uRollPos.value = roll.pos - Math.floor(roll.pos);
      if (!anim) uniforms.uBend.value = roll.i;
      if (roll.moving || roll.i !== 0) active = true;
    }

    // Animations interpolate absolute from/to values each frame, so wrapping here is safe.
    off.set(((off.x % PW) + PW) % PW, ((off.y % PH) + PH) % PH);
    uniforms.uOffset.value.copy(off);
    // Flatten late in the fly-in so the globe reads as a globe until the camera lands.
    {
      // Bulging towards the camera magnifies the edges (perspective); shrink the plane
      // by exactly that much so the outline stays where it was at rest. The mid-side
      // edges lift by cushion 0.5 × amplitude; a little extra keeps a margin.
      const b = uniforms.uBend.value;
      const lift = Math.max(0, b) * 0.5 * CLUSTER_W * 0.12;
      uniforms.uScale.value = b >= 0 ? (focusDist - lift) / focusDist - 0.015 * b : 1 + 0.1 * b;
    }
    const fm = uniforms.uFocusMix.value;
    uniforms.uFlat.value = fm * fm * (3 - 2 * fm);
    pose(uniforms.uFocusMix.value);
    renderer.render(scene, camera);
    o.onMove(off.x, off.y);
    if (active) requestRender();
  }

  function requestRender() {
    if (!raf && running) raf = requestAnimationFrame(frame);
  }

  const onVis = () => {
    if (!document.hidden) {
      prev = performance.now();
      requestRender();
    }
  };
  document.addEventListener('visibilitychange', onVis);
  requestRender();

  return {
    focus: (project: number | null, mode?: StepMode) => setFocus(project, undefined, mode),
    step,
    get focused() {
      return focus;
    },
    get mode() {
      return stepMode;
    },
    /** Switch how steps behave without moving (e.g. List view while already focused). */
    setMode(mode: StepMode) {
      if (mode === 'fly' && uniforms.uRoll.value) {
        settleRoll();
        uniforms.uRoll.value = 0;
        requestRender();
      } else if (mode === 'roll' && focus !== null && !uniforms.uRoll.value) startRoll(focus);
      stepMode = mode;
      if (focus !== null) o.onFocus(focus, undefined, mode);
    },
    /** Keyboard pan in browse mode. */
    nudge(dx: number, dy: number) {
      vel.set(dx * 9, dy * 9);
      requestRender();
    },
    /** Focus the project nearest the centre of the view. */
    focusCenter(mode?: StepMode) {
      const p = hit(width / 2, height / 2);
      if (p !== null) return setFocus(p, undefined, mode);
      let best = { p: 0, d: Infinity };
      for (const s of slots) {
        const dx = wrap(s.cx - off.x, PW);
        const dy = wrap(s.cy - off.y, PH);
        const d = dx * dx + dy * dy;
        if (d < best.d) best = { p: s.project, d };
      }
      setFocus(best.p, undefined, mode);
    },
    pause() {
      running = false;
      cancelAnimationFrame(raf);
      raf = 0;
    },
    resume() {
      running = true;
      prev = performance.now();
      resize();
    },
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      renderer.dispose();
      texture.dispose();
      geo.dispose();
      tileMat.dispose();
      gridMat.dispose();
    },
  };
}
