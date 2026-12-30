// The ground of this place and what grows and goes about on it. A first draft that runs: make it this place's own.
// Everything here is in the measure of a building, counted from the middle of the yard; here(x, z) brings a place of the room into it.
import * as THREE from 'three/webgpu';
import { T, V, clamp, seeded, sheet, stone } from '../../ink/kit.js'; import { border, patch } from '../../ink/skin.js'; import { createHouse } from '../../assemble.js';
import { HEART, SIZE, WILD, outOf } from '../../room/place.js'; import { HOUSES } from '../place.js';
import { C } from '../../tavern/colours.js'; import { away, tuft } from '../../tavern/parts.js'; import { people } from '../../tavern/inside/people.js';
import { fir } from '../../wild/things.js'; import { lamp as post, well } from '../../wild/bits.js';
const M = Math, HALF = WILD.half / SIZE - 0.45 /* the grass at its border still stays off the walls */, SOFT = 2, DOWN = -0.12 /* the floor of the yard */, here = (x, z) => [(x - WILD.x) / SIZE, (z - WILD.z) / SIZE];
const spots = Object.values(HOUSES).map((h) => ({ at: here(h.x, h.z), r: h.r / SIZE, door: here(...outOf(h, h.door ?? 0, h.r / SIZE)), sill: here(...outOf(h, h.door ?? 0, 1.7)) })), heart = here(HEART.x, HEART.z);
// how far a place is from the border of the ground (less than 0 inside): it wavers, so nothing ends in a straight line
export const land = (x, z) => { const p = M.abs(x) - HALF + SOFT, q = M.abs(z) - HALF + SOFT; return M.hypot(M.max(p, 0), M.max(q, 0)) + M.min(M.max(p, q), 0) - SOFT + 0.34 * M.sin(x * 0.62 + 0.7) * M.cos(z * 0.53) + 0.16 * M.sin(x * 1.3 + z * 0.9); };
// a path from every door to the middle, a little bent
const PATHS = spots.map(({ sill, door, at }) => { const [a, b] = door, [c, d] = heart, k = 0.12 * M.sign(at[0] - c || 1); return [sill, door, [(a + c) / 2 + (d - b) * k, (b + d) / 2 - (c - a) * k], heart]; }), path = (x, z) => M.min(M.hypot(x - heart[0], z - heart[1]) - 1.3, ...PATHS.map((p) => away(p, x, z)));
// how high it lies: flat under houses and paths, rolling in between
export const high = (x, z) => { const flat = M.min(...spots.map((s) => M.hypot(x - s.at[0], z - s.at[1]) - s.r), path(x, z) - 0.5, -land(x, z) - 0.6), w = clamp(flat / 2.2); return w * w * (3 - 2 * w) * (0.24 + 0.2 * M.sin(x * 0.45 + 1) * M.cos(z * 0.38) + 0.1 * M.sin(x * 0.9 - z * 0.7)); };
const free = (x, z, by = 0.4) => land(x, z) < -0.5 && path(x, z) > by + 0.3 && spots.every((s) => M.hypot(x - s.at[0], z - s.at[1]) > s.r + by);
function ground(k) {
  const { rnd } = k, box = [-HALF - 1, -HALF - 1, HALF + 1, HALF + 1], put = (x, z, ry, fn) => k.in(T(x, high(x, z), z, 0, ry), fn);
  // the skin: three greens that run into each other, and earth on the paths
  const kinds = { 0: '#66774a', 1: '#717f4a', 2: '#5c6f49', path: '#93775a' }, made = patch(land, high, 0.5, box, (x, z) => (path(x, z) < 0.42 ? 'path' : M.sin(x * 0.9 + M.sin(z * 0.7) * 1.5) + M.sin(z * 1.1 - x * 0.5) > 0.7 ? 1 : M.sin(x * 0.8 - z * 0.9 + 2) > 0.55 ? 2 : 0));
  for (const n in made) k.put(made[n], { color: kinds[n], line: 0, vary: 0.02, dab: n === 'path' ? 1.0 : 1.35, loose: 0.9, turned: 1.5, crease: 0, smooth: 0.2 });
  // its border: grass that hangs over in tongues
  for (const [x, z, a] of border(land, 0, 0, 0.4)) { const w = 0.25 + rnd() * 0.07, d = 0.09 + rnd() * 0.06; k.put(sheet(5, 2, (u, v) => [(u - 0.5) * w * 2, v === 0 ? 0.06 : v < 1 ? 0.045 : M.max(DOWN + 0.012, -0.02 - d * (M.round(u * 5) % 2 ? 1 : 0.4)), v === 0 ? -0.34 : v < 1 ? 0.02 : 0.07], 'v'), { m: T(x, 0, z, 0, a), color: C.turf, line: 0.6, vary: 0.1, crease: 0.3, smooth: 0.3, grain: [0, 1, 0.6] }); }
  // trees stand behind and in the corners, never between the eye and the middle; grass and stones where nobody walks
  const seat = seeded(17), trees = []; for (let i = 0; i < 900 && trees.length < 26; i++) { const x = (seat() - 0.5) * 2 * HALF, z = (seat() - 0.5) * 2 * HALF; if (M.max(M.abs(x), M.abs(z)) < HALF - 4.4 || !free(x, z, 0.9) || trees.some(([a, b]) => M.hypot(a - x, b - z) < 1.7)) continue; trees.push([x, z]); put(x, z, seat() * 6, () => fir(k, 2.3 + seat() * 1.9, trees.length % 2)); }
  for (let i = 0; i < 620; i++) { const x = k.j(HALF), z = k.j(HALF); if (!free(x, z, 0)) continue; if (rnd() < 0.93) tuft(k, x, high(x, z), z, 0.6 + rnd() ** 2 * 0.9, 4); else k.put(stone(0.16 + rnd() * 0.3, 0.16 + rnd() * 0.2, 0.14, rnd, 0.3), { m: T(x, high(x, z) + 0.04, z, 0, k.j(3)).multiply(T(0, 0, 0, -M.PI / 2)), color: C.stones, line: 0.8 }); }
  // the middle: a well (put this place's own story here) and lamps on the way
  put(...heart, 0.4, () => well(k)); for (const [x, z] of LAMPS) put(x, z, 0.6, () => post(k));
}
const LAMPS = PATHS.map((p) => [p[2][0] + 0.8, p[2][1] + 0.3]);
// who walks: round the middle, over the paths. `path` is a closed way
const RING = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * M.PI * 2; return [heart[0] + 2.3 * M.sin(a), heart[1] + 2.1 * M.cos(a)]; }).map(([x, z]) => [x, high(x, z) + 0.01, z]);
const FOLK = [{ path: RING, speed: 0.5, late: 2, look: { top: '#c9973f', apron: '#e8d8b4', hat: 'scarf', hatColor: '#a63f3a', hair: '#6b3a2a' } }];
export function createGround({ body, wear, paint }) {
  const h = createHouse({ body, wear, paint, rule: {}, middle: { x: 0, y: 1, z: 0 }, box: null }), { all, shine, lamp } = h; all(51, ground); const folk = people(h, FOLK, 540);
  for (const [x, z] of LAMPS) { const y = high(x, z) + 0.72, p = V(x + 0.22 * M.cos(0.6), y, z - 0.22 * M.sin(0.6)); shine('main', p, 0.6, 0.3); lamp('main', p.x, p.y, p.z, 0.95, 3.2); }
  h.done(); const { update } = h; return Object.assign(h, { view: { yaw: 0.7, pitch: 0.35, zoom: 1.2, x: HEART.x, y: -6.4, z: HEART.z }, update(t, dt, eye, still) { update(dt, eye, still); folk(t); } });
}
