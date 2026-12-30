// The Dragon Hospital: what of the room is its own (src/room/place.js asks here). In the measure of the room. Nothing is imported: place.js itself needs this.
const MID = 7.136, SIZE = 0.66, DIAG = Math.SQRT1_2, at = (u, v) => [MID + (u + v) * DIAG * SIZE, MID + (v - u) * DIAG * SIZE];
const ball = (u, v, y, r) => { const [x, z] = at(u, v); return [x, y, z, r]; };
export const ROOM = {
  HEART: { x: MID, z: MID }, WILD: { x: MID, z: MID, half: 10.3, corner: 0.6 },
  // the patient in the middle, the hospital on its terrace, the mountain behind, the two others, bath, kitchen of ointments, gate
  MIDDLES: [ball(0, 1.6, -5.4, 4.6), ball(0, -11.4, -3.2, 5.2), ball(0, -17, -4.2, 3.6), ball(-9, -9, -4.8, 3.4), ball(9, -9, -4.8, 3.4), ball(-11, 0.6, -5.8, 3.4), ball(11, 0.6, -5.8, 3.4), ball(-10.2, 7.2, -5.2, 2.9), ball(-4.8, 10.8, -6, 2.4), ball(7.4, 8.6, -6, 2.8), ball(1, 14, -6, 2.6), ball(-18, 0, -6, 2.4), ball(18, 0, -6, 2.4), ball(0, 19, -6.3, 2.0)],
  HOME: { y: 5.5, z: 15.2, yaw: -0.85, pitch: 0.73 }, // from higher up, so that one sees over the apothecary, and the bench of those who wait
  GATE: { ...(([x, z]) => ({ x, z }))(at(0.2, 17.4)), yaw: -0.785 },
  LIGHTS: { sky: 170, sun: 160, every: 3 }, // heads, necks and wings throw large shadows that move
  FEET: { low: 0.16, half: 9.88 } };
