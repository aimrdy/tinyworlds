// The wind. It blows across the yard in gusts one can see coming: first the reeds bend, then the bunting over the square, then the tree. Everything that moves in it asks here: leaves, grass and cloth in the shader (`wind`), signs, ropes and vanes in the program (`gust`). Both are the same sum.
import { cos, dot, float, sin, smoothstep, vec2, vec3 } from 'three/tsl';
export const BLOWS = { x: -0.86, z: -0.5 };
const clamp = (v) => Math.max(0, Math.min(1, v)), soft = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// 0 calm to 1 a gust, at a place of the room
export const gust = (x, z, t) => { const s = (x * BLOWS.x + z * BLOWS.z) * 0.62 - t * 1.15; return soft(-0.35, 1.35, Math.sin(s) + 0.55 * Math.sin(s * 0.43 + z * 0.21 + t * 0.17)); };
// how far something light is pushed at m, in full: whoever is less light takes less of it
export const wind = (m, t) => { const s = dot(m.xz, vec2(BLOWS.x, BLOWS.z)).mul(0.62).sub(t.mul(1.15)).toVar(), g = smoothstep(-0.35, 1.35, sin(s).add(sin(s.mul(0.43).add(m.z.mul(0.21)).add(t.mul(0.17))).mul(0.55))).toVar(), f = g.mul(0.34).add(0.2);
  return vec3(BLOWS.x, float(-0.12), BLOWS.z).mul(g.mul(0.95).add(sin(t.mul(1.7).add(m.x.mul(1.9)).add(m.z.mul(1.3))).mul(0.16)).add(0.12)).add(vec3(sin(t.mul(3.3).add(m.x.mul(5.1)).add(m.z.mul(3.7))), sin(t.mul(3.9).add(m.y.mul(6.3)).add(m.x.mul(2.1))).mul(0.45), cos(t.mul(2.9).add(m.z.mul(5.3)).add(m.x.mul(2.3)))).mul(f)); };
