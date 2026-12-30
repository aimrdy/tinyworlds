// One's own arms, seen on foot: a sleeve, and at its end a hand like that of a wooden toy, round as a ball, its fingers only just hinted at. They are small and hang low in the corners, and only dangle a little with the steps, a little more when one runs (thrust ahead they looked like punches); they lag a little when one turns, go up in a jump and give when one lands.
// They are painted like everything else, with the light of the place where one stands, so every house has a pair in its own paint and only the one of where one is just now is shown. Nobody but the eye sees them: they throw no shadow and are not in the water (`mine` in ink/flock.js). They are held small and close before the eye (NEAR), which looks the same and keeps them out of the walls.
import * as THREE from 'three/webgpu';
import { T, createKit, lathe, lerp, lump, plate, tube, box, strip } from './ink/kit.js'; 
const M = Math, SMALL = 0.42 /* how large they look */, NEAR = 0.26, BIG = 2.4 /* made so much larger than it is: the brush and the unevenness of the pen are measured for whole people, and this one is seen from close by */, soft = { crease: 0.2, smooth: 0.2 }, LONG = 0.42;
// the arm lies along z, the hand before it at 0, the back of the hand up; s: -1 left, 1 right
const mitt = (k, s, color, ink) => {
  // the ball, a little longer than wide; three shallow furrows run over its front, no deeper than a thumbnail
  const furrow = (d) => { const f = M.max(0, -d[1] - 0.05); let c = 0; for (const x of [-0.42, 0, 0.42]) c += M.exp(-(((d[0] - x) / 0.09) ** 2)); return 1 - 0.055 * c * M.min(1, M.max(0, f - 0.3) * 2.2); };
  k.put(lump(0.058, furrow, 16, 30), { m: T(0, 0, 0, M.PI / 2, 0, 0, [1, 1.1, 0.9]) /* its poles before and behind: seen from above they would make a star of it */, color, line: 0.5, vary: 0.012, dab: 0 /* smooth, like turned wood: strokes would lie on it like fur */, ...soft });
  k.put(lump(0.0235, () => 1, 9, 14), { m: T(-s * 0.05, 0.003, 0.004, M.PI / 2, 0, -s * 0.5, [0.95, 1.5, 0.9]), color, line: 0.5, vary: 0.012, dab: 0, ...soft });
  for (const x of [-0.42, 0, 0.42]) { const p = [0.2, 0.4, 0.6, 0.8].map((a) => { const c = M.sqrt(1 - x * x), q = 0.0585; return [x * q, M.cos(a) * c * q * 0.9, -M.sin(a) * c * q * 1.1]; }); k.stroke(p, { w: 1.1, ink, normal: [0, 0.6, -0.8] }); } };
