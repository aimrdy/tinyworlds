// The yard the buildings stand in: a cube of stone, open above. One is always inside of it, and its size never changes.
// The yard is the same for every place; what is its own of the rest (WILD, HEART, GATE, the balls, the light) it says itself (src/places.js, `room`).
import * as THREE from 'three/webgpu'; import { here } from '../places.js'; const OWN = here.room ?? {};
export const SIZE = 0.66 /* one unit of a building in the room */, FLOOR = -7.7;
// Where everything stands: x and z in the room, turn: how far round. Nothing stands along a wall: the houses lie in a loose ring about the square, each turned to it in its own way, with grass and trees behind them
export const TAVERN = { x: 1.9, z: 1.1, turn: 0.42 }, SMITHY = { x: 9.6, z: 0.8, turn: -0.34 }, BAKERY = { x: -0.65, z: 7.5, turn: 0.16 /* besides the quarter it is made with (src/bakery) */ }, MILL = { x: 14.7, z: 3.0, r: 4.1, turn: -0.5 } /* r: its hill, in the measure of a building */, TOWER = { x: 1.35, z: 14.25, r: 4.6 } /* r: its garden */, WAGON = { x: 8.5, z: 15.0, turn: 2.2 };
// the square, and the stream that runs to it between tavern and smithy. x and z: its middle in its own measure (src/square); at: where that measure begins in the room
export const SQUARE = { x: -6.2, z: 10.9, r: 6.3, at: { x: 6.1 + 6.2 * SIZE, z: 7.4 - 10.9 * SIZE } }, HEART = OWN.HEART ?? { x: 6.1, z: 7.4 }, CENTRE = 7.1;
// from the measure of a building into the room, and back
export const outOf = ({ x, z, turn = 0 }, a, b) => { const s = Math.sin(turn), c = Math.cos(turn); return [x + (a * c + b * s) * SIZE, z + (b * c - a * s) * SIZE]; }, into = ({ x, z, turn = 0 }, a, b) => { const s = Math.sin(turn), c = Math.cos(turn), p = (a - x) / SIZE, q = (b - z) / SIZE; return [p * c - q * s, p * s + q * c]; };
// the meadow carries all of it: it reaches to the walls and into the corners (src/wild); and the same way a pond in it, round places [x, z, r] that have run into each other
export const WILD = OWN.WILD ?? { x: 12, z: 10, half: 10.28, corner: 1.0, pond: [[13.7, 8.6, 1.3], [14.9, 8.0, 1.2], [14.3, 9.35, 0.95]] };
// what stands there, as balls: the eye keeps its near end off them, and the two great lights take all of them in
export const MIDDLES = (OWN.MIDDLES ?? [[TAVERN.x, -4.9, TAVERN.z, 5.2], [SMITHY.x, -4.9, SMITHY.z, 5.0], [HEART.x, -6.4, HEART.z, 5.6], [TOWER.x, -3.9, TOWER.z, 5.7], [13.6, -6.6, 8.6, 4.4], [9, -6.5, 14.3, 3.6], [14.7, -6.6, 14.3, 3.3], [MILL.x, -4.7, MILL.z, 4.2], [BAKERY.x + 0.1, -5.2, BAKERY.z, 3.4], [16.3, -6.3, 16.3, 2.0], [-2.2, -6.3, 16.4, 1.9], [16.4, -6.3, -2.2, 1.9], [-2.2, -6.3, -2.2, 1.9]]).map(([x, y, z, r]) => Object.assign(new THREE.Vector3(x, y, z), { r }));
export const X0 = -3.264, Z0 = -3.264, WIDTH = 20.8, TALL = 15 /* how high the walls are */, X1 = X0 + WIDTH, Z1 = Z0 + WIDTH; // the tavern stands in the corner itself
export const DUSK = [6, 26]; // from this height above the floor on the walls grow darker; at the second nothing would be left of them
export const SUN = new THREE.Vector3(...(OWN.SUN ?? [0.55, 1, -0.3])).normalize(); // it falls in from high above, from the right and a little from behind
export const KEY = new THREE.Vector3(-0.38, 0.86, 0.62).normalize(); // the light of the open sky, from the side one looks from
export const HOME = OWN.HOME ?? {}; // what of the first view is its own: { pitch }
export const GATE = OWN.GATE ?? { x: 8.4, z: 11.3, yaw: -0.5 }; // where one comes in on foot: before the square
export const LIGHTS = OWN.LIGHTS ?? { sky: 290, sun: 165, every: 16 }; // the two great lights: how fine their pictures are (points for one unit of the room), and how many pictures one of them lasts. Where large things move it has to be drawn often
export const FEET = OWN.FEET ?? { low: 0, half: 1e3 }; // see src/war/place.js
