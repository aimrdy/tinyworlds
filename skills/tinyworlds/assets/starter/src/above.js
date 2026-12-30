// The yard seen from above, as a model on a table: one turns round a place on the ground, slides it, and comes nearer.
import { FLOOR, TALL, X0, X1, Z0, Z1 } from './room/place.js';
const MID = { x: (X0 + X1) / 2, y: FLOOR + 1.1, z: (Z0 + Z1) / 2 }, ALL = { r: 17.3, el: 0.86 }, FAR = 18 /* so that one never touches a wall, on whatever side one stands */, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), IN = 0.55;
// o: where the hand wants it; p: what is shown. p follows o in two steps, all of it at the same rate, so a turn stays a turn round the same place and the place under the pointer stays there. What was moving when the hand let go runs out by itself
const FIRM = 21, CALM = 6.5 /* on the way to a house */;
export function createAbove() {
  const o = { ...MID, az: 0.76, ...ALL }, h = { ...o }, p = { ...o }, v = { x: 0, z: 0, a: 0 } /* the keys */, f = { x: 0, z: 0, az: 0, el: 0 } /* the hand */; let rate = FIRM, held = false, now = 0;
  const keep = () => { const far = 1.2 + 5.6 * clamp((o.r - 4) / 13, 0, 1); /* from afar the middle stays in the middle */ o.x = clamp(o.x, X0 + far, X1 - far); o.z = clamp(o.z, Z0 + far, Z1 - far); o.y = clamp(o.y, FLOOR + 0.2, FLOOR + 6); o.el = clamp(o.el, 0.16, 1.5); o.r = clamp(o.r, 1.6, FAR); }, rest = () => { f.x = f.z = f.az = f.el = 0; };
  // where the eye is: at a wall it stops, and looks down more steeply at the same place
  const eye = { x: 0, y: 0, z: 0, far: 17 }, stand = () => { const c = Math.cos(p.el); eye.x = clamp(p.x + Math.sin(p.az) * c * p.r, X0 + IN, X1 - IN); eye.y = clamp(p.y + Math.sin(p.el) * p.r, FLOOR + 0.3, FLOOR + TALL - 0.6); eye.z = clamp(p.z + Math.cos(p.az) * c * p.r, Z0 + IN, Z1 - IN); eye.far = Math.hypot(eye.x - p.x, eye.y - p.y, eye.z - p.z); return eye; };
  // how fast the hand goes, from its last moves
  const feel = (dt, d) => { const k = 1 - Math.exp(-dt / 0.045); for (const a in f) f[a] += ((d[a] ?? 0) / dt - f[a]) * k; f.az = clamp(f.az, -3, 3); f.el = clamp(f.el, -1.5, 1.5); f.x = clamp(f.x, -14, 14); f.z = clamp(f.z, -14, 14); };
  return { o, p, get wide() { const t = clamp((p.r - 11) / 6, 0, 1); return 1 + 0.16 * t * t * (3 - 2 * t); } /* a wider lens for the whole */, snap() { Object.assign(h, o); Object.assign(p, o); rate = FIRM; rest(); },
    all(yaw) { Object.assign(o, MID, ALL); if (yaw !== undefined) o.az = -yaw; v.x = v.z = v.a = 0; rest(); rate = CALM; }, to(q) { Object.assign(o, q); rest(); rate = CALM; keep(); },
    grab() { held = true; rest(); rate = FIRM; }, let(still) { held = false; if (still) rest(); },
    turn(dx, dy, dt) { const a = -dx * 0.0052, b = dy * 0.0042; o.az += a; o.el += b; keep(); if (dt) feel(dt, { az: a, el: b }); },
    slide(dx, dy, tall, dt) { const k = (tall * eye.far) / innerHeight, s = Math.sin(p.az), c = Math.cos(p.az), up = dy / Math.max(0.45, (eye.y - p.y) / eye.far), x = -(c * dx + s * up) * k, z = -(-s * dx + c * up) * k; o.x += x; o.z += z; keep(); if (dt) feel(dt, { x, z }); },
    // P: what lies under the pointer; it stays there
    zoom(by, P) { rest(); rate = Math.min(rate, 9.5); const r = o.r; o.r = r * Math.exp(-by); const q = clamp(o.r, 1.6, FAR); if (P && by > 0) { const k = 1 - q / r; if (k > 0) { o.x += (P.x - o.x) * k; o.z += (P.z - o.z) * k; } } else if (by < 0) { const k = clamp((q - r) / (FAR - r + 1e-3), 0, 1); o.x += (MID.x - o.x) * k; o.z += (MID.z - o.z) * k; o.y += (MID.y - o.y) * k; } keep(); },
    update(dt, ways, fast, want) { const s = Math.sin(o.az), c = Math.cos(o.az), q = (2.0 + o.r * 0.42) * (fast ? 2 : 1), e = 1 - Math.exp(-dt * 5), m = ways.ahead && ways.right ? 0.71 : 1; if (ways.ahead || ways.right || ways.up) { rest(); rate = Math.max(rate, 10); } v.x += ((c * ways.right - s * ways.ahead) * q * m - v.x) * e; v.z += ((-s * ways.right - c * ways.ahead) * q * m - v.z) * e; v.a += (ways.up * 1.25 - v.a) * e;
      o.x += v.x * dt; o.z += v.z * dt; o.az += v.a * dt; if (!held && (f.x || f.z || f.az || f.el)) { for (const a in f) { o[a] += f[a] * dt; f[a] *= Math.exp(-dt * 4.2); } if (Math.abs(f.az) + Math.abs(f.el) + Math.abs(f.x) + Math.abs(f.z) < 4e-3) rest(); } keep();
      if (rate < FIRM && Math.abs(o.r - p.r) < 0.02 && Math.hypot(o.x - p.x, o.z - p.z) < 0.02) rate = FIRM; const g = 1 - Math.exp(-dt * rate); for (const a in o) { h[a] += (o[a] - h[a]) * g; p[a] += (h[a] - p[a]) * g; }
      stand(); const x = p.x - eye.x, y = eye.y - p.y, z = p.z - eye.z, turn = Math.atan2(x, -z) + p.az; want.x = eye.x; want.y = eye.y; want.z = eye.z; want.yaw = -p.az + Math.atan2(Math.sin(turn), Math.cos(turn)); want.pitch = Math.atan2(y, Math.hypot(x, z)); } };
}
