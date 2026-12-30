// Light, drawn: beside every lamp a hand keeps scratching a few thin, open curves, never a closed ring, and now and then a short ray. Every line runs on smoothly and is let go of at its tail; only a slight tremble, a few times a second, tells that it is drawn anew.
import * as THREE from 'three/webgpu';
import { Fn, abs, attribute, cameraProjectionMatrix, cameraViewMatrix, float, floor, fract, length, mix, modelWorldMatrix, positionGeometry, sin, cos, smoothstep, varying, vec2, vec3, vec4 } from 'three/tsl';
import { seeded } from './kit.js';
const TURN = Math.PI * 2, STEPS = 72, LOOPS = 2, RAYS = 6;
// lamps: [[place, size], ...]; U: the values of paint.js
export function createScribbles(lamps, U, stay, hex = '#ffc878') {
  const rnd = seeded(61), at = [], how = []; for (const [p, s] of lamps) { for (let i = 0; i < LOOPS; i++) { at.push(p.x, p.y, p.z, s); how.push(rnd(), i / LOOPS, 0, i % 2 ? -1 : 1); } for (let i = 0; i < RAYS; i++) { at.push(p.x, p.y, p.z, s); how.push(rnd(), i / RAYS, 1, 1); } }
  const g = new THREE.InstancedBufferGeometry(), pos = [], ix = []; for (let i = 0; i <= STEPS; i++) pos.push(i / STEPS, -1, 0, i / STEPS, 1, 0); for (let i = 0; i < STEPS; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.setAttribute('seat', new THREE.InstancedBufferAttribute(new Float32Array(at), 4)); g.setAttribute('how', new THREE.InstancedBufferAttribute(new Float32Array(how), 4)); g.instanceCount = at.length / 4;
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }), q = positionGeometry, seat = attribute('seat', 'vec4'), H = attribute('how', 'vec4'), id = H.x, part = H.y, ray = H.z, half = varying(float(0)), out = varying(float(0)), ink = varying(float(0));
  m.vertexNode = Fn(() => {
    const T = U.time, beat = floor(T.mul(6).add(id.mul(6))), life = T.mul(mix(0.24, 0.42, H.z)).add(id.mul(9)).add(part.mul(3)), round = floor(life), p = fract(life), chance = (k) => fract(sin(round.mul(12.99).add(id.mul(78.2)).add(k)).mul(4375.5));
    const tremble = (t, k) => sin(t.mul(19).add(beat.mul(2.4)).add(id.mul(40)).add(k)).mul(0.011);
    // a curve: a flat, lopsided arc of less than a quarter of a turn, each time at another side of the lamp and another way inclined; its two halves bend unequally, so it never closes to a circle
    const loop = (t) => { const a0 = part.add(chance(4).mul(0.24)).mul(TURN), a = a0.add(t.sub(0.5).mul(mix(0.8, 1.45, chance(5))).mul(H.w)), lie = chance(6).mul(3.1), r = mix(0.42, 0.72, chance(7)).add(t.sub(0.5).mul(mix(-0.26, 0.26, chance(8)))).add(sin(t.mul(5).add(id.mul(20))).mul(0.045)).add(tremble(t, 0)), p0 = vec2(cos(a.sub(lie)).mul(r).mul(1.12), sin(a.sub(lie)).mul(r).mul(0.74)); return vec2(p0.x.mul(cos(lie)).sub(p0.y.mul(sin(lie))), p0.x.mul(sin(lie)).add(p0.y.mul(cos(lie)))); };
    // a ray: a short stroke outward, each time at another place
    const dash = (t) => { const a = part.add(chance(1).mul(0.09)).add(id.mul(0.05)).mul(TURN), r = mix(0.72, 0.88, chance(2)).add(p.mul(0.13)).add(t.mul(mix(0.1, 0.22, chance(3))).mul(smoothstep(0, 0.35, p))), b = a.add(sin(t.mul(3)).mul(0.035)).add(sin(beat.mul(2.4).add(id.mul(40))).mul(0.012)); return vec2(cos(b), sin(b)).mul(r); };
    const mid = cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(seat.xyz, 1))), size = length(modelWorldMatrix.mul(vec4(seat.w, 0, 0, 0)).xyz), put = (t) => { const o = mix(loop(t), dash(t), ray).mul(size); return cameraProjectionMatrix.mul(mid.add(vec4(o, size.mul(0.35), 0))); };
    const t = q.x, c = put(t).toVar(), d = put(t.add(0.01)), way = d.xy.sub(c.xy).mul(c.w).sub(c.xy.mul(d.w.sub(c.w))).mul(U.size).add(vec2(1e-5, 0)).normalize(), side = vec2(way.y.negate(), way.x);
    // it is drawn in one go, stands for a moment and is let go of from where it began
    const head = smoothstep(0.02, 0.42, p).mul(1.06), tail = smoothstep(0.5, 0.98, p).mul(1.3).sub(0.28), drawn = smoothstep(0, 0.05, head.sub(t)).mul(smoothstep(0, 0.28, t.sub(tail))).mul(smoothstep(0, 0.12, t)).mul(smoothstep(1, 0.88, t)), flash = sin(p.mul(Math.PI)).mul(smoothstep(0, 0.2, t)).mul(smoothstep(1, 0.6, t));
    const wide = U.px.mul(cameraProjectionMatrix.element(1).y.abs().mul(5.6).div(c.w.max(0.05)).clamp(0.8, 5.85).pow(0.42)).mul(0.4).mul(sin(t.mul(11).add(id.mul(20))).mul(0.22).add(1)).mul(mix(float(1), 0.9, ray)).max(0.5).toVar(); half.assign(wide); out.assign(q.y.mul(wide.add(1))); ink.assign(mix(drawn, flash, ray));
    return vec4(c.xy.add(side.mul(q.y).mul(wide.add(1)).mul(2).div(U.size).mul(c.w)), c.zw);
  })();
  m.colorNode = vec3(...new THREE.Color(hex).toArray()); m.opacityNode = smoothstep(half.add(0.6), half.sub(0.5), abs(out)).mul(ink).mul(0.55).mul(stay);
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 15; return o;
}
