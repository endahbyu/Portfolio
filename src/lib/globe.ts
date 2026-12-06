/**
 * Work globe (ref. labs.griflan.com, rebuilt in WebGL/Three.js instead of WebGPU).
 *
 * A flat, endlessly repeating wall of project clusters is wrapped onto a big sphere
 * in the vertex shader and viewed through an orthographic camera, so clusters bend
 * and fade towards the edges. Each project = one cluster of 6 tiles (2 rows × 3).
 * Every project appears twice, half a period apart, so duplicates never sit together.
 *
 * Browse: drag with inertia, wheel / shift+wheel, arrow keys, slow drift when idle.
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
  onFocus: (index: number | null) => void;
  onMove: (x: number, y: number) => void;
}

// ---- layout (world units) ----
const CELL_W = 820;
const CELL_H = 600;
const COLS = 6;
const TILE_H = 140;
const GAP = 6;
const ROW_W = 440;
/** Row width patterns (each row sums to ROW_W); a project picks one by index. */
const PATTERNS = [
  [[190, 120, 130], [120, 110, 210]],
  [[150, 150, 140], [200, 120, 120]],
  [[120, 200, 120], [140, 140, 160]],
  [[210, 120, 110], [110, 210, 120]],
];
const CLUSTER_W = ROW_W + GAP * 2;
const CLUSTER_H = TILE_H * 2 + GAP;
const RADIUS = 1150;
/** World units per CSS pixel at zoom 1. */
const WORLD_PER_PX = 1.55;
const GRID_X = CELL_W / 5;
const GRID_Y = CELL_H / 4;

// ---- atlas ----
const CELL_PX_W = 512;
const CELL_PX_H = 344;

const SPHERE = /* glsl */ `
  uniform float uR;
  vec3 sphere(vec2 p) {
    float th = p.x / uR;
    float ph = p.y / uR;
    return vec3(uR * sin(th) * cos(ph), uR * sin(ph), uR * cos(th) * cos(ph));
  }
`;

const TILE_VERT = /* glsl */ `
  attribute vec2 iCenter;
  attribute vec2 iSize;
  attribute vec4 iUv;
  attribute float iProject;
  uniform vec2 uOffset;
  uniform vec2 uPeriod;
  uniform float uFocus;
  uniform float uFocusMix;
  varying vec2 vUv;
  varying float vAlpha;
  ${SPHERE}
  void main() {
    vec2 c = iCenter - uOffset;
    c = mod(c + 0.5 * uPeriod, uPeriod) - 0.5 * uPeriod;
    vec2 p = c + position.xy * iSize;
    vec3 s = sphere(p);
    float fade = smoothstep(0.08, 0.6, s.z / uR);
    float isFocus = 1.0 - step(0.5, abs(iProject - uFocus));
    vAlpha = fade * mix(1.0, mix(0.1, 1.0, isFocus), uFocusMix);
    vUv = mix(iUv.xy, iUv.zw, uv);
    gl_Position = projectionMatrix * viewMatrix * vec4(s.xy, s.z - uR, 1.0);
  }
`;

const TILE_FRAG = /* glsl */ `
  uniform sampler2D uAtlas;
  varying vec2 vUv;
  varying float vAlpha;
  void main() {
    vec3 c = texture2D(uAtlas, vUv).rgb;
    gl_FragColor = vec4(c, vAlpha);
  }
`;

const GRID_VERT = /* glsl */ `
  uniform vec2 uOffset;
  varying vec2 vWorld;
  varying float vFade;
  ${SPHERE}
  void main() {
    vec2 p = position.xy;
    vec3 s = sphere(p);
    vWorld = p + uOffset;
    vFade = smoothstep(0.0, 0.7, s.z / uR);
    gl_Position = projectionMatrix * viewMatrix * vec4(s.xy, s.z - uR, 1.0);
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
    float accent = max(ax, ay);
    float line = max(lx, ly);
    vec3 col = mix(uLine, uAccent, accent);
    gl_FragColor = vec4(col, line * vFade * (1.0 - 0.6 * uFocusMix));
  }
`;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const wrap = (v: number, p: number) => ((((v + p / 2) % p) + p) % p) - p / 2;

interface Slot {
  project: number;
  cx: number;
  cy: number;
}

