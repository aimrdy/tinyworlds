// "The Sleeping Dragon", a tavern. One warm idea holds it together: a small dragon sleeps on the hearth, and what comes out of the chimney is its breath.
// How it opens and shuts is in assemble.js: here is only what it is made of.
import * as THREE from 'three/webgpu';
import { T, V, lathe, seeded, strip, tube, beam } from '../ink/kit.js';
import { createHouse } from '../assemble.js';
import { C } from './colours.js';
import { arch, flags } from './parts.js';
import { F0, HOOK, STACK, TO_BRIDGE, UX, UZ, VANE, DOOR, leaf, X0, X1, Z0, Z1, house, inHouse, onPath } from './house.js';
import { block, dragon } from './block.js'; import { COBBLES } from '../wild/shape.js';
import { HANG, catBody, catTail, load, sign, vane, yard } from './yard.js';
import { LOW, shell } from './inside/shell.js';
import { FIRE, FOLK, LAMPS, rooms, sleeper } from './inside/rooms.js';
import { people } from './inside/people.js'; import { gust } from '../room/wind.js';
// built by eye, not with a level: the higher, the more it leans and turns
const crooked = (p) => { if (p.y > 0.4) { const h = p.y - 0.4, a = 0.0055 * h, c = Math.cos(a), s = Math.sin(a), x = p.x * c - p.z * s, z = p.x * s + p.z * c; p.x = x + 0.0045 * h * h - 0.012 * h; p.z = z + 0.012 * h; } return p; };
// which way each part looks. It is in the way when it looks at the one who stands before it
const F = V(0, 0, 1), BK = V(0, 0, -1), R = V(1, 0, 0), L = V(-1, 0, 0), UPF = V(0, 0.5, 0.86), UPB = V(0, 0.5, -0.86);
const RULE = { F1: [F], R1: [R], B1: [BK], L1: [L], F2: [F], R2: [R], B2: [BK], L2: [L], T: [F, R], hat: [F, R], 'S+': [UPF], 'S-': [UPB], lead: [UPB, L], 'G+': [R], 'G-': [L], chimney: [L] };
export function createTavern({ body, wear, paint }) {
  const h = createHouse({ body, wear, paint, rule: RULE, middle: { x: UX, y: 3, z: UZ }, warp: crooked, box: { x: [X0 - 0.5, X1 + 1.1], y: [0.02, 8.2], z: [Z0 - 0.5, Z1 + 1.1] } }), { all, part, put, show, shine, lamp } = h;
  all(11, (k) => { house(k); block(k, { ground: COBBLES.tavern, inHouse, onPath }); flags(k, TO_BRIDGE); yard(k); k.to('F2', () => k.in(T(0.5, 3.7, 1.28, 0, -0.5), () => { k.put(tube([[0, 0, 0], [0, 0.02, 0.62], [0, 0.0, 1.22], [0, 0.09, 1.3], [0, 0.17, 1.24]], 0.028, 6), { color: C.iron, line: 0.95 }); k.put(tube([[0, -0.55, 0], [0, -0.42, 0.28], [0, -0.08, 0.52], [0, 0.01, 0.8]], 0.02, 5), { color: C.iron, line: 0.8 }); })); });
  all(31, (k) => { shell(k); rooms(k); });
  const board = part(21, sign, { at: put(0.5 - 0.355, 3.7, 1.28 + 0.65), of: 'F2' }), cargo = part(22, (k) => load(k, 1.35), { at: put(...HOOK), of: 'G+' }), arrow = part(23, vane, { at: put(...VANE), of: 'hat' });
  const beast = part(24, dragon, { at: V(-2.2, LOW + 0.045, UZ), of: 'in1' }); beast.rotation.y = 1.15;
  const cat = part(25, catBody, { at: put(-2.83, 7.16, 0.56), of: 'S+' }), tail = part(26, catTail, { parent: cat, at: V(-0.27, 0.13, 0), of: 'S+' }); cat.rotation.y = -Math.PI / 2;
  h.door({ seed: 90, at: [DOOR.x, 0, Z1], w: DOOR.w, rest: 0.62, leaf, glass: arch(DOOR.w, DOOR.h), of: 'F1' });
  const folk = people(h, FOLK, 40);
  const asleep = part(80, sleeper, { at: put(-2.74, F0, -1.62), of: 'in2' }); asleep.rotation.y = Math.PI / 2;
  // soft light round the lamps, and what a hand draws round them
  for (const [x, y, z, s, name] of HANG) shine(name, put(x, y, z), s * 1.7, 0.36 + s * 0.24); for (const l of LAMPS) shine(l.part, put(...l.at), l.halo, l.scribble); shine('iL1', put(FIRE[0] + 0.3, FIRE[1] + 0.25, FIRE[2]), 0, 0.5);
  { const g = new THREE.PlaneGeometry(2, 1).translate(0, 0.5, 0); for (const [x, y, z, w, h] of [[...FIRE, 0.36, 0.62], [-1.75, 0.12, -3.99, 0.16, 0.3]]) { const o = show(new THREE.Mesh(g, paint.fire), x < -3 ? 'iL1' : 'in1'); o.position.copy(put(x, y, z)); o.scale.set(w, h, w); o.renderOrder = 13; } }
  // smoke
  { const n = 24, r = seeded(9), g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('seat', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => [i / n, r(), r(), r()]).flat()), 4)); g.instanceCount = n; const o = show(new THREE.Mesh(g, paint.smoke(3.7, V(-0.6, 0, -0.35))), 'chimney'); o.position.copy(put(STACK.x, STACK.top + 0.42, STACK.z)); o.renderOrder = 11; }
  lamp('R1', 2.9, 1.7, -1.6, 1.05, 3.4); lamp('F1', -0.6, 1.5, 1.75, 1.05, 3.3); lamp('R2', 2.7, 3.0, 2.3, 0.55, 2.4); lamp('main', 4.4, 2.0, -0.97, 0.7, 2.4); for (const l of LAMPS) if (l.power) lamp(l.part, ...l.at, l.power, l.reach, l.color); h.done();
  const { update } = h; return Object.assign(h, { view: { pitch: 0.34, x: body.position.x - 0.4, y: -4.9, z: body.position.z - 0.2 },
    update(t, dt, eye, still) { update(dt, eye, still);
      const breath = Math.sin(t * 1.05); paint.U.breath.value = t * 0.42 - Math.cos(t * 1.05) * 0.16; beast.scale.set(0.5 * (1 + 0.008 * breath), 0.5 * (1 + 0.032 * breath), 0.5 * (1 + 0.012 * breath)); asleep.scale.set(1, 1 + 0.03 * Math.sin(t * 1.2), 1);
      board.rotation.y = -0.5; board.scale.setScalar(1.12); { const g = gust(body.position.x, 0, t), calm = 0.35 + g; board.rotation.x = -0.13 * g + calm * (0.075 * Math.sin(t * 2.0) + 0.03 * Math.sin(t * 3.1 + 1)); cargo.rotation.set(-0.05 * g + 0.03 * calm * Math.sin(t * 1.1), 0.4 * Math.sin(t * 0.31), 0.07 * g + 0.04 * calm * Math.sin(t * 1.27 + 1)); arrow.rotation.y = 0.5 + 0.3 * Math.sin(t * 0.37) + 0.16 * g * Math.sin(t * 2.3); } tail.rotation.set(0.35 * Math.sin(t * 1.1) * (0.6 + 0.4 * Math.sin(t * 0.4)), 0, 0.12 * Math.sin(t * 1.7)); cat.scale.set(1.3, 1.3 * (1 + 0.02 * Math.sin(t * 1.6)), 1.3);
      folk(t);
    } });
}
