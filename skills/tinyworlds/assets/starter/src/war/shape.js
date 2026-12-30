// The shape of the battlefield. Two giants fight in a flooded crater, a trench on either side of it. All of it is laid out along the line between the two trenches: u goes from the red side to the blue one, v towards the corner one looks from. P(u, v) -> [x, z] in the measure of a building, from the middle.
import { border, less, patch } from '../ink/skin.js'; export { border, patch };
const M = Math, D = M.SQRT1_2, clamp = (v, a = 0, b = 1) => M.max(a, M.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const P = (u, v) => [(u + v) * D, (v - u) * D], UV = (x, z) => [(x - z) * D, (x + z) * D];
export const HALF = 15.55, DEEP = 1.25, DOWN = -(DEEP - 0.03), LOW = 0.17, LEVEL = -LOW /* the water: all of it at one height */, BED = -0.6 /* what the giants stand on */, FLOOR = -0.9 /* of the trenches */;
// [u, v, how wide, how deep]
// the great crater runs on towards the corner one looks from: there the giants stand on their heads in it. Another one lies behind them
export const CRATERS = [[0, 0, 6.9, 0.85], [-0.6, 7.2, 5.6, 0.74], [0.9, 12.0, 5.0, 0.72], [0.2, -14.4, 3.7, 0.7], [-5.9, -9.6, 2.1, 0.62], [5.4, -8.7, 1.8, 0.58], [6.6, 8.6, 2.2, 0.64], [-5.9, 9.0, 1.7, 0.58], [-1.7, 16.9, 1.7, 0.55], [-13.0, 9.6, 1.4, 0.5], [16.6, -5.6, 0.9, 0.45], [-10.4, -13.4, 1.2, 0.5], [10.6, 12.6, 1.1, 0.5], [-3.7, -14.6, 1.5, 0.55], [17.9, 1.6, 1.0, 0.45], [-18.6, -0.6, 1.0, 0.42], [1.4, 14.4, 0.8, 0.42], [-8.4, 5.6, 0.75, 0.42], [8.3, 4.6, 0.8, 0.42], [-8.2, -5.4, 0.8, 0.42], [8.4, -4.4, 0.7, 0.42], [1.2, -9.8, 0.9, 0.42], [-4.6, 13.7, 0.7, 0.42], [5.2, 13.0, 0.75, 0.42], [-9.0, 12.0, 0.8, 0.42], [10.2, 9.4, 0.8, 0.42], [-15.9, 2.2, 0.7, 0.42], [16.4, -2.4, 0.65, 0.42], [3.4, -13.2, 0.75, 0.42], [-3.8, 7.6, 0.6, 0.4], [4.6, 7.6, 0.65, 0.4], [0.4, 9.3, 0.55, 0.4], [-7.0, 7.3, 0.55, 0.4], [6.9, -1.0, 0.6, 0.4], [-7.4, 1.4, 0.65, 0.4], [-3.0, -11.8, 0.6, 0.4], [7.4, -10.6, 0.6, 0.4], [-7.9, -8.2, 0.55, 0.4], [4.2, 17.2, 0.6, 0.4], [-13.2, 0.9, 0.55, 0.4], [13.1, -1.6, 0.55, 0.4]].map(([u, v, r, d]) => [...P(u, v), r, d]);
// the trenches run in bends, so that nobody can shoot along them
const way = (s) => [[-8.8, 0], [-5.9, 0.95], [-3.0, -0.35], [0.0, 0.9], [3.0, -0.35], [6.0, 0.95], [9.0, 0]].map(([v, o]) => P(s * (10.6 - o), v));
export const TRENCHES = [-1, 1].map((s) => ({ s, path: way(s), wide: 0.62, face: P(-s, 0) /* where the enemy is */ })), RAMP = 2.6;
// how far a place is from a path, and how far along it
export const along = (path, x, z) => { let d = 1e9, s = 0, at = 0; for (let i = 1; i < path.length; i++) { const [a, b] = path[i - 1], [c, e] = path[i], l = M.hypot(c - a, e - b), t = clamp(((x - a) * (c - a) + (z - b) * (e - b)) / (l * l)), q = M.hypot(x - a - (c - a) * t, z - b - (e - b) * t); if (q < d) { d = q; at = s + t * l; } s += l; } return [d, at, s]; };
export const on = (path, s) => { for (let i = 1; i < path.length; i++) { const [a, b] = path[i - 1], [c, e] = path[i], l = M.hypot(c - a, e - b); if (s <= l || i === path.length - 1) { const t = clamp(s / l); return [a + (c - a) * t, b + (e - b) * t, M.atan2(c - a, e - b)]; } s -= l; } };
export const dug = (x, z) => M.min(...TRENCHES.map((t) => along(t.path, x, z)[0] - t.wide));
const edge = (x, z) => { const h = HALF - 0.9, p = M.abs(x) - h, q = M.abs(z) - h; return M.hypot(M.max(p, 0), M.max(q, 0)) + M.min(M.max(p, q), 0) - 0.9; };
export const land = (x, z) => edge(x, z) + 0.16 * M.sin(x * 0.9 + 0.7) * M.cos(z * 0.8) + 0.07 * M.sin(x * 2.3 - z * 1.7), field = (x, z) => M.max(land(x, z), -dug(x, z));
const RISE = [[0, -19.6, 0.7, 3.2], [-20, 1.2, 0.5, 2.6], [20, -1.0, 0.5, 2.6], [-9.5, -10.6, 0.5, 2.0], [9.8, -10.2, 0.45, 1.9], [9.4, 11.0, 0.42, 1.8], [-9.6, 10.8, 0.45, 1.9], [0.8, 20.2, 0.35, 2.0]].map(([u, v, h, r]) => [...P(u, v), h, r]);
// where the ground has to bear something: guns, tents, fires, people. [u, v, how far round]
export const HOLD = [[-7.7, 11.0], [-6.7, -13.2], [7.6, 11.4], [6.7, -13.2]], ROUND = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.2832, l = 2.0 * M.cos(a) * D, w = 0.95 * M.sin(a) * D; return [12.5 + l + w, 6.6 - l + w]; }) /* wide enough for a stretcher to turn */, CARRY = { '-1': ROUND.map(([u, v]) => [-u, -v]), 1: ROUND }, TRUDGE = [[12.4, -7.8], [13.2, -6.9], [14.3, -5.9], [14.8, -5.2], [13.8, -5.6], [12.6, -6.7]], WALKS = [[13.2, 1.9], [14.9, 1.9], [15.4, 2.6], [15.0, 3.6], [13.4, 3.8], [12.7, 2.8]];
// what stands behind the lines, seen from the side it belongs to: [u, v], both turned round for the red side. So far apart that nobody stands in anything
export const CAMP = { fire: [18.0, -0.9], tent: [15.2, -2.7], crates: [17.8, 1.4], keg: [12.9, -4.8], barrels: [16.2, 4.0], shells: [14.1, 2.8], seat: [12.1, -2.3], dig: [12.2, -3.6], flag: [12.0, 4.3], high: { '-1': [16.1, 2.0], 1: [16.6, 2.4] } /* the tall flag: its cloth reaches 2 along the wind and must stay clear of the wall */ };
const FIRM = [[-15.2, 0.2, 1.9], [15.4, 0.6, 1.9], [0.3, 17.0, 1.6], ...HOLD.map(([u, v]) => [u, v, 1.0]), ...CARRY[-1].concat(CARRY[1]).map(([u, v]) => [u, v, 0.5]), ...[-1, 1].flatMap((s) => [[...CAMP.fire, 1.7], [...CAMP.tent, 2.3], [...CAMP.crates, 1.0], [...CAMP.barrels, 1.0], [...CAMP.shells, 1.3], [...CAMP.seat, 0.7], [...CAMP.keg, 0.6], [...CAMP.dig, 0.6], [...CAMP.flag, 0.4], [...CAMP.high[s], 0.4], ...TRUDGE.map(([u, v]) => [u, v, 0.4])].map(([u, v, r]) => [u * s, v * s, r]))].map(([u, v, r]) => [...P(u, v), r]);
// everywhere else it has sunk in, and water stands in what sank: large, ragged puddles that run into one another
const sunk = (x, z, t) => { const n = M.sin(x * 0.62 + 1.7 * M.sin(z * 0.34 + 0.6)) + M.sin(z * 0.7 - x * 0.26 + 1.2 * M.sin(x * 0.45)) + 0.35 * M.sin(x * 1.9 + z * 1.3) * M.cos(z * 2.2 - x * 0.7); let k = smooth(0.35, 1.05, n) * smooth(0.75, 1.7, t) * smooth(-0.5, -1.4, land(x, z)); if (k) for (const [a, b, r] of FIRM) k *= smooth(r, r + 0.9, M.hypot(x - a, z - b)); return k; };
const churn = (x, z) => 0.09 * M.sin(x * 1.7 + M.sin(z * 1.1) * 1.4) * M.sin(z * 1.9 - x * 0.6) + 0.05 * M.sin(x * 3.7 + z * 2.1) * M.cos(z * 3.3 - x * 1.2);
export const high = (x, z) => {
  let h = 0.09 + churn(x, z); for (const [a, b, up, r] of RISE) h += up * M.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)); const t = dug(x, z);
  h += 0.3 * smooth(0.0, 0.3, t) * smooth(1.35, 0.5, t); /* what was dug out lies beside it */
  h -= 0.44 * sunk(x, z, t);
  let pit = 0, lip = 0; for (const [a, b, r, d] of CRATERS) { const w = M.atan2(x - a, z - b), q = M.hypot(x - a, z - b) / (r * (1 + 0.09 * M.sin(w * 3 + a) + 0.06 * M.sin(w * 5 + b))); if (q < 1.7) { const k = 1 - smooth(0.25, 1.0, q); pit = M.max(pit, (d + 0.06) * k); lip = M.max(lip, 0.2 * M.min(1, r / 2) * M.exp(-(((q - 1.12) / 0.2) ** 2))); } }
  /* two that touch are one: no wall between them */ h += lip * M.max(0, 1 - pit * 6) - pit;
  const [u, v] = UV(x, z), rut = M.abs(M.abs(M.abs(u) - 13.1 + 0.5 * M.sin(v * 0.5)) - 0.36); h -= 0.11 * smooth(0.2, 0.05, rut) - 0.05 * smooth(0.12, 0.0, M.abs(rut - 0.24));
  return M.max(h, BED); };
// the floor of a trench: down in the middle, up to the field at both ends
export const floor = (x, z) => { const t = TRENCHES.reduce((a, b) => (along(a.path, x, z)[0] < along(b.path, x, z)[0] ? a : b)), [, s, l] = along(t.path, x, z), e = M.min(s, l - s); return FLOOR + (high(x, z) + 0.02 - FLOOR) * smooth(RAMP, 0.0, e) + 0.03 * M.sin(x * 4 + z * 3); };
// less than 0 where water stands: about how far it is to its bank
export const pool = (x, z) => M.max((high(x, z) - LEVEL) / 0.3, -dug(x, z), land(x, z) + 0.1);
export const box4 = [-HALF - 0.4, -HALF - 0.4, HALF + 0.4, HALF + 0.4], near = smooth, less2 = less;
