// What is seen above the walls: a heavy sky, painted. Dark clouds drift over the yard; where the sun stands they are torn, and their borders burn: that is where the shafts come from. By moonlight the moon stands in the same place, with stars in the gaps.
// It is made in two steps. `sweep` works out the colours of the clouds, small and soft (only while one looks up); `paint` lays them on in strokes that have their fixed place in the sky and take the colour of the cloud behind their middle. So the clouds move, the strokes do not, and nothing trembles.
import * as THREE from 'three/webgpu';
import { Fn, If, dot, exp, float, floor, fract, length, max, mix, normalize, pow, screenCoordinate, sin, cos, smoothstep, sqrt, step, texture, vec2, vec3, vec4 } from 'three/tsl';
import { FLOOR, SUN, TALL } from './place.js'; import { SHEET } from '../ink/brush.js';
const FINE = 512, S = vec3(SUN.x, SUN.y, SUN.z), v = (...a) => vec3(...a);
const hash = (p) => fract(sin(dot(p, vec2(127.1, 311.7))).mul(4375.5453)), noise = (p) => { const i = floor(p).toVar(), f = fract(p).toVar(), u = f.mul(f).mul(f.mul(-2).add(3)).toVar(); return mix(mix(hash(i), hash(i.add(vec2(1, 0))), u.x), mix(hash(i.add(vec2(0, 1))), hash(i.add(vec2(1, 1))), u.x), u.y); };
const many = (p, n) => { let sum = float(0), a = 0.5, all = 0; for (let i = 0; i < n; i++) { sum = sum.add(noise(p.mul(2.03 ** i).add(i * 17.3)).mul(a)); all += a; a *= 0.52; } return sum.div(all); };
export function createHeaven(strokes, sun) {
  const field = new THREE.RenderTarget(FINE, FINE, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }), t = sun.U.time, night = sun.U.night;
  // the dome laid flat, every part as large as it is: the zenith in the middle, the horizon a circle of 1 round it
  const flat = (d) => d.xz.div(sqrt(d.y.max(0).add(1))), dome = (m) => { const y = dot(m, m).oneMinus().max(0); return vec3(m.x.mul(sqrt(y.add(1))), y, m.y.mul(sqrt(y.add(1)))); };
  const m = new THREE.NodeMaterial(); Object.assign(m, { depthTest: false, depthWrite: false }); m.fragmentNode = Fn(() => {
    const at = screenCoordinate.xy.div(FINE).sub(0.5).mul(2.04), d = normalize(dome(at)).toVar(), q = d.xz.div(d.y.add(0.32)).mul(0.95).add(vec2(t.mul(0.011), t.mul(-0.006))).toVar(), bend = vec2(many(q.mul(1.3).add(vec2(3.1, t.mul(0.008))), 3), many(q.mul(1.3).add(vec2(9.7, 5.2)), 3)).sub(0.5).mul(1.5).toVar();
    const to = dot(d, S).max(0).toVar(), hole = exp(to.oneMinus().mul(-26)).toVar(), thick = (o) => many(q.add(bend).add(o).mul(1.7), 5), D = thick(vec2(0)).sub(hole.mul(0.2)).toVar(), side = normalize(S.xz.div(S.y).sub(d.xz.div(d.y.add(0.32))).add(1e-4)), lit = D.sub(thick(side.mul(0.17)).sub(hole.mul(0.2))).mul(3.4).add(0.42).clamp(0, 1).toVar();
    const cloud = smoothstep(0.41, 0.49, D).toVar(), deep = smoothstep(0.45, 0.72, D).toVar(), wide = pow(to, 4).toVar(), close = pow(to, 26).toVar(), rim = smoothstep(0.36, 0.44, D).mul(smoothstep(0.56, 0.45, D)).toVar();
    const body = mix(mix(v(0.024, 0.021, 0.031), v(0.135, 0.092, 0.082), lit.mul(lit)), v(0.016, 0.0145, 0.023), deep.mul(0.55)), gap = mix(v(0.052, 0.043, 0.056), v(0.42, 0.23, 0.105), wide.mul(wide).mul(0.85)), day = mix(gap, body, cloud).add(v(1, 0.6, 0.24).mul(rim.mul(wide.mul(wide).mul(0.5).add(0.035)).add(close.mul(deep.oneMinus()).mul(0.7)).add(wide.mul(lit).mul(0.05))));
    const nbody = mix(mix(v(0.007, 0.0095, 0.021), v(0.05, 0.07, 0.125), lit.mul(lit)), v(0.004, 0.006, 0.014), deep.mul(0.55)), ngap = mix(v(0.008, 0.014, 0.042), v(0.045, 0.075, 0.16), wide), dark = mix(ngap, nbody, cloud).add(v(0.5, 0.66, 1).mul(rim.mul(wide.mul(0.2).add(0.012)).add(close.mul(deep.oneMinus()).mul(0.16))));
    return vec4(mix(mix(day, dark, night), mix(v(0.036, 0.029, 0.033), v(0.007, 0.01, 0.024), night), smoothstep(0.3, 0, d.y).mul(0.8)), cloud);
  })(); const quad = new THREE.QuadMesh(m);
  const look = (p) => texture(field.texture, p.div(2.04).add(0.5)).level(0);
  // d: the way one looks, upwards
  const paint = Fn(([d]) => {
    const p = flat(d).toVar(), under = look(p).toVar(), c = under.rgb.toVar();
    for (const [size, long, wide, share, seed] of [[0.06, 0.98, 0.42, 1, 0], [0.031, 0.98, 0.36, 0.7, 41]]) {
      const g = p.div(size).toVar(), i = floor(g).toVar(), sum = vec3(0).toVar(), all = float(1e-4).toVar(), most = float(0).toVar();
      for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) {
        const k = i.add(vec2(x, y)).toVar(), h = hash(k.add(seed)).toVar(), h2 = hash(k.add(seed + 7.7)).toVar(), h3 = hash(k.add(seed + 19.1)).toVar(), mid = k.add(0.5).add(vec2(h, h2).sub(0.5).mul(0.6)).toVar(), at = mid.mul(size).toVar(), a = sin(at.x.mul(3.1).add(at.y.mul(1.7))).mul(0.55).add(h3.sub(0.5).mul(0.7)).add(0.5), e = g.sub(mid).toVar(), q = vec2(dot(e, vec2(cos(a), sin(a))).div(long), dot(e, vec2(sin(a).negate(), cos(a))).div(wide)).toVar();
        If(max(q.x.abs(), q.y.abs()).lessThan(1).and(h3.lessThan(share)), () => { const s = texture(strokes, q.mul(0.5).add(0.5).add(vec2(floor(h.mul(SHEET.x)), floor(h2.mul(SHEET.y)))).div(vec2(SHEET.x, SHEET.y))).level(1), on = smoothstep(0.36, 0.64, s.r).toVar(), w = on.mul(exp(fract(h.mul(7.31).add(h2)).mul(16))).toVar(); sum.addAssign(look(at).rgb.mul(s.g.sub(0.5).mul(0.26).add(1).add(h3.div(share).sub(0.5).mul(0.13))).mul(w)); all.addAssign(w); most.assign(max(most, on)); });
      }
      c.assign(mix(c, sum.div(all), most));
    }
    // the moon and the stars, sharp, behind the clouds
    If(night.greaterThan(0.01), () => { const open = under.a.oneMinus().mul(night).toVar(), g = p.mul(46), i = floor(g), h = hash(i.add(3.3)), o = g.sub(i).sub(vec2(hash(i.add(8.1)), hash(i.add(5.9))).mul(0.6).add(0.2)); c.addAssign(v(0.75, 0.85, 1).mul(smoothstep(0.085, 0.02, length(o))).mul(step(0.86, h)).mul(sin(t.mul(h.mul(2).add(0.6)).add(h.mul(90))).mul(0.3).add(0.7)).mul(open).mul(0.7));
      const s = d.sub(S.mul(dot(d, S))).toVar(), r = length(s).div(0.062).toVar(), sea = noise(s.xz.mul(38).add(4)).mul(0.6).add(noise(s.xz.mul(90)).mul(0.4)); If(r.lessThan(1.2).and(dot(d, S).greaterThan(0)), () => { c.assign(mix(c, v(0.86, 0.9, 1).mul(smoothstep(0.62, 0.42, sea).mul(0.3).add(0.7)), smoothstep(1.03, 0.97, r).mul(open.mul(0.75).add(night.mul(0.25))))); }); });
    return c;
  });
  // is any of it in the picture? Asked along a few lines of sight
  const R = new THREE.Vector3(), seen = (camera) => { for (const x of [-1, -0.5, 0, 0.5, 1]) for (const y of [1, 0, -1]) { R.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize(); if (R.y <= 0) continue; const up = (FLOOR + TALL - camera.position.y) / R.y, way = Math.min(...['x', 'z'].map((k) => (Math.abs(R[k]) < 1e-5 ? 1e9 : 21 / Math.abs(R[k])))); if (up < way + 1) return true; } return false; };
  let was = false; return { paint, field, sweep(renderer, camera, always) { const on = always || seen(camera); if (!on) return (was = false); was = true; renderer.setRenderTarget(field); quad.render(renderer); return was; } };
}
