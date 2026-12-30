// A house made of parts that can be taken away one by one, and how it is taken apart: whoever comes close sees the roof and the walls that are turned to him come off once, piece by piece from the top down, with dust and chips, and every storey lies open at once. Going away builds it up again from below: first a sketch in thin lines, then the pieces fly to their places.
// Every house (tavern/, smithy/) is built on this. A part's name says what it is: one that begins with i belongs to the rooms.
import * as THREE from 'three/webgpu';
import { V, createKit, seeded } from './ink/kit.js';
import { createScribbles } from './ink/scribble.js';
import { SPAN } from './ink/paint.js';
const FAST = 3.7, LOOSE = 0.42 /* how far the wave along the wall reaches up and down (paint.js: late1) */, AFTER = 0.95 /* how long the dust of the last piece goes on */; // how fast the taking apart runs down the house, in the room
export const AMBER = '#ffab4a';
// rule: { part: the sides it looks to, none for what never goes }; middle: what the eye looks at; warp: how crooked it is built; box: the walls and the roof, { x: [from, to], y, z }
export function createHouse({ body, wear, paint, rule, middle, box, warp = (p) => p }) {
  for (const n of Object.keys(rule)) if (n[0] !== 'i') rule['i' + n] ??= rule[n];
  const count = { triangles: 0, lines: 0, dabs: 0 }, parts = {}, room = (n) => n[0] === 'i', put = (x, y, z) => warp(V(x, y, z)), lamps = [], drawn = {}, square = new THREE.PlaneGeometry(2, 2);
  const state = (name) => parts[name] ??= { name, gone: 0, fade: 1 /* 0: let go of without a sound, because one has come round to its outer side */, cut: 1e3 /* how far down the taking apart has come, in the room */, low: 0, high: 0, going: false, on: null, seen: null, hid: false, rule: rule[name] ?? [], way: (rule[name] ?? []).reduce((s, n) => s.add(n), V()).add(V(0, 0.25, 0)).normalize() /* where its pieces go */, meshes: [] };
  const add = (made, group, name) => { count.triangles += made.count.triangles; count.lines += made.count.lines; count.dabs += made.count.dabs; wear(made, group, state(name)); };
  const show = (o, name) => { const s = state(name); o.userData.part = s; o.frustumCulled = false; s.meshes.push(o); if (!room(name)) o.layers.enable(3); body.add(o); return o; }, soft = paint.halo('#ff9d3c', 0.42); // layer 3: what is seen again in the water (studio.js)
  // the dust and chips of one part: they start from the middles of its own pieces
  const dusty = (p) => { const r = seeded(p.name.length * 31 + p.name.charCodeAt(0) * 7 + p.name.charCodeAt(p.name.length - 1)), all = p.forms.filter(([g]) => g.attributes.mid.count > 8), sum = all.reduce((s, [g]) => s + g.attributes.mid.count, 0), n = Math.min(90, Math.round(18 + sum / 260)); if (!sum) return; const seat = [], kind = [], v = V(); for (let i = 0; i < n; i++) { let k = Math.floor(r() * sum), j = 0; while (k >= all[j][0].attributes.mid.count) k -= all[j++][0].attributes.mid.count; const [g, at] = all[j]; v.fromBufferAttribute(g.attributes.mid, k).applyMatrix4(at.matrixWorld); const h = Math.sin(v.x * 12.9 + v.y * 47.1 + v.z * 78.2) * 4375.5; seat.push(v.x, v.y, v.z, h - Math.floor(h)); kind.push(i % 9 < 4 ? 0 : i % 9 < 8 ? 1 : 2, r(), r(), r()); }
    const g = new THREE.InstancedBufferGeometry(); g.index = square.index; g.setAttribute('position', square.attributes.position); g.setAttribute('seat', new THREE.InstancedBufferAttribute(new Float32Array(seat), 4)); g.setAttribute('kind', new THREE.InstancedBufferAttribute(new Float32Array(kind), 4)); g.instanceCount = n; p.dust = show(new THREE.Mesh(g, paint.rubble), p.name); p.dust.layers.disable(3); p.dust.renderOrder = 13.6; };
  const doors = [], solids = []; let visiting = false /* somebody on foot is close by or inside */, lit = 0;
  let open = false, before = false, moving = false, wave = false /* the whole house is being opened or shut, not only one wall */;
  return { count, parts, lamps, put, show, box, group: body, doors, solids /* what stands still, for who walks (walk.js) */, visit(v) { visiting = v; }, spot: paint.blot, get open() { return open; }, get moving() { return moving; }, get windows() { return !open || moving; } /* are there windows to look through */, set(v) { open = v; },
    all(seed, make) { const k = createKit(seed, warp), g = new THREE.Group(); make(k); for (const [name, made] of Object.entries(k.parts())) { add(made, g, name); if (made.solid) solids.push(made.solid); } body.add(g); },
    // a thing of its own that moves
    part(seed, make, { at = null, parent = body, of = 'main', small = false /* too small to matter to the light in the air */ } = {}) { const k = createKit(seed, null, true), g = new THREE.Group(); make(k); const made = k.build(); made.small = small === 'all' || (small && of[0] === 'i'); add(made, g, of); if (at) g.position.copy(at); parent.add(g); return g; },
    // a door on its hinge: at, turn: the middle of its sill and which way it looks; w: how wide; hinge: on which side; rest: how far it stands open by itself; leaf: what it is made of, from the hinge; glass: the light that falls out as long as nobody is there to look in
    door({ seed, at: [x, y, z], turn = 0, w, hinge = -1, rest = 0, leaf = null, glass = null, of }) { const s = Math.sin(turn), c = Math.cos(turn), P = (a, b) => V(x + a * c + b * s, y, z - a * s + b * c), d = { x, z, y, out: V(s, 0, c), turn, hinge, rest, angle: rest }; if (leaf) { d.leaf = this.part(seed, leaf, { at: P(hinge * (w / 2 - 0.02), 0.02), of }); d.leaf.rotation.y = turn + rest * hinge; } if (glass) { d.glass = this.part(seed + 1, (k) => k.pane(glass, { glow: 1 }), { at: P(0, -0.02), of }); d.glass.rotation.y = turn; } doors.push(d); },
    // soft light round a lamp, s large, and what a hand draws round it, line large
    shine(name, p, s, line) { if (s) { const o = show(new THREE.Mesh(square, soft), name); o.position.copy(p); o.scale.setScalar(s); o.renderOrder = 14; if (line === false) o.layers.disable(3); /* a glow alone is no thing to be seen in water: it would lie there as a dark square */ } if (line) (drawn[name] ??= []).push([p, line]); },
    lamp(part, x, y, z, power, reach, color = AMBER) { const p = put(x, y, z); lamps.push({ part, at: [p.x, p.y, p.z], color, power, reach, full: power }); },
    // when everything stands: how far down and up each part reaches, and the ball it lies in, so that what is out of the picture is not drawn
    done() {
      for (const name in drawn) show(createScribbles(drawn[name], paint.U, paint.stay), name).renderOrder = 15; body.updateMatrixWorld(true); const b = new THREE.Box3(), a = new THREE.Box3();
      for (const p of Object.values(parts)) { b.makeEmpty(); for (const [g, at] of p.forms ?? []) { g.computeBoundingBox(); b.union(a.copy(g.boundingBox).applyMatrix4(at.matrixWorld)); } p.low = b.isEmpty() ? 0 : b.min.y - LOOSE; p.high = b.isEmpty() ? 0 : b.max.y + LOOSE; if (b.isEmpty()) continue; p.way.transformDirection(body.matrixWorld); if (p.rule.length && !room(p.name)) dusty(p); b.getBoundingSphere(p.ball = new THREE.Sphere()); p.ball.radius += 1.4; const c = body.worldToLocal(b.getCenter(new THREE.Vector3())); p.lies = p.rule.map((n) => n.dot(c)) /* how far out it stands, on each side it looks to */; delete p.forms; }
    },
    // everything on every layer, for one picture: so that all of it is ready before it is needed
    ready() { for (const p of Object.values(parts)) { p.on = p.seen = null; if (p.dust) p.dust.visible = true; for (const o of p.meshes) { o.layers.enable(0); if (room(p.name)) o.layers.enable(2); } } },
    // eye: where one stands, in the measure of the building. still: at once, for pictures.
    // It is taken apart once, when one comes close, and put together once, when one goes. Whoever walks round it meanwhile sees nothing fly: a wall is there only for the one who looks at it from inside. It is let go of as one comes level with it, when hardly anything of it is seen, and the one opposite is there again (`fade`)
    update(dt, eye, still) {
      for (const d of doors) { const near = visiting && Math.hypot(eye.x - d.x, eye.z - d.z) < 2.3 && Math.abs(eye.y - d.y - 0.9) < 1.5, to = near ? 1.52 : d.rest; d.angle += (to - d.angle) * (still ? 1 : 1 - Math.exp(-dt * (near ? 5.5 : 3))); if (d.leaf) d.leaf.rotation.y = d.turn + d.angle * d.hinge; if (d.glass) d.glass.scale.setScalar(visiting ? 1e-4 : 1); }
      lit = visiting ? (still ? 1 : Math.min(1, lit + dt * 2.5)) : 0;
      const turned = open !== before, list = Object.values(parts); before = open; let top = -1e9, foot = 1e9;
      for (const p of list) { const end = p.low - SPAN - 0.01; p.turned = false; if (!p.rule.length) continue; const d = Math.max(...p.rule.map((n, i) => n.dot(eye) - (p.lies?.[i] ?? 0))); p.hid = d > (p.hid ? -0.1 : 0.35);
        if (turned) { if (!open && p.fade < 1) { p.cut = end; p.fade = 1; } const go = open && p.hid; p.turned = go !== p.going || p.cut < 1e3; p.going = go; if (go) top = Math.max(top, Math.min(p.cut, p.high)); else if (p.cut < 1e3) foot = Math.min(foot, Math.max(p.cut, p.low - SPAN)); }
        else if (open) { if (p.going && !p.hid && p.cut <= end) { p.going = false; p.cut = 1e3; p.fade = 0; } const to = p.hid && !p.going ? 0 : 1; if (p.fade !== to) { p.fade = still ? to : to ? Math.min(1, p.fade + dt * 4) : Math.max(0, p.fade - dt * 4); } } }
      // one front for all that goes at the same time
      moving = false; for (const p of list) { const low = p.low - SPAN;
        if (p.turned) p.cut = p.going ? Math.min(p.cut, top) : p.cut === 1e3 ? 1e3 : Math.min(p.cut, foot);
        if (p.going) p.cut = still ? low - 0.01 : Math.max(low - 0.01, p.cut - dt * FAST); else if (p.cut < 1e3) p.cut = still || p.cut > p.high + AFTER ? 1e3 : p.cut + dt * FAST;
        const down = p.cut >= p.high ? 0 : p.cut <= low ? 1 : 1 - (p.cut - low) / (p.high - low); p.gone = Math.max(down, 1 - p.fade); if (p.going ? down < 1 : p.cut < 1e3) moving = true; if (p.dust) p.dust.visible = p.going ? down > 0 && down < 1 : p.cut < 1e3; }
      if (turned) wave = true; if (!moving) wave = false; let front = -1e9; if (wave) { front = 1e9; for (const p of list) if (p.cut < 1e3) front = Math.min(front, p.cut); }
      // the rooms: seen as they are as soon as the opening has come down to them and till it is shut; otherwise only through the windows (layer 2), without the walls that stand before them
      for (const p of list) { const r = room(p.name), on = p.gone < 1 && (!r || visiting || ((open || moving) && p.high > front - 0.1)), seen = r && !p.hid && (!open || moving); if (on !== p.on) { p.on = on; for (const o of p.meshes) on ? o.layers.enable(0) : o.layers.disable(0); } if (seen !== p.seen) { p.seen = seen; for (const o of p.meshes) seen ? o.layers.enable(2) : o.layers.disable(2); } }
      for (const l of lamps) { const p = parts[l.part], r = room(l.part); l.power = l.full * (r && !p.on ? 0 : (1 - p.gone) * (r && !open && !moving ? lit : 1)); l.within = r ? l.full : l.power; } // within: as the rooms are lit behind the windows
    } };
}
