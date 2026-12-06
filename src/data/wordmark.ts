/**
 * "design" wordmark — glyph construction taken from the Geist Medium font file (geist npm,
 * Geist-Medium.ttf). Anchors are the font's own on-curve points only (extrema and corners,
 * as in paper.design/mono); each quadratic run between them is refit as one cubic whose
 * handles keep the font's tangents. Scale 0.4px per unit, baseline at y 405.6; each glyph
 * sits centred on its previous position. Real metrics: ascender 710, x-height 530,
 * baseline 0, descender −162.
 * Coordinates are in the 1416×520 wordmark frame.
 *
 * verts: [x, y]
 * segs:  [start, end, tangentStart.x, tangentStart.y, tangentEnd.x, tangentEnd.y]
 *        (Figma vector network: control points are vertex + tangent)
 * loops: one array of contours per glyph; each contour lists segment indices in order.
 */
export const WM_WIDTH = 1416;
export const WM_HEIGHT = 520;

export const verts: [number, number][] = [
  [209.4, 410.4],
  [120.6, 299.2],
  [209.4, 188],
  [274.6, 222.8],
  [274.6, 121.6],
  [317, 121.6],
  [317, 405.6],
  [277.4, 405.6],
  [276.2, 373.6],
  [220.6, 373.6],
  [274.6, 299.2],
  [220.6, 224.8],
  [164.6, 299.2],
  [460.85, 410.4],
  [360.05, 299.2],
  [459.65, 188],
  [556.85, 300.8],
  [556.85, 311.6],
  [404.05, 311.6],
  [461.25, 374],
  [509.65, 341.6],
  [553.65, 344.4],
  [404.05, 279.6],
  [512.05, 279.6],
  [459.65, 224],
  [682.42, 410.4],
  [587.22, 338.4],
  [630.82, 336.4],
  [682.42, 374.8],
  [723.62, 348],
  [675.22, 318.4],
  [594.82, 254],
  [680.42, 188],
  [768.42, 258],
  [724.82, 260.4],
  [679.62, 223.6],
  [638.82, 252.4],
  [683.62, 284.4],
  [767.62, 347.6],
  [811.93, 405.6],
  [811.93, 192.8],
  [854.33, 192.8],
  [854.33, 405.6],
  [811.13, 162],
  [811.13, 119.6],
  [855.13, 119.6],
  [855.13, 162],
  [995.96, 470.4],
  [903.16, 409.2],
  [947.16, 406.4],
  [995.96, 435.2],
  [1050.76, 390],
  [1050.76, 359.2],
  [988.76, 394.8],
  [897.16, 291.6],
  [987.16, 188],
  [1052.36, 226.4],
  [1052.36, 192.8],
  [1093.16, 192.8],
  [1093.16, 388.8],
  [995.56, 358.8],
  [1050.76, 291.2],
  [995.56, 224],
  [941.16, 291.2],
  [1153.33, 405.6],
  [1153.33, 192.8],
  [1192.13, 192.8],
  [1192.93, 230],
  [1257.73, 188],
  [1329.73, 268.8],
  [1329.73, 405.6],
  [1287.33, 405.6],
  [1287.33, 281.6],
  [1246.13, 223.6],
  [1195.73, 281.6],
  [1195.73, 405.6],
];

