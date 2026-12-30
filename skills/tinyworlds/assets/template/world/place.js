// "__NAME__": where everything stands, and what of the room is its own (src/room/place.js asks here). In the measure of the room: x and z go from -3.26 to 17.54, the middle is 7.14, the floor lies at -7.7. Nothing is imported: room/place.js itself needs this.
const MID = 7.136;
// Every building: x and z, turn: how far round (0: its front looks to +z), r: how far its own ground reaches, high: the middle of it. The ground is made flat under it, and the lights and the eye know of it. Turn each its own way, put none along a wall, and leave a free place in the middle that all of them look to
export const HOUSES = {
  // [houses]
};
const HEART = { x: MID, z: MID + 0.6 }, near = (v) => v * 0.94 + MID * 0.06, A = -3.264, B = 17.536;
export const ROOM = {
  HEART, // the thing in the middle that all look to
  WILD: { x: MID, z: MID, half: 10.28, corner: 1.0 }, // the ground: it reaches to the walls and into the corners
  // what stands there, as balls [x, y, z, r]: the eye keeps its near end off them, and the two great lights take all of them in. Whatever is tall and is no house needs one of its own
  MIDDLES: [...Object.values(HOUSES).map(({ x, z, r, high = -5.2 }) => [x, high, z, r + 0.6]), [HEART.x, -6.4, HEART.z, 3], ...[A, B].flatMap((x) => [A, B].map((z) => [near(x), -6.3, near(z), 2.4])), ...[[A + 2, MID], [B - 2, MID], [MID, A + 2], [MID, B - 2]].map(([x, z]) => [x, -6.2, z, 3.2])],
  HOME: {}, // what of the first view is its own: { y: 2.7, z: 16.84, yaw: -0.76, pitch: 0.5 } is what it is otherwise, from the front right corner
  GATE: { x: MID + 1.3, z: B - 5, yaw: -0.3 }, // where one comes in on foot
  SUN: [0.55, 1, -0.3], // where the sun stands: low for morning and evening, high for noon
  LIGHT: {}, // what of the light is its own: { rim, through, strong: the shafts, day: the sun on things, dust }, see LIGHT in src/studio.js
  LIGHTS: { sky: 290, sun: 165, every: 16 }, // the two great lights: how fine, and how many pictures one of them lasts. Where large things move: coarser and every 2nd
  FEET: { low: 0, half: 1e3 }, // on foot: how high above the floor the lowest ground is, and how far from the middle one gets
};
