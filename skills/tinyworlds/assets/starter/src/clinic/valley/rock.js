// The mountain behind the hospital: crags of large broken faces, one row over the other, snow on the highest; and the wall and the steps that carry the terrace.
import { T, TAU, V, box, clamp, lathe, lerp, loft, lump, stone } from '../../ink/kit.js';
import { lantern } from '../../tavern/parts.js'; import { fir } from '../../wild/things.js';
import { H } from '../colours.js'; import { P, STAIRS, TERRACE, brink, high } from '../shape.js';
const M = Math, FRONT = M.PI / 4; // turned by this, x runs along u and z along v
export const uv = (k, u, v, fn, { y = 0, a = 0, on = null } = {}) => { const [x, z] = P(u, v); k.in(T(x, (on ?? high(x, z)) + y, z, 0, FRONT + a), fn); };
// a crag: broken faces between ledges, leaning a little. top: how wide it is above, against its foot; long: how much wider it is along u than deep; snow: how much of its top is white
export function crag(k, r, h, { color = H.rock, snow = 0, seed = 0, top = 0.45, long = 1, n = 8, line = 0.85, fit = (q) => q } = {}) {
  const { rnd } = k, own = Array.from({ length: n }, () => 0.8 + rnd() * 0.4), turn = rnd() * TAU, lx = k.j(0.3) * r, lz = k.j(0.12) * r, m = M.max(2, M.round(h / 1.35)), rings = [], cut = Array.from({ length: n }, () => rnd());
  const at = (t, w) => own.map((o, i) => { const a = (i / n) * TAU + turn, e = w * (o + 0.1 * M.sin(t * 9 + i * 2.3 + seed)); return [M.sin(a) * r * e * long + lx * t * 2, t * h + (t > 0.02 && t < 0.99 ? (cut[i] - 0.5) * 0.36 * (h / m) : t >= 0.99 ? (cut[i] - 0.5) * 0.3 * r * top : 0), M.cos(a) * r * e + lz * t * 2]; }).map(fit), wide = (t) => lerp(1, top, t ** (snow ? 0.8 : 1.12));
  rings.push(at(0, 1)); for (let i = 1; i <= m; i++) { const t = i / m; rings.push(at(t - 0.16 / m, wide(t - 0.5 / m) * 1.02)); if (i < m) rings.push(at(t + 0.06 / m, wide(t - 0.5 / m) * 0.86)); } { const e = rings.at(-1), c = e.reduce((q, w) => q.map((v, i) => v + w[i] / n), [0, 0, 0]); rings.push(e.map((w) => [lerp(c[0], w[0], 0.3), M.max(w[1], c[1]) + r * (top < 0.3 ? 0.42 : top * 0.35), lerp(c[2], w[2], 0.3)])); }
  k.put(loft(rings), { color, line, vary: 0.05, grain: [0.35, 1, 0.2], loose: 0.5, dab: 1.5, crease: 0.86, smooth: 0.93, reach: 0.4 });
  if (snow) { const some = rings.slice(-M.max(3, M.round(rings.length * snow))), cap = some.map((g, i) => { const c = g.reduce((q, w) => q.map((v, j) => v + w[j] / n), [0, 0, 0]); return g.map(([x, y, z], j) => [c[0] + (x - c[0]) * 1.1 + M.sign(x - c[0]) * 0.05, y + (i ? 0.11 : 0.1 - (j % 2 ? 0.1 : 0.55 + 0.4 * cut[j])), c[2] + (z - c[2]) * 1.1 + M.sign(z - c[2]) * 0.05]).map(fit); }); k.put(loft(cap), { color: H.snow, line: 0.5, vary: 0.02, dab: 1.3, crease: 0.6, smooth: 0.6 }); } }
// the peaks stand along the two far sides, in the measure of the yard: [along the side, from its rim, half its depth, half its breadth, how high, how pointed, snow]. The last one of each row belongs to a lower shoulder
const RIM = 15.05, LEFT = [[-9.6, 1.3, 1.35, 3.4, 9.2, 0.05, 0.36], [-7.2, 1.0, 1.1, 2.6, 5.6, 0.14, 0.22], [-5.0, 1.0, 1.25, 3.2, 7.6, 0.06, 0.34], [-3.2, 0.8, 0.95, 2.4, 5.0, 0.16, 0.16], [-1.5, 0.6, 1.0, 2.7, 6.4, 0.08, 0.3], [1.7, 0.9, 0.9, 1.6, 6.6, 0.3, 0], [3.5, 1.0, 0.95, 1.5, 4.6, 0.36, 0], [-6.8, 2.5, 0.75, 1.5, 3.3, 0.5, 0], [3.9, 1.9, 0.75, 1.2, 1.9, 0.5, 0]],
  RIGHT = [[-9.0, 1.3, 1.35, 3.3, 8.0, 0.06, 0.34], [-6.9, 1.0, 1.1, 2.6, 5.8, 0.14, 0.22], [-4.6, 1.1, 1.3, 3.5, 8.9, 0.05, 0.36], [-2.8, 0.8, 0.95, 2.4, 5.3, 0.16, 0.16], [-1.3, 0.7, 1.05, 2.7, 6.9, 0.08, 0.3], [2.5, 1.0, 1.05, 1.5, 6.3, 0.34, 0], [4.2, 0.9, 0.9, 1.3, 4.2, 0.4, 0], [-6.6, 2.5, 0.75, 1.5, 2.9, 0.5, 0], [-2.9, 2.3, 0.75, 1.4, 3.1, 0.5, 0], [3.2, 2.3, 0.85, 1.2, 2.9, 0.5, 0], [4.7, 1.9, 0.7, 1.0, 1.7, 0.55, 0]];