export function createGlobe(o: Options) {
  const { canvas, projects, colors } = o;
  const n = projects.length;
  const rowsHalf = Math.max(1, Math.ceil(n / COLS));
  const ROWS = rowsHalf * 2;
  const PW = COLS * CELL_W;
  const PH = ROWS * CELL_H;

  // Slots: first copy fills the top half, second copy sits half a period away.
  const slots: Slot[] = [];
  projects.forEach((_, k) => {
    const c = k % COLS;
    const r = Math.floor(k / COLS);
    const at = (col: number, row: number) => ({
      cx: col * CELL_W + CELL_W / 2,
      cy: -(row * CELL_H + CELL_H / 2),
    });
    slots.push({ project: k, ...at(c, r) });
    slots.push({ project: k, ...at((c + COLS / 2) % COLS, r + rowsHalf) });
  });

  // ---- renderer ----
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(new THREE.Color(colors.bg), 1);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -RADIUS * 4, RADIUS * 4);
  camera.position.z = 10;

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
    const w = PATTERNS[p % PATTERNS.length][t < 3 ? 0 : 1][t % 3];
    const aspect = w / TILE_H;
    const pw = Math.min(CELL_PX_W, Math.round(CELL_PX_H * aspect));
    const x = (i % perRow) * CELL_PX_W;
    const y = Math.floor(i / perRow) * CELL_PX_H;
    return { x, y, w: pw, h: CELL_PX_H };
  };

  const font = (px: number, mono = false, weight = 400) =>
    `${weight} ${px}px ${mono ? '"Geist Mono Variable", ui-monospace, monospace' : '"Geist Variable", system-ui, sans-serif'}`;

  function drawPlaceholder(p: number, t: number) {
    const r = tileRect(p, t);
    const pr = projects[p];
    const palette = colors.tiles;
    const bg = palette[(p + t) % palette.length];
    const dark = bg === colors.text;
    const fg = dark ? colors.textInverse : colors.text;
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    ctx.fillStyle = bg;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = fg;
    ctx.strokeStyle = fg;
    const pad = 22;
    switch (t) {
      case 0: {
        ctx.font = font(52, false, 500);
        wrapText(pr.title, r.x + pad, r.y + pad + 46, r.w - pad * 2, 56);
        ctx.font = font(20, true);
        ctx.fillText(`${pr.label.toUpperCase()} · ${pr.year}`, r.x + pad, r.y + r.h - pad);
        break;
      }
      case 1: {
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.32, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 2:
      case 5: {
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.5;
        for (let k = 0; k < 6; k++) {
          const y = r.y + pad + 20 + k * 44;
          ctx.fillRect(r.x + pad, y, (r.w - pad * 2) * (0.35 + ((k * 37 + p * 13) % 60) / 100), 14);
        }
        break;
      }
      case 3: {
        ctx.font = font(20, true);
        ctx.fillText(pr.tags.slice(0, 3).join(' · ').toUpperCase(), r.x + pad, r.y + pad + 12);
        ctx.font = font(84, false, 500);
        ctx.fillText(String(pr.year), r.x + pad, r.y + r.h - pad);
        break;
      }
      default: {
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.45;
        for (let x = r.x; x < r.x + r.w; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x + 0.5, r.y);
          ctx.lineTo(x + 0.5, r.y + r.h);
          ctx.stroke();
        }
        for (let y = r.y; y < r.y + r.h; y += 32) {
          ctx.beginPath();
          ctx.moveTo(r.x, y + 0.5);
          ctx.lineTo(r.x + r.w, y + 0.5);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function wrapText(text: string, x: number, y: number, max: number, lh: number) {
    const words = text.split(' ');
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > max && line) {
        ctx.fillText(line, x, y);
        line = w;
        y += lh;
      } else line = test;
    }
    ctx.fillText(line, x, y);
  }

  function drawImage(p: number, t: number, img: HTMLImageElement) {
    const r = tileRect(p, t);
    const s = Math.max(r.w / img.naturalWidth, r.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    ctx.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
    ctx.restore();
    texture.needsUpdate = true;
    requestRender();
  }

  projects.forEach((pr, p) => {
    for (let t = 0; t < 6; t++) {
      drawPlaceholder(p, t);
      const src = pr.images.length ? pr.images[t % pr.images.length] : null;
      if (src) {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => drawImage(p, t, img);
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
    requestRender();
  });

  // ---- tiles (one instanced mesh) ----
  const count = slots.length * 6;
  const geo = new THREE.InstancedBufferGeometry();
  const base = new THREE.PlaneGeometry(1, 1, 6, 3);
  geo.index = base.index;
  geo.setAttribute('position', base.getAttribute('position'));
  geo.setAttribute('uv', base.getAttribute('uv'));
  const aCenter = new Float32Array(count * 2);
  const aSize = new Float32Array(count * 2);
  const aUv = new Float32Array(count * 4);
  const aProject = new Float32Array(count);
  let k = 0;
  for (const s of slots) {
    const pat = PATTERNS[s.project % PATTERNS.length];
    for (let row = 0; row < 2; row++) {
      let x = s.cx - CLUSTER_W / 2;
      const y = s.cy + (row === 0 ? 1 : -1) * (TILE_H / 2 + GAP / 2);
      pat[row].forEach((w, col) => {
        const t = row * 3 + col;
        const r = tileRect(s.project, t);
        aCenter.set([x + w / 2, y], k * 2);
        aSize.set([w, TILE_H], k * 2);
        aUv.set(
          [
            r.x / atlas.width,
            1 - (r.y + r.h) / atlas.height,
            (r.x + r.w) / atlas.width,
            1 - r.y / atlas.height,
          ],
          k * 4,
        );
        aProject[k] = s.project;
        x += w + GAP;
        k++;
      });
    }
  }
  geo.setAttribute('iCenter', new THREE.InstancedBufferAttribute(aCenter, 2));
  geo.setAttribute('iSize', new THREE.InstancedBufferAttribute(aSize, 2));
  geo.setAttribute('iUv', new THREE.InstancedBufferAttribute(aUv, 4));
  geo.setAttribute('iProject', new THREE.InstancedBufferAttribute(aProject, 1));
  geo.instanceCount = count;

  const uniforms = {
    uR: { value: RADIUS },
    uOffset: { value: new THREE.Vector2() },
    uPeriod: { value: new THREE.Vector2(PW, PH) },
    uFocus: { value: -1 },
    uFocusMix: { value: 0 },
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
  const gridSize = Math.PI * RADIUS;
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(gridSize, gridSize, 160, 160), gridMat);
  grid.frustumCulled = false;
  scene.add(grid, tiles);

  // ---- state ----
  const off = new THREE.Vector2(slots[0].cx, slots[0].cy);
  const vel = new THREE.Vector2();
  const drift = new THREE.Vector2(1, 0.35).normalize();
  let zoom = 1;
  let width = 1;
  let height = 1;
  let lastInput = performance.now();
  let focus: number | null = null;
  let anim: null | {
    from: { x: number; y: number; z: number; m: number };
    to: { x: number; y: number; z: number; m: number };
    t0: number;
    dur: number;
  } = null;
  let raf = 0;
  let running = true;

  function resize() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    const w = (width * WORLD_PER_PX) / 2;
    const h = (height * WORLD_PER_PX) / 2;
    camera.left = -w;
    camera.right = w;
    camera.top = h;
    camera.bottom = -h;
    camera.updateProjectionMatrix();
    requestRender();
  }

  /** Screen point → world (plane) point, or null outside the sphere. */
  function pick(px: number, py: number) {
    const X = ((px - width / 2) * WORLD_PER_PX) / zoom;
    const Y = (-(py - height / 2) * WORLD_PER_PX) / zoom;
    if (X * X + Y * Y >= RADIUS * RADIUS * 0.98) return null;
    const ph = Math.asin(Y / RADIUS);
    const th = Math.asin(Math.max(-1, Math.min(1, X / (RADIUS * Math.cos(ph)))));
    return { x: th * RADIUS + off.x, y: ph * RADIUS + off.y };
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

  function focusZoom() {
    const vw = width * WORLD_PER_PX;
    const vh = height * WORLD_PER_PX;
    return Math.min((vw * 0.78) / CLUSTER_W, (vh * 0.66) / CLUSTER_H);
  }

  function animateTo(x: number, y: number, z: number, m: number) {
    const dur = o.reducedMotion ? 0 : 950;
    anim = {
      from: { x: off.x, y: off.y, z: zoom, m: uniforms.uFocusMix.value },
      to: { x, y, z, m },
      t0: performance.now(),
      dur,
    };
    vel.set(0, 0);
    requestRender();
  }

  function setFocus(project: number | null) {
    focus = project;
    if (project === null) {
      animateTo(off.x, off.y, 1, 0);
    } else {
      uniforms.uFocus.value = project;
      const t = nearest(project);
      animateTo(t.x, t.y, focusZoom(), 1);
    }
    o.onFocus(project);
  }

  function step(dir: 1 | -1) {
    if (focus === null) return;
    setFocus((focus + dir + n) % n);
  }

  // ---- input ----
  let dragging = false;
  let moved = 0;
  let last = { x: 0, y: 0, t: 0 };
  let downAt = { x: 0, y: 0 };

  function onDown(e: PointerEvent) {
    if (e.button !== 0) return;
    dragging = true;
    moved = 0;
    last = { x: e.clientX, y: e.clientY, t: performance.now() };
    downAt = { x: e.clientX, y: e.clientY };
    vel.set(0, 0);
    canvas.setPointerCapture(e.pointerId);
    lastInput = performance.now();
  }

  function onMove(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    if (!dragging) {
      canvas.style.cursor = hit(e.clientX - rect.left, e.clientY - rect.top) !== null ? 'pointer' : 'grab';
      return;
    }
    const now = performance.now();
    const dx = e.clientX - last.x;
    const dy = e.clientY - last.y;
    moved = Math.max(moved, Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y));
    if (moved > 4 && focus === null) {
      canvas.style.cursor = 'grabbing';
      const k = WORLD_PER_PX / zoom;
      off.x -= dx * k;
      off.y += dy * k;
      const dt = Math.max(1, now - last.t);
      vel.set((-dx * k) / dt, (dy * k) / dt).multiplyScalar(16);
      if (vel.lengthSq() > 0.01) drift.copy(vel).normalize();
      requestRender();
    }
    last = { x: e.clientX, y: e.clientY, t: now };
    lastInput = now;
  }

  function onUp(e: PointerEvent) {
    if (!dragging) return;
    dragging = false;
    canvas.releasePointerCapture(e.pointerId);
    if (performance.now() - last.t > 80) vel.set(0, 0);
    if (moved <= 4) {
      const rect = canvas.getBoundingClientRect();
      const p = hit(e.clientX - rect.left, e.clientY - rect.top);
      if (p !== null && p !== focus) setFocus(p);
      else if (p === null && focus !== null) setFocus(null);
    }
    canvas.style.cursor = 'grab';
  }

  let wheelAcc = 0;
  let wheelLock = 0;
  function onWheel(e: WheelEvent) {
    e.preventDefault();
    lastInput = performance.now();
    if (focus !== null) {
      if (performance.now() < wheelLock) return;
      wheelAcc += e.deltaY + e.deltaX;
      if (Math.abs(wheelAcc) > 40) {
        step(wheelAcc > 0 ? 1 : -1);
        wheelAcc = 0;
        wheelLock = performance.now() + (o.reducedMotion ? 300 : 900);
      }
      return;
    }
    const k = (WORLD_PER_PX / zoom) * (e.deltaMode === 1 ? 16 : 1);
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
      if (t >= 1) {
        anim = null;
        if (focus === null) uniforms.uFocus.value = -1;
      }
      active = true;
    } else if (!dragging && focus === null) {
      if (vel.lengthSq() > 0.0004) {
        off.addScaledVector(vel, dt);
        vel.multiplyScalar(Math.pow(0.93, dt));
        active = true;
      } else if (!o.reducedMotion && now - lastInput > 2500 && !document.hidden) {
        off.addScaledVector(drift, 0.35 * dt);
        active = true;
      } else if (!o.reducedMotion) {
        active = true; // keep ticking until drift kicks in
      }
    }

    // Animations interpolate absolute from/to values each frame, so wrapping here is safe.
    off.set(((off.x % PW) + PW) % PW, ((off.y % PH) + PH) % PH);
    uniforms.uOffset.value.copy(off);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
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
    focus: setFocus,
    step,
    get focused() {
      return focus;
    },
    /** Keyboard pan in browse mode. */
    nudge(dx: number, dy: number) {
      lastInput = performance.now();
      vel.set(dx * 9, dy * 9);
      requestRender();
    },
    /** Focus the project nearest the centre of the view. */
    focusCenter() {
      const p = hit(width / 2, height / 2);
      if (p !== null) return setFocus(p);
      let best = { p: 0, d: Infinity };
      for (const s of slots) {
        const dx = wrap(s.cx - off.x, PW);
        const dy = wrap(s.cy - off.y, PH);
        const d = dx * dx + dy * dy;
        if (d < best.d) best = { p: s.project, d };
      }
      setFocus(best.p);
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
