// "__NAME__". A first draft that runs: one room, a door one can go through, a roof. Say in one sentence what this house is about, then make it so.
// Measured as if one stood before it: x to the right, z towards the one who looks, 1 unit is about a grown man's height to the chest (people are 1.05 high).
import { T, V, box, lathe, lump, plate } from '__UP__ink/kit.js';
import { C } from '__UP__tavern/colours.js';
import { arch, barrel, bush, casement, frame, gableEnd, gableRoof, jamb, lantern, masonry, outside, voussoirs } from '__UP__tavern/parts.js';
export const X0 = -1.95, X1 = 1.95, Z0 = -1.5, Z1 = 1.5, W = X1 - X0, D = Z1 - Z0, H1 = 2.15, EAVE = 2.2;
// its own colours: a roof no neighbour has. Everything stays in the tones of C
export const H = { roof: ['#8d5a4c', '#7f4f45', '#9a6655', '#75493f'], moss: ['#8a8a58', '#7b7f52'], ridge: ['#6a4038', '#744840'], under: '#4a2f2a', plaster: ['#e6cfae', '#e0c7a3'], door: ['#5b7f86', '#51737b', '#668b91'] };
export const ROOF = { L: W + 0.8, half: D / 2 + 0.5, rise: 2.35, sag: 0.2, lean: 0.18, swing: 0.24, colors: H }, ON = T(0, EAVE, 0) /* the ridge runs along x */;
export const DOOR = { x: -0.85, w: 0.92, h: 1.62 }, SHOW = { x: 0.8, w: 0.9, h: 0.9, y: 0.72 }, HANG = []; const M = Math;
export function house(k) {
  // walls. A wall with a door needs `gap` (one goes through it) and `free` (no stones over the arch)
  k.to('F1', () => k.in(T(0, 0, Z1), () => { masonry(k, W, H1, { gap: DOOR, free: outside([{ x: DOOR.x, y: 0, w: DOOR.w + 0.4, h: DOOR.h + 0.18 }, { x: SHOW.x, y: SHOW.y - 0.08, w: SHOW.w + 0.32, h: SHOW.h + 0.24 }]) }); k.in(T(DOOR.x, 0, 0), () => { voussoirs(k, DOOR.w, DOOR.h, { size: 0.22, n: 9, deep: 0.28, z: 0.05 }); jamb(k, DOOR.w, DOOR.h, 0.28); }); k.in(T(SHOW.x, SHOW.y, -0.02), () => { voussoirs(k, SHOW.w, SHOW.h, { size: 0.17, n: 7 }); casement(k, SHOW.w, SHOW.h, { kind: 'arch', flowers: true }); }); k.in(T(DOOR.x + 0.78, 1.62, 0.3), () => lantern(k, 0.75)); HANG.push([DOOR.x + 0.78, 1.38, Z1 + 0.3, 0.36, 'F1']); }));
  k.to('B1', () => k.in(T(0, 0, Z0, 0, M.PI), () => masonry(k, W, H1, {})));
  for (const [name, x, turn] of [['R1', X1, M.PI / 2], ['L1', X0, -M.PI / 2]]) k.to(name, () => k.in(T(x, 0, 0, 0, turn), () => { masonry(k, D, H1, { free: outside([{ x: 0, y: 0.72, w: 1.05, h: 1.1 }]) }); k.in(T(0, 0.78, -0.02), () => { voussoirs(k, 0.72, 0.86, { size: 0.16, n: 7 }); casement(k, 0.72, 0.86, { kind: 'arch' }); }); }));
  // the roof: each slope and each gable is a part of its own, so that it can be taken away
  k.in(ON, () => { gableRoof(k, { ...ROOF, part: (s) => (s > 0 ? 'S+' : 'S-') }); for (const e of [0, 1]) k.to(e ? 'GR' : 'GL', () => { const g = gableEnd(k, ROOF, e, D / 2 + 0.06, { inset: 0.34, color: H.plaster }); k.in(g.at.multiply(T(0, 0, 0.06)), () => { const f = frame(k, { z: 0.04 }), at = (y) => g.edge(y) - 0.12; f.rail(0.14, -at(0.14), at(0.14), 0.18); f.rail(1.05, -at(1.05), at(1.05), 0.14); f.post(0, 0.14, 1.95, 0.15); }); }); });
}
// the leaf of the door, from its hinge (here on the left: x grows away from it)
export function leaf(k) { const { w, h } = DOOR; k.in(T(w / 2, 0, 0), () => { k.put(plate(arch(w - 0.03, h - 0.03), 0.07), { m: T(0, 0.01, -0.02), color: H.door, grain: [0, 1, 0], line: 0.9 }); for (const y of [0.35, 1.05]) k.put(box(w * 0.7, 0.05, 0.02), { m: T(-0.08, y, 0.03), color: C.iron, line: 0.8 }); k.put(lump(0.04, () => 1, 5, 7), { m: T(0.32, 0.72, 0.05), color: C.brass, line: 0.8 }); }); }
// what stands about it, so that it does not begin at its wall
export function yard(k) { k.in(T(1.72, 0, Z1 + 0.42), () => barrel(k, 0.24, 0.56)); k.in(T(0.55, 0, Z1 + 0.34), () => bush(k, 0.6, 0.42, 0.42, { n: 8, bloom: ['#f4e3a1', '#ef9d50'] })); k.in(T(-1.75, 0, Z1 + 0.36), () => k.put(lathe([[0.02, 0], [0.16, 0], [0.2, 0.26], [0.17, 0.26], [0.02, 0.2]], 12), { color: C.clayPot, line: 0.9 })); }