export const segs: [number, number, number, number, number, number][] = [
  [0, 1, -61.43, 0, 0, 54.59],
  [1, 2, 0, -54.59, -61.43, 0],
  [2, 3, 26.01, 0, -12.74, -23.74],
  [3, 4, 0, 0, 0, 0],
  [4, 5, 0, 0, 0, 0],
  [5, 6, 0, 0, 0, 0],
  [6, 7, 0, 0, 0, 0],
  [7, 8, 0, 0, 0, 0],
  [8, 0, -12.5, 25, 26.96, 0],
  [9, 10, 40.76, 0, 0, 34.59],
  [10, 11, 0, -34.73, 40.92, 0],
  [11, 12, -40.44, 0, 0, -34.83],
  [12, 9, 0, 34.54, -40.11, 0],
  [13, 14, -63.77, 0, 0, 60.58],
  [14, 15, 0, -59.71, -63.27, 0],
  [15, 16, 63.87, 0, 0, -59.01],
  [16, 17, 0, 0, 0, 0],
  [17, 18, 0, 0, 0, 0],
  [18, 19, 1.77, 34.47, -36.97, 0],
  [19, 20, 22.05, 0, -7.32, 21.41],
  [20, 21, 0, 0, 0, 0],
  [21, 13, -11.78, 42.07, 42.5, 0],
  [22, 23, 0, 0, 0, 0],
  [23, 24, -2.15, -30.5, 32.68, 0],
  [24, 22, -32.84, 0, 4.05, -30.58],
  [25, 26, -46.23, 0, 3.88, 51.07],
  [26, 27, 0, 0, 0, 0],
  [27, 28, 4.36, 27.43, -26.15, 0],
  [28, 29, 18.1, 0, 0, 22.38],
  [29, 30, 0, -23.8, 17.7, 3.12],
  [30, 31, -37.48, -7.21, 0, 45.32],
  [31, 32, 0, -46.93, -40.8, 0],
  [32, 33, 44.17, 0, -5.06, -46.55],
  [33, 34, 0, 0, 0, 0],
  [34, 35, -1.98, -25.14, 23.63, 0],
  [35, 36, -18.43, 0, 0, -22.15],
  [36, 37, 0, 24.45, -19.57, -3.01],
  [37, 38, 37.36, 6, 0, -45.92],
  [38, 25, 0, 45.88, 39.22, 0],
  [39, 40, 0, 0, 0, 0],
  [40, 41, 0, 0, 0, 0],
  [41, 42, 0, 0, 0, 0],
  [42, 39, 0, 0, 0, 0],
  [43, 44, 0, 0, 0, 0],
  [44, 45, 0, 0, 0, 0],
  [45, 46, 0, 0, 0, 0],
  [46, 43, 0, 0, 0, 0],
  [47, 48, -40.73, 0, 10.5, 42.6],
  [48, 49, 0, 0, 0, 0],
  [49, 50, 7.16, 22.14, -21.55, 0],
  [50, 51, 29.26, 0, 0, 32.2],
  [51, 52, 0, 0, 0, 0],
  [52, 53, -11.33, 23.23, 25.14, 0],
  [53, 54, -57.45, 0, 0, 53.9],
  [54, 55, 0, -52.97, -57.12, 0],
  [55, 56, 26.86, 0, -11.07, -25.64],
  [56, 57, 0, 0, 0, 0],
  [57, 58, 0, 0, 0, 0],
  [58, 59, 0, 0, 0, 0],
  [59, 47, 0, 55.57, 50.82, 0],
  [60, 61, 37.6, 0, -0.43, 33.59],
  [61, 62, 0.44, -34.04, 37.56, 0],
  [62, 63, -37.81, 0, 0, -33.92],
  [63, 60, 0, 33.6, -37.63, 0],
  [64, 65, 0, 0, 0, 0],
  [65, 66, 0, 0, 0, 0],
  [66, 67, 0, 0, 0, 0],
  [67, 68, 10.59, -27.73, -29.09, 0],
  [68, 69, 46.18, 0, 0, -43.53],
  [69, 70, 0, 0, 0, 0],
  [70, 71, 0, 0, 0, 0],
  [71, 72, 0, 0, 0, 0],
  [72, 73, 0, -28.11, 33.16, 0],
  [73, 74, -33.4, 0, 0, -31],
  [74, 75, 0, 0, 0, 0],
  [75, 64, 0, 0, 0, 0],
];

