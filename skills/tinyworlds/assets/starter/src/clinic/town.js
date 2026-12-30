// What stands at the Dragon Hospital (src/places.js): the valley with its water, the hospital, the apothecary, and the patients, each with those who look after it.
import * as THREE from 'three/webgpu';
import { SIZE, WILD } from '../room/place.js';
import { DEEP, HALF, LOW, P, SPOT } from './shape.js'; export { DEEP, LOW }; export const HANDS = 'healer';
import { createValley } from './valley/index.js'; import { createHospital } from './hospital/index.js'; import { createApothecary } from './apothecary/index.js'; import { createBath, createEmber, createTooth, createWaiting, createWing } from './patients.js';
// own: a house that is laid out from the middle of its own floor and turned; the others reckon from the middle of the yard
const place = (name, make, lamps, r, { u, v } = { u: 0, v: 0 }, own = null) => { const [x, z] = P(u, v).map((q) => q * SIZE), at = own === null ? 0 : 1; return { name, make, x: WILD.x + x * at, z: WILD.z + z * at, turn: own ?? 0, lamps, round: { x: WILD.x + x, z: WILD.z + z, r } }; }, Q = Math.PI / 4;
export const TOWN = [place('The Valley', createValley, 16, 10), place('The Dragon Hospital', createHospital, 20, 4.2, SPOT.hospital, Q), place('The Apothecary', createApothecary, 14, 3.0, SPOT.apothecary, Q + 0.62), // z looks to the front corner; the apothecary towards the middle
  place('Old Ember', createEmber, 10, 3.6, SPOT.ember), place('The Stubborn Tooth', createTooth, 8, 3, SPOT.tooth), place('The Broken Wing', createWing, 8, 3, SPOT.wing), place('The Bather', createBath, 8, 3, SPOT.bath), place('The Waiting Bench', createWaiting, 8, 3, SPOT.waiting)];
export const WET = (LEVEL) => [new THREE.Box3(new THREE.Vector3(WILD.x - HALF * SIZE, LEVEL - 0.1, WILD.z - HALF * SIZE), new THREE.Vector3(WILD.x + HALF * SIZE, LEVEL + 0.1, WILD.z + HALF * SIZE))];
