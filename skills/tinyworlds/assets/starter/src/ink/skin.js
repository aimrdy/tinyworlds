// Grounds that are no squares. A ground is a function far(x, z): how far a place is from its border, less than 0 inside. From it come the border itself and the skin over it.
const M = Math;
// round places [x, z, r] that have run into each other; k: how softly
export const melted = (list, k) => (x, z) => { let d = 1e9; for (const [a, b, r] of list) { const q = M.hypot(x - a, z - b) - r, h = M.max(0, k - M.abs(d - q)) / k; d = M.min(d, q) - (d > 1e8 ? 0 : h * h * k * 0.25); } return d; };
// a ground with another one (b, more than 0 inside of it) taken out, softly
export const less = (a, b, k = 0.14) => { const h = M.max(0, k - M.abs(a - b)) / k; return M.max(a, b) + h * h * k * 0.25; };
export const slope = (far, x, z, e = 0.02) => { const a = far(x + e, z) - far(x - e, z), b = far(x, z + e) - far(x, z - e), l = M.hypot(a, b) || 1; return [a / l, b / l, l / (2 * e)]; };
const onto = (far, x, z) => { for (let i = 0; i < 4; i++) { const d = far(x, z), [a, b, s] = slope(far, x, z); x -= (a * d) / s; z -= (b * d) / s; } return [x, z]; };
// round the border from a place inside, in steps: [x, z, which way is out]
export function border(far, x, z, step) { while (far(x, z) < 0) x += 0.1; let p = onto(far, x, z); const out = [], first = p; for (let i = 0; i < 2000; i++) { const [a, b] = slope(far, ...p); out.push([...p, M.atan2(a, b)]); p = onto(far, p[0] - b * step, p[1] + a * step); if (i > 8 && M.hypot(p[0] - first[0], p[1] - first[1]) < step * 0.8) break; } return out; }
// a skin over all that is inside, in cells; high(x, z): how high it lies; kind(x, z): what lies there, one shape for each
export function patch(far, high, cell, box, kind = () => 0) {
  const [x0, z0, x1, z1] = box, nx = M.ceil((x1 - x0) / cell), nz = M.ceil((z1 - z0) / cell), id = [], v = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { let x = x0 + i * cell, z = z0 + j * cell; const d = far(x, z), s = 0.22 * cell; if (d > cell * 1.6) { id.push(-1); continue; } const inside = d < 0; if (!inside) [x, z] = onto(far, x, z); else if (d < -cell) { x += s * M.sin(i * 7.3 + j * 3.1); z += s * M.sin(j * 5.7 + i * 2.3); } id.push(v.push([x, high(x, z), z, inside]) - 1); }
  const made = {}; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([a, b]) => id[a * (nz + 1) + b]); if (q.some((n) => n < 0) || !q.some((n) => v[n][3])) continue; const mid = q.reduce((s, n) => [s[0] + v[n][0] / 4, s[1] + v[n][2] / 4], [0, 0]); (made[kind(...mid)] ??= []).push(q); }
  return Object.fromEntries(Object.entries(made).map(([k, f]) => { const seat = new Map(), w = [], g = f.map((q) => q.map((n) => { if (!seat.has(n)) seat.set(n, w.push(v[n].slice(0, 3)) - 1); return seat.get(n); })); return [k, { v: w, f: g, uv: g.map((q) => q.map((n) => [w[n][0] * 0.9 + w[n][2] * 0.44, w[n][2] * 0.9 - w[n][0] * 0.44])), own: true, closed: false }]; }));
}
