// The Dragon Hospital itself. It is built on y = 0 and stands on the terrace (TERRACE), so everything that is said in the measure of the body is lifted by that.
import * as THREE from 'three/webgpu';
import { T, V, seeded } from '../../ink/kit.js'; import { createHouse } from '../../assemble.js'; import { people } from '../../tavern/inside/people.js'; import { gust } from '../../room/wind.js';
import { TERRACE as UP } from '../shape.js'; import { hatchlings } from '../pups.js';
import { DOOR, HANG, INNER, SIGN, STACK, TOWER, UX1, UZ1, WX0, WZ0, WZ1, XM, bell, house, innerLeaf, leaf, sign } from './house.js'; import { FOLK, LAMPS, PUPS, mobile, rooms, shell, sleeper } from './inside.js';
import { C } from '../../tavern/colours.js'; import { tube } from '../../ink/kit.js';
const F = V(0, 0, 1), BK = V(0, 0, -1), R = V(1, 0, 0), L = V(-1, 0, 0), S = (x, z) => V(x, 0.5, z);
// the ward opens to the front together with both of its slopes, or one would look at its roof from above
const RULE = { F1: [F], F2: [F], B1: [BK], B2: [BK], R1: [R], R2: [R], GR: [R], 'S+': [S(0, 0.86)], 'S-': [S(0, -0.86)], W1: [F], WG: [F], WB: [BK], WGB: [BK], WL: [L], 'WS-': [S(-0.86, 0), S(0, 0.86)], 'WS+': [S(0.86, 0), S(0, 0.86)], PO: [F], T: [R] };
Object.assign(RULE, { wF: RULE.W1, wB: RULE.WB, wL: RULE.WL, 'wS-': RULE['WS-'], 'wS+': RULE['WS+'] });
const crooked = (p) => { const h = p.y - UP - 0.4; if (h > 0) { p.x += 0.0035 * h * h * M.sin(h * 0.5) + 0.006 * h; p.z += 0.002 * h * h; } return p; }, M = Math;
export function createHospital({ body, wear, paint }) {
  const h = createHouse({ body, wear, paint, rule: RULE, middle: { x: -0.4, y: UP + 3, z: 0 }, warp: crooked, box: { x: [WX0 - 0.3, UX1 + 0.3], y: [UP + 0.02, UP + 7.2], z: [WZ0 - 0.2, WZ1 + 0.1] } }), { part, put, show, shine, lamp } = h; HANG.length = 0; const at = (x, y, z) => put(x, y + UP, z), all = (seed, fn) => h.all(seed, (k) => k.in(T(0, UP, 0), () => fn(k)));
  all(311, (k) => { house(k); k.to('F2', () => { const [x, y] = SIGN; k.put(tube([[x, y + 0.02, UZ1], [x, y + 0.02, UZ1 + 1.2]], 0.028, 6), { color: C.iron, line: 0.9 }); k.put(tube([[x, y - 0.5, UZ1 + 0.02], [x, y - 0.32, UZ1 + 0.42], [x, y, UZ1 + 0.8]], 0.02, 5), { color: C.iron, line: 0.8 }); }); }); all(313, (k) => { shell(k); rooms(k); });
  const board = part(1800, sign, { at: at(SIGN[0], SIGN[1], SIGN[2]), of: 'F2' }); board.rotation.y = M.PI / 2; const ring = part(1801, bell, { at: at(TOWER.x, TOWER.lintel - 0.2, TOWER.z), of: 'T' }), turning = part(1802, mobile, { at: at(-0.3, 4.0, 0.92), of: 'in2', small: true });
  const nap = part(1803, sleeper, { at: at(0.98, 2.45 + 0.35, 0.18), of: 'in2' }); nap.rotation.y = -0.6;
  h.door({ seed: 1810, at: [DOOR.x, UP, 1.6], w: DOOR.w, leaf, of: 'F1' }); h.door({ seed: 1814, at: [XM + 0.02, UP, INNER.z], turn: M.PI / 2, w: INNER.w, leaf: innerLeaf, of: 'wM' });
  const lift = ({ at: a, path, ...f }) => ({ ...f, ...(a ? { at: [a[0], a[1] + UP, a[2], a[3]] } : {}), ...(path ? { path: path.map(([x, y, z]) => [x, y + UP, z]) } : {}) }), folk = people(h, FOLK.map(lift), 1820), pups = hatchlings(h, PUPS.map(lift), 1990);
  for (const [x, y, z, s, name] of HANG) { shine(name, at(x, y, z), s * 1.7, 0.34 + s * 0.2); lamp(name, x, y + UP, z, 0.95, 3.2); } for (const l of LAMPS) { const [x, y, z] = l.at; if (l.halo) shine(l.part, at(x, y, z), l.halo, l.scribble); lamp(l.part, x, y + UP, z, l.power, l.reach, l.color); }
  { const n = 18, r = seeded(87), g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('seat', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => [i / n, r(), r(), r()]).flat()), 4)); g.instanceCount = n; const o = show(new THREE.Mesh(g, paint.smoke(2.7, V(-0.3, 0, -0.3), undefined, 0.62)), 'main'); o.position.copy(at(STACK.x, STACK.top + 0.6, STACK.z)); o.renderOrder = 11; }
  h.done(); const { update } = h; return Object.assign(h, { view: { yaw: 0, pitch: 0.2, zoom: 1.15, x: body.position.x, y: -4.2, z: body.position.z },
    update(t, dt, eye, still) { update(dt, eye, still); folk(t); pups(t); paint.U.breath.value = t * 0.33; const g = gust(body.position.x, body.position.z, t); board.rotation.set(0, M.PI / 2, 0.1 * g * M.sin(t * 1.9) + 0.03 * M.sin(t * 2.7)); nap.scale.y = 1 + 0.012 * M.sin(t * 1.2); turning.rotation.y = t * 0.32 + 0.4 * M.sin(t * 0.21);
      // now and then somebody pulls at the rope: it swings up, rings a while and comes to rest
      const q = ((t + 9) % 34) / 34 * 34, k = M.min(1, q / 1.4) * M.exp(-M.max(0, q - 6) * 0.45); ring.rotation.x = 0.62 * k * M.sin(q * 3.5) + 0.012 * M.sin(t * 1.1); } });
}
