// Keep detailed meshes and textures in the on-demand Hoboken bundle.
import { rect, type P2 } from '../../src/landmarks/kit';
import {
  Building, aluminium, arch, black, blueGlass, cream, entrance, evergreen, gardenRail, glazing, gymApproach, gymEntry,
  lantern, mullion, pane, panel, parkBench, sapling, shadeTree, shrub, stairCourt, steps, studyTable, word,
  type Finish, type Wall,
} from './places/architecture';
import { torch } from './places/torch';

export {
  Building, aluminium, arch, black, blueGlass, cream, entrance, evergreen, gardenRail, glazing, gymApproach, gymEntry,
  lantern, mullion, pane, panel, parkBench, sapling, shadeTree, shrub, stairCourt, steps, studyTable, word,
  type Finish, type Wall,
  torch,
};

// Howe Circle. The two runs of the ramp use the same landing as the four
// treads. Give the pavement, railings and collision edges the same endpoints.
const pi = Math.PI, door = 16.74, lower = -0.38, upper = 0.26, turn = -0.06;
const lines = [18.91, 20.76, 22.61], start = 14.42, mouth = 12.56, bend = 6.74, end = 4.92;
const flight = Array.from({ length: 4 }, (_, i) => ({
  x: 22.8 - (i + 0.5) * 0.38, y: lower + (i + 1) * (upper - lower) / 4,
}));
const ramps = [
  { x: lines[0], z: end, width: 3.7, length: bend - end, y: turn, to: turn },
  { x: lines[0], z: bend, width: 1.85, length: start - bend, y: turn, to: upper },
  { x: lines[1], z: bend, width: 1.85, length: mouth - bend, y: turn, to: lower },
  { x: lines[1], z: mouth, width: 1.85, length: start - mouth, y: lower, to: lower },
];
const stepsWidth = 2 * (door - start);
export const howeEdges = [
  // The screen is on the far side of the drive. Both ends stay open.
  rect(0.49, 8.4, 29.21, 18.11), rect(0.53, 0.53, 29.21, 14.19), rect(0.53, 0.53, 29.21, 22.03),
  Array.from({ length: 12 }, (_, i): P2 => [19.2 + 1.09 * Math.sin(pi * i / 11), door - 1.09 * Math.cos(pi * i / 11)]),
  rect(3.7, 0.07, 20.76, end), rect(0.07, start - end, lines[0], (start + end) / 2),
  rect(0.07, mouth - end, lines[2], (mouth + end) / 2),
  rect(0.07, start - bend, lines[1], (start + bend) / 2),
  rect(0.07, stepsWidth, lines[0], door), rect(4.1, 0.07, 20.85, door + stepsWidth / 2),
  rect(2.04, 0.07, 21.78, start),
];

export function howeWalk() {
  const f = { x: 0, z: 0, dx: 0, dz: 1 };
  const slab = (p: P2[], y: number, top = y) => ({
    p: p.flat(), f, kind: 1, rgb: 0xa7a098, up: 0, clear: true,
    share: [1, 1, 1, 1], level: [y, y, top, top], under: 0.09,
  });
  const fixed = [
    ...ramps.map(({ x, z, width, length, y, to }) => slab(rect(width, length, x + width / 2, z + length / 2), y, to)),
    ...flight.map(({ x, y }) => slab(rect(0.38, stepsWidth, x, door), y)),
    slab(rect(2.37, stepsWidth, 20.095, door), upper),
  ];
  const apron = [
    { p: rect(2.09, 14.33, lines[2] + 2.09 / 2, 15.89).flat(), f, kind: 13.0625, rgb: 0x9d6958, up: 0.063, clear: true },
    { p: rect(4.78, 14.28, 26.99, 16.54).flat(), f, kind: 13.0625, rgb: 0x8b8374, up: 0.042, clear: true },
  ];
  const slabs = [...fixed, ...apron];
  return { x: 0, z: 0, own: slabs.map(s => s.p), slabs, kerbs: [] };
}

function rampRails(b: Building) {
  const f = b.wall(), white = 0xd9dcda;
  for (const { x, z, width, length, y, to } of ramps) {
    panel(b, 'concrete', 0xb2ab9f, [[z, -0.89], [z + length, -0.89], [z + length, to], [z, y]],
      -width, width, x, 0, pi / 2);
  }
  for (const { x, y } of flight) {
    f('concrete', 0x74736f, x, y - 0.39, door, 0.38, 0.78, stepsWidth);
    f('paint', 0xc6bfb2, x + 0.191, y - 0.031, door, 0.047, 0.047, stepsWidth);
  }
  f('concrete', 0x82827c, 20.095, upper - 0.49, door, 2.37, 0.98, stepsWidth);
  const rail = (x: number, z: number, a: number, length: number, from: number, to = from) => {
    const line = b.wall(x, z, a), n = Math.ceil(length / 1.86), rise = to - from;
    for (let j = 0; j <= n; j++) line('paint', white, j * length / n, from + rise * j / n + 0.47, 0, 0.055, 1.02, 0.055);
    for (const y of [0.14, 0.73, 0.972]) line('paint', white, length / 2, from + rise / 2 + y, 0,
      Math.hypot(length, rise) + 0.037, 0.048, 0.048, Math.atan2(rise, length));
  };
  for (const i of [0, 2]) rail(lines[i], end, pi / 2, bend - end, turn);
  rail(lines[0], end, 0, 3.7, turn);
  // Leave a level side opening at the bottom. Closing this last section
  // of the outside rail would trap the walker between the two runs.
  for (const i of [0, 1]) rail(lines[i], bend, pi / 2, start - bend, turn, upper);
  rail(lines[2], bend, pi / 2, mouth - bend, turn, lower);
  rail(lines[1], start, 0, 0.52, upper);
  rail(lines[0], door + stepsWidth / 2, 0, 2.37, upper);
  for (const z of [start, door + stepsWidth / 2]) rail(21.28, z, 0, 1.52, upper, lower);
}