export function mountain(k) {
  // nothing hangs over the rim: what would is cut off there, as the block itself is
  const peak = (x, z, a, y, r, h, o) => { const m = T(x, y, z, 0, a), back = m.clone().invert(), q = V(), fit = ([i, j, l]) => { q.set(i, j, l).applyMatrix4(m); q.x = M.max(-RIM + 0.1 * M.sin(q.z * 2.1), q.x); q.z = M.max(-RIM + 0.1 * M.sin(q.x * 2.3), q.z); q.applyMatrix4(back); return [q.x, q.y, q.z]; }; k.in(m, () => crag(k, r, h, { ...o, fit, n: 9, color: k.rnd() < 0.25 ? H.rockDark : H.rock })); };
  peak(-13.1, -13.1, 0.6, 0.9, 2.3, 7.6, { top: 0.12, snow: 0.4, seed: 5 });
  LEFT.forEach(([s, d, r, w, h, top, snow], i) => peak(-RIM + d, s, M.PI / 2, s > 1 ? -0.4 : 0.9, r, h, { top, snow, long: w / r, seed: i * 1.7 })); RIGHT.forEach(([s, d, r, w, h, top, snow], i) => peak(s, -RIM + d, 0, s > 1 ? -0.4 : 0.9, r, h, { top, snow, long: w / r, seed: 9 + i * 1.7 }));
  for (const [u, v, h] of [[-5.0, -10.9, 1.7], [-6.4, -10.3, 1.2], [5.7, -10.4, 1.6], [5.2, -11.6, 2.1], [-10.9, -6.3, 2.4], [-4.9, -12.6, 2.3]]) uv(k, u, v, () => fir(k, h, 1), { y: -0.06 });
  // blocks that came down
  for (const [u, v, r, h] of [[-9.4, -7.95 - 2.1, 0.5, 0.7], [6.6, -10.4, 0.42, 0.6], [-5.6, -10.0, 0.36, 0.45]]) uv(k, u, v, () => crag(k, r, h + 0.3, { seed: u, top: 0.6 }), { y: -0.3 });
}
// ---------------------------------------------------------------- the terrace: hewn stone, a coping, and broad steps
export const STEPS = 6, RUN = (STAIRS.foot - STAIRS.top) / STEPS, RISE = (TERRACE - 0.08) / STEPS;
// how high one stands at (u, v), on the steps too
export const stand = (u, v) => { const y = high(...P(u, v)); return M.abs(u) < STAIRS.wide && v < STAIRS.foot && v > STAIRS.top - 0.5 ? M.max(y, 0.08 + RISE * clamp((STAIRS.foot - v) / RUN + 0.5, 0, STEPS)) : y; };
export function terrace(k, HANG) {
  const { rnd } = k, W = STAIRS.wide, row = (a, b) => { for (let u = a; u < b - 0.12;) { const w = M.min(0.5 + rnd() * 0.26, b - u), c = u + w / 2, v = brink(c) + 0.34, t = -M.atan((brink(c + 0.2) - brink(c - 0.2)) / 0.4);
      uv(k, c, v, () => { let y = -0.12; while (y < TERRACE - 0.1) { const h = M.min(0.3 + rnd() * 0.1, TERRACE - 0.04 - y); k.put(stone(w * 0.98, h * 0.97, 0.3, rnd, 0.14), { m: T(k.j(0.02), y + h / 2, k.j(0.035)), color: H.stone, line: 0.8, vary: 0.07 }); y += h; } k.put(stone(w * 0.99, 0.86, 0.13, rnd, 0.07), { m: T(0, TERRACE + 0.0, -0.3, -M.PI / 2), color: H.quoin, line: 0.85, vary: 0.05 }); }, { a: t, on: 0 }); u += w; } };
  row(-11.1, -W - 0.35); row(W + 0.35, 8.1);
  // the steps
  for (let i = 0; i < STEPS; i++) { const y = 0.08 + RISE * (i + 1), v = STAIRS.foot - RUN * (i + 0.5), last = i === STEPS - 1; let u = -W; while (u < W - 0.05) { let w = M.min(0.8 + rnd() * 0.5, W - u); if (W - u - w < 0.35) w = W - u; uv(k, u + w / 2, v - (last ? 0.24 : 0.02), () => { k.put(box(w * 0.99, y + 0.06, last ? RUN + 0.5 : RUN + 0.05), { m: T(0, (y - 0.06) / 2 - 0.03, 0), color: H.stone, line: 0.55, vary: 0.05, face: [0, 0, 1] }); k.put(stone(w * 0.985, last ? RUN + 0.55 : RUN + 0.07, 0.09, rnd, 0.1), { m: T(0, y - 0.045, 0.02, -M.PI / 2), color: H.quoin, line: 0.85, vary: 0.05 }); }, { on: 0 }); u += w; } }
  // low walls beside them, and a lamp at each end
  for (const s of [-1, 1]) { const u = s * (W + 0.2); for (let i = 0; i < STEPS; i++) { const y = 0.08 + RISE * (i + 1) + 0.24; uv(k, u, STAIRS.foot - RUN * (i + 0.5), () => { k.put(box(0.3, y + 0.1, RUN + 0.01), { m: T(0, (y - 0.1) / 2, 0), color: H.stone, line: 0.6, vary: 0.05 }); k.put(stone(0.38, RUN + 0.05, 0.09, rnd, 0.1), { m: T(0, y + 0.03, 0, -M.PI / 2), color: H.quoin, line: 0.8 }); }, { on: 0 }); }
    for (const [v, y0, h] of [[STAIRS.foot + 0.22, 0, 0.95], [STAIRS.top - 0.24, TERRACE - 0.5, 1.35]]) { uv(k, u, v, () => { k.put(box(0.42, h, 0.42), { m: T(0, h / 2, 0), color: H.stone, line: 0.9 }); k.put(stone(0.54, 0.54, 0.1, rnd, 0.08), { m: T(0, h + 0.04, 0, -M.PI / 2), color: H.quoin, line: 0.9 }); k.put(lathe([[0.02, 0], [0.09, 0.02], [0.06, 0.06], [0.02, 0.06]], 9), { m: T(0, h + 0.08, 0), color: H.iron, line: 0.6 }); k.in(T(0, h + 0.55, 0), () => lantern(k, 1.0)); }, { on: y0 }); const [x, z] = P(u, v); HANG.push([x, y0 + h + 0.27, z, 0.5]); } }
}
// ---------------------------------------------------------------- the rocks the water comes down between
export const FALLS = [{ u: 9.7, v: -9.0, y: 4.25, to: [9.6, -7.72, 1.95], w: 0.5 }, { u: 9.55, v: -7.42, y: 1.95, to: [9.45, -6.78, -0.17], w: 0.72 }];
export function gorge(k) {
  for (const [u, v, r, h, y] of [[8.6, -8.75, 0.75, 5.3, -0.4], [10.85, -8.75, 0.8, 5.5, -0.4], [8.35, -7.5, 0.72, 2.6, -0.5], [10.8, -7.35, 0.7, 2.7, -0.5], [9.6, -8.3, 0.95, 1.9, -0.12], [9.7, -9.35, 0.72, 3.85, 0], [7.75, -6.95, 0.5, 1.15, -0.6], [11.5, -6.6, 0.55, 1.3, -0.6]]) uv(k, u, v, () => crag(k, r, h, { seed: u * 3, top: 0.62, color: h < 2 && h > 1.5 ? H.rockDark : H.rock, line: M.abs(u - 9.65) < 0.1 ? 0 : 0.85 }), { on: 0, y });
  // the lip: the water comes out between two stones, under a third that has wedged itself across
  for (const [u, v, y, r, s] of [[9.02, -8.95, 4.2, 0.36, [1, 0.9, 1.1]], [10.38, -8.95, 4.2, 0.38, [1, 0.95, 1.1]], [9.7, -9.35, 4.78, 0.52, [1.9, 0.62, 0.9]], [8.75, -7.55, 1.95, 0.27, [1, 0.8, 1]], [10.5, -7.55, 1.95, 0.27, [1, 0.8, 1]]]) uv(k, u, v, () => k.put(lump(r, (d) => 0.84 + 0.16 * M.sin(d[0] * 5 + d[2] * 4 + u), 6, 10), { m: T(0, 0, 0, 0, u, 0).multiply(T(0, 0, 0, 0, -u, 0, s)), color: H.rock, line: 0.9, vary: 0.05, crease: 0.55 }), { on: y });
}
