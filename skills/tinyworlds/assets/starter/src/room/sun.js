// The sunlight in the yard. It is one sun: parallel rays, that come in over the wall and through whatever stands in their way. All that is seen of it follows from one question, asked at a place: does the sun reach it?
//  - `clouds`: they drift before it, and through every hole in them one shaft comes down. They are the same all along a ray, so the lit air falls apart into shafts by itself, over the whole yard.
//  - `seen`: the building stands in the way. `map` is its picture as the sun sees it (createView); the light of the sky has one of its own (`sky`).
//  - `air`: dust in the air throws light to the eye. Step by step along the line of sight it is asked how much sun is there; how much of it comes this way depends on the angle (Henyey-Greenstein). Round every lamp hangs its own light, summed up at once.
//  - `strike`, `shine`: what the sun does to a form: it warms what is turned to it, shines through leaves and cloth (Beer-Lambert), runs along edges behind which it stands, and lies as a thin crescent on what turns away (Schlick).
import * as THREE from 'three/webgpu';
import { Fn, If, Loop, abs, atan, cameraPosition, cameraViewMatrix, dot, exp, float, floor, fract, int, ivec2, length, log2, max, min, mix, normalize, screenCoordinate, screenUV, select, sin, smoothstep, sqrt, step, texture, textureLoad, vec2, vec3, vec4 } from 'three/tsl';
import { uniform } from './values.js'; import { CENTRE, FLOOR, LIGHTS, MIDDLES, SUN, TALL, X0, X1, Z0, Z1 } from './place.js';
export { SUN } from './place.js';

// how light thins out: x the way it has come, in the measure of the lamp's reach. It has no border, only a long tail
export const falloff = (x) => { const far = x.mul(0.42).min(1), k = far.mul(far).oneMinus(); return k.mul(k).mul(1.3).div(x.mul(x).mul(5.2).add(1)); };
const v3 = (v) => vec3(v.x, v.y, v.z), WARM = '#ffd99a', warm = vec3(...new THREE.Color(WARM).toArray());
const MID = new THREE.Vector3(CENTRE, -4.9, 3), OFF = 26; // the middle of all that stands there

// the buildings as a far light sees them: how near everything is, and from that what lies in their shadow. most: how many points of the picture one unit of the room is wide
export function createView(dir, most) {
  const a = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), b = dir.clone().cross(a).normalize(), [[ca, W], [cb, H]] = [a, b].map((v) => { const ends = MIDDLES.flatMap((m) => [-1, 1].map((s) => v.dot(m.clone().sub(MID)) + s * (m.r - 0.55))), lo = Math.min(...ends), hi = Math.max(...ends); return [(lo + hi) / 2, (hi - lo) / 2]; }), O = MID.clone().addScaledVector(a, ca).addScaledVector(b, cb) /* no wider than what stands there */, fine = Math.min(most, 8192 / (2 * Math.max(W, H))) /* no graphics card takes a larger one */, map = new THREE.RenderTarget(Math.round(W * 2 * fine), Math.round(H * 2 * fine), { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }), lamp = new THREE.OrthographicCamera(-W, W, H, -H, 1, OFF * 2);
  lamp.matrixAutoUpdate = false; lamp.matrix.makeBasis(a, b, dir).setPosition(O.clone().addScaledVector(dir, OFF)); lamp.matrixWorldNeedsUpdate = true; lamp.updateMatrixWorld(true); lamp.layers.set(1); // on layer 1 is all of the building, also the walls one looks through
  // 1: the light is seen from there, 0: not. n places round about, always the same ones, so nothing flickers; wide: how far apart
  const seen = (at, n = 5, wide = 0.074, bias = 0.1) => { const p = at.sub(v3(O)), uv = vec2(dot(p, v3(a)).div(W * 2), dot(p, v3(b)).div(-H * 2)).add(0.5), d = float(OFF - bias).sub(dot(p, v3(dir))); let sum = float(0); for (let i = 0; i < n; i++) { const w = i * 2.4, r = n > 1 ? Math.sqrt((i + 0.5) / n) * wide : 0, s = texture(map.texture, uv.add(vec2((Math.cos(w) * r) / (W * 2), (Math.sin(w) * r) / (H * 2)))).level(0).r; sum = sum.add(step(s.max(1e-4).reciprocal(), d).mul(step(1e-4, s))); } return sum.div(n).oneMinus(); };
  return { map, lamp, seen, a, b };
}

