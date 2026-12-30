// What lies behind something else. Most strokes and lines of a place are hidden: by the next house, by the wall they are on the other side of. The card would work out sun, sky and lamps for each of them and then find that nothing of it is seen. Here it is known beforehand: `near` (studio.js) says for every point of the picture how far it is to the first thing; of that the farthest is kept for squares of 4 points, of 8, 16, 32 and 64. So a look at the few squares a stroke touches tells whether all that lies there is nearer than it. If so the stroke is thrown away; if there is any doubt it is drawn. The picture stays the same.
// For the rooms behind the windows it is asked instead whether there is a pane at all: where none is seen nobody looks in.
import * as THREE from 'three/webgpu';
import { Fn, ceil, exp2, float, instanceIndex, int, ivec2, log2, max, min, positionGeometry, screenCoordinate, storage, textureLoad, vec2, vec4 } from 'three/tsl';
import { uniform, uniformArray } from 'three/tsl';
const STEP = 4, LEVELS = 5, MOST = [1280, 720] /* squares of the finest kind there is room for */;
export function createHidden(near, panes) {
  const from = []; let all = 0; for (let k = 0; k < LEVELS; k++) { from.push(all); all += Math.ceil(MOST[0] / 2 ** k) * Math.ceil(MOST[1] / 2 ** k); }
  const own = () => new THREE.StorageBufferAttribute(new Float32Array(all * 2), 2), a = own(), raw = storage(a, 'vec2', all), told = storage(a, 'vec2', all).toReadOnly();
  const grid = from.map((f) => uniform(new THREE.Vector3(f, 1, 1))), table = uniformArray(from.map((f) => new THREE.Vector4(f, 1, 1, 0))), size = uniform(new THREE.Vector2(4, 4)), dots = uniform(new THREE.Vector2(4, 4)), ready = uniform(0), jobs = [];
  const place = (g) => { const i = int(instanceIndex), w = int(g.y); return ivec2(i.mod(w), i.div(w)).toVar(); }, slot = (g, p) => int(g.x).add(p.y.mul(int(g.y))).add(p.x);
  for (let k = 0; k < LEVELS; k++) {
    const g = grid[k], n = k ? 2 : STEP, last = k ? ivec2(int(grid[k - 1].y), int(grid[k - 1].z)).sub(1) : ivec2(dots).sub(1);
    // x: 1 / how far the farthest thing in the square is, 0 where nothing stands; y: is there a pane in it
    jobs.push(Fn(() => { const p = place(g), far = float(1e9).toVar(), pane = float(0).toVar(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = min(p.mul(n).add(ivec2(x, y)), last); if (k) { const v = raw.element(slot(grid[k - 1], q)).toVar(); far.assign(min(far, v.x)); pane.assign(max(pane, v.y)); } else { far.assign(min(far, textureLoad(near.texture, q).g)); pane.assign(max(pane, textureLoad(panes.texture, q).r)); } } raw.element(slot(g, p)).assign(vec2(far, pane)); })().compute(1));
  }
  const look = (p /* in points of the picture */, r) => { const k = ceil(log2(r.max(STEP).div(STEP))).clamp(0, LEVELS - 1).toVar(), g = table.element(k.toInt()).toVar(), B = exp2(k).mul(STEP), q = [-1, 0, 1].map((d) => p.add(r.mul(d)).clamp(vec2(0), size.sub(1)).div(B).floor().min(g.yz.sub(1)).toVar()), far = float(1e9).toVar(), pane = float(0).toVar(); for (const y of q) for (const x of q) { const v = told.element(g.x.add(y.y.mul(g.y)).add(x.x).toUint()); far.assign(min(far, v.x)); pane.assign(max(pane, v.y)); } return vec2(far, pane); };
  const spot = (c) => vec2(c.x, c.y.negate()).div(c.w).mul(0.5).add(0.5).mul(size);
  // before the picture of the rooms is drawn, all of it that no pane shows is closed
  const lid = new THREE.NodeMaterial(); Object.assign(lid, { depthTest: true, depthFunc: THREE.AlwaysDepth, depthWrite: true, colorWrite: false, side: THREE.DoubleSide }); lid.vertexNode = vec4(positionGeometry.xy, 1, 1); /* depth runs backwards: 1 is right before the eye */ lid.fragmentNode = Fn(() => { look(screenCoordinate.xy, float(1)).y.greaterThan(0.5).and(ready.greaterThan(0.5)).or(ready.lessThan(0.5)).discard(); return vec4(0); })(); const cap = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lid); cap.frustumCulled = false; cap.layers.set(2); cap.renderOrder = -10;
  return { look, spot, size, LARGEST: STEP * 2 ** (LEVELS - 1), cap, ready, sweep(renderer) { renderer.compute(jobs); },
    fit(w, h) { size.value.set(w, h); dots.value.set(w, h); let x = Math.ceil(w / STEP), y = Math.ceil(h / STEP); ready.value = x <= MOST[0] && y <= MOST[1] ? 1 : 0; for (let k = 0; k < LEVELS; k++) { const n = ready.value ? [x, y] : [1, 1]; grid[k].value.set(from[k], ...n); table.array[k].set(from[k], ...n, 0); jobs[k].count = n[0] * n[1]; x = Math.ceil(x / 2); y = Math.ceil(y / 2); } } };
}