const arm = { // from the wrist back
  villager: (k, s) => { mitt(k, s, '#dd9f72', '#a5623f');
    k.put(lathe([[0.03, 0.03], [0.034, 0.05], [0.036, 0.1]], 16), { m: T(0, 0, 0, M.PI / 2), color: '#d8996c', line: 0, ...soft });
    // a sleeve of blue wool, linen turned up over the wrist, and a band of leather with a clasp
    k.put(lathe([[0.04, 0.082], [0.06, 0.08], [0.065, 0.088], [0.064, 0.122], [0.057, 0.128], [0.05, 0.124]], 20), { m: T(0, 0, 0, M.PI / 2), color: ['#d9c7a0', '#cfbc94'], line: 0.55 });
    k.put(tube([[0, 0, 0.115], [0, -0.002, 0.2], [0, 0, 0.3], [0, 0.0, LONG + 0.1]], (t) => lerp(0.053, 0.082, t) * (1 + 0.025 * M.sin(t * 24)), 16), { color: ['#3f6c78', '#3a6470'], line: 0.5, vary: 0.02, grain: [0, 0, 1], ...soft });
    k.put(lathe([[0.056, 0.152], [0.064, 0.154], [0.066, 0.186], [0.058, 0.188]], 20), { m: T(0, 0, 0, M.PI / 2), color: ['#7a4c31', '#6d432b'], line: 0.55 });
    k.put(box(0.022, 0.012, 0.026), { m: T(0, 0.0655, 0.17), color: '#d2a04a', line: 0.5 }); for (const x of [-0.7, 0.7]) k.put(lump(0.0045, () => 1, 5, 8), { m: T(M.sin(x) * 0.0655, M.cos(x) * 0.0655, 0.17), color: '#d2a04a', line: 0.3 }); },
  soldier: (k, s) => { mitt(k, s, '#4b3f45', '#2a2228');
    // a leather glove with a wide cuff, a coat of mud-coloured wool with a strap and buttons of brass, and what the field has left on it
    k.put(lathe([[0.034, 0.03], [0.04, 0.05], [0.05, 0.075], [0.064, 0.11], [0.066, 0.12], [0.056, 0.122]], 20), { m: T(0, 0, 0, M.PI / 2), color: ['#46393c', '#3f3336'], line: 0.6 }); k.put(lathe([[0.062, 0.106], [0.0675, 0.108], [0.069, 0.12], [0.06, 0.124]], 20), { m: T(0, 0, 0, M.PI / 2), color: '#a07c4e', line: 0.45 });
    k.put(tube([[0, 0, 0.105], [0, -0.002, 0.2], [0, 0, 0.3], [0, 0, LONG + 0.1]], (t) => lerp(0.055, 0.085, t) * (1 + 0.02 * M.sin(t * 21)), 16), { color: ['#6b6243', '#60583c'], line: 0.5, vary: 0.02, grain: [0, 0, 1], ...soft });
    k.put(lathe([[0.058, 0.128], [0.07, 0.13], [0.073, 0.2], [0.064, 0.205]], 20), { m: T(0, 0, 0, M.PI / 2), color: ['#575034', '#4e4830'], line: 0.55 });
    for (const z of [0.148, 0.182]) k.put(lump(0.0085, () => 1, 6, 10), { m: T(s * 0.03, 0.066, z, 0, 0, 0, [1, 0.6, 1]), color: '#d2a04a', line: 0.45, ...soft });
    for (const [a, z, r] of [[0.5, 0.235, 0.016], [-0.6, 0.255, 0.012], [1.1, 0.16, 0.011]]) k.put(lump(r, (d) => 0.82 + 0.18 * M.sin(d[0] * 7 + d[2] * 5), 6, 10), { m: T(M.sin(a) * 0.069, M.cos(a) * 0.069, z, 0, 0, -a, [1, 0.3, 1.4]), color: '#4a3a2d', line: 0.3, ...soft }); },
  healer: (k, s) => { mitt(k, s, '#e0a67c', '#a5623f');
    k.put(lathe([[0.03, 0.03], [0.034, 0.05], [0.036, 0.1]], 16), { m: T(0, 0, 0, M.PI / 2), color: '#db9f76', line: 0, ...soft });
    // a sleeve of mint green linen, a white cuff turned up, a strip of bandage wound about it, and a small heart
    k.put(lathe([[0.04, 0.076], [0.063, 0.075], [0.068, 0.084], [0.067, 0.126], [0.059, 0.132], [0.05, 0.126]], 20), { m: T(0, 0, 0, M.PI / 2), color: ['#e4dcc8', '#dbd2bc'], line: 0.55 });
    k.put(tube([[0, 0, 0.115], [0, -0.002, 0.2], [0, 0, 0.3], [0, 0, LONG + 0.1]], (t) => lerp(0.054, 0.084, t) * (1 + 0.025 * M.sin(t * 23)), 16), { color: ['#7fb0a4', '#76a69a'], line: 0.5, vary: 0.02, grain: [0, 0, 1], ...soft });
    for (const [z, a] of [[0.175, 0.16], [0.198, -0.1], [0.221, 0.12]]) k.put(lathe([[0.056, -0.013], [0.0665, -0.012], [0.068, 0.012], [0.058, 0.013]], 20), { m: T(0, 0, z, M.PI / 2 + a), color: ['#efe8da', '#e6decd'], line: 0.5 });
    k.put(plate(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * M.PI * 2; return [0.0012 * 16 * M.sin(a) ** 3, 0.0012 * (13 * M.cos(a) - 5 * M.cos(2 * a) - 2 * M.cos(3 * a) - M.cos(4 * a))]; }), 0.006), { m: T(0, 0.07, 0.1, -M.PI / 2), color: '#d4685e', line: 0.3, dab: 0 }); },
};
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function createHands(houses, camera, eye, look = 'villager') {
  // the ground that lies about all houses, and the houses one can go into
  const open = houses.reduce((a, b) => (b.round.r > a.round.r ? b : a)), sets = houses.filter((h) => h.house.box || h === open).map((h) => { const part = { name: 'hands', mine: true, on: false, seen: false, within: false, cut: 1e3, fade: 1, way: V(0, 1, 0) }, arms = [-1, 1].map((s) => { const k = createKit(70 + s, null, true), g = new THREE.Group(); k.in(T(0, 0, 0, 0, 0, 0, BIG), () => arm[look](k, s)); const made = k.build(); made.small = 'all'; g.matrixAutoUpdate = false; h.body.add(g); h.paint.flock.add(made, g, part); return { s, g }; }); return { h, part, arms, inverse: h.body.matrixWorld.clone().invert() }; });
  let shown = 0, lag = 0, tip = 0, was = null, air = 0, time = 0; const hand = V(), elbow = V(), X = V(), Y = V(), Z = V(), L = new THREE.Matrix4(), P = V();
  return { get shown() { return shown; }, sets,
    update(dt, still) {
      const me = eye.walk.me, on = eye.mode === 'walk' && !eye.glides; time += dt; shown = still ? +on : M.max(0, M.min(1, shown + (on ? dt * 2.6 : -dt * 4))); const up = 1 - (1 - shown) ** 3;
      const { yaw, pitch } = eye.now, soft = 1 - M.exp(-dt * 11); if (was && dt > 1e-4) { const d = M.atan2(M.sin(yaw - was.yaw), M.cos(yaw - was.yaw)) / dt, e = (pitch - was.pitch) / dt; lag += (M.max(-1, M.min(1, d / 5)) - lag) * soft; tip += (M.max(-1, M.min(1, e / 4)) - tip) * soft; } was = { yaw, pitch }; if (still) lag = tip = 0; air += ((me.stands ? 0 : 1) - air) * (still ? 1 : 1 - M.exp(-dt * 9));
      // in which house one stands
      let here = null; for (const q of sets) { const b = q.h.house.box; if (!b) continue; q.h.body.worldToLocal(P.copy(camera.position)); if (P.x > b.x[0] && P.x < b.x[1] && P.z > b.z[0] && P.z < b.z[1] && P.y > b.y[0] - 1 && P.y < b.y[1]) here = q; } const now = here ?? sets.find((q) => q.h === open); for (const q of sets) { q.part.on = q === now && shown > 0; q.part.within = !!here; } if (!shown) return;
      const run = me.haste, k = M.min(1.1, me.sway), w = me.step * M.PI, breath = M.sin(time * 1.7);
      for (const { s, g } of now.arms) { const a = M.sin(w + (s > 0 ? 0 : M.PI)) * k, size = lerp(0.012, 0.026, run), sway = M.cos(w) * k;
        // before the eye: x to the right, y up, -z ahead. The elbow stays behind, the hand goes ahead and up, and a little to the middle
        hand.set(s * lerp(0.2, 0.185, run * k) + 0.004 * sway, -0.2 + 0.003 * breath + lerp(0.005, 0.012, run) * a + 0.012 * run * k + 0.04 * air - 0.03 * tip + me.dip * 0.35, -0.45 - size * a); elbow.set(s * lerp(0.31, 0.33, run), hand.y * 0.35 - 0.3 + 0.03 * air, -0.1 - size * 0.55 * a);
        hand.x -= 0.018 * lag; elbow.x -= 0.008 * lag; hand.y -= (1 - up) * 0.3; elbow.y -= (1 - up) * 0.3;
        Z.subVectors(elbow, hand).normalize(); X.crossVectors(Y.set(-s * 0.35 - 0.08 * a * s, 1, 0), Z).normalize(); Y.crossVectors(Z, X); L.makeBasis(X, Y, Z).setPosition(hand); const e = L.elements; for (let i = 0; i < 12; i++) if (i % 4 < 3) e[i] *= (NEAR / BIG) * SMALL; for (let i = 12; i < 15; i++) e[i] *= NEAR;
        g.matrix.multiplyMatrices(now.inverse, camera.matrixWorld).multiply(L); g.matrixWorldNeedsUpdate = true; } } };
}
