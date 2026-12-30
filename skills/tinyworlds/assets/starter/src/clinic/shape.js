// The shape of the valley below the mountain. Laid out as the battlefield is: u goes from left to right as one looks from the front corner, v towards that corner. P(u, v) -> [x, z] in the measure of a building, from the middle. |u| + |v| has to stay under 20.6.
import { border, less, melted, patch } from '../ink/skin.js'; export { border, less, melted, patch };
const M = Math, D = M.SQRT1_2, clamp = (v, a = 0, b = 1) => M.max(a, M.min(b, v)); export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const P = (u, v) => [(u + v) * D, (v - u) * D], UV = (x, z) => [(x - z) * D, (x + z) * D];
export const turnTo = (u, v) => M.atan2(...P(u, v)); // how far to turn so that z looks along (u, v): the front corner is turnTo(0, 1)
export const HALF = 15.55, DEEP = 1.25, DOWN = -(DEEP - 0.03), LOW = 0.17, LEVEL = -LOW /* all water lies at one height */, BED = -0.72, TERRACE = 1.5 /* how high the hospital stands over the court */;
// where everything is: [u, v] and how much room it has
export const SPOT = {
  ember: { u: 0, v: 1.6, r: 5.0 }, // the round floor of stone with the patient that has a fever
  tooth: { u: -11, v: 0.6, r: 3.9 }, wing: { u: 11, v: 0.6, r: 3.8 }, bath: { u: 7.4, v: 8.6, r: 2.9 },
  hospital: { u: 0, v: -11.6, w: 8.6, d: 4.2 }, // looks to the front corner; stands on the terrace
  apothecary: { u: -10.2, v: 7.2, w: 4.0, d: 3.4 }, kettles: { u: -4.8, v: 10.8, r: 2.3 }, waiting: { u: 2.0, v: 13.9, r: 2.2 }, gate: { u: 0, v: 17.2 },
  eggs: { u: -8.4, v: -8.4, r: 2.0 }, fall: { u: 9.4, v: -8.0 } };
export const STAIRS = { wide: 2.3 /* to each side */, foot: -5.7, top: -7.5 }; // broad steps from the court to the terrace, along v
export const TUG = [[-8.4, 3.5], [-5.0, 6.5]]; // the line of those who pull at the tooth: kept free
const POOLS = [[SPOT.bath.u, SPOT.bath.v, 2.75], [8.9, 7.6, 1.5], [9.4, -5.8, 1.55], [10.6, -5.4, 1.1]].map(([u, v, r]) => [...P(u, v), r]), BROOK = [[10.4, -5.5], [13.2, -5.0], [15.9, -2.6], [16.7, 0.6], [15.6, 3.3], [12.9, 5.4], [10.0, 7.2]].map(([u, v]) => P(u, v));
const way = (pts, x, z) => { let d = 1e9; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i], t = clamp(((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2)); d = M.min(d, M.hypot(x - a - (c - a) * t, z - b - (e - b) * t)); } return d; };
export { way };
const ponds = melted(POOLS, 0.8);
// less than 0 where water stands: about how far it is to the bank
export const pool = (x, z) => less2(ponds(x, z), way(BROOK, x, z) - 0.62 - 0.1 * M.sin(x * 1.3 + z));
const less2 = (a, b, k = 0.5) => { const h = M.max(0, k - M.abs(a - b)) / k; return M.min(a, b) - h * h * k * 0.25; };
const edge = (x, z) => { const h = HALF - 0.9, p = M.abs(x) - h, q = M.abs(z) - h; return M.hypot(M.max(p, 0), M.max(q, 0)) + M.min(M.max(p, q), 0) - 0.9; };
export const land = (x, z) => edge(x, z) + 0.16 * M.sin(x * 0.9 + 0.7) * M.cos(z * 0.8) + 0.07 * M.sin(x * 2.3 - z * 1.7);
// where the terrace ends towards the court
export const brink = (u) => -7.5 + 0.35 * M.sin(u * 0.55 + 0.4) * smooth(2.4, 4.5, M.abs(u)) + 0.9 * smooth(6.5, 10, u) - 0.2 * smooth(6, 10, -u);
export const ledge = (x, z) => { const [u, v] = UV(x, z); return smooth(brink(u) + 0.32, brink(u) - 0.28, v); };
export const mountain = (x, z) => { const [u, v] = UV(x, z), s = M.abs(u) * 0.96 + M.abs(v); return smooth(16.6, 20.8, s) * smooth(-5.6, -9.5, v) * (4.6 + 1.3 * M.sin(u * 0.62 + 0.8) + 0.7 * M.sin(u * 1.7 + v)) + 0.5 * smooth(15.6, 17, s) * smooth(-7, -10, v); };
const BANKS = [[-18.4, 0.8, 0.6, 2.4], [18.9, -0.4, 0.55, 1.4], [-13.6, -5.4, 0.35, 1.8], [-3.4, 16.4, 0.18, 1.6], [13.2, 6.4, 0.1, 1.0]].map(([u, v, h, r]) => [...P(u, v), h, r]);
export const high = (x, z) => {
  const [u, v] = UV(x, z), up = ledge(x, z), flat = smooth(5.2, 6.6, M.hypot(u - SPOT.ember.u, v - SPOT.ember.v)); let h = 0.08 + (0.035 * M.sin(x * 0.9 + 1.3 * M.sin(z * 0.5)) + 0.025 * M.sin(z * 1.7 - x * 0.6)) * flat * (1 - up); for (const [a, b, q, r] of BANKS) h += q * M.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r));
  h += (TERRACE - 0.08 + 0.02 * M.sin(x * 2 + z)) * up + mountain(x, z); const p = pool(x, z); return p < 0.45 ? h + (BED - h) * smooth(0.45, -0.75, p) * (1 - 0) : h; };
export const box4 = [-HALF - 0.4, -HALF - 0.4, HALF + 0.4, HALF + 0.4];