// what is left of the light of the sky and of the sun by night
export const dusk = (night, much = 1) => mix(vec3(1), vec3(0.1, 0.16, 0.36), night.mul(much)), late = (night) => mix(vec3(1), vec3(0.07, 0.13, 0.32), night);
export function createSun(near, cover) {
  // to: which way the sun stands from the eye; lens: how high (y) and wide (x) the picture is, one unit away; high: its height in points, as it is shown and as it is drawn; power: how much one looks into the light
  // turned by hand (LIGHT in studio.js): strong the lit air, day the sun on wall and floor, through and rim the light on the building, pace how fast the clouds drift, dust how many specks
  const U = { to: uniform(new THREE.Vector3()), lens: uniform(new THREE.Vector2(1, 1)), high: uniform(new THREE.Vector2(900, 900)), power: uniform(1), time: uniform(0), strong: uniform(1), day: uniform(1), pace: uniform(1), through: uniform(1), rim: uniform(1), dust: uniform(1), night: uniform(0) /* 0 day, 1 moonlight: sun and sky grow dim and blue, the lamps stay (film.js) */ };
  const view = createView(SUN, LIGHTS.sun), { a: A, b: B } = view;

  // 0 a cloud, 1 clear sky, for the whole yard. The clouds are a field of cells, every cell has one hole of its own size and brightness: a column of light that can be told from the next from every side. Between the broad ones stand thin ones.
  // They live: each sways slowly, opens and closes; over all of them wander the shadows of greater clouds, so that the light goes round the yard; and fine rays run through every shaft
  const L = new THREE.Vector3(-0.7, 0, -0.71), N = SUN.clone().cross(L).normalize(), M = N.clone().cross(SUN).normalize();
  // All of it is the same along a ray, so it is a flat picture: drawn once (`sweep`), and whoever wants to know looks it up
  const REACH = 25, FINE = 512, field = new THREE.RenderTarget(FINE, FINE, { type: THREE.HalfFloatType, format: THREE.RedFormat, depthBuffer: false, generateMipmaps: false }), clouds = (p) => { const q = p.sub(v3(MID)); return texture(field.texture, vec2(dot(q, v3(N)), dot(q, v3(M))).div(REACH * 2).add(0.5)).level(0).r; };
  const drift = Fn(([n0, m]) => {
    const t = U.time, n = n0.add(t.mul(0.16)).toVar() /* the whole field of clouds passes over the yard, slowly: the shafts walk through it */;
    const holes = (sx, sy, w0, w1, seed, pace) => { const row = floor(m.div(sy)), g = vec2(n.div(sx).add(fract(row.mul(0.5))), m.div(sy)).add(vec2(seed * 0.37, 0)).toVar(), i = floor(g), f = fract(g).sub(0.5), h = (k) => fract(sin(dot(i, vec2(12.9898, 78.233)).add(k + seed)).mul(4375.5453)), a = h(1).toVar(), b = h(2.3).toVar(), c = h(4.1).toVar(), at = vec2(a, b).sub(0.5).mul(0.24).add(vec2(sin(t.mul(0.09 * pace).add(c.mul(20))), sin(t.mul(0.07 * pace).add(a.mul(20)))).mul(0.055)), d = length(f.sub(at)).div(mix(w0, w1, c));
      return smoothstep(1.25, 0.25, d).mul(sin(t.mul(b.mul(0.09).add(0.1).mul(pace)).add(a.mul(30))).mul(0.36).add(0.64)).mul(b.mul(0.45).add(0.55)); };
    const wander = smoothstep(-0.85, 0.75, sin(n.mul(0.23).sub(t.mul(0.12))).add(sin(m.mul(0.19).add(n.mul(0.1)).add(t.mul(0.075))).mul(0.7))).mul(0.5).add(0.5), rays = sin(n.mul(8.3).add(sin(n.mul(3.1).add(m)).mul(1.4)).add(t.mul(0.42))).mul(0.12).add(sin(n.mul(3.7).sub(m.mul(1.9)).sub(t.mul(0.27))).mul(0.1)).add(0.86);
    return holes(3.7, 6.0, 0.15, 0.22, 0, 1).add(holes(2.3, 4.7, 0.07, 0.14, 5, 1.6).mul(0.75)).mul(wander).mul(rays).min(1);
  });
  const whole = new THREE.NodeMaterial(); Object.assign(whole, { depthTest: false, depthWrite: false }); { const at = screenCoordinate.xy.div(FINE).sub(0.5).mul(REACH * 2); whole.fragmentNode = vec4(vec3(drift(at.x.toVar(), at.y.toVar())), 1); } const quad = new THREE.QuadMesh(whole), sweep = (renderer) => { renderer.setRenderTarget(field); quad.render(renderer); };
  const seen = (p, n = 5) => view.seen(p, n).mul(clouds(p).mul(1.4).add(0.33)) /* what the houses get of the sun: more where a shaft falls on them */, glows = []; // glows: the lamps, from paint.js: they light the air about them

  // what direct sun does to a form. vis: is it seen from there; thin: a leaf or a cloth, that lets it through
  const strike = (own, n, v, vis, thin) => { const to = dot(n, v3(SUN)), rim = float(1).sub(max(dot(n, v), 0)); return own.mul(1.05).add(0.03).mul(warm).mul(smoothstep(0, 0.8, to)).mul(1.4).add(own.mul(own).mul(0.9).add(own.mul(0.75)).mul(vec3(1.3, 1.12, 0.5)).mul(smoothstep(-0.05, 0.7, to.negate())).mul(thin)).add(warm.mul(own.mul(1.1).add(0.1)).mul(rim.mul(rim).mul(rim)).mul(smoothstep(-0.35, 0.35, to)).mul(1.8).mul(U.power)).mul(vis); };

  // The lit edge. It is there only if the way to the sun, on the screen, is free (`cover`: where the building stands). sheer: how much light the stuff lets through; fuzz: how much an edge catches all round; pale: how much of the lit edge is the light itself; hit: does the sun reach it
  const free = (at) => texture(cover.texture, at).level(0).r.oneMinus(); // softly: asked of single points, a lit edge would glitter with every step
  // What lies round about a point, as far as the edges matter: x how strongly the nearest one is lit, y how thick the thing is here (the way to the open on the side of the sun), z how open it is a little farther on that side. at: where on the screen; seat: seen from the eye; no: what it is when no edge is near
  const lens = (z) => { const tall = z.max(0.05).mul(U.lens.y).toVar(); return { unit: vec2(z.max(0.05).mul(U.lens.x).reciprocal(), tall.reciprocal().negate()).toVar(), thin: tall.mul(2.3).div(U.high.x).max(0.02), /* how coarse a look at `cover` takes in all that is asked for */ wide: log2(U.high.y.mul(2.2 * 0.29).div(tall).max(2)) }; }, toSun = (seat) => U.to.xy.mul(11).sub(seat.xy);
  const round = (at, seat, unit, thin) => { const s = normalize(toSun(seat).add(1e-5)).toVar(), step2 = (m, r) => free(at.add(m.mul(unit).mul(r)));
    let edge = float(0); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2, m = vec2(Math.cos(a), Math.sin(a)), see = dot(m, s).mul(0.5).add(0.5); edge = max(edge, step2(m, thin.mul(see.mul(0.75).add(0.4))).mul(mix(float(0.05) /* how much an edge catches all round */, 1, smoothstep(0.25, 0.7, see)))); }
    const turn = (a) => vec2(s.x.mul(Math.cos(a)).sub(s.y.mul(Math.sin(a))), s.x.mul(Math.sin(a)).add(s.y.mul(Math.cos(a)))), open = (r) => step2(s, r).add(step2(turn(1), r)).add(step2(turn(-1), r)).div(3);
    return vec3(edge, float(1).sub(open(0.06).mul(0.36).add(open(0.14).mul(0.34)).add(open(0.27).mul(0.3))), open(0.16)); };
  // The strokes lie many deep over one another, and that look costs more than all else about them. So it is taken once for each point of the picture (`sweepEdges`), for the first thing that is seen there; w: 1 / how far it is, less than 0 where no edge is near, 0 where nothing stands. Only what stands before that thing, or out over its edge, still looks for itself
  const edges = new THREE.RenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), taken = new THREE.NodeMaterial(), edgeQuad = new THREE.QuadMesh(taken); Object.assign(taken, { depthTest: false, depthWrite: false });
  taken.fragmentNode = Fn(() => { const n = textureLoad(near.texture, ivec2(screenCoordinate.xy)).g.toVar(), out = vec4(0, 1, 0, n.negate()).toVar(); If(n.greaterThan(1e-4), () => { const z = n.reciprocal().toVar(), { unit, thin, wide } = lens(z); If(texture(cover.texture, screenUV).level(wide).r.lessThan(0.998), () => { out.assign(vec4(round(screenUV, vec3(screenUV.x.sub(0.5).mul(U.lens.x), float(0.5).sub(screenUV.y).mul(U.lens.y), -1).mul(z), unit, thin), n)); }); }); return out; })();
  // at once: is it the eye that looks, so that what was taken may be used
  const shine = Fn(([c, n, P, hit, k, atOnce]) => {
    const pale = 0.25, sheer = 0.04 /* how much light the stuff lets through */, dim = c.mul(mix(vec3(1), vec3(0.93, 0.945, 0.97), U.power)).toVar(), seat = cameraViewMatrix.mul(vec4(P, 1)).toVar(), z = seat.z.negate().toVar(), about = vec4(0).toVar();
    If(k.greaterThan(0.001), () => { about.assign(textureLoad(edges.texture, ivec2(screenCoordinate.xy))); If(atOnce.lessThan(0.5).or(abs(about.w).mul(z).lessThan(0.97)), () => { const { unit, thin, wide } = lens(z); about.w.assign(-1); If(texture(cover.texture, screenUV).level(wide).r.lessThan(0.998), () => { about.assign(vec4(round(screenUV, seat, unit, thin), 1)); }); }); });
    // in the midst of the building no edge is near: there is nothing to work out
    If(about.w.greaterThan(0), () => {
      const v = normalize(cameraPosition.sub(P)), lets = exp(about.y.mul(-2.3)).sub(Math.exp(-2.3)).max(0).mul(sheer).mul(U.through);
      const facing = max(dot(n, v3(SUN)), 0), graze = float(1).sub(max(dot(n, v), 0)).pow(5).mul(0.96).add(0.04), lit = smoothstep(0.02, 0.1, facing).mul(about.z).mul(graze.mul(0.8).add(facing.mul(0.35)));
      const close = exp(length(toSun(seat)).mul(-0.11)).mul(2.1); // the nearer the sun stands to an edge, the more it gets
      const glow = c.mul(c).mul(2.4).add(c.mul(0.55)).mul(warm).mul(3);
      dim.addAssign(glow.mul(lets).add(warm.mul(c.mul(1 - pale + (0.4 - pale) * 1.5).add(pale)).mul(max(about.x.mul(mix(float(0.7), 1.5, hit)), lit.mul(mix(float(0.4), 2.4, hit))).mul(1.3).mul(U.rim))).mul(close).mul(U.power).mul(k));
    });
    return dim;
  }), sweepEdges = (renderer) => { renderer.setRenderTarget(edges); edgeQuad.render(renderer); };

  // ---- the lit air, worked out at every second point of the picture and laid over it by `veil`. ray: { o the eye, d the way, to how far }
  const STEPS = 24, ROOF = FLOOR + TALL; // the dust hangs in the whole yard, up to here
  const g = 0.38, phase = (c) => float((1 - g * g) * 1.25).div(float(1 + g * g).sub(c.mul(2 * g)).pow(1.5));
  function air(ray) {
    const m = new THREE.NodeMaterial(); Object.assign(m, { depthTest: false, depthWrite: false });
    m.fragmentNode = Fn(() => {
      const { o, d, to, ahead } = ray(), n = texture(near.texture, screenUV).level(0).g.toVar(), stop = min(to, n.max(1e-4).reciprocal().div(ahead)).toVar();
      // sixteen neighbours begin at sixteen different places; put together again they are one smooth sum
      const c = floor(screenCoordinate.xy), i4 = (v) => v.sub(floor(v.div(4)).mul(4)), bx = i4(c.x), by = i4(c.y), late = fract(bx.mul(5).add(by.mul(7)).add(floor(by.div(2)).mul(2)).add(floor(bx.div(2)).mul(3)).add(0.5).div(16));
      // the part of the line of sight that lies in the yard
      const lo = vec3(X0, FLOOR, Z0), hi = vec3(X1, ROOF, Z1), e = d.add(select(abs(d).lessThan(1e-5), vec3(1e-5), vec3(0))), u = lo.sub(o).div(e), v = hi.sub(o).div(e), s0 = min(u, v), s1 = max(u, v), t0 = max(max(s0.x, s0.y), max(s0.z, 0)).toVar(), t1 = min(min(s1.x, s1.y), min(s1.z, stop)).toVar(), sum = float(0).toVar();
      If(t1.greaterThan(t0), () => { const dt = t1.sub(t0).div(STEPS).toVar(); Loop({ start: int(0), end: int(STEPS), type: 'int', condition: '<' }, ({ i }) => {
        const p = o.add(d.mul(t0.add(dt.mul(float(i).add(late))))).toVar(), thick = smoothstep(ROOF, FLOOR + 7, p.y).mul(smoothstep(FLOOR + 6.5, FLOOR + 1.5, p.y).mul(0.95).add(1)) /* more dust hangs low, between the houses: so the shafts are seen before them too */; const t = U.time, wisp = sin(p.x.mul(1.15).add(sin(p.y.mul(0.9).sub(t.mul(0.21))).mul(1.3)).add(t.mul(0.17))).mul(sin(p.z.mul(1.05).add(sin(p.x.mul(0.7).add(t.mul(0.13))).mul(1.5)).sub(p.y.mul(0.8)))).mul(0.42).add(1); sum.addAssign(view.seen(p, 1).mul(clouds(p).mul(0.985).add(0.015)).mul(wisp).mul(thick).mul(dt).mul(smoothstep(1, 11, t0.add(dt.mul(float(i).add(late)))).mul(0.8).add(0.2))); /* less of it close to the eye, or it lies over the houses as one flat haze */
      }); });
      // the air round a lamp: all the light it throws on the dust along the line of sight. It ends at what stands before it
      const lamps = vec3(0).toVar(); for (const l of glows) { const m = o.sub(l.at).toVar(), b = dot(d, m).toVar(), h2 = max(dot(m, m).sub(b.mul(b)), 0.012).toVar(), far = l.reach.mul(2.1); /* a line of sight that passes too far from a lamp gets nothing of it */ If(h2.lessThan(far.mul(far)), () => { const h = sqrt(h2).toVar(); lamps.addAssign(l.color.mul(l.power).mul(atan(stop.add(b).div(h)).sub(atan(b.div(h))).div(h)).mul(smoothstep(far, 0, h).pow(3))); }); }
      sum.assign(sum.mul(sum).div(sum.add(1.3)).mul(2.1)); /* thin haze sinks, the shafts stay: so they stand apart */ return vec4(mix(vec3(1, 0.68, 0.38), vec3(1, 0.78, 0.5), sum.mul(0.16).min(1)).mul(sum).mul(phase(dot(d, v3(SUN)))).mul(0.0125).mul(U.strong).mul(mix(vec3(1), vec3(0.24, 0.42, 0.9), U.night)).add(lamps.mul(U.night.mul(0.6).add(1)).mul(0.0105)), stop.mul(step(1e-4, n).mul(2).sub(1)));
    })();
    return m;
  }
  // the sixteen neighbours put together, never across the edge of the building
  function veil(mist) {
    const m = new THREE.NodeMaterial(); Object.assign(m, { transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
    m.fragmentNode = Fn(() => {
      const c = ivec2(floor(screenCoordinate.xy.mul(0.5))).toVar(), n = texture(near.texture, screenUV).level(0).g.toVar(), on = step(1e-4, n), z = n.max(1e-4).reciprocal(), sum = vec4(0).toVar(); const last = ivec2(floor(U.half)).sub(1);
      for (let y = -2; y < 2; y++) for (let x = -2; x < 2; x++) { const s = textureLoad(mist.texture, c.add(ivec2(x, y)).clamp(ivec2(0, 0), last), 0).toVar(), same = step(0, s.a.mul(on.mul(2).sub(1))), w = mix(1e-4, mix(float(1), max(float(1).sub(abs(abs(s.a).sub(z)).mul(0.6)), 0.02), on), same); sum.addAssign(vec4(s.rgb, 1).mul(w)); }
      const grain = fract(fract(dot(screenCoordinate.xy, vec2(0.06711056, 0.00583715))).mul(52.9829189)).sub(0.5).div(300);
      return vec4(sum.rgb.div(sum.a).add(grain).max(0), 1);
    })();
    return m;
  }
  U.half = uniform(new THREE.Vector2(2, 2));

  const S = new THREE.Vector3();
  function update(camera, high, dots) {
    S.copy(SUN).transformDirection(camera.matrixWorldInverse); U.to.value.copy(S); const tall = 2 / camera.projectionMatrix.elements[5]; U.lens.value.set(tall * camera.aspect, tall); U.high.value.set(high, dots); U.power.value = 0.66 + 0.34 * Math.min(1, Math.max(0, 0.6 - S.z)); // more against the light
  }
  return { U, view, clouds, sweep, edges, sweepEdges, seen, strike, shine, glows, air, veil, update };
}
