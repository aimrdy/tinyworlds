// The battlefield: what of the room is its own (src/room/place.js asks here). In the measure of the room. Nothing is imported: place.js itself needs this.
const MID = 7.136, SIZE = 0.66, DIAG = Math.SQRT1_2, at = (u, v) => [MID + (u + v) * DIAG * SIZE, MID + (v - u) * DIAG * SIZE];
const ball = (u, v, y, r) => { const [x, z] = at(u, v); return [x, y, z, r]; };
export const ROOM = {
  HEART: { x: MID, z: MID }, WILD: { x: MID, z: MID, half: 10.3, corner: 0.6 },
  // the two giants in the middle, the ruin behind them, the four corners
  MIDDLES: [ball(0, 0, -3.9, 6.4), ball(-5, 0, -4.2, 4.6), ball(5, 0, -4.0, 4.8), ball(0, -14.5, -4.6, 4.2), ball(-14, 0, -5.6, 3.8), ball(14, 0, -5.6, 3.8), ball(0, 14, -6, 3.4), ball(-19.5, 0, -6, 2.4), ball(19.5, 0, -6, 2.4), ball(0, 19.5, -6.3, 2.2), ball(0, -19.5, -6, 2.4), ball(9, 9, -6.2, 3), ball(-9, 9, -6.2, 3), ball(9, -9, -6.2, 3), ball(-9, -9, -6.2, 3)],
  GATE: { x: 15.4, z: 15.4, yaw: -0.785 },
  LIGHTS: { sky: 150, sun: 150, every: 2 }, // the giants throw great shadows, and those have to keep up with them
  FEET: { low: 0.16, half: 9.88 } /* on foot: nothing lower than this above the floor of the room is ground (there one would be under the earth), and one does not go over the edge, it is too high to climb back */ };
