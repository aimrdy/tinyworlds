// The bakery on the left wall. It is made as if one stood before it and turned at the end, so that its long side looks to the square.
import * as THREE from 'three/webgpu';
import { T, V, seeded } from '../ink/kit.js'; import { createHouse } from '../assemble.js'; import { people } from '../tavern/inside/people.js'; import { gust } from '../room/wind.js'; 
import { DOOR, leaf, HANG, OVEN, UZ1, X0, X1, Z1, house, oven, sign, yard } from './house.js'; import { FOLK, LAMPS, rooms, shell } from './inside.js';
import { C } from '../tavern/colours.js'; import { tube } from '../ink/kit.js';
const TURN = Math.PI / 2, S = Math.sin(TURN), K = Math.cos(TURN), turned = (x, y, z) => [x * K + z * S, y, -x * S + z * K], N = (x, y, z) => V(...turned(x, y, z)), F = N(0, 0, 1), BK = N(0, 0, -1), R = N(1, 0, 0), L = N(-1, 0, 0), RULE = { F1: [F], F2: [F], B1: [BK], B2: [BK], R1: [R], R2: [R], L1: [L], L2: [L], GR: [R], GL: [L], 'S+': [N(0, 0.5, 0.86)], 'S-': [N(0, 0.5, -0.86)] };
// it leans forward a little, as if it wanted to see who comes
const crooked = (p) => { if (p.y > 0.4) { const h = p.y - 0.4; p.x += 0.0045 * h * h; p.z += 0.004 * h * h - 0.012 * h; } return p; };
export function createBakery({ body, wear, paint }) {
  const h = createHouse({ body, wear, paint, rule: RULE, middle: { x: 0, y: 3, z: 0 }, warp: crooked, box: { x: [-1.9, UZ1 + 0.2], y: [0.02, 6.4], z: [-X1 - 0.1, -X0 + 0.9] } }), { part, put, show, shine, lamp } = h; HANG.length = 0; const at = (x, y, z) => put(...turned(x, y, z)), all = (seed, fn) => h.all(seed, (k) => k.in(T(0, 0, 0, 0, TURN), () => fn(k)));
  all(75, (k) => { house(k); oven(k); yard(k); k.to('F2', () => { k.put(tube([[0.98, 3.42, UZ1 + 0.02], [0.98, 3.42, UZ1 + 1.05]], 0.026, 6), { color: C.iron, line: 0.9 }); k.put(tube([[0.98, 2.95, UZ1 + 0.02], [0.98, 3.1, UZ1 + 0.4], [0.98, 3.4, UZ1 + 0.72]], 0.018, 5), { color: C.iron, line: 0.8 }); }); }); all(77, (k) => { shell(k); rooms(k); });
  const board = part(800, sign, { at: at(0.98, 3.4, UZ1 + 0.62), of: 'F2' }); board.rotation.y = TURN;
  h.door({ seed: 890, at: turned(DOOR.x, 0, Z1), turn: TURN, w: DOOR.w, leaf, of: 'F1' });
  const folk = people(h, FOLK.map((f) => ({ ...f, at: [...turned(f.at[0], f.at[1], f.at[2]), f.at[3] + TURN] })), 810);
  for (const [x, y, z, s, name] of HANG) { const p = turned(x, y, z); shine(name, put(...p), s * 1.7, 0.36 + s * 0.2); lamp(name, ...p, 0.95, 3.1); } for (const l of LAMPS) { const p = turned(...l.at); shine(l.part, put(...p), l.halo, l.scribble); lamp(l.part, ...p, l.power, l.reach, l.color); } lamp('F1', ...turned(-0.35, 1.5, Z1 + 0.8), 0.8, 2.6); lamp('main', ...turned(OVEN.x, 0.45, OVEN.z + 1.5), 0.9, 2.4, '#ff8f40'); shine('main', at(OVEN.x, 0.42, OVEN.z + 1.1), 0.7, 0.4);
  { const n = 18, r = seeded(83), g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('seat', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => [i / n, r(), r(), r()]).flat()), 4)); g.instanceCount = n; const o = show(new THREE.Mesh(g, paint.smoke(2.7, V(0.1, 0, 0.45), undefined, 0.62)), 'main'); o.position.copy(at(OVEN.x + 0.1, 7.05, OVEN.z - 0.55)); o.renderOrder = 11; }
  h.done(); const { update } = h, glow = h.lamps.at(-1); return Object.assign(h, { view: { yaw: 0.95, pitch: 0.24, zoom: 1.35, x: body.position.x + 0.3, y: -5.4, z: body.position.z },
    update(t, dt, eye, still) { update(dt, eye, still); folk(t); paint.U.breath.value = t * 0.34; glow.live = 0.88 + 0.12 * Math.sin(t * 6.1) * Math.sin(t * 2.7); const g = gust(body.position.x, body.position.z, t); board.rotation.set(0, TURN, 0.1 * g * Math.sin(t * 1.9) + 0.03 * Math.sin(t * 2.7)); } });
}