/** Contours per glyph (d, e, s, i, g, n); inner contours are counters. */
export const loops: number[][][] = [
  [[0,1,2,3,4,5,6,7,8],[9,10,11,12]],
  [[13,14,15,16,17,18,19,20,21],[22,23,24]],
  [[25,26,27,28,29,30,31,32,33,34,35,36,37,38]],
  [[39,40,41,42],[43,44,45,46]],
  [[47,48,49,50,51,52,53,54,55,56,57,58,59],[60,61,62,63]],
  [[64,65,66,67,68,69,70,71,72,73,74,75]],
];

/** Advance-width cells (dashed) and their widths in font units, left to right. */
export const cellXs = [89, 327, 551.3, 759.4, 857, 1094.5, 1327];
export const cellUnits = [595, 561, 520, 244, 594, 581];

/**
 * Metric lines (y in frame coords) with their font-unit labels. Scale is 0.4px per unit
 * from the baseline at 405.6, matching Figma (Footer › Wordmark · design).
 */
export const metrics = [
  { y: 121.6, label: '710' },
  { y: 193.6, label: '530' },
  { y: 405.6, label: '0' },
  { y: 470.4, label: '162' },
];

type V = [number, number][];
const r1 = (n: number) => Math.round(n * 10) / 10;

/** SVG path for all glyphs from the (possibly dragged) vertex positions. */
export function glyphPath(v: V = verts): string {
  let d = '';
  for (const glyph of loops) {
    for (const contour of glyph) {
      contour.forEach((si, k) => {
        const [a, b, tsx, tsy, tex, tey] = segs[si];
        if (k === 0) d += `M${r1(v[a][0])} ${r1(v[a][1])}`;
        if (tsx === 0 && tsy === 0 && tex === 0 && tey === 0) d += `L${r1(v[b][0])} ${r1(v[b][1])}`;
        else
          d += `C${r1(v[a][0] + tsx)} ${r1(v[a][1] + tsy)} ${r1(v[b][0] + tex)} ${r1(v[b][1] + tey)} ${r1(v[b][0])} ${r1(v[b][1])}`;
      });
      d += 'Z';
    }
  }
  return d;
}

/** Bézier handles: a line from each anchor to its control point, plus the control points. */
export function handleGeometry(v: V = verts) {
  let lines = '';
  const ends: [number, number][] = [];
  for (const [a, b, tsx, tsy, tex, tey] of segs) {
    if (tsx || tsy) {
      const p: [number, number] = [v[a][0] + tsx, v[a][1] + tsy];
      lines += `M${r1(v[a][0])} ${r1(v[a][1])}L${r1(p[0])} ${r1(p[1])}`;
      ends.push(p);
    }
    if (tex || tey) {
      const p: [number, number] = [v[b][0] + tex, v[b][1] + tey];
      lines += `M${r1(v[b][0])} ${r1(v[b][1])}L${r1(p[0])} ${r1(p[1])}`;
      ends.push(p);
    }
  }
  return { lines, ends };
}

/**
 * Anchor style, as Paper: smooth (diamond) where the curve passes straight through the
 * point, corner (square) where the direction breaks or two straight lines meet.
 */
export const isCorner: boolean[] = verts.map((p, i) => {
  const inSeg = segs.find((s) => s[1] === i);
  const outSeg = segs.find((s) => s[0] === i);
  if (!inSeg || !outSeg) return true;
  const inCurve = inSeg[4] !== 0 || inSeg[5] !== 0;
  const outCurve = outSeg[2] !== 0 || outSeg[3] !== 0;
  if (!inCurve && !outCurve) return true;
  const a = inCurve ? [-inSeg[4], -inSeg[5]] : [p[0] - verts[inSeg[0]][0], p[1] - verts[inSeg[0]][1]];
  const b = outCurve ? [outSeg[2], outSeg[3]] : [verts[outSeg[1]][0] - p[0], verts[outSeg[1]][1] - p[1]];
  const cos = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]));
  return cos < 0.996; // more than ~5° off a straight pass
});