function howeDoors(b: Building) {
  // The upper tower projects out over a recessed lobby. Use the opening
  // between the two piers for the drum and the smaller doors alongside.
  const west = b.wall(18.6, door, pi / 2);
  glazing(west, 0.11, -0.04, 14.94, -0.74, 3.91, 10, 2, 0x333435);
  const trim = 0xa8a79e, metal = 0x433e38;
  for (const s of [-1, 1]) {
    west('paint', metal, s * 1.723, 1.49, -0.249, 1.03, 2.52, 0.19);
    west('glass', pane, s * 1.723, 1.53, -0.36, 0.91, 2.32, 0);
    west('steel', trim, s * 1.43, 1.39, -0.42, 0.044, 1.13, 0.12);
  }
  for (let i = -5; i <= 5; i++) {
    const a = pi * i / 11;
    const side = b.wall(19.2, door, pi / 2 + a);
    side('glass', [0x354b4e, 0x415854, 0x283d42][(i + 5) % 3], 0, 1.56, -1.09, 0.32, 2.6, 0);
    side('steel', trim, -0.152, 1.56, -1.11, 0.037, 2.6, 0.05);
    side('paint', trim, 0, 2.83, -1.06, 0.34, 0.22, 0.23);
    side('paint', metal, 0, 0.32, -1.08, 0.34, 0.13, 0.09);
  }
  for (let j = -3; j <= 3; j++) west('lamp', cream, 1.91 * j, 3.84, -1.08, 0.24, 0.057, 0.24);
}

export function howeEntry(b: Building) {
  howeDoors(b);
  rampRails(b);
  const f = b.wall(), blue = 0x353f52, post = 0x262b37, trim = 0xc5c5be;
  // The lettering faces the lawn. Howe's name faces traffic approaching
  // from the two ends of the porte cochere.
  f('paint', blue, 24.74, 4.03, 18.11, 9.59, 0.85, 8.42);
  f('paint', trim, 24.75, 4.5, 18.11, 9.7, 0.11, 8.52);
  f('paint', 0xe4dac9, 24.74, 3.57, 18.11, 9.55, 0.086, 8.4);
  const front = b.wall(29.55, 18.11, pi / 2);
  word(front, 'STEVENS', 0, 4.166, -0.04, 0.32, false, 0xe3e6eb);
  word(front, 'INSTITUTE OF TECHNOLOGY', 0, 3.851, -0.04, 0.094, false, 0xe3e6eb);
  for (const s of [-1, 1]) {
    const a = s > 0 ? pi : 0;
    b.detail('howe', 0, 4.025, -0.03, 7.12, 1.09, 24.86, 18.11 + 4.21 * s, a);
    const z = 18.11 + s * 3.92;
    for (const x of [29.21, 18.61]) {
      f('paint', post, x, 1.36, z, 0.54, 4.42, 0.54);
      f('paint', trim, x, 3.48, z, 0.56, 0.093, 0.56);
      f('paint', 0x474948, x + 0.301, 2.92, z, 0.085, 0.52, 0.26);
      f('lamp', cream, x + 0.36, 2.92, z, 0.13, 0.441, 0.206);
      for (const y of [2.71, 3.13]) f('steel', trim, x + 0.36, y, z, 0.14, 0.031, 0.219);
    }
    // Shallow glazed lantern and two luminous panels in the soffit.
    const roof = (x: number, z: number, d: number, h: number, tint: number) =>
      f('paint', tint, x, 4.91, z, 3.68, h, d, -s * 0.205);
    roof(25.12 + s * 1.78, 18.11, 7.77, 0.088, 0x889192);
    for (let i = -3; i <= 3; i++) roof(25.12 + s * 1.78, 18.11 + i * 1.29, 0.075, 0.151, trim);
    f('lamp', cream, 25.21, 3.495, 18.11 + s * 1.78, 4.64, 0.066, 2.45);
    for (let j = -3; j <= 3; j++) f('paint', trim, 25.21 + j * 0.58, 3.45, 18.11 + s * 1.78, 0.049, 0.04, 2.46);
  }
  for (const s of [-1, 1]) panel(b, 'paint', 0xc4c4bd, [[21.52, 4.53], [28.72, 4.53], [25.12, 5.27]],
    18.054 + s * 3.876, 0.107);
  for (const a of [pi / 2, -pi / 2]) glazing(b.wall(29.21, 18.11, a), 0, -0.03, 7.28, 0.49, 3.52, 5, 1, trim);
  f('concrete', 0xa1998b, 29.21, -0.13, 18.11, 0.5, 1.26, 7.85);
  for (let i = -10; i <= 10; i++) f('paint', 0x6a665f, 29.467, 0.027, 18.11 + i * 0.35, 0.015, 0.95, 0.017);
  for (const y of [-0.2, 0.15, 0.52]) f('paint', 0x6a665f, 29.467, y, 18.11, 0.015, 0.019, 7.52);
}
