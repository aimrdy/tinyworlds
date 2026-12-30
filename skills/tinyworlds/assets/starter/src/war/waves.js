// Waves on the dirty water, from everything that treads or falls into it: feet, the hammer, shells. Whoever makes one says so here (wave), and the water asks here how it is tilted by all of them (src/ink/water.js), so what is seen in it rocks as the ring goes by.
import * as THREE from 'three/webgpu'; import { cos, float, length, max, sin, smoothstep, vec2, vec3 } from 'three/tsl'; import { uniformArray } from '../room/values.js';
// 0-3 the four feet, 4 below the last blow, 5 the hammer, 6 and 7 the shells: [x, z, how long ago, how strong]
const list = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 9, 0)), all = uniformArray(list, 'vec4');
export const wave = (i, x, z, since, power) => list[i].set(x, z, since, since < 0 || since > 5 ? 0 : power);
// p: a place in the measure of the building -> which way the water leans there (x, y), and how high its crests are (z)
export const swell = (p) => { const sum = vec3(0).toVar(); for (let i = 0; i < list.length; i++) { const w = all.element(i), o = p.sub(w.xy), q = max(length(o), 0.05), t = w.z, front = t.mul(2.6).add(0.25), d = q.sub(front), wide = t.mul(0.28).add(0.5), k = d.div(wide), body = k.mul(k).negate().exp().mul(t.mul(-0.85).exp()).mul(smoothstep(0, 0.12, t)).mul(w.w).mul(float(1.6).div(front.add(1.2))), a = d.mul(6.2); sum.addAssign(vec3(o.div(q).mul(cos(a)), sin(a)).mul(body)); } return sum; };
