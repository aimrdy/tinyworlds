// The square between the houses, and all that joins them: the stream, the bridge and the fountain. It is built like a house (assemble.js), only that nothing of it is ever taken apart.
import * as THREE from 'three/webgpu';
import { V, clamp, lerp, seeded } from '../ink/kit.js';
import { createHouse } from '../assemble.js';
import { people } from '../tavern/inside/people.js';
import { holdsMug } from '../tavern/inside/folk.js';
import { HEART, SQUARE } from '../room/place.js'; import { bend } from '../wild/shape.js';
import { BRIDGE, LEVEL, LIGHTS, POOL, link, stream, way } from './link.js';
import { ARCS, FALLS, HANG, LEAVES, SPOTS, TREE, BOWL, fountain, market, paving, pigeon, pigeonHead, poles, tree } from './yard.js';
const X = SQUARE.x, Z = SQUARE.z, W = SQUARE.x - 8.1, ring = (r, n = 10, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * Math.PI * 2; return [X + Math.sin(a) * r, 0.03, Z + Math.cos(a) * r]; });
// over the bridge: the places from bank to bank, on its back
const over = Array.from({ length: 7 }, (_, i) => { const t = 0.04 + (0.92 * i) / 6; return [lerp(BRIDGE.from, BRIDGE.to, t), way(t) + 0.02, BRIDGE.z]; });
// who is about. One goes all the way round: tavern, bridge, smithy, square, and back
const FOLK = [
  { path: [[-9.4, 0.04, 3.95], ...over, [-3.8, 0.05, 4.35], [-3.6, 0.05, 5.6], [-3.3, 0.03, 7.2], [-3.2, 0.03, 9.6], [-2.9, 0.03, 11.9], [-4.1, 0.03, 13.9], [-6.2, 0.03, 14.6], [-8.6, 0.03, 13.6], [-9.35, 0.03, 11.6], [-9.0, 0.03, 9.3], [-9.6, 0.03, 7.6], [-10.6, 0.05, 6.3], [-11.3, 0.05, 5.2], [-10.4, 0.05, 4.4]], speed: 0.62, late: 0, look: { top: '#5d4a7a', legs: '#3d3440', hat: 'pointed', hatColor: '#4a3a6e', hair: '#e8e0d4', beard: '#e8e0d4', cape: '#4a3a6e' }, arm: [1, [0.05, -0.12, 0.08], [0.06, -0.1, 0.2], (k) => staff(k)], staff: true },
  { path: ring(2.6, 12), speed: 1.5, late: 0, size: 0.72, pace: 5.8, look: { top: '#c65a3c', hair: '#c9803c', legs: '#4a3a36' } },
  { path: ring(2.66, 12, 0.2), speed: 1.5, late: -1.25, size: 0.68, pace: 5.8, look: { top: '#5a8a6a', hair: '#4a2f25', long: true, legs: '#5d4a3a' } },
  { path: [[-3.5, 0.03, 7.1], [-4.5, 0.03, 6.4], [-5.45, 0.22, 6.35], [-6.95, 0.22, 6.4], [-7.8, 0.03, 6.6], [-9.2, 0.03, 7.6], [-10.3, 0.03, 8.8], [-10.2, 0.03, 8.1], [-9.0, 0.03, 6.9], [-7.7, 0.03, 6.15], [-6.95, 0.22, 6.05], [-5.45, 0.22, 6.0], [-4.4, 0.03, 6.0], [-3.4, 0.03, 6.6]], speed: 0.55, late: 9, look: { top: '#7a8a9a', hat: 'helmet', hair: '#6b4a37', beard: '#a8653a', legs: '#4a4450', cape: '#7f2f38' } },
  { at: [X + 5.45, 0.02, Z + 0.35, -Math.PI / 2], size: 1.0, look: { top: '#7f9a5a', apron: '#efe0bd', hair: '#d9a45a', hat: 'scarf', hatColor: '#b2453a', long: true }, arm: [1, [0.07, -0.08, 0.1], [0.08, 0.0, 0.22]], does: 'talk' },
  { at: [X - 5.5, 0.02, Z - 0.55, Math.PI / 2], look: { top: '#4f4a78', hair: '#2f2a3a', hat: 'hood', hatColor: '#5d4a86', ears: true }, arm: [-1, [-0.07, -0.08, 0.1], [-0.08, 0.02, 0.22]], does: 'talk' },
  { at: [X + 3.75, 0.03, Z + 0.75, 1.75], look: { top: '#a5574a', hair: '#3a2a2a', tail: true, legs: '#4d3a35' }, arm: [-1, [-0.06, -0.12, 0.08], [-0.05, -0.04, 0.2]], does: 'talk' },
  { at: [X - 3.8, 0.03, Z - 0.1, -1.7], look: { top: '#3f6c78', hair: '#b9653a', beard: '#b9653a', round: 1.15, hat: 'feather', hatColor: '#6f4a35' }, arm: [1, [0.06, -0.12, 0.08], [0.05, -0.05, 0.2]], does: 'talk' },
  { at: [X + Math.sin(0.68) * 3.1, 0.42, Z + Math.cos(0.68) * 3.1, 0.68 + Math.PI], look: { sit: true, top: '#8a6a4a', hair: '#8a8a90', beard: '#a8a5a8', legs: '#4a4038' }, arm: [1, [0.07, -0.12, 0.06], [0.02, -0.1, 0.2], holdsMug], does: 'drink' },
  { at: [X - Math.sin(0.9) * 3.12, 0.42, Z + Math.cos(0.9) * 3.12, -0.9 + Math.PI], look: { sit: true, top: '#b98a4a', hair: '#e2b25a', long: true, legs: '#7a4a4a', look: 0.5 }, does: 'talk' }, { at: [X - Math.sin(0.62) * 3.12, 0.42, Z + Math.cos(0.62) * 3.12, -0.62 + Math.PI], look: { sit: true, top: '#4a6a58', hair: '#4a2f25', legs: '#3d3440', look: -0.5 }, arm: [-1, [-0.07, -0.1, 0.08], [-0.05, -0.02, 0.2]], does: 'talk' },
];
import { T, lump, tube } from '../ink/kit.js';
const staff = (k) => { k.put(tube([[0, -0.6, 0], [0, 0.2, 0], [0.01, 0.52, 0]], 0.017, 6), { color: '#7f5a3a', line: 0.9 }); k.put(lump(0.05, () => 1, 6, 8), { m: T(0.01, 0.57, 0), color: '#8fe0ea', glow: 0.9, line: 0.9 }); };
const quads = (n, seed, more) => { const r = seeded(seed), g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('seat', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, r)), 4)); more?.(g, n); g.instanceCount = n; return g; };
export function createSquare({ body, wear, paint }) {
  const h = createHouse({ body, wear, paint, rule: {}, middle: { x: X, y: 1, z: Z }, box: null, warp: (p) => { p.x += bend(p.z); return p; } /* the stream does not run straight */ }), { all, part, show, shine, lamp } = h;
  all(35, link); all(41, (k) => { paving(k); fountain(k); }); all(43, (k) => { poles(k); market(k); }); all(45, tree);
  const water = show(stream(paint.water({ x: X, z: Z, r: POOL.r, jets: ARCS.map(({ a, to }) => [X + Math.sin(a) * to[0], Z + Math.cos(a) * to[0]]) })), 'main'); water.layers.disable(3); water.renderOrder = 1;
  // the water in the bowl above
  { const g = new THREE.RingGeometry(0.02, 0.87, 40, 6).rotateX(-Math.PI / 2).translate(X, BOWL + 0.015, Z), n = g.attributes.position.count; g.setAttribute('run', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [50, 0, 1, 1]).flat(), 4)); const o = show(new THREE.Mesh(g, paint.water({ x: X, z: Z, r: 0.87, jets: [[X, Z]], high: true })), 'main'); o.layers.disable(3); o.renderOrder = 1; }
  // soft darkness under what stands on the paving: stalls, lamps, tubs
  for (const [x, z, a, w, d] of SPOTS) { const o = show(new THREE.Mesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), h.spot), 'main'); o.renderOrder = 10.4; o.position.copy(h.put(x, 0.055, z)); o.rotation.y = a; o.scale.set(w, 1, d); }
  // the arcs of the fountain: each a skin, half round, along the way a drop falls
  { const pos = [], tex = [], seat = [], ix = [], land = [], N = 14, K = 5; for (const [i, { a, from, to }] of ARCS.entries()) { const base = pos.length / 3; land.push([X + Math.sin(a) * to[0], LEVEL, Z + Math.cos(a) * to[0]]); for (let j = 0; j <= N; j++) { const t = j / N, r = lerp(from[0], to[0], t), y = from[1] + 0.05 * Math.sin(Math.PI * Math.min(1, t * 2.4)) * (t < 0.42 ? 1 : 0) + (to[1] - from[1]) * t * t, w = lerp(0.05, 0.085, t); for (let q = 0; q < K; q++) { const u = q / (K - 1), b = (u - 0.5) * Math.PI, x = Math.sin(b) * w, o = Math.cos(b) * w * 0.55; pos.push(X + Math.sin(a) * (r + o) + Math.cos(a) * x, y, Z + Math.cos(a) * (r + o) - Math.sin(a) * x); tex.push(u, t); seat.push(i + 0.3); if (j && q) { const c = base + (j - 1) * K + q - 1; ix.push(c, c + K, c + 1, c + 1, c + K, c + K + 1); } } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2)); g.setAttribute('seat', new THREE.Float32BufferAttribute(seat, 1)); g.setIndex(ix); const o = show(new THREE.Mesh(g, paint.fall()), 'main'); o.renderOrder = 10.6;
    const drops = show(new THREE.Mesh(quads(84, 17, (g, n) => g.setAttribute('land', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => land[i % land.length]).flat()), 3))), paint.spray()), 'main'); drops.renderOrder = 13.5; }
  const leaves = show(new THREE.Mesh(quads(46, 23), paint.drift({ x: TREE.x, y: TREE.y + 0.3, z: TREE.z, r: TREE.r * 0.85 }, LEAVES)), 'main'); leaves.renderOrder = 13.5; leaves.layers.disable(3);
  const folk = people(h, FOLK, 200);
  // pigeons: they walk a step, stop, peck
  const birds = [[2.9, 1.9, 0.4], [3.35, 2.25, 2.6], [2.75, 2.7, 4.4], [-1.4, 4.0, 1.2], [-1.0, 4.45, 5.4], [-3.4, -2.9, 0.6], [4.0, -3.6, 3.0]].map(([x, z, a], i) => { const g = part(300 + i % 2, pigeon, { at: V(X + x, 0.035, Z + z), small: 'all' }), n = part(310, pigeonHead, { parent: g, at: V(0, 0.12, 0.07), small: 'all' }), o = new THREE.Mesh(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), h.spot); o.renderOrder = 10.5; o.position.y = 0.012; show(o, 'main'); o.scale.set(0.09, 1, 0.12); g.add(o); g.scale.setScalar(1.15); return { g, n, x: X + x, z: Z + z, a, s: i * 2.7 }; });
  for (const [x, y, z, s] of HANG) shine('main', V(x, y, z), s * 1.5, 0.22 + s * 0.16); for (const p of LIGHTS) shine('main', V(...p), 0.95, 0.5);
  for (let i = 0; i < 4; i++) { const [a, b] = [HANG[i * 2], HANG[i * 2 + 1]]; lamp('main', (a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2, 0.95, 4.4); } for (const l of HANG.slice(8)) lamp('main', l[0], l[1], l[2], 0.75, 3.4); for (const p of LIGHTS) lamp('main', ...p, 0.95, 3.2); h.done();
  const { update } = h; return Object.assign(h, { view: { pitch: 0.42, zoom: 1.55, x: HEART.x, y: -6.7, z: HEART.z },
    update(t, dt, eye, still) { update(dt, eye, still); folk(t);
      for (const { g, n, x, z, a, s } of birds) { const q = t * 0.42 + s, i = Math.floor(q), f = q - i, r = (k) => { const v = Math.sin(i * 12.9 + s * 7.7 + k) * 4375.5; return v - Math.floor(v); }, peck = r(1) < 0.6 ? Math.max(0, Math.sin(f * Math.PI * 6)) * clamp(Math.sin(f * Math.PI) * 3) : 0, turn = (k) => { const v = Math.sin(k * 12.9 + s * 7.7) * 4375.5; return a + (v - Math.floor(v) - 0.5) * 2.4; }, walk = clamp((f - 0.7) / 0.3), y = lerp(turn(i), turn(i + 1), walk * walk * (3 - 2 * walk)), at = (k) => [Math.sin(k * 1.7 + s) * 0.2, Math.cos(k * 1.3 + s) * 0.2], [x0, z0] = at(i), [x1, z1] = at(i + 1); g.position.set(x + lerp(x0, x1, walk), 0.035, z + lerp(z0, z1, walk)); g.rotation.set(peck * 0.5, y, 0); n.rotation.x = peck * 1.5; n.position.z = 0.07 + 0.014 * Math.sin(walk * 25) * (walk > 0 && walk < 1 ? 1 : 0); } } });
}
