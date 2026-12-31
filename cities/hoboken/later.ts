// Keep detailed meshes and textures in the on-demand Hoboken bundle.
import { dye, rect, rod, type P2 } from '../../src/landmarks/kit';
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

// Howe Circle wraps around a slightly tilted island. The outer paving
// follows the two service lanes and meets the apron under the roof.
const island: P2[] = [
  [37.57, 24.3], [36.19, 23.79], [35.26, 22.82], [34.47, 21.57], [34.03, 20.11], [33.74, 17.92],
  [33.96, 16.12], [34.47, 14.26], [35.36, 12.85], [36.67, 12.17], [38.08, 12.15], [39.33, 12.75],
  [40.33, 14.16], [41.12, 16.65], [41.37, 18.46], [41.1, 20.26], [40.69, 21.73], [40.12, 22.99],
  [39.21, 23.82],
];
const circle: P2[] = [
  [24.53, 9.38], [28.86, 7.04], [34.76, 4.99], [37.66, 4.24], [41.25, 5.07], [44.37, 6.93],
  [46.8, 10.15], [48.53, 14.23], [49.14, 17.72], [48.65, 21.3], [47.24, 25.38], [44.27, 28.69],
  [40.21, 31.21], [37.23, 31.97], [33.07, 31.17], [29.45, 29.02], [26.17, 25.18], [24.53, 21.75],
];
const inset = (outline: P2[], sx: number, sz: number) =>
  outline.map(([x, z]): P2 => [37.55 + (x - 37.55) * sx, 18.17 + (z - 18.17) * sz]);
const planting = inset(island, 0.82, 0.874);
const lanterns = [[28.12, -0.42, 4.88], [35.04, -0.42, 2.22], [47.2, -0.47, 6],
  [50.19, -0.55, 25.63], [28.21, -0.64, 32.11]];
const borderTrees = [[42.03, -0.44, 1.74, 1.11], [48.54, -0.47, 6.56, 1.54], [50.23, -0.47, 9.37, 1.05],
  [47.27, -0.59, 31.61, 1.28], [44.68, -0.64, 33.6, 1.04]];
const bowls = [[24.85, -0.36, 9.47], [32.78, -0.43, 5.36], [37.22, -0.44, 4.05], [41.36, -0.45, 4.96]];
const maples = [[37.15, -0.34, 14.97, 1], [37.89, -0.39, 21.44, 0.9]];

function drive() {
  const f = { x: 37.55, z: 18.17, dx: 0, dz: 1 };
  const ground = (ring: P2[], kind: number, rgb: number, up: number) => ({ p: ring.flat(), f, kind, rgb, up, clear: true });
  // In order from the centre out. Successive slabs are clipped against
  // the earlier ones, so the gravel has a clean border against the pavers.
  return [
    ground(planting, 3.125, 0x5a4234, 0.148),
    ground(inset(island, 0.945, 0.96), 5, 0x948b7b, 0.131),
    ground(island, 10, 0xd2bca1, 0.133),
    ground(inset(island, 1.068, 1.044), 13, 0xbda78c, 0.041),
    ground(circle, 13, 0x918979, 0.039),
    ground(inset(circle, 1.018, 1.017), 13, 0xb5a084, 0.04),
  ];
}

export const howeEdges = [
  planting, ...bowls.map(([x, , z]) => rect(0.96, 0.96, x, z)),
  ...[...borderTrees, ...lanterns].map(([x, , z]) => rect(0.28, 0.28, x, z)),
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
    { p: rect(2.09, 14.33, lines[2] + 2.09 / 2, 15.89).flat(), f, kind: 13.0625, rgb: 0xa37563, up: 0.063, clear: true },
    { p: rect(4.78, 14.28, 26.99, 16.54).flat(), f, kind: 13.0625, rgb: 0x8b8374, up: 0.042, clear: true },
  ];
  const paving = drive();
  const own = [...fixed, ...apron, paving[paving.length - 1]].map(s => s.p);
  const rim = [...island, island[0]];
  const kerbs = [{ p: rim.flat(), up: rim.map(() => 0.133), rgb: 0xb19d86 }];
  return { x: 0, z: 0, own, slabs: [...fixed, ...apron, ...paving], kerbs };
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

// Two small ornamental trees bracket the low planting. The foliage uses
// the campus crown texture with a warm autumn tint.
function circlePlanting(b: Building) {
  const { sin, cos } = Math;
  for (const [x, y, z, k] of maples) {
    // Fork the stems above a short trunk. Leave gaps between the sprays.
    const trunk = b.wall(x, z);
    trunk('paint', 0x8c6954, 0, y + 0.34 * k, 0, 0.109, 0.89 * k, 0.11);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4 + z, height = (1.6 + 0.43 * sin(7 * i) + (i % 2) * 0.27) * k;
      const r = k * (0.72 + 0.206 * cos(3.9 * i)), rise = height - k * 0.38;
      const px = x + r * cos(a), pz = z + r * sin(a);
      const stem = b.wall(x, z, a);
      stem('paint', 0x907056, r / 2, y + height - rise / 2, 0, 0.041,
        Math.hypot(r, rise), 0.041, -Math.atan2(r, rise));
      const shade = [0xffd1aa, 0xfff1dc, 0xff997d][i % 3];
      for (let j = 0; j < 3; j++) {
        b.detail('maple', 0, y + height, 0, 0.715 * k, 0.91 * k, px, pz, a + j * 1.047, shade);
        b.detail('maple', 0, y + height + 0.29 * k, 0, 0.64 * k, 0.733 * k,
          x + cos(a + 0.19) * r * 0.481, z + sin(a + 0.19) * r * 0.481, a + j * 1.21, 0xffcfb1);
      }
    }
  }
  for (const [x, y, z] of lanterns) lantern(b, x, z, y, 4.14);
  borderTrees.forEach(([x, y, z, k], i) => sapling(b, x, y, z, k, i + 44));
  for (const [x, y, z] of bowls) {
    b.part('concrete', dye(rod(0.35, 0.58, 0.52, x, y - 0.052, z, 14), 0x908775));
    b.part('concrete', dye(rod(0.63, 0.63, 0.097, x, y + 0.425, z, 14), 0xafa28c));
    b.part('paint', dye(rod(0.51, 0.51, 0.05, x, y + 0.495, z, 14), 0x453429));
    for (let i = 0; i < 8; i++) b.detail('tuft', 0, y + 0.649, -0.238, 0.65, 0.435, x, z, i * pi / 4);
  }
  for (let i = 0; i < 13; i++) {
    const a = i * 2 * pi / 13, x = 37.55 + 2.03 * cos(a), z = 18.17 + 3.12 * sin(a);
    const y = -0.33 - 0.008 * (z - 16);
    shrub(b, x, y, z, 1.36, 0.51 + 0.26 * cos(i * 1.89), 52 + i);
    if (i % 3 === 0) b.flowers('daisies', x + 0.23, y, z, 0.78, 0.684, i);
  }
  for (let i = 0; i < 54; i++) {
    const a = i * 2 * pi / 54;
    const x = 37.55 + cos(a) * 2.74 + sin(a) * 0.18, z = 18.17 + sin(a) * 4.96;
    for (const s of [-1, 1]) b.detail('tuft', 0, -0.21 - 0.007 * (z - 16), 0, 0.63, 0.43 + sin(7 * a) * 0.065, x, z,
      a + s * 0.65, 0xffe7a1);
  }
}

export function howeEntry(b: Building) {
  howeDoors(b);
  rampRails(b);
  circlePlanting(b);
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
