// Inside "__NAME__". What is seen through the window is this very room with these very people.
import { T, V, beam, box, lerp, plate, sheet, strip } from '__UP__ink/kit.js';
import { C } from '__UP__tavern/colours.js';
import { arch, frame, lantern, roofShape } from '__UP__tavern/parts.js';
import { WOOD, lining, planks } from '__UP__tavern/inside/shell.js';
import { bottle, mug, plateOf, rug, shelves, stool, table } from '__UP__tavern/inside/things.js';
import { D, DOOR, H1, ON, ROOF, SHOW, W, X0, X1, Z0, Z1 } from './house.js';
export const LOW = 0.07, LAMPS = []; const M = Math, at = (k, x, y, z, ry, fn) => k.in(T(x, y, z, 0, ry), fn), lamp = (part, x, y, z, halo, o = {}) => LAMPS.push({ part, at: [x, y, z], halo, ...o });
// the inner sides. in1 stays when the house is open; i + the name of an outer part goes with that part
export function shell(k) {
  const w = W - 0.4, d = D - 0.4, h = H1 - 0.02, ends = (l) => [-l / 2 + 0.08, l / 2 - 0.08];
  k.to('in1', () => { planks(k, X0 + 0.02, X1 - 0.02, Z0 + 0.02, Z1 - 0.02, LOW); k.put(box(W, 0.06, D), { color: C.old, line: 0.7 }); });
  // seen from inside x runs the other way
  k.to('iF1', () => k.in(T(0, LOW, Z1 - 0.2, 0, M.PI), () => { lining(k, w, h, { windows: [[-SHOW.x, SHOW.y - LOW, SHOW.w, SHOW.h, 'arch']], posts: ends(w), dados: [[-w / 2, -DOOR.x - 0.6]], dado: 0.5, gap: { x: -DOOR.x, w: DOOR.w, h: DOOR.h - LOW } }); k.put(strip(arch(DOOR.w, DOOR.h - LOW).map(([x, y]) => [x - DOOR.x, y, 0.06]), 0.1, 0.1, V(0, 0, 1)), { color: C.timber }); }));
  k.to('iB1', () => k.in(T(0, LOW, Z0 + 0.2), () => lining(k, w, h, { posts: [...ends(w), 0], dado: 0.5 }))); for (const [name, x, turn] of [['iR1', X1 - 0.2, -M.PI / 2], ['iL1', X0 + 0.2, M.PI / 2]]) k.to(name, () => k.in(T(x, LOW, 0, 0, turn), () => lining(k, d, h, { windows: [[0, 0.78 - LOW, 0.72, 0.86, 'arch']], posts: ends(d), dado: 0.5 })));
  k.in(ON, () => { const A = roofShape(ROOF); for (const s of [1, -1]) k.to(s > 0 ? 'iS+' : 'iS-', () => { k.put(sheet(9, 6, (u, t) => { const p = A(lerp(0.09, 0.91, u), lerp(0.03, 0.84, t), s); return [p[0], p[1] - 0.17, p[2]]; }, 'u'), { color: '#8a5a40', line: 0.4, vary: 0.03 }); for (let i = 0; i < 6; i++) k.put(strip([0.03, 0.3, 0.55, 0.82].map((t) => { const p = A(lerp(0.12, 0.88, i / 5), t, s); return [p[0], p[1] - 0.23, p[2]]; }), 0.1, 0.12), { color: C.timber, line: 0.85 }); });
    for (const e of [0, 1]) k.to(e ? 'iGR' : 'iGL', () => { const pts = []; for (let i = -10; i <= 10; i++) { const q = A(e, (M.abs(i) / 10) * ((D / 2 - 0.05) / ROOF.half), M.sign(i) || 1); pts.push([(e ? 1 : -1) * q[2], q[1] - 0.24]); } k.in(T((e ? 1 : -1) * (ROOF.L / 2 - 0.5), 0, 0, 0, e ? -M.PI / 2 : M.PI / 2), () => { k.put(plate([...pts, [pts.at(-1)[0], 0.02], [pts[0][0], 0.02]], 0.05), { color: WOOD.warm, line: 0.5, face: [0, 0, 1], grain: [1, 0.3, 0], loose: 0.3 }); frame(k, { z: 0.05 }).rail(0.12, -1.3, 1.3, 0.14); }); }); });
}
// what stands in it. Leave the way from the door free
export function rooms(k) {
  LAMPS.length = 0; k.to('in1', () => {
    at(k, 0.85, LOW, -0.1, 0, () => { table(k, 1.0, 0.62, 0.56); k.in(T(-0.2, 0.56, 0.1), () => mug(k, 0.9)); k.in(T(0.2, 0.56, -0.05), () => plateOf(k, 'ham')); }); at(k, 0.85, LOW, -0.72, 0, () => stool(k)); at(k, 0.15, LOW, 0.05, 0, () => rug(k, 1.6, 1.1)); at(k, -0.95, LOW + 0.8, Z0 + 0.22, 0, () => shelves(k, 1.2, 2, 0.34, (k) => (k.rnd() < 0.7 ? bottle(k, 0.8) : 0), 0.2, 0.15));
    k.put(beam(D - 0.4, 0.16, 0.15, k.rnd), { m: T(0.4, H1 - 0.02, 0, 0, M.PI / 2), color: C.timber }); at(k, 0.4, H1 - 0.1, -0.1, 0, () => lantern(k, 0.85)); lamp('in1', 0.4, H1 - 0.36, -0.1, 0.44, { power: 1.1, reach: 3.4, scribble: 0.4 }); });
}
// who is in it: at [x, y, z, turned by]; what they do is one of ACTS in tavern/inside/people.js. Hands and elbows are given from the shoulder
const held = (k) => mug(k, 0.8);
export const FOLK = [{ part: 'in1', at: [0.85, LOW + 0.34, -0.7, 0], look: { sit: true, hair: '#6b4a36', beard: '#6b4a36', top: '#4f7a86', legs: '#5b4a52', still: [[-1, [-0.09, -0.12, 0.1], [-0.05, -0.06, 0.26]]] }, arm: [1, [0.09, -0.12, 0.1], [0.05, -0.02, 0.26], held], does: 'drink' }];
