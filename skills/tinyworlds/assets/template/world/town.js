// What stands in "__NAME__". This folder says what the place is; everything else (src/ink, src/room, eye, walk, assemble) serves all of them.
import { HOUSES, ROOM } from './place.js';
import { createGround } from './ground/index.js';
// [imports]
// with water: import * as THREE from 'three/webgpu';
export const DEEP = 0.15 /* how thick the ground is, down to the floor of the yard */, LOW = 0.045 /* how far water lies below it. A quay or a cliff: 0.65 and 0.4, and DOWN in ground/index.js goes with it */;
export const HANDS = 'villager'; // whose arms one has on foot: an entry of `arm` in src/hands.js
// name, how it is made, where, how many lamps it may have at most, how far its ground reaches (for the lamps of the others)
const house = (name, make, p, lamps = 12) => ({ name, make, x: p.x, z: p.z, turn: p.turn ?? 0, lamps, round: { x: p.x, z: p.z, r: p.r } });
export const TOWN = [
  // [town]
  { name: 'The Ground', make: createGround, x: ROOM.WILD.x, z: ROOM.WILD.z, turn: 0, lamps: 12, round: { ...ROOM.HEART, r: 6 } },
];
// where water lies, as boxes (THREE.Box3 in the room): if none of them is in the picture nothing is drawn for it. No water: an empty list
export const WET = (LEVEL) => []; // with water: [new THREE.Box3(new THREE.Vector3(x0, LEVEL - 0.1, z0), new THREE.Vector3(x1, LEVEL + 0.1, z1))] in the measure of the room
