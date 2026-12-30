// "__NAME__": how its parts are put together, what moves on it and what shines. How it is taken apart and put together again is in assemble.js.
import * as THREE from 'three/webgpu';
import { V } from '__UP__ink/kit.js'; import { createHouse } from '__UP__assemble.js'; import { flags } from '__UP__tavern/parts.js'; import { people } from '__UP__tavern/inside/people.js';
import { DOOR, HANG, X0, X1, Z0, Z1, house, leaf, yard } from './house.js'; import { FOLK, LAMPS, rooms, shell } from './inside.js';
// which way each part looks: it is in the way when it looks at the one who stands before it. The slopes look up as well
const F = V(0, 0, 1), BK = V(0, 0, -1), R = V(1, 0, 0), L = V(-1, 0, 0), RULE = { F1: [F], B1: [BK], R1: [R], L1: [L], GR: [R], GL: [L], 'S+': [V(0, 0.5, 0.86)], 'S-': [V(0, 0.5, -0.86)] };
// built by eye, not with a level: the higher, the more it leans
const crooked = (p) => { if (p.y > 0.4) { const h = p.y - 0.4; p.x += 0.004 * h * h; p.z += 0.01 * h; } return p; };
export function create__FN__({ body, wear, paint }) {
  const h = createHouse({ body, wear, paint, rule: RULE, middle: { x: 0, y: 1.8, z: 0 }, warp: crooked, box: { x: [X0 - 0.3, X1 + 0.3], y: [0.02, 4.5], z: [Z0 - 0.4, Z1 + 0.4] } }), { all, put, shine, lamp } = h; HANG.length = 0;
  all(__SEED__, (k) => { house(k); yard(k); flags(k, [[DOOR.x, Z1 + 0.2], [DOOR.x, Z1 + 1.5]], 1.0); }); all(__SEED__ + 1, (k) => { shell(k); rooms(k); });
  h.door({ seed: __SEED__ + 2, at: [DOOR.x, 0, Z1], w: DOOR.w, hinge: -1, leaf, of: 'F1' });
  const folk = people(h, FOLK, __SEED__ + 10);
  for (const [x, y, z, s, name] of HANG) { shine(name, put(x, y, z), s * 1.7, 0.36 + s * 0.2); lamp(name, x, y, z, 0.95, 3.1); } for (const l of LAMPS) { shine(l.part, put(...l.at), l.halo, l.scribble); lamp(l.part, ...l.at, l.power, l.reach, l.color); }
  h.done(); const { update } = h; return Object.assign(h, { view: { yaw: body.rotation.y + 0.35, pitch: 0.24, zoom: 1.5, x: body.position.x, y: -6.2, z: body.position.z }, update(t, dt, eye, still) { update(dt, eye, still); folk(t); } });
}
