// Ready for a world of one's own: water of any shape, a bank, a fence nobody sees, smoke, falling snow, walls of boards, snow on a roof. h: what createHouse gives; k: the kit; all in the measure of a building.
import * as THREE from 'three/webgpu';
import { Fn, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, float, length, modelWorldMatrix, positionGeometry, sin, smoothstep, varying, vec3, vec4 } from 'three/tsl';
import { T, V, box, lerp, lump, seeded, sheet, stone } from './ink/kit.js'; import { border, patch } from './ink/skin.js'; import { BLOWS } from './room/wind.js'; import { roofShape } from './tavern/parts.js'; import { C } from './tavern/colours.js';
const M = Math; export const TRIM = ['#d2c8b4', '#c9beaa'];
const puffs = (n, seat) => { const q = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('seat', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, seat).flat()), 4)); g.instanceCount = n; return g; };
// One skin of water. far(x, z): less than 0 where water is; level: how high it lies, -LOW of town.js; box: [x0, z0, x1, z1] round all of it. The bed with its stones is painted by the water itself, nothing has to be built below.
// look: { life: false: no carp and no weed, x, z: where the carp swim, tint: [deep, middle, light] its colour, mud: brown and dull, high: it lies above the ground and mirrors nothing, jets: [[x, z]] where water falls in, swell: a function (src/war/waves.js), boat: [x, z, turn, length, width] a shadow on the bed }
export function pond(h, paint, far, level, box, look = {}) {
  const made = patch(far, () => level, 0.34, box)[0], g = new THREE.BufferGeometry(), ix = []; if (!made) throw new Error('pond: far(x, z) is nowhere less than 0 in this box');
  for (const q of made.f) ix.push(q[0], q[1], q[2], q[0], q[2], q[3]); g.setAttribute('position', new THREE.Float32BufferAttribute(made.v.flat(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(made.v.flatMap(() => [0, 1, 0]), 3)); g.setAttribute('run', new THREE.Float32BufferAttribute(made.v.flatMap(([x, , z]) => [50, 0, M.max(0, -far(x, z)), 1]), 4)); g.setIndex(ix);
  const o = h.show(new THREE.Mesh(g, paint.water({ x: (box[0] + box[2]) / 2, z: (box[1] + box[3]) / 2, r: 3, jets: [], shore: true, ...look })), 'main'); o.layers.disable(3); o.renderOrder = 1; return o;
}
// A fence that is never drawn, only who goes on foot is stopped by it: round everything where far(x, z) is less than 0, before h.done(). inside: [x, z], a place in there. Water deeper than a step (0.3) needs one: who falls in does not get out
export function fence(h, far, inside, low = -0.6, top = 1.4) {
  const b = border(far, ...inside, 0.12), pos = []; b.forEach(([x, z], i) => { const [a, c] = b[(i + 1) % b.length]; pos.push(x, low, z, a, low, c, a, top, c, x, low, z, a, top, c, x, top, z); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('blow', new THREE.BufferAttribute(new Float32Array(pos.length / 3), 1)); h.solids.push(g);
}
// The side of high ground above the water, all round where far(x, z) is less than 0: without it one looks under the ground. top, bottom: from where to where; of: 'planks' or 'stones'
export function bank(k, far, inside, { top = 0.02, bottom = -0.62, of = 'planks', color } = {}) {
  const wide = of === 'stones' ? 0.36 : 0.24, h = top - bottom; border(far, ...inside, wide).forEach(([x, z, a], i) => k.in(T(x, bottom, z, 0, a + M.PI), () => {
    if (of === 'stones') { const n = M.max(1, M.round(h / 0.24)); for (let j = 0; j < n; j++) k.put(stone(wide + 0.05, h / n + 0.02, 0.26, k.rnd), { m: T((j % 2 - 0.5) * wide * 0.5, ((j + 0.5) / n) * h, -0.1 + k.j(0.02)), color: color ?? C.stones, line: 0.8, vary: 0.08 }); }
    else { const up = k.j(0.03); k.put(box(wide + 0.02, h + up, 0.09), { m: T(0, (h + up) / 2, -0.03 + k.j(0.012)), color: color ?? C.timber, line: 0.8, vary: 0.08, grain: [0, 1, 0] }); if (i % 6 === 0) k.put(box(0.15, h + 0.16, 0.15), { m: T(0, h / 2 + 0.06, 0.06), color: C.old, line: 0.9, grain: [0, 1, 0] }); }
  }));
}
// Smoke from [x, y, z]. part: what it belongs to (with a roof that goes, the smoke goes); rise: how high; drift: [x, z] where it blows; tones: four, dark to light
export function smoke(h, paint, at, { part = 'main', rise = 3.2, drift = [-0.5, -0.3], tones, wide = 0.8, n = 22, seed = 9 } = {}) {
  const r = seeded(seed), o = h.show(new THREE.Mesh(puffs(n, (_, i) => [i / n, r(), r(), r()]), paint.smoke(rise, V(drift[0], 0, drift[1]), tones, wide)), part); o.position.copy(h.put(...at)); o.renderOrder = 11; return o;
}
// Snow in the air: few flakes, slow, that come out of the dark above and are gone before they lie. Each falls for ever on a way of its own, worked out from the time alone.
// n flakes over a square of 2 * half, from `top` down to `low`
export function snowfall(h, paint, { n = 800, half = 15, top = 12, low = 0.1 } = {}) { const time = paint.U.time;
  const r = seeded(97), g = puffs(n, () => [r(), r(), r(), r()]);
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false }), H = attribute('seat', 'vec4'), at = varying(positionGeometry.xy), on = varying(float(0));
  m.vertexNode = Fn(() => { const f = time.mul(H.w.mul(0.02).add(0.045)).add(H.y).fract().toVar(), a = time.mul(H.w.mul(0.5).add(0.5)).add(H.x.mul(40)), p = vec3(H.x.sub(0.5).mul(2 * half).add(f.mul(BLOWS.x * 2.5)).add(sin(a).mul(0.25)), f.oneMinus().mul(top - low).add(low), H.z.sub(0.5).mul(2 * half).add(f.mul(BLOWS.z * 2.5)).add(sin(a.mul(0.7).add(2)).mul(0.25))), w = modelWorldMatrix.mul(vec4(p, 1)).xyz.toVar(), c = cameraViewMatrix.mul(vec4(w, 1));
    on.assign(smoothstep(0, 0.15, f).mul(smoothstep(1, 0.93, f)).mul(smoothstep(0.5, 1.6, length(w.sub(cameraPosition))))); return cameraProjectionMatrix.mul(c.add(vec4(positionGeometry.xy.mul(H.w.mul(0.012).add(0.016)), 0, 0))); })();
  m.colorNode = vec3(0.72, 0.79, 0.88); m.opacityNode = smoothstep(1, 0.45, length(at)).mul(on).mul(0.8); const o = h.show(new THREE.Mesh(g, m), 'main'); o.layers.disable(3); o.renderOrder = 13.6; return o;
}
// a wall w wide and h high from y = 0, its face at z = 0. gap: the door one goes through; holes: [x, y, w, h] of windows, framed in white
export function boards(k, w, h, { color, gap = null, holes = [], foot = 0.24 }) {
  const n = M.round(w / 0.23), s = w / n; for (let i = 0; i < n; i++) { const x = (i + 0.5) * s - w / 2, over = gap && M.abs(x - gap.x) < gap.w / 2 + s * 0.3, y = over ? gap.h : foot; k.put(box(s - 0.012, h - y, 0.1), { m: T(x, (h + y) / 2, -0.05 + k.j(0.008)), color, line: 0.75, vary: 0.06, grain: [0, 1, 0], face: [0, 0, 1], loose: 0.05 }); }
  for (const [a, b] of gap ? [[-w / 2, gap.x - gap.w / 2], [gap.x + gap.w / 2, w / 2]] : [[-w / 2, w / 2]]) k.put(box(b - a, foot, 0.2), { m: T((a + b) / 2, foot / 2, -0.06), color: C.stones, line: 0.9, vary: 0.08 }); for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) k.put(box(0.15, h, 0.14), { m: T(x, h / 2, -0.03), color: TRIM, line: 0.9 });
  const rim = (x, y, a, b, sill) => { for (const e of [-1, 1]) k.put(box(0.1, b + 0.1, 0.09), { m: T(x + e * (a / 2 + 0.05), y + b / 2 + 0.03, 0.03), color: TRIM, line: 0.85 }); k.put(box(a + 0.24, 0.12, 0.1), { m: T(x, y + b + 0.06, 0.035), color: TRIM, line: 0.85 }); if (sill) { k.put(box(a + 0.28, 0.08, 0.2), { m: T(x, y - 0.04, 0.07), color: TRIM, line: 0.85 }); k.put(lump(0.1, () => 1, 5, 9), { m: T(x, y + 0.01, 0.1, 0, 0, 0, [a * 4.6, 0.42, 0.8]), color: SNOW, line: 0.4, smooth: 0.2 }); } };
  if (gap) rim(gap.x, 0, gap.w, gap.h, false); for (const [x, y, a, b] of holes) rim(x, y, a, b, true);
}
export const SNOW = ['#93a4b7', '#8799ae', '#9dacbb'];
// snow on a slope of a roof made with gableRoof: it has slid a little, so the lowest tiles look out in a wavy line. s: which slope
export function cover(k, roof, s, { from = 0.0, to = 0.84, thick = 0.13 } = {}) { const S = roofShape(roof), end = (u) => to + 0.06 * M.sin(u * 13 + s) + 0.035 * M.sin(u * 29 + 2 * s); const skin = sheet(26, 8, (u, v) => { const t = v < 0.99 ? lerp(from, end(u), v / 0.9) : end(u) + 0.005, q = M.min(t, end(u) + 0.01), x = lerp(0.015, 0.985, u), p = S(x, q, s), a = S(x, M.max(0, q - 0.03), s), b = S(x, q + 0.03, s), dy = a[1] - b[1], dz = b[2] - a[2], l = M.hypot(dy, dz) || 1 /* out from the slope, not only up: on a steep one the tiles would look through */, rim = M.min(1, M.min(u, 1 - u) * 14) ** 0.5, out = v > 0.95 ? 0.06 : 0.12 + thick * rim, up = t < 0.04 ? 1 : 0; return [p[0], p[1] + out * (up || M.abs(dz) / l), p[2] + (up ? 0 : out * dy / l * s)]; }, 'v'); skin.turn = s > 0; /* a sheet has one painted side: on this slope it would look down */ k.put(skin, { color: SNOW, line: 0.5, vary: 0.02, dab: 1.5, smooth: 0.3, crease: 0.5 }); }
