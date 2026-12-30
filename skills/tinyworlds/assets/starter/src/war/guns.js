// The two guns: where they stand, when they go off, and how long what they throw is on its way. The gun and its crew (troops.js) and the place where the shell comes down (index.js) both ask here, so that one belongs to the other.
import { P, high } from './shape.js';
const M = Math; export const GUNS = [[...P(-15.2, 0.2), M.PI * 0.75 - 0.02], [...P(15.4, 0.6), -M.PI * 0.25 + 0.04]]; // red, blue: [x, z, turned to]
export const ROUND = [{ pull: 2.4, every: 10.4 }, { pull: 7.6, every: 10.4 }], FLIGHT = 1.15, foot = (n) => high(GUNS[n][0], GUNS[n][1]) + 0.04;
export const mouthOf = (n) => { const [x, z, a] = GUNS[n]; return [x + M.sin(a) * 1.25, foot(n) + 1.08, z + M.cos(a) * 1.25]; };
