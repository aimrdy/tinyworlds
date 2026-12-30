// "The Ember Smithy", next door to the tavern: whoever drinks there has his blade ground here. The one thing that holds it together is the beat of the hammer: with every blow the sparks fly, and the light of the forge starts.
// How it opens and shuts is in assemble.js; the stream and the bridge that lead over to the tavern belong to the square (src/square).
import * as THREE from 'three/webgpu';
import { V, seeded } from '../ink/kit.js';
import { uniform } from '../room/values.js';
import { createHouse } from '../assemble.js';
import { block } from '../tavern/block.js';
import { arch, away, flags } from '../tavern/parts.js';
import { people } from '../tavern/inside/people.js';
import { DOOR, GATE, leaf, X1, Z1, EAVE, STACK, UX, UZ, UX0, UX1, UZ0, UZ1, forge, house, inHouse, shed } from './house.js';
import { ANVIL, BELLOWS, GRIND, HANG, bellows, bellowsTop, dog, sign, wheel, yard } from './yard.js';
import { FOLK, LAMPS, beat, rooms, shell } from './inside.js';
import { TO_DOOR } from '../square/link.js'; import { COBBLES } from '../wild/shape.js'; import { gust } from '../room/wind.js';
import { HOT } from './colours.js';
// it leans a little to the other side than the tavern
const crooked = (p) => { if (p.y > 0.4) { const h = p.y - 0.4, a = -0.0045 * h, c = Math.cos(a), s = Math.sin(a), x = p.x * c - p.z * s, z = p.x * s + p.z * c; p.x = x - 0.0035 * h * h + 0.008 * h; p.z = z + 0.006 * h; } return p; };
const F = V(0, 0, 1), BK = V(0, 0, -1), R = V(1, 0, 0), L = V(-1, 0, 0), RULE = { F1: [F], R1: [R], B1: [BK], L1: [L], F2: [F], R2: [R], B2: [BK], L2: [L], 'S+': [V(0.86, 0.5, 0)], 'S-': [V(-0.86, 0.5, 0)], 'G+': [F], 'G-': [BK], shed: [V(0.3, 0.95, 0)] };
export function createSmithy({ body, wear, paint }) {
  const h = createHouse({ body, wear, paint, rule: RULE, middle: { x: UX, y: 3, z: UZ }, warp: crooked, box: { x: [UX0 - 0.3, 4.3], y: [0.02, 7.2], z: [UZ0 - 0.3, UZ1 + 0.6] } }), { all, part, put, show, shine, lamp } = h;
  all(13, (k) => { house(k); shed(k); forge(k); block(k, { ground: COBBLES.smithy, inHouse, onPath: (x, z) => away(TO_DOOR, x, z) < 0.64, way: false }); flags(k, TO_DOOR); yard(k); }); all(33, (k) => { shell(k); rooms(k); });
  const board = part(21, sign, { at: put(-1.1, 3.02, 1.7), of: 'F2' }), stone = part(22, wheel, { at: V(GRIND.x, GRIND.y, GRIND.z) }), air = part(23, bellowsTop, { at: V(...BELLOWS) }); part(24, bellows, { at: V(...BELLOWS) }); stone.rotation.y = GRIND.turn - Math.PI / 2; const pet = part(25, dog, { at: V(1.55, 0.03, 2.3) }); pet.rotation.y = 0.1; pet.scale.setScalar(1.15);
  h.door({ seed: 90, at: [DOOR.x, 0, Z1], w: DOOR.w, hinge: 1, rest: 0.75, leaf, glass: arch(DOOR.w, DOOR.h), of: 'F1' }); h.door({ seed: 92, at: [X1, 0, GATE.z], turn: Math.PI / 2, w: GATE.w, glass: arch(GATE.w, GATE.h), of: 'R1' });
  const folk = people(h, FOLK, 140);
  for (const [x, y, z, s, name] of HANG) shine(name, put(x, y, z), s * 1.7, 0.36 + s * 0.24); for (const l of LAMPS) shine(l.part, put(...l.at), l.halo, l.scribble);
  // the fire, and what flies from it
  const hearth = put(STACK.x, 0.92, STACK.z), chances = (n, seed) => { const r = seeded(seed), g = new THREE.InstancedBufferGeometry(), q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.index = new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1); g.setAttribute('position', q.attributes.position); g.setAttribute('seat', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, r)), 4)); g.instanceCount = n; return g; }, since = uniform(9), grind = uniform(0);
  { const g = new THREE.PlaneGeometry(2, 1).translate(0, 0.5, 0); for (const [x, z, w, t] of [[0, 0.02, 0.36, 0.62], [-0.27, 0.12, 0.2, 0.36], [0.26, 0.1, 0.22, 0.42]]) { const o = show(new THREE.Mesh(g, paint.fire), 'main'); o.position.copy(hearth).add(V(x, 0, z)); o.scale.set(w, t, w); o.renderOrder = 13; } } shine('main', hearth.clone().add(V(0, 0.25, 0.3)), 1.5, 0.7);
  for (const [n, seed, m, p, s] of [[26, 3, paint.sparks('#ffa04a', since), V(ANVIL.x, ANVIL.y + 0.03, ANVIL.z), 1], [16, 5, paint.sparks('#ff9a4a', null, 1.1), hearth.clone().add(V(0, 0.1, 0.25)), 1], [18, 7, paint.sparks('#ff8a3c', null, 2.4), put(STACK.x, STACK.top + 0.5, STACK.z), 1], [12, 9, paint.sparks('#ffd08a', grind), V(GRIND.x - Math.sin(GRIND.turn) * 0.3, GRIND.y + 0.05, GRIND.z - Math.cos(GRIND.turn) * 0.3), 0.42]]) { const o = show(new THREE.Mesh(chances(n, seed), m), 'main'); o.position.copy(p); o.scale.setScalar(s); o.renderOrder = 14; }
  { const n = 20, g = chances(n, 11), seat = g.attributes.seat; const q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); for (let i = 0; i < n; i++) seat.array[i * 4] = i / n; const o = show(new THREE.Mesh(g, paint.smoke(3.4, V(-0.5, 0, -0.3))), 'main'); o.position.copy(put(STACK.x, STACK.top + 0.5, STACK.z)); o.scale.setScalar(0.85); o.renderOrder = 11; }
  lamp('main', STACK.x, 1.35, STACK.z + 0.45, 1.5, 4.0, HOT); lamp('shed', 3.5, 1.6, -0.55, 0.7, 2.6); lamp('F1', -1.42, 1.45, 1.05, 0.85, 2.9); for (const l of LAMPS) if (l.power) lamp(l.part, ...l.at, l.power, l.reach, l.color); h.done();
  const { update } = h, fire = h.lamps[0]; return Object.assign(h, { view: { pitch: 0.24, x: body.position.x + 0.1, y: -5.1, z: body.position.z - 0.3 },
    update(t, dt, eye, still) { update(dt, eye, still); const q = beat(t), blow = Math.exp(-q * 7); since.value = q * 1.5; grind.value = (t * 2.7) % 1 * 0.5; paint.U.breath.value = t * 0.36; fire.live = 0.86 + 0.09 * Math.sin(t * 7.3) * Math.sin(t * 3.1) + 0.35 * blow;
      const puff = 0.5 + 0.5 * Math.sin(t * 1.55); air.scale.set(1, 0.55 + 0.45 * puff, 1); stone.rotation.z = -t * 5; { const g = gust(body.position.x, 0, t); board.rotation.set(-0.12 * g + (0.35 + g) * (0.07 * Math.sin(t * 1.9 + 1) + 0.025 * Math.sin(t * 3.3)), 0, 0); } pet.scale.y = 1.15 * (1 + 0.025 * Math.sin(t * 1.4)); folk(t); } });
}
