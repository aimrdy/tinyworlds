// What stands on the battlefield (src/places.js): the ground with all that was broken on it, the two giants, and the soldiers of both sides.
import * as THREE from 'three/webgpu';
import { SIZE, WILD } from '../room/place.js';
import { createField } from './index.js'; import { createBoar, createKnight } from './giants.js'; import { createTroop } from './troops.js';
import { DEEP, HALF, LOW } from './shape.js'; export { DEEP, LOW }; export const HANDS = 'soldier';
const place = (name, make, lamps, r, x = WILD.x, z = WILD.z) => ({ name, make, x: WILD.x, z: WILD.z, turn: 0, lamps, round: { x, z, r } });
export const TOWN = [place('The Field', createField, 16, 10), place('The Red Boar', createBoar, 12, 4), place('The Tide Knight', createKnight, 12, 4), place('The Red Trench', (o) => createTroop(o, -1), 10, 6, 3.2, 11), place('The Blue Trench', (o) => createTroop(o, 1), 10, 6, 11, 3.2)];
// water stands everywhere here
export const WET = (LEVEL) => [new THREE.Box3(new THREE.Vector3(WILD.x - HALF * SIZE, LEVEL - 0.1, WILD.z - HALF * SIZE), new THREE.Vector3(WILD.x + HALF * SIZE, LEVEL + 0.1, WILD.z + HALF * SIZE))];
