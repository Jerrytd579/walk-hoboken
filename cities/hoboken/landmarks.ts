import { BufferAttribute, BufferGeometry, IcosahedronGeometry, Mesh, MeshStandardMaterial } from 'three';
import type { Landmark } from '../../src/landmarks';
import { dye, flood, prism, rect, rod, shine, type P2 } from '../../src/landmarks/kit';
import { Building, evergreen, gardenRail, gymApproach, gymEntry, sapling, shadeTree, shrub, torch, type Finish, type Wall } from './later';

const sin = Math.sin, cos = Math.cos, pi = Math.PI;
const bronze = 0x493932, trim = 0x755548, black = 0x27292c, copper = 0x53857a, edge = 0x84b1a0;
const dark = 0x284c49, granite = 0x988d7d, ivory = 0xd6c4a6, pane = 0x334c54, cream = 0xffecbc;

// Letters over the platform doors and down the four sides of the tower.
// Strokes on a three by five grid, laid out looking towards the building.
const strokes: Record<string, string[]> = {
  A: ['0410', '1024', '0323'], B: ['0004', '0010', '1021', '2112', '1202', '1223', '2314', '1404'],
  C: ['0020', '0004', '0424'], E: ['2000', '0004', '0424', '0212'], G: ['2000', '0004', '0424', '2422', '2212'],
  H: ['0004', '2024', '0222'], I: ['0020', '1014', '0424'], K: ['0004', '0220', '0224'], L: ['0004', '0424'],
  D: ['0400', '0010', '1021', '2123', '2314', '1404'], F: ['0400', '0020', '0212'],
  J: ['0020', '2023', '2314', '1403'], M: ['0400', '0012', '1220', '2024'],
  P: ['0400', '0020', '2022', '2202'], U: ['0003', '0314', '1423', '2320'], Y: ['0012', '2012', '1214'],
  N: ['0400', '0024', '2420'], O: ['0020', '2024', '2404', '0400'], R: ['0400', '0020', '2022', '2202', '1224'],
  S: ['2000', '0002', '0222', '2224', '2404'], T: ['0020', '1014'], V: ['0014', '1420'],
  W: ['0004', '0412', '1224', '2420'],
};
function word(f: Wall, text: string, x: number, y: number, z: number, h: number, vertical = false, ink?: number) {
  for (let i = 0; i < text.length; i++) {
    const offset = (text.length - 1) / 2 - i;
    for (const line of strokes[text[i]] ?? []) {
      const [a, b, c, d] = Array.from(line, Number);
      const dx = (a - c) * h * 0.31, dy = (b - d) * h * 0.25;
      f(ink === undefined ? 'lamp' : 'paint', ink ?? 0xe6c180, x + (vertical ? 0 : offset * h * 0.94) + (2 - a - c) * h * 0.155,
        y + (vertical ? offset * h * 1.51 : 0) + (4 - b - d) * h * 0.125, z,
        Math.hypot(dx, dy) + h * 0.069, h * 0.105, 0, Math.atan2(dy, dx));
    }
  }
}

// A scale of one fits the terminal clock. A smaller pair sits back to back on Washington.
function dial(b: Building, x: number, y: number, z: number, a: number, size: number, inset = 0) {
  const f = b.wall(x, z, a);
  const disc = (r: number, depth: number, m: Finish, rgb: number) => {
    const face = dye(rod(r * size, r * size, 0.15 * size, 0, 0, 0, 48), rgb);
    b.part(m, face.rotateX(-pi / 2).translate(0, y, inset + size * depth).rotateY(-a).translate(x, 0, z));
  };
  disc(2.19, 0, 'copper', 0x281f1a);
  disc(1.99, -0.18, 'copper', 0xa5855b);
  disc(1.83, -0.35, 'opal', 0xfff4db);
  for (let j = 0; j < 12; j++) {
    const t = j * pi / 6;
    f('paint', black, -1.56 * size * sin(t), y + 1.56 * size * cos(t), inset - 0.55 * size,
      0.13 * size, 0.38 * size, 0.09 * size, t);
  }
  for (const [t, len] of [[8.33 * pi / 6, 1.05], [2 * pi / 3, 1.45]]) {
    f('paint', black, -len * size / 2 * sin(t), y + len * size / 2 * cos(t), inset - 0.66 * size,
      0.155 * size, len * size, 0.12 * size, t);
  }
}

function clock(b: Building, x: number, z: number) {
  const block = b.wall(x, z);
  block('copper', bronze, 0, 28, 0, 7.4, 48, 7.4);
  for (const [height, span, thick] of [[19, 8.2, 0.8], [41, 8, 0.45], [42.1, 8.45, 0.42],
    [43, 8.1, 0.36], [50.1, 8.6, 0.6], [51, 8.9, 0.32], [52.4, 7.1, 0.5], [57.8, 7.2, 0.42], [58.45, 7.8, 0.32]]) {
    block('copper', trim, 0, height, 0, span, thick, span);
  }
  for (let k = 0; k < 4; k++) {
    const a = k * pi / 2, f = b.wall(x, z, a);
    f('copper', 0x332b2b, 0, 29.2, -3.76, 2.32, 20.3, 0.24);
    word(f, 'LACKAWANNA', 0, 29.7, -3.93, 1.22, true);
    for (const side of [-1, 1]) {
      for (const u of [1.29, 2.94, 3.52]) f('copper', trim, side * u, 30, -3.81, 0.25, 21.7, 0.32);
      for (let j = 0; j < 9; j++) f('copper', 0x684c3d, 2.1 * side, 20.2 + j * 2.3, -3.8, 1.05, 1.17, 0.24);
      f('copper', trim, 3.35 * side, 46.5, -3.85, 0.58, 6.7, 0.65);
      f('copper', trim, 1.98 * side, 51.25, -4.38, 4.8, 0.57, 0.52, -side * 0.42);
      for (const u of [1.93, 2.61]) f('copper', bronze, side * u, 55.2, -2.61, 0.38, 5.5, 0.38);
    }
    dial(b, x, 46.65, z, a, 1, -3.78);
  }
  block('copper', 0x211e1d, 0, 55, 0, 2.8, 5.5, 2.8);
  b.part('copper', prism(rect(7.9, 7.9, x, z), 58.55, 66.7, 0x49322c, rect(0.4, 0.4, x, z)));
  b.part('steel', dye(rod(0.16, 0.08, 3.5, x, 66.6, z), trim));
  b.part('lamp', dye(rod(0.18, 0.16, 0.24, x, 69.9, z), 0xff543d));
}

// A fanlight with a raised surround. Straight joints between the individual arch stones.
function arch(f: Wall, m: Finish, colour: number, x: number, y: number, z: number, radius: number, rise: number, width: number, n = 13) {
  for (let j = 0; j < n; j++) {
    const a = j * pi / n, b = (j + 1) * pi / n;
    const dx = radius * (cos(b) - cos(a)), dy = rise * (sin(b) - sin(a));
    f(m, colour, x + radius * cos(a) + dx / 2, y + rise * sin(a) + dy / 2, z,
      Math.hypot(dx, dy) + width * 0.12, width, width * 0.86, Math.atan2(dy, dx));
  }
}

function waitingRoom(b: Building) {
  const block = b.wall(-13.5, 110);
  block('ashlar', granite, 0, 1.35, 0, 29, 9.3, 33);
  block('copper', copper, 0, 12.35, 0, 29, 12.7, 33);
  // The skylight sits on the raised roof behind the front parapet.
  b.part('copper', prism(rect(30, 34, -13.5, 110), 18.5, 21.6, edge, rect(17.4, 24, -13.5, 110)));
  block('glass', pane, 0, 21.8, 0, 13, 0.7, 19);
  for (let i = -4; i <= 4; i++) block('copper', dark, 0, 22.2, i * 2, 13.35, 0.26, 0.25);
  for (const a of [0, pi]) {
    const f = b.wall(-13.5, a ? 126.5 : 93.5, a);
    for (const x of [-12.7, -5.55, 0, 5.55, 12.7]) {
      const w = x === 0 ? 3.2 : 2.6;
      f('paint', black, x, 2.2, -0.11, w + 0.6, 4.6, 0.29);
      f('glass', pane, x, 2.15, -0.28, w, 4.1, 0.18);
      for (const dx of [-1, 0, 1]) f('steel', bronze, x + dx * w / 2, 2.3, -0.4, 0.13, 4.5, 0.14);
      for (const y of [0.65, 3.25, 4.4]) f('copper', dark, x, y, -0.43, w + 0.14, 0.16, 0.16);
      for (const side of [-1, 1]) f('gold', 0xc59e51, x + side * 0.17, 1.37, -0.53, 0.055, 0.67, 0.12);
      if (Math.abs(x) > 7) continue;
      f('copper', dark, x, 11.6, -0.17, 4.36, 8.62, 0.44);
      f('glass', 0x30454c, x, 11.5, -0.46, 3.94, 7.77, 0.18);
      for (let j = -2; j <= 2; j++) f('steel', bronze, x + j * 0.96, 11.5, -0.58, 0.085, 7.95, 0.13);
      for (let j = -3; j <= 3; j++) f('steel', bronze, x, 11.5 + j * 1.27, -0.6, 4, 0.1, 0.15);
      arch(f, 'copper', edge, x, 15.41, -0.48, 2.1, 0.8, 0.24, 9);
    }
    for (const u of [-14, -10.2, -8.4, -2.8, 2.8, 8.4, 10.2, 14]) {
      f('ashlar', ivory, u, 2.73, -0.5, 0.94, 6.45, 1.23);
      f('copper', edge, u, 11.8, -0.59, 0.76, 10.4, 0.81);
      for (const y of [6.8, 16.46, 17.04, 18.44]) f('copper', edge, u, y, -0.74, 1.35, 0.37, 1.2);
      f('lamp', cream, u, 4.68, -1.25, 0.38, 0.73, 0.42);
    }
    for (const y of [6, 6.85, 16.9, 18.38, 18.94]) f('copper', edge, 0, y, -0.78, 30.7, 0.29, 1.98);
    for (let j = -21; j <= 21; j++) f('copper', copper, j * 0.69, 18.04, -1.1, 0.34, 0.55, 0.87);
    f('copper', dark, 0, 5.52, -2, 28, 0.37, 5.4);
    f('copper', bronze, 0, 6.16, -4.49, 17, 1.31, 0.44);
    word(f, 'WAITING ROOM', 0, 6.22, -4.76, 0.91);
    f('copper', dark, 0, 17.67, -1.47, 17.85, 1.2, 0.56);
    word(f, 'LACKAWANNA', 0, 17.69, -1.82, 0.88);
    arch(f, 'copper', edge, 0, 19.04, -0.95, 5.15, 2.3, 0.77);
    arch(f, 'copper', copper, 0, 19.04, -0.89, 4.61, 1.97, 0.7);
  }
}

function trains(b: Building) {
  // Low, wide train shed to the west. The north bays open onto the bus apron.
  const f = b.wall(-128, 63);
  f('ashlar', 0x686058, 0, 2.6, 51, 200, 11.2, 102);
  f('steel', 0x565651, 0, 8.45, 51, 201, 0.68, 104);
  for (let i = 0; i < 8; i++) {
    f('steel', 0x898a86, 0, 9.02, 7 + 12.7 * i, 200, 1, 7);
    f('glass', 0x3b5053, 0, 9.7, 7 + 12.7 * i, 187, 0.52, 2.8);
  }
  for (let j = 0; j < 25; j++) {
    const x = j * 8 - 96;
    f('steel', black, x, 3.8, -0.12, 7.12, 7.8, 0.32);
    f('glass', 0x34454a, x, 6.62, -0.33, 6.78, 1.69, 0.16);
    for (const u of [-2, 0, 2]) f('steel', 0x5b6661, x + u, 6.62, -0.5, 0.14, 1.82, 0.19);
    f('copper', copper, x, 5.51, -2.2, 7.95, 0.42, 5.3);
    f('lamp', cream, x, 5.25, -3.35, 2.9, 0.14, 0.25);
    f('ashlar', granite, x - 4, 3.75, -0.43, 0.8, 9.45, 1.2);
    if (j >= 19) {
      f('glass', pane, x, 2.4, -0.35, 6.3, 4.9, 0.17);
      for (const u of [-1.65, 0, 1.65]) f('steel', dark, x + u, 2.5, -0.5, 0.14, 5.2, 0.25);
    }
  }
  f('copper', dark, 0, 8.42, -0.51, 201, 0.92, 1.94);
  // The old short passenger wing projects into the plaza.
  const wing = b.wall(-37, 48.5, 0.185);
  wing('ashlar', granite, 0, 2, 8, 17, 10.4, 16.2);
  wing('copper', copper, 0, 9, 8, 17.25, 4.2, 16.44);
  wing('copper', edge, 0, 11.45, 8, 18.8, 0.72, 18.6);
  for (let j = -2; j <= 2; j++) {
    wing('steel', dark, j * 3, 4, -0.3, 2.48, 6.04, 0.52);
    wing('glass', pane, j * 3, 4, -0.59, 2.13, 5.61, 0.12);
    for (const y of [2.5, 4.5, 6.3]) wing('copper', bronze, j * 3, y, -0.7, 2.25, 0.14, 0.18);
    wing('copper', edge, j * 3, 8.62, -0.38, 2.5, 1.91, 0.41);
  }
  wing('copper', dark, 0, 10.17, -0.51, 17.63, 0.61, 0.66);
  wing('copper', dark, 0, 7.42, -2.2, 18, 0.55, 4.7);
}

const ferryOutline: P2[] = [[-1, 81], [49, -4], [81, 4], [109, 13], [93, 59], [74, 101], [50, 145], [17, 126], [1, 126]];
function ferries(b: Building) {
  // The river side follows the angled wharf. Its six bays run south down the Hudson.
  b.part('ashlar', prism(ferryOutline, -4, 5.6, 0x66615c));
  b.part('copper', prism(ferryOutline, 5.6, 13.9, copper));
  b.part('copper', prism(ferryOutline, 13.9, 14.49, dark));
  for (const [x, z, turn, bays, width] of [
    [49, -4, 0.28, 5, 12.27], [109, 13, 1.904, 2, 24.17], [93, 59, 1.996, 2, 23],
    [74, 101, 2.09, 2, 24.8], [50, 145, 3.66, 2, 18.84], [-1, 81, -1.039, 8, 12.3],
  ]) {
    const f = b.wall(x, z, turn);
    for (let i = 0; i < bays; i++) {
      const u = width * (i + 0.5);
      f('steel', 0x212c2c, u, 5.54, -0.74, width - 0.69, 12.72, 1.53);
      f('glass', 0x2c434b, u, 8.56, -1.59, width - 1.68, 6.46, 0.36);
      f('copper', dark, u, 5.1, -2.14, width, 0.67, 3.34);
      f('lamp', cream, u, 4.58, -2.45, 3.76, 0.22, 0.23);
      for (let j = -3; j <= 3; j++) f('copper', 0x864439, u + j * (width - 1.45) / 6, 8.61, -1.81, 0.18, 6.84, 0.36);
      f('copper', 0x824239, u, 8.64, -1.81, width - 1.17, 0.24, 0.42);
      arch(f, 'copper', edge, u, 10.78, -2.22, width / 2, 3.65, 0.56);
      f('copper', copper, u - width / 2, 6.58, -1.18, 1.04, 14.32, 2.33);
      f('ashlar', granite, u - width / 2, 1, -1.41, 1.3, 5.8, 2.24);
    }
    f('copper', edge, width * bays / 2, 14.24, -0.93, width * bays + 1.25, 0.57, 2.55);
  }
  const roof = b.wall(15, 94, -1.09);
  for (let j = 0; j < 6; j++) {
    roof('steel', 0x777974, j * 20.1, 14.79, 23.8, 10, 0.61, 40);
    roof('glass', 0x617783, j * 20.1, 15.45, 20.6, 5, 1.1, 32);
  }
}

// Centre on the main waiting room. Map points above are relative to the start of the walk.
const terminalBody: P2[][] = [
  [[-228, 64], [-47, 62], [-45, 47], [-28, 50], [-28, 94], [1, 94], [1, 126], [21, 126], [20, 164], [-228, 167]],
  ferryOutline,
];
function terminal() {
  const b = new Building();
  waitingRoom(b);
  trains(b);
  ferries(b);
  clock(b, 5.4, 119);
  const block = b.wall();
  block('copper', copper, -14, 6.8, 87, 30, 0.67, 14.6);
  block('copper', edge, -14, 7.22, 80, 30, 0.58, 0.93);
  for (let x = -27; x <= 0; x += 9) {
    block('steel', dark, x, 2.8, 81, 0.32, 8.7, 0.32);
    block('lamp', cream, x, 6.25, 82.14, 1.38, 0.21, 0.24);
  }
  block('ashlar', granite, -4, 3, 145, 47, 12, 38);
  block('copper', dark, -4, 9.3, 145, 48.6, 0.82, 39);
  return b.build(13.5, -110);
}

// A wall has its own horizontal axis, with negative depth towards the viewer.
// Panels are drawn in elevation, then turned into the same frame as the masonry.
function panel(b: Building, m: Finish, rgb: number, outline: P2[], z: number, d: number,
  x = 0, depth = 0, turn = 0) {
  const g = prism(outline.map(([u, y]) => [u, -y]), z, z + d, rgb);
  b.part(m, g.rotateX(pi / 2).rotateY(-turn).translate(x, 0, depth));
}

function lantern(b: Building, x: number, z: number, foot: number, h: number) {
  const f = b.wall(x, z);
  f('paint', black, 0, foot + h / 2 - 0.42, 0, 0.1, h + 0.5, 0.1);
  f('paint', black, 0, foot - 0.23, 0, 0.25, 1.8, 0.25);
  for (const [y, w] of [[0.12, 0.42], [0.71, 0.31], [h - 0.44, 0.4], [h + 0.14, 0.6]]) {
    f('paint', black, 0, foot + y, 0, w, 0.09, w);
  }
  f('lamp', 0xfce3af, 0, foot + h - 0.15, 0, 0.36, 0.54, 0.36);
  for (const dx of [-0.18, 0.18]) for (const dz of [-0.18, 0.18]) {
    f('paint', black, dx, foot + h - 0.15, dz, 0.035, 0.58, 0.035);
  }
  b.part('paint', prism(rect(0.6, 0.6, x, z), foot + h + 0.16, foot + h + 0.42, black, rect(0.08, 0.08, x, z)));
}

// Slabs support the walker as well as replacing the generated surfacing. The path
// follows the slope. At each stair the footing is level with the building.
function stairCourt(width: number, from: number, to: number, door: number, base: number, top: number,
  count: number, pathWidth: number, street: number, rgb: number, pathColour: number, offset = 0, center = 0) {
  const strip = (w: number, a: number, b: number) => rect(w, b - a, center, (a + b) / 2).flat();
  const f = { x: 0, z: 0, dx: 1, dz: 0 };
  const piece = (a: number, b: number, y: number) => ({
    p: strip(width, a, b), f, kind: 1, rgb, up: 0, clear: true,
    share: [1, 1, 1, 1], level: Array(4).fill(y + offset), under: 0.1,
  });
  const range = (i: number) => from + (to - from) * i / count;
  return {
    x: 0, z: 0, own: [strip(width, from, door), strip(pathWidth, street, from)],
    slabs: [
      ...Array.from({ length: count }, (_, i) => piece(range(i), range(i + 1), base + (top - base) * (i + 1) / count)),
      piece(to, door, top),
      { p: strip(pathWidth, street, from), f, kind: 13.0625, rgb: pathColour, up: 0.075, clear: true },
    ], kerbs: [],
  };
}

function steps(b: Building, width: number, from: number, to: number, door: number, base: number,
  top: number, count: number, colour: number, midRail: boolean | 'masonry', cheek: Finish = 'ashlar', center = 0) {
  const f = b.wall(center), run = (to - from) / count, rise = (top - base) / count;
  for (let i = 0; i < count; i++) {
    const z = from + run * i, y = base + (i + 1) * rise;
    f('stone', colour, 0, y - 0.28, z + run / 2, width, 0.56, run);
    f('stone', 0xc6ad93, 0, y - 0.024, z - 0.012, width, 0.048, 0.052);
  }
  f('stone', colour, 0, top - 2.3, (door + to) / 2, width, 4.6, door - to);
  for (const x of [-width / 2, width / 2]) {
    if (midRail === 'masonry') {
      panel(b, 'brick', 0x79483e, [[from, -3], [to, -3], [to, top + 0.32], [from, base + 0.32]],
        -0.184, 0.368, x + center, 0, pi / 2);
      const cap = b.wall(x + center, 0, pi / 2);
      cap('stone', 0xd4bfa2, (to + from) / 2, (base + top) / 2 + 0.34, 0,
        Math.hypot(to - from, top - base) + 0.14, 0.15, 0.448, Math.atan2(rise, run));
      continue;
    }
    panel(b, cheek, colour, [[from, -3], [door, -3], [door, top + 0.23], [to, top + 0.23], [from, base + 0.23]],
      -0.16, 0.32, x + center, 0, pi / 2);
  }
  if (midRail === 'masonry') return;
  for (const x of midRail ? [-width / 2, 0, width / 2] : [-width / 2, width / 2]) {
    const rail = b.wall(x + center, 0, pi / 2);
    for (let i = 0; i <= count; i += x === 0 ? 3 : 1) {
      rail('paint', black, from + i * run, base + i * rise + 0.47, 0, 0.055, 1.04, 0.055);
    }
    rail('paint', black, (to + from) / 2, (base + top) / 2 + 1, 0, Math.hypot(to - from, top - base), 0.087, 0.087, Math.atan2(rise, run));
    if (x) rail('paint', black, (to + door) / 2, top + 1, 0, door - to, 0.087, 0.087);
  }
}

// Edwin A. Stevens Hall. The front steps face 5th Street.
// Two five-bay wings, a projecting centre, and the deep auditorium behind it.
const eastHall: P2[] = [[-27.2, -22.1], [-9, -22.1], [-9, -24.8], [9, -24.8], [9, -22.1],
  [27.2, -22.1], [27.2, 10.5], [16.3, 10.5], [16.3, -1.5], [11.9, -1.5], [11.9, 6.8],
  [8, 6.8], [8, 24.8], [-10.2, 24.8], [-10.2, 13.3], [-27.2, 13.3]];
const gneiss = 0x9b9c9d, sandstone = 0xb48671, lintel = 0xe5c8a5, reveal = 0x302e2d;
const slate = 0x89929e, verdigris = 0x659386;
const hallStairs = [8.6, -34.5, -27.5, -24.6, -1, 1.24, 14] as const;

// In the lower storey the brownstone lintels are nearly flat. Above them
// the hood mouldings rise to points, with a round inset in each tympanum.
function sash(f: Wall, x: number, y: number, w: number, h: number, point: boolean, seed: number) {
  const glass = [0x3d505b, 0x566978, 0x30414d, 0x6b767a][seed % 4];
  const head = y + h / 2;
  f('stone', sandstone, x, y, -0.07, w + 0.42, h + 0.38, 0.21);
  f('paint', reveal, x, y, -0.165, w + 0.14, h + 0.13, 0.085);
  f('glass', glass, x, y, -0.214, w, h, 0.03);
  f('paint', 0x3b3030, x, y + 0.08, -0.25, w + 0.1, 0.105, 0.075);
  f('stone', sandstone, x, y - h / 2 - 0.11, -0.21, w + 0.52, 0.16, 0.34);
  if (!point) {
    f('stone', sandstone, x, head + 0.18, -0.14, w + 0.28, 0.27, 0.26);
    return;
  }
  const r = (w + 0.22) / 2;
  f('stone', lintel, x, head + 0.34, -0.13, w + 0.15, 0.56, 0.16);
  f('stone', lintel, x, head + 0.61, -0.12, r * 0.89, r * 0.89, 0.18, pi / 4);
  for (const side of [-1, 1]) {
    f('stone', lintel, x + side * r * 0.81, head + 0.43, -0.23, r * 0.96, 0.16, 0.17, -side * 1.13);
    f('stone', lintel, x + side * r * 0.30, head + 0.43 + r * 0.62, -0.23, r * 0.83, 0.16, 0.17, -side * 0.61);
  }
  f('stone', 0x865449, x, head + 0.53, -0.252, 0.27, 0.27, 0.094, pi / 4);
  f('stone', sandstone, x, head + 0.53, -0.31, 0.17, 0.17, 0.052, pi / 4);
}

function lancet(f: Wall, x: number, bottom: number, w: number, h: number, rgb: number) {
  const r = w * 0.5, y = bottom + h - r * 1.27;
  f('stone', lintel, x, (bottom + y) / 2, -0.12, w + 0.36, y - bottom + 0.23, 0.29);
  f('paint', reveal, x, (bottom + y) / 2, -0.26, w + 0.08, y - bottom, 0.11);
  f('glass', rgb, x, (bottom + y) / 2, -0.325, w - 0.07, y - bottom - 0.12, 0.04);
  f('glass', rgb, x, y - r * 0.05, -0.31, 1.34 * r, 1.34 * r, 0.07, pi / 4);
  for (const side of [-1, 1]) {
    f('stone', lintel, x + side * r * 0.76, y + 0.39 * r, -0.26, 1.09 * r, 0.22, 0.23, -side * 1.04);
    f('stone', lintel, x + side * r * 0.26, y + 1.01 * r, -0.26, 0.93 * r, 0.22, 0.23, -side * 0.64);
  }
  f('paint', reveal, x, (bottom + y) / 2, -0.354, w, 0.1, 0.08);
  f('stone', sandstone, x, bottom - 0.11, -0.2, w + 0.54, 0.22, 0.43);
}

function hallWing(b: Building, side: number) {
  const x = side * 18.1, length = side > 0 ? 32.6 : 35.4, z = -22.1 + length / 2;
  const wing = b.wall(x, z);
  b.part('slate', prism(rect(18.76, length + 0.6, x, z), 12.65, 17.52, slate, rect(15.9, length - 3.63, x - side * 0.68, z)));
  wing('copper', verdigris, -side * 0.68, 17.56, 0, 16.2, 0.25, length - 3.31);
  wing('slate', 0x62646a, -side * 0.68, 17.71, 0, 15.86, 0.16, length - 3.68);
  for (const [a, width, distance, count] of [[0, 18.2, length / 2, 5], [pi, 18.2, length / 2, 5], [side * pi / 2, length, 9.1, 8]]) {
    const f = b.wall(x + distance * sin(a), z - distance * cos(a), a);
    for (const y of [0.77, 1.31, 5.63, 7.71, 10.46, 12.41]) {
      f('stone', sandstone, 0, y, -0.082, width, y === 1.31 ? 0.27 : 0.16, 0.19);
    }
    f('copper', verdigris, 0, 12.67, -0.15, width + 0.31, 0.22, 0.47);
    for (const end of [-1, 1]) f('stone', sandstone, end * (width / 2 - 0.17), 5.37, -0.07, 0.33, 14.5, 0.22);
    const hudson = a === pi / 2;
    // Three wide openings south of the entry and five closely spaced ones north of it.
    const bays = hudson ? [-19.52, -14.67, -9.82, westDoor, -1.53, 1.14, 3.81, 6.48, 9.15].map(v => v - z)
      : Array.from({ length: count }, (_, i) => (i + 0.5 - count / 2) * (width - 0.54) / count);
    for (const [i, u] of bays.entries()) {
      const door = Math.abs(a) === pi / 2 && i === 3;
      const w = hudson ? (i < 3 ? 1.76 : 1.18) : 1.43;
      if (door && !hudson) {
        f('paint', 0x372f29, u, 1.47, -0.15, 2, 4.2, 0.31);
        f('stone', lintel, u, 3.58, -0.22, 2.52, 0.34, 0.42);
        arch(f, 'stone', lintel, u, 3.7, -0.24, 1.02, 0.94, 0.28, 7);
      } else if (!door) {
        f('stone', sandstone, u, -0.06, -0.12, w + 0.24, 1.58, 0.25);
        f('glass', 0x39444a, u, -0.06, -0.26, w - 0.08, 1.34, 0.08);
        f('paint', reveal, u, -0.06, -0.32, 0.093, 1.4, 0.1);
        sash(f, u, 3.82, w, 2.64, false, i);
        if (hudson) {
          const shade = 0.41 + (i * 11 % 5) * 0.22;
          f('paint', 0x99988f, u, 5.14 - shade / 2, -0.235, w - 0.05, shade, 0);
          b.detail('rose', u, 5.53, -0.323, 0.36, 0.36, 27.2, z, a);
        }
      }
      sash(f, u, 9.07, w, 2.64, true, i + 2);
      const wallX = x + distance * sin(a), wallZ = z - distance * cos(a);
      b.detail('hood', u, 10.98, -0.366, w + 0.38, 1.26, wallX, wallZ, a);
      if (a === 0) {
        for (const y of [5.14, 10.4]) {
          const h = 0.44 + ((i + Math.round(y) + side) % 4) * 0.23;
          f('paint', i % 3 ? 0xc9cac3 : 0x9d9e9c, u, y - h / 2, -0.235, w - 0.04, h, 0);
        }
        b.detail('rose', u, 5.49, -0.332, 0.38, 0.38, wallX, wallZ, 0);
      }
      if (i % 2) b.detail('sash', u, 9.07, -0.238, w - 0.01, 2.64, wallX, wallZ, a);
      if (!door && i % 3 !== 1) b.detail('sash', u, 3.82, -0.238, w - 0.01, 2.64, wallX, wallZ, a);
      // Slate cheeks leave the dormer panes upright on the sloping mansard.
      f('slate', 0x41464b, u, 14.59, 0.47, 1.75, 2.57, 1.32);
      f('glass', i % 2 ? 0x53646d : 0x324856, u, 14.51, -0.217, 1.32, 2.18, 0.065);
      f('paint', reveal, u, 14.5, -0.27, 1.39, 0.092, 0.066);
      f('paint', reveal, u, 13.96, -0.271, 0.055, 1.08, 0.058);
      f('copper', verdigris, u, 15.9, 0.39, 1.97, 0.14, 1.57);
    }
  }
}

function stevensTower(b: Building) {
  const f = b.wall(0, -21.42), top = 24.3;
  f('ashlar', gneiss, 0, 17.52, 0, 7.22, 13.56, 7.22);
  for (const y of [12.4, 16.82, 17.29, 18.14, 23.83, 24.28]) {
    f('stone', y < 23 ? sandstone : lintel, 0, y, 0, 7.52, 0.23, 7.52);
  }
  for (let i = 0; i < 4; i++) {
    const a = i * pi / 2, face = b.wall(3.61 * sin(a), -21.42 - 3.61 * cos(a), a);
    for (const x of [-3.38, 3.38]) {
      face('stone', sandstone, x, 18.35, -0.026, 0.42, 11.84, 0.17);
      for (let j = 0; j < 14; j++) face('stone', sandstone, x, 13.1 + 0.79 * j, -0.096, 0.72, 0.27, 0.15);
    }
    for (const x of [-1.91, 0, 1.91]) {
      if (!i) lancet(face, x, 12.9, 1.18, 3.59, 0x383639);
      lancet(face, x, 18.45, 1.28, 4.53, 0x425665);
      face('stone', lintel, x, 17.51, -0.17, 1.74, 1.18, 0.17);
      b.detail('rose', x, 17.51, -0.279, 1.08, 1.08, 3.61 * sin(a), -21.42 - 3.61 * cos(a), a);
      for (const dy of [19.39, 21.05]) face('paint', reveal, x, dy, -0.375, 1.28, 0.112, 0.062);
      if (!i) face('paint', reveal, x, 13.84, -0.373, 1.18, 0.102, 0.062);
    }
    face('stone', ivory, 0, 25.79, 1.14, 1.67, 2.23, 1.6);
    for (let j = 0; j < 5; j++) face('paint', reveal, 0, 25.5 + j * 0.24, 0.3, 1.18, 0.14, 0.15);
    for (const side of [-1, 1]) face('stone', ivory, side * 0.51, 27.06, 0.91, 1.37, 0.24, 1.75, -side * 0.66);
  }
  b.part('slate', prism(rect(7.94, 7.94, 0, -21.42), top, 27.82, 0xb3b6b9, rect(2.63, 2.63, 0, -21.42)));
  const cap = (bottom: number, high: number, r: number, end: number, rgb: number) =>
    b.part('slate', dye(rod(r, end, high - bottom, 0, bottom, -21.42, 8), rgb));
  cap(27.68, 29, 1.52, 1.45, ivory);
  cap(28.95, 29.44, 1.93, 1.43, 0xc3bdb3);
  cap(29.44, 35.29, 1.43, 0.095, 0xd2ceca);
  cap(35.24, 35.69, 0.19, 0.12, 0xa08453);
  cap(35.64, 36.15, 0.062, 0.02, 0xb48a50);
}

function stevensDoor(b: Building) {
  const f = b.wall(0, -24.8);
  // The entrance is shaded under a second pointed arch with a glazed fanlight.
  const hood = (w: number, y: number, z: number, colour: number, finish: Finish) => {
    const half: P2[] = [[w, 1.21], [w, 3.96], [w * 0.94, 4.58], [w * 0.74, 5.29], [w * 0.42, y - 0.58]];
    const shape: P2[] = [...half, [0, y], ...half.reverse().map(([u, v]): P2 => [-u, v])];
    panel(b, finish, colour, shape, -24.8 - z, 0.15);
  };
  f('stone', 0xb68871, 0, 4.46, -0.07, 7.35, 6.83, 0.26);
  hood(2.63, 7.24, 0.28, 0x785343, 'stone');
  hood(2.49, 7.09, 0.37, 0xcb9578, 'stone');
  hood(2.18, 6.76, 0.44, 0x432d2a, 'paint');
  hood(1.91, 6.47, 0.51, 0x293943, 'glass');
  for (const s of [-1, 1]) {
    f('paint', reveal, 0.85 * s, 2.53, -0.56, 1.66, 2.59, 0.19);
    f('glass', pane, 0.85 * s, 2.86, -0.68, 1.32, 1.49, 0.08);
    for (let i = -1; i <= 1; i++) f('paint', black, 0.85 * s + i * 0.34, 2.86, -0.75, 0.049, 1.49, 0.06);
    f('gold', 0xc2a16a, 0.19 * s, 2.39, -0.79, 0.067, 0.53, 0.09);
    f('stone', 0x936351, 2.94 * s, 5.74, -0.256, 0.82, 0.124, 0.16);
    f('lamp', cream, 2.99 * s, 4.37, -0.52, 0.25, 0.49, 0.28);
    f('paint', black, 2.99 * s, 4.69, -0.46, 0.41, 0.14, 0.42);
    for (let k = 0; k < 9; k++) f('stone', 0xbf8c71, 3.41 * s, 1.7 + 0.7 * k, -0.23, 0.68, 0.58, 0.28);
  }
  b.detail('fanlight', 0, 5.13, -25.393, 3.98, 2.74);
  f('paint', bronze, 0, 3.87, -0.66, 3.74, 0.33, 0.25);
  b.detail('debaun', 0, 3.87, -25.603, 3.34, 0.49);
  b.detail('hall', 0, 7.43, -25.35, 6.56, 0.72);
  for (const s of [-1, 1]) {
    for (let j = -1; j <= 1; j++) f('paint', black, 0.85 * s, 2.84 + j * 0.38, -0.754, 1.36, 0.039, 0.07);
    f('paint', 0x695d52, s * 0.85, 1.72, -0.684, 1.31, 0.56, 0.085);
  }
}

// The Hudson Street entrance occupies the fourth bay up from 5th Street.
// Local x grows out towards Hudson, so this stair runs across the main one.
const westDoor = -4.91, westWidth = 3.95;
const westSteps = Array.from({ length: 12 }, (_, i) => {
  const from = 32.42 - i * 0.35, to = i === 11 ? 27.2 : from - 0.35;
  return { from, to, y: -1.055 + (i + 1) * 0.182, p: rect(from - to, westWidth, (from + to) / 2, westDoor).flat() };
});
const westLawns = [[-51.5, westDoor - 2.17], [westDoor + 2.17, 10.41]];
function hallGround() {
  const front = stairCourt(...hallStairs, 6.8, -54.9, 0xa48069, 0xb17556);
  const f = { x: 0, z: 0, dx: 0, dz: 1 };
  const flight = westSteps.map(({ p, y }) => ({
    p, f, kind: 1, rgb: 0x9f7660, up: 0, clear: true, share: [1, 1, 1, 1], level: Array(4).fill(y), under: 0.1,
  }));
  const turf = westLawns.flatMap(([a, b]) => {
    const edge = Math.max(a, -22.1); // Leave the existing 5th Street lawn uninterrupted.
    return [
      { p: rect(4.47, b - edge, 29.42, (edge + b) / 2).flat(), f, kind: 2, rgb: 0x81935a, up: 0.09, clear: true },
      { p: rect(1.21, b - a, 32.25, (a + b) / 2).flat(), f, kind: 3.125, rgb: 0x4a3c2d, up: 0.094, clear: true },
    ];
  });
  const apron = { p: rect(1.08, 4.34, 32.96, westDoor).flat(), f, kind: 1, rgb: 0xbdb4a5, up: 0.075, clear: true };
  const side = [...flight, apron, ...turf];
  return { ...front, own: [...front.own, ...side.map(s => s.p)], slabs: [...front.slabs, ...side] };
}

function hudsonDoor(b: Building) {
  const x = 27.2, a = pi / 2, f = b.wall(x, westDoor, a);
  const stone = 0x9b7464;
  for (const { from, to, y } of westSteps) {
    f('stone', stone, 0, y - 0.32, x - (from + to) / 2, westWidth, 0.64, from - to);
    f('stone', 0xc8ad93, 0, y - 0.026, x - from - 0.021, westWidth, 0.052, 0.056);
  }
  f('stone', sandstone, 0, 2.97, -0.18, 2.61, 3.76, 0.42);
  f('paint', 0x352b26, 0, 2.76, -0.44, 1.99, 3.27, 0.23);
  f('stone', lintel, 0, 4.47, -0.36, 2.85, 0.28, 0.59);
  panel(b, 'stone', lintel, [[-1.24, 4.56], [-0.89, 5.18], [0, 5.8], [0.89, 5.18], [1.24, 4.56]], -0.43, 0.36, x, westDoor, a);
  b.detail('hood', 0, 5.19, -0.51, 2.58, 1.46, x, westDoor, a);
  for (const s of [-1, 1]) {
    f('paint', 0x463a33, s * 0.46, 2.78, -0.56, 0.86, 2.96, 0.1);
    glazing(f, s * 0.46, -0.62, 0.67, 2.85, 4.08, 2, 3, reveal);
    f('gold', 0xbca47e, s * 0.15, 2.36, -0.73, 0.055, 0.42, 0.08);
    f('lamp', cream, s * 1.69, 4.07, -0.51, 0.29, 0.38, 0.29);
    for (const y of [3.85, 4.31]) f('paint', black, s * 1.69, y, -0.5, 0.4, 0.086, 0.4);
    const z = westDoor + s * westWidth / 2, rail = b.wall(0, z);
    panel(b, 'stone', stone, [[27.2, -1.4], [32.53, -1.4], [32.53, -0.77], [28.57, 1.32], [27.2, 1.32]], z - 0.17, 0.34);
    for (const [i, q] of westSteps.entries()) if (i % 2 === 0 || i === 11) {
      rail('paint', black, q.from, q.y + 0.43, 0, 0.048, 1.06, 0.048);
    }
    rail('paint', black, 30.49, 1.03, 0, 4.52, 0.084, 0.08, -Math.atan2(0.182, 0.35));
    rail('paint', black, 27.92, 2.04, 0, 1.42, 0.084, 0.08);
  }
}

// A few larger shade trees along Hudson. The forked branches carry
// separate crowns to keep an open view of the door beneath the canopy.
const hudsonTrees = [[-36.2, -1.46, 1.11], [-23.45, -1.28, 1.05], [-14.73, -1.14, 0.94]];
function hudsonPlanting(b: Building) {
  for (const [i, [z, y, scale]] of hudsonTrees.entries()) shadeTree(b, 32.19, y, z, scale, i * 3);
  for (const [a, end] of westLawns) {
    for (let i = 0; i < Math.floor((end - a) / 0.77); i++) {
      const z = a + 0.46 + i * 0.77;
      if (hudsonTrees.some(([v]) => Math.abs(v - z) < 0.92)) continue;
      const y = Math.max(-1.6, -1 + z * 0.014);
      shrub(b, 32.12, y, z, z < westDoor ? 0.81 : 1.03, 0.94 + 0.105 * cos(i * 2.72), i + 1);
    }
  }
  for (let i = 0; i < 8; i++) shrub(b, 28.3, -0.99 + i * 0.015, -1.5 + i * 1.53, 1.68, 1.19, i);
}

function stevensHall() {
  const b = new Building(), f = b.wall(0, -24.8);
  b.part('ashlar', prism(eastHall, -3.9, 12.61, gneiss));
  b.part('slate', prism(eastHall, 12.61, 12.75, slate));
  hallWing(b, -1);
  hallWing(b, 1);
  b.part('slate', prism(rect(18.42, 28.5, 0, -10.79), 12.58, 18.12, slate, rect(15.3, 24.4, 0, -10.79)));
  f('copper', verdigris, 0, 18.2, 14.01, 15.6, 0.16, 24.8);
  for (const y of [1.24, 5.63, 7.7, 10.46, 12.5]) f('stone', sandstone, 0, y, -0.05, 18.1, 0.19, 0.28);
  for (const s of [-1, 1]) {
    for (const u of [5.1, 6.45]) {
      lancet(f, s * u, 2.37, 0.94, 3.32, 0x384550);
      sash(f, s * u, 9.03, 0.89, 2.56, true, 2);
      b.detail('hood', s * u, 10.79, -25.152, 1.29, 1.01);
    }
    lancet(f, s * 0.73, 7.82, 1.14, 3.72, 0x374c58);
    f('slate', black, s * 5.96, 14.95, 0.82, 1.96, 2.78, 1.97);
    f('glass', pane, s * 5.96, 14.95, -0.21, 1.54, 2.31, 0.13);
    f('copper', verdigris, s * 5.96, 16.38, 0.71, 2.23, 0.19, 2.25);
  }
  b.detail('paired', 0, 11.43, -25.28, 3.32, 2.38);
  stevensDoor(b);
  stevensTower(b);
  hudsonDoor(b);
  hudsonPlanting(b);
  // Raised roof over DeBaun Auditorium and its narrower rear stage house.
  b.part('slate', prism(rect(19, 26, -1.1, 12), 12.68, 15.72, slate, rect(2.1, 24, -1.1, 12)));
  const rear = b.wall(-1.1, 24.8, pi);
  for (const x of [-6, -3, 0, 3, 6]) for (const y of [4, 9]) sash(rear, x, y, 1.3, 2.38, false, 2);

  steps(b, ...hallStairs, 0x996d60, true);
  for (const s of [-1, 1]) {
    for (const [x, z, y] of [[6.3, -35, -1.08], [5.4, -47, -1.54]]) {
      lantern(b, s * x, z, y, 4.11);
      const flag = b.wall(s * x, z);
      flag('paint', black, -s * 0.51, y + 3.22, 0, 1.08, 0.054, 0.06);
      flag('paint', 0xa81d3a, -s * 0.55, y + 2.52, 0, 0.79, 1.38, 0.048);
      word(flag, 'STEVENS', -s * 0.55, y + 2.62, -0.044, 0.108, false, 0xfff4e3);
      for (const h of [2.02, 3.04]) flag('paint', ivory, -s * 0.55, y + h, -0.033, 0.75, 0.063, 0.03);
    }
    evergreen(b, 19.1 * s, s === 1 ? -1.07 : -0.92, -27.82, s === 1 ? 8.23 : 8.76);
    for (let i = 0; i < 21; i++) {
      const z = -53 + i * 0.64;
      const y = (s < 0 ? -1.68 : -1.61) + Math.max(0, z + 46) * 0.059;
      shrub(b, 4.06 * s, y, z, 1.31, 1.13 + 0.09 * sin(i), i);
    }
    for (let i = 0; i < 26; i++) {
      const y = s < 0 ? -1.68 - i * 0.016 : -1.58;
      shrub(b, (6.48 + i * 0.84) * s, y, -52.81, 1.18, 1.1 + sin(1.67 * i) * 0.14, i);
    }
    for (const [x, z, y] of [[8.24, -32.17, -0.96], [11.62, -36.83, -1.18]]) {
      const f = b.wall(x * s, z);
      f('paint', black, 0, y + 0.91, 0, 0.074, 1.99, 0.076);
      f('paint', black, 0, y + 1.54, 0, 0.84, 1.13, 0.12);
      f('paint', 0x9c233a, 0, y + 1.52, -0.07, 0.7, 0.95, 0.045);
      b.detail('roundel', 0, y + 1.78, -0.106, 0.29, 0.29, x * s, z);
      for (const dy of [1.09, 1.31, 1.42]) f('paint', 0xe9e5d4, 0, y + dy, -0.105, 0.56, 0.036, 0);
    }
  }
  return b.build();
}

// Continuous glass, split into individual panes so the reflections vary across a bay.
const mullion = 0x48515a, aluminium = 0xbac1c2, blueGlass = [0x3d677a, 0x48788b, 0x4c8499, 0x365867];
function glazing(f: Wall, x: number, z: number, width: number, low: number, high: number, cols: number, rows: number, frame = mullion) {
  const w = width / cols, h = (high - low) / rows;
  for (let j = 0; j < cols; j++) {
    const u = x - width / 2 + w * j;
    for (let i = 0; i < rows; i++) {
      f('glass', blueGlass[(j + i * 3) % 4], u + w / 2, low + h * (i + 0.5), z - 0.05, w, h, 0);
    }
  }
  // Uprights and transoms span multiple panels.
  for (let j = 0; j <= cols; j++) f('paint', frame, x + width * (j / cols - 0.5), (low + high) / 2, z - 0.11, 0.095, high - low, 0.21);
  for (let i = 0; i <= rows; i++) f('paint', frame, x, low + h * i, z - 0.14, width + 0.1, 0.1, 0.15);
}

function entrance(f: Wall, u: number, v: number, level: number, bays: number) {
  const w = bays * 2.23;
  f('paint', mullion, u, level + 1.7, v, w + 0.33, 3.62, 0.26);
  for (let i = 0; i < bays; i++) {
    const centre = u + (i + 0.5 - bays / 2) * 2.23;
    for (const s of [-1, 1]) {
      f('glass', pane, centre + s * 0.53, level + 1.44, v - 0.15, 0.94, 2.44, 0.09);
      f('steel', aluminium, centre + s * 0.14, level + 1.38, v - 0.26, 0.05, 0.84, 0.15);
    }
    f('glass', 0x5f909b, centre, level + 3.03, v - 0.16, 2.07, 0.54, 0.1);
    f('lamp', cream, centre, level + 3.6, v - 0.8, 1.11, 0.056, 0.17);
  }
  f('paint', 0x6b747b, u, level + 3.73, v - 0.86, w + 1.15, 0.18, 2.21);
}

// Gateway Academic Center. The origin is in the gap over 6th Street.
// Neither the skybridge nor its soffit is part of the pedestrian collision rings.
const gatewaySouth: P2[] = [[-55, -2.9], [-28.5, -2.9], [-28.5, -21.7], [-7.6, -21.7], [-7.6, 11.9], [-55, 11.9]];
const gianforte = rect(23.2, 30.5, 19.2, -5.2);
// Three brick storeys line Hudson Street. The fourth floor steps back under a
// dark roof. The two inner corners are masonry too, with individual window bays.
function gatewayFront(b: Building, x: number, z: number, width: number, angle: number, bays: number, showHall = false) {
  const f = b.wall(x, z, angle), span = (width - 1.54) / bays, pitch = 4.78;
  const terracotta = 0xba765d, sandstone = 0xb3826e, frame = 0x2d3137, recessed = 0x684538;
  f('stone', 0x837c78, 0, -1.43, -0.12, width, 2.63, 0.3);
  for (const [y, h, depth] of [[-0.09, 0.19, 0.4], [9.03, 0.24, 0.3], [13.98, 0.22, 0.44], [14.29, 0.32, 0.59]]) {
    f(y > 14 ? 'paint' : 'stone', y > 14 ? 0x625d5a : sandstone, 0, y, -depth / 2, width + depth, h, depth + 0.05);
  }
  for (const side of [-1, 1]) {
    f('brick', terracotta, side * (width / 2 - 0.39), 6.81, -0.16, 0.72, 13.64, 0.39);
    f('paint', 0x393637, side * (width / 2 - 0.17), 6.87, -0.39, 0.13, 13.9, 0.14);
  }
  for (let j = 0; j < bays; j++) {
    const u = (j + 0.5 - bays / 2) * span, w = Math.min(2.51, span * 0.64), r = w * 0.5;
    const y = 12.09;
    // Round-headed upper windows with closely spaced brick voussoirs.
    const outline: P2[] = [[u + r, 9.55]];
    for (let k = 0; k <= 12; k++) outline.push([u + r * cos(k * pi / 12), y + r * sin(k * pi / 12)]);
    outline.push([u - r, 9.55]);
    panel(b, 'glass', 0x345566, outline, -0.14, 0.12, x, z, angle);
    arch(f, 'brick', terracotta, u, y, -0.09, r + 0.22, r + 0.22, 0.41, 11);
    arch(f, 'paint', frame, u, y, -0.18, r, r, 0.11, 11);
    b.detail('arch', u, y + (r + 0.19) * 0.52, -0.297, w + 0.71, (r + 0.19) * 1.19, x, z, angle);
    for (const s of [-1, 1]) {
      f('paint', frame, u + r * s, 10.83, -0.185, 0.105, 2.67, 0.18);
      f('brick', terracotta, u + (r + 0.24) * s, 10.85, -0.07, 0.36, 2.63, 0.26);
    }
    f('paint', frame, u, (9.51 + y + r) / 2, -0.22, 0.106, y + r - 9.51, 0.16);
    f('paint', frame, u, y, -0.23, w, 0.112, 0.19);
    f('stone', sandstone, u, 9.46, -0.19, w + 0.49, 0.194, 0.49);
    if (showHall && j > 0 && j < bays - 1) continue;
    for (let i = 0; i < 2; i++) {
      const low = 0.39 + i * pitch;
      f('paint', recessed, u, low + 1.64, -0.072, w + 0.43, 3.63, 0.2);
      glazing(f, u, -0.23, w, low, low + 3.29, 2, 1, frame);
      f('paint', frame, u, low + 2.48, -0.34, w, 0.12, 0.23);
      if ((j + i) % 3 !== 0) b.detail('sash', u, low + 1.62, -0.302, w - 0.09, 3.23, x, z, angle);
      f('stone', sandstone, u, low - 0.12, -0.24, w + 0.64, 0.19, 0.48);
    }
  }
  if (showHall) {
    const w = span * (bays - 2) - 0.75;
    f('paint', 0x6f6151, 0, 4.42, -0.14, w, 1.45, 0.29);
    for (let i = 0; i < 2; i++) {
      const y = 0.39 + i * pitch;
      glazing(f, 0, -0.28, w, y, y + 3.32, 8, 1, frame);
      f('paint', frame, 0, y + 2.51, -0.45, w, 0.11, 0.19);
    }
    for (let j = -2; j <= 2; j++) f('paint', frame, j * w / 4, 4.45, -0.4, 0.14, 8.12, 0.26);
  }
}

// Along 6th Street the window heads are flat. The paired doorways face
// each other directly under the bridge, midway along its short dimension.
function sixthStreet(b: Building, side: number, start: number, depth: number) {
  const x = 7.6 * side, angle = -side * pi / 2, face = b.wall(x, 0, angle);
  const iron = 0x343336, brick = 0xb5745b, sill = 0xaf7f65;
  const end = start + depth, middle = -side * (start + end) / 2;
  face('stone', 0x8e8880, middle, -1.83, -0.1, depth, 3.45, 0.32);
  for (const [y, h, d] of [[-0.03, 0.18, 0.38], [9.04, 0.24, 0.32], [13.98, 0.22, 0.44], [14.29, 0.32, 0.59]]) {
    face(y > 14 ? 'paint' : 'stone', y > 14 ? 0x625d5a : sill, middle, y, -d / 2, depth + d, h, d + 0.05);
  }
  for (const [from, to, n] of [[start + 0.61, -3.01, 4], [3.01, end - 0.5, 2]]) {
    const pitch = (to - from) / n;
    for (let j = 0; j < n; j++) {
      const z = from + (j + 0.5) * pitch, u = -side * z, w = pitch * 0.65;
      for (const [low, high] of [[0.39, 3.74], [5.15, 8.43], [9.59, 13.15]]) {
        face('brick', brick, u, high + 0.16, -0.11, w + 0.44, 0.31, 0.32);
        face('paint', 0x644536, u, (low + high) / 2, -0.085, w + 0.34, high - low + 0.28, 0.21);
        glazing(face, u, -0.2, w, low, high, 3, 1, iron);
        face('paint', iron, u, high - 0.67, -0.35, w, 0.078, 0.15);
        face('stone', sill, u, low - 0.13, -0.21, w + 0.58, 0.19, 0.46);
        if (j % 2 || low > 5) b.detail('sash', u, (low + high) / 2, -0.27, w, high - low, x, 0, angle);
      }
    }
  }
  const base = side === 1 ? 0.02 : -0.06;
  face('paint', iron, 0, 2.08, -0.31, 5.68, 4.46, 0.49);
  glazing(face, 0, -0.6, 4.75, base + 0.06, 3.13, 4, 1, iron);
  face('paint', iron, 0, 2.69, -0.76, 4.83, 0.11, 0.15);
  face('paint', 0x292625, 0, 3.72, -0.68, 5.81, 1.07, 0.73);
  b.detail(side > 0 ? 'gianforte' : 'south', 0, 3.73, -1.066, 3.69, 0.92, x, 0, angle);
  for (const s of [-1, 1]) {
    face('brick', brick, s * 2.91, 1.89, -0.25, 0.47, 4.85, 0.68);
    face('paint', iron, s * 2.54, 1.6, -0.71, 0.33, 3.38, 0.61);
    face('paint', aluminium, s * 0.15, 1.23, -0.87, 0.046, 1.04, 0.14);
    face('paint', aluminium, s * 0.61, 0.182, -0.72, 1.14, 0.22, 0.12);
    face('lamp', cream, s * 1.18, 3.154, -0.91, 1.16, 0.045, 0.11);
  }
  b.detail('roundel', 3.39, 1.72, -0.42, 0.44, 0.44, x, 0, angle);
}

// Beds inside the corner at Hudson, leaving the full guided path clear.
function gatewayGarden(b: Building, side: number, centre: number, front: number, width: number) {
  const y = side > 0 ? -1.06 : -1, depth = side > 0 ? 2.98 : 2.34;
  const f = b.wall(centre, front);
  f('stone', 0xb5aea6, 0, y - 0.47, -depth / 2, width, 0.9, depth);
  f('paint', 0x4e482b, 0, y, -depth / 2, width - 0.28, 0.07, depth - 0.27);
  gardenRail(b, centre, y, front - depth + 0.1, width, 0.64);
  for (const s of [-1, 1]) gardenRail(b, centre + s * width / 2, y, front - depth / 2, depth - 0.18, 0.64, pi / 2);
  const n = Math.floor(width / 0.88);
  for (let i = 0; i < n; i++) {
    const x = centre + (i - (n - 1) / 2) * 0.87;
    shrub(b, x, y, front - 0.87, 1.16, 0.74 + sin(4 * i) * 0.09, i);
    for (const a of [0, pi / 2]) b.detail('tuft', 0, y + 0.26, 0, 0.85, 0.62, x, front - depth + 0.54, a + i);
  }
  for (const s of [-1, 1]) sapling(b, centre + 0.33 * width * s, y, front - depth * 0.62, 1.29 + 0.14 * s, 7 + s);
}

function gateway() {
  const b = new Building(), f = b.wall(), brick = 0xb4755d, zinc = 0x5f6865;
  for (const base of [gatewaySouth, gianforte]) {
    b.part('brick', prism(base, -4, 14.26, brick));
    b.part('stone', prism(base, 14.26, 14.48, 0x8b7766));
  }
  for (const side of [-1, 1]) {
    const north = side > 0, centre = north ? 19.2 : -18.05, span = north ? 23.2 : 20.9;
    const outer = north ? -20.45 : -21.7, depth = north ? 30.5 : 33.6, z = outer + depth / 2;
    gatewayFront(b, centre, outer, span, 0, 5, true);
    sixthStreet(b, side, outer, depth);
    gatewayGarden(b, side, centre, outer, span - 0.96);
    lantern(b, 6.83 * side, -12.07, -0.67, 4.65);
    f('paint', 0x882333, 6.34 * side, 2.27, -12.07, 0.77, 1.62, 0.032);
    f('paint', black, 6.34 * side, 3.1, -12.07, 1.05, 0.045, 0.061);
    word(f, 'STEVENS', 6.34 * side, 2.54, -12.105, 0.095, false, 0xffeada);
    const outerWall = centre + span / 2 * side;
    gatewayFront(b, outerWall, north ? z : outer + 9.39, north ? depth : 18.78, side * pi / 2, north ? 7 : 4);
    const top = b.wall(centre, z);
    top('paint', 0x484c53, 0, 15.91, 0.84, span - 3.89, 3.07, depth - 6.56);
    top('paint', zinc, 0, 17.49, 0.84, span - 3.39, 0.22, depth - 6.1);
    for (const s of [-1, 1]) {
      const face = b.wall(centre, z + 0.84 + (depth - 6.56) / 2 * s, s === -1 ? 0 : pi);
      for (let j = -2; j <= 2; j++) {
        const u = j * (span - 4.59) / 5;
        glazing(face, u, -0.18, 2.06, 14.75, 16.88, 2, 1, 0x9d9c8b);
        face('paint', 0x638477, u, 17.09, -0.3, 2.51, 0.18, 0.85);
      }
    }
    const back = b.wall(centre, outer + depth, pi);
    for (let j = 0; j < 3; j++) glazing(back, 0, -0.15, span - 3.2, 1.19 + j * 4.5, 4.26 + j * 4.5, 10, 2);
  }
  // The southern wing turns behind Carnegie Laboratory.
  f('paint', zinc, -40.49, 16.02, 4.29, 24.18, 3.23, 10.8);
  for (const z of [-3, 12]) for (let j = 0; j < 3; j++) {
    const y = 1.41 + j * 4.5;
    glazing(b.wall(-41.75, z, z < 0 ? 0 : pi), 0, -0.12, 23.7, y, y + 2.91, 12, 2);
  }
  // Twelve facets follow the shallow bow of the glazing. The projecting
  // fins and transoms use the same points so their edges stay on the glass.
  const span = 15.32, steel = 0x343a40, skin: number[] = [];
  const edgeAt = (i: number) => 2.04 + 0.52 * (1 - (i / 6) ** 2);
  const heightAt = (i: number) => 5.58 - 0.62 * (i / 6) ** 2;
  for (let i = -6; i < 6; i++) {
    const x = i * span / 12, end = (i + 1) * span / 12, d = edgeAt(i), e = edgeAt(i + 1);
    const low = heightAt(i), high = heightAt(i + 1), depth = (d + e) / 2;
    const pitch = Math.atan2(high - low, end - x), turn = Math.atan2(e - d, end - x);
    const center = (x + end) / 2, width = Math.hypot(end - x, e - d);
    f('paint', 0x766f68, center, (low + high) / 2 + 0.28, 0, Math.hypot(end - x, high - low) + 0.012, 0.56, 2 * depth - 0.1, pitch);
    f('paint', steel, x, low, 0, 0.031, 0.042, 2 * d - 0.21);
    if (i % 2 === 0) for (const s of [-1, 1]) f('lamp', cream, center, (low + high) / 2 - 0.034, s * 1.49, 0.19, 0.075, 0.19);
    for (const side of [-1, 1]) {
      const strip = b.wall(center, side * depth, side * turn);
      // Close the wedge between the arched soffit and the level glass sill.
      const half = width / 2 + 0.004;
      panel(b, 'paint', steel, [[-half, low], [half, high], [half, 6.06], [-half, 6.06]],
        -0.07, 0.14, center, side * depth, side * turn);
      for (const [y, h] of [[6.09, 0.21], [6.7, 0.072], [7.39, 0.062], [9.39, 0.075], [10.45, 0.61],
        [11.54, 0.08], [13.98, 0.08], [15.01, 0.13]]) {
        strip('paint', h > 0.4 ? 0x6e7478 : steel, 0, y, 0, width + 0.018, h, 0.128);
      }
      const a = [x, 6.1, side * d], c = [end, 15, side * e];
      const top = [x, 15, side * d], bottom = [end, 6.1, side * e];
      if (side < 0) skin.push(...a, ...top, ...c, ...a, ...c, ...bottom);
      else skin.push(...a, ...bottom, ...c, ...a, ...c, ...top);
    }
  }
  for (const [y, h] of [[5.89, 0.4], [10.45, 0.28], [14.92, 0.22]]) {
    f('paint', zinc, 0, y, 0, span, h, 4.03);
  }
  for (const a of [0, pi]) {
    const w = b.wall(0, 0, a);
    for (let i = -6; i <= 6; i++) {
      const u = i * span / 12, d = -edgeAt(i);
      w('paint', steel, u, 10.43, d, 0.095, 9.21, 0.19);
      if (i % 3 === 0 && Math.abs(i) < 6) for (const s of [-1, 1]) {
        w('paint', 0xd3cfbf, u + s * 0.087, 10.56, d - 0.155, 0.079, 8.87, 0.36);
      }
    }
    for (const y of [6.22, 10.69]) {
      w('paint', aluminium, 0, y + 1.07, -1.64, span, 0.069, 0.1);
      for (let i = -4; i <= 4; i++) w('paint', aluminium, i * 1.86, y + 0.48, -1.64, 0.052, 1.19, 0.05);
      w('lamp', cream, 0, y + 3.95, -0.65, 13.9, 0.057, 0.09);
    }
  }
  b.part('paint', dye(rod(0.853, 0.853, 0.082, 0, 0, 0, 32).rotateX(pi / 2).translate(0, 7.02, -2.96), 0x807870));
  b.detail('roundel', 0, 7.02, -2.98, 1.75, 1.75);
  const group = b.build();
  const sheet = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(skin), 3));
  sheet.computeVertexNormals();
  group.add(new Mesh(sheet, new MeshStandardMaterial({
    color: 0x789eb9, roughness: 0.13, metalness: 0.24, transparent: true, opacity: 0.62, depthWrite: false,
  })));
  return group;
}

// River Terrace, east side. The lecture halls flare out over the sidewalk.
// The building stands on a slope. The glazed return is lower by the river.
const babbioBody: P2[] = [[-29.2, -20.2], [23, -20.2], [25, -18.8], [27.6, -14], [29, -5], [29, 3.5],
  [26.3, 3.5], [26.3, 8.6], [24, 8.6], [19, 11.3], [17.5, 8.5], [15.2, 8.5], [16, 11.1], [13.5, 11.7],
  [11.7, 20.1], [-6.8, 16.3], [-6.8, 8], [-29.2, 8]];
const babbioStairs = [8.5, -27, -23.8, -20.1, 2.75, 3.97, 7] as const;
function babbio() {
  const b = new Building(), f = b.wall(0, -20.2), buff = 0xd3af8e, band = 0xe8d9c6;
  b.part('stone', prism(babbioBody, -9.5, 30.25, buff));
  b.part('paint', prism(babbioBody, 30.25, 30.57, mullion));
  // The roof projects out over a tall, paired band of windows.
  f('paint', 0xd4d4ce, -2.1, 30.74, 14.2, 59.3, 0.39, 33);
  f('paint', aluminium, -2.1, 30.91, -2.26, 59.5, 0.2, 0.19);
  for (let i = -8; i <= 8; i++) f('paint', 0x8d8a85, i * 3.45 - 2.1, 30.53, -1.18, 0.037, 0.052, 2.25);
  f('paint', 0x968c85, -2.1, 30.53, -1.77, 59.3, 0.054, 0.034);
  for (let i = 0; i < 15; i++) {
    const x = (i - 7) * 3.45 - 3;
    glazing(f, x, -0.12, 2.56, 22.73, 30.18, 2, 6, aluminium);
    f('paint', mullion, x, 22.65, -0.48, 0.13, 0.15, 0.91);
    f('paint', mullion, x, 22.82, -0.95, 0.41, 0.35, 0.43, 0.17);
    f('lamp', cream, x, 23.01, -0.97, 0.33, 0.025, 0.21, 0.17);
    for (let j = 0; j < 4; j++) {
      if (j < 3 && x > -6.8) continue;
      const y = 6.67 + 4.38 * j;
      f('paint', aluminium, x, y, -0.18, 1.89, 1.93, 0.41);
      f('glass', blueGlass[(i + j) % 4], x, y, -0.41, 1.62, 1.65, 0.13);
      f('stone', band, x, y - 0.92, -0.49, 2.04, 0.11, 0.37);
    }
  }
  for (let i = 0; i < 5; i++) f('stone', band, -3, 4.82 + 4.4 * i, -0.13, 52.3, 0.41, 0.28);
  for (const a of [pi, -pi / 2]) {
    const side = a === pi ? b.wall(-18, 8, pi) : b.wall(-29.2, -6.1, a);
    const w = a === pi ? 22.3 : 28.2;
    for (let i = 0; i < 6; i++) {
      side('stone', band, 0, -4 + i * 4.4, -0.11, w, 0.36, 0.34);
      for (let j = -2; j <= 2; j++) {
        side('glass', blueGlass[(i + j + 4) % 4], j * 3.67, -1.92 + i * 4.4, -0.13, 1.9, 1.81, 0.21);
        side('stone', band, j * 3.67, -2.86 + i * 4.4, -0.2, 2.14, 0.15, 0.4);
      }
    }
    glazing(side, 0, -0.12, w - 1.5, 22.8, 30.3, 12, 5, aluminium);
  }
  // The three projecting lecture rooms have different cants. Set the panel
  // joints back from the cladding so the horizontal seams follow every fold.
  glazing(f, 9.55, -0.52, 26.8, 3.92, 17.83, 16, 5, aluminium);
  for (const [x, drift, high] of [[6.72, -1.16, 17.82], [13.48, 0.1, 18.61], [19.98, 1.03, 17.39]]) {
    const slice = (t: number, inset = 0) => {
      const u = x + drift * t, z = -23.62 - 2.77 * t + inset, r = 2.34 + 1.03 * t - inset;
      return [[u - r, -20.84], [u - r, z + 0.94], [u - r * 0.56, z + 0.13], [u + r * 0.56, z],
        [u + r, z + 0.86], [u + r, -20.84]] as P2[];
    };
    const base = 7.92, h = high - base;
    b.part('paint', prism(slice(0, 0.05), base, high, 0x50565d, slice(1, 0.05)));
    for (let i = 0; i < 4; i++) {
      const low = i / 4 + 0.0021, top = (i + 1) / 4 - 0.0021;
      b.part('steel', prism(slice(low), base + h * low, base + h * top,
        i % 2 ? 0xd1d3d6 : 0xdadce0, slice(top)));
    }
    for (const s of [-1, 1]) {
      const joint = (t: number) => {
        const [, , [u, z], [v, w]] = slice(t), k = 0.5 + s / 6;
        return rect(0.034, 0.046, u + k * (v - u), z + k * (w - z) - 0.013);
      };
      b.part('paint', prism(joint(0), base, high, 0x8b949b, joint(1)));
    }
    f('steel', aluminium, x, 5.91, -2.07, 0.73, 4.1, 0.83);
  }
  // Full-height stone fins cast shadows between the metal volumes and lobby.
  for (const x of [-3.87, 22.83]) f('stone', buff, x, 10.85, -1.89, 0.97, 13.9, 4.54);
  for (const x of [2.29, 10.16, 17.05]) {
    const foot = rect(0.54, 3.04, x, -22.45), head = rect(0.31, 1.16, x, -21.44);
    b.part('stone', prism(foot, 3.95, 17.74, 0xc99c75, head));
  }
  f('stone', band, 9.2, 17.98, -1.33, 27.99, 0.46, 3.66);
  entrance(f, 0.67, -0.82, 3.98, 2);
  // The faceted glass wall wraps the corner towards the hillside.
  for (let i = 2; i < 15; i++) {
    const [x, z] = babbioBody[i], [u, v] = babbioBody[i + 1], d = Math.hypot(u - x, v - z);
    if (d < 1.8) continue;
    const wall = b.wall((x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x));
    glazing(wall, 0, -0.15, d, -1.8, 29.96, Math.ceil(d / 2.45), 11, 0x859ca1);
  }
  const terrace = b.wall(2.45, 18.2, pi + 0.204);
  entrance(terrace, 0, -0.34, -2.42, 2);
  terrace('stone', band, 0, -3.75, -0.92, 6.4, 2.62, 2.06);
  for (let i = 0; i < 7; i++) terrace('stone', band, 0, -3.41 - i * 0.18, -2.18 - i * 0.37, 4.8, 1.68, 0.38);
  for (const x of [-16.3, 14.2]) {
    const w = x < 0 ? 23.9 : 19.7;
    f('stone', buff, x, 1.22, -3.43, w, 5.4, 6.84);
    f('stone', band, x, 3.94, -3.43, w + 0.1, 0.13, 6.96);
    for (let j = -4; j <= 4; j++) {
      b.part('grass', dye(new IcosahedronGeometry(0.96, 0).scale(1.6, 0.74, 1.04)
        .translate(x + j * 1.96, 4.32, -25.3), j % 2 ? 0x4d6323 : 0x53682b));
    }
    for (let j = 0; j < 7; j++) b.part('paint', dye(rod(1.54, 1.54, 0.17, x * 0.57, 4 + j * 0.21, -24.86, 16), aluminium));
  }
  steps(b, ...babbioStairs, 0xa99c8c, true);
  return b.build();
}

// The two offset runs of ribbon windows on Burchard face Babbio across River Terrace.
function burchard() {
  const b = new Building(), brick = 0xa05341, sill = 0xcac1ae;
  const centre = b.wall(), f = b.wall(0, -13);
  centre('brick', brick, 0, 10.8, 1, 48.5, 27.3, 24.4);
  centre('paint', mullion, 0, 24.4, 0.45, 48.9, 0.36, 26.3);
  centre('brick', brick, 0, 25.81, 3, 35.4, 2.75, 9);
  for (const x of [-14, 0, 14]) centre('paint', aluminium, x, 27.39, 3, 3.8, 0.64, 5);
  for (const [u, z, w] of [[-9.4, 1.55, 28.7], [14.35, -0.42, 18.3]]) {
    f('brick', brick, u, 12.2, z + 0.93, w + 0.59, 24.9, 2.58);
    f('stone', sill, u, 24.55, z, w + 1, 0.28, 1.8);
    for (let i = 0; i < 5; i++) {
      const y = 4.17 + i * 3.98;
      f('stone', sill, u, y + 1.01, z - 0.44, w, 2.04, 0.65);
      for (let j = 0; j < w; j += 3.46) f('paint', 0xa29885, u - w / 2 + j, y + 1, z - 0.77, 0.043, 1.91, 0.043);
      glazing(f, u, z - 0.4, w, y + 2, y + 3.99, Math.round(w / 1.51), 1);
      for (let j = 2.22; j < w; j += 6.24) f('paint', 0x837e76, u - w / 2 + j, y + 2.28, z - 0.71, 0.8, 0.5, 0.47);
    }
    glazing(f, u, z - 0.54, w - 0.8, -0.9, 4.16, 11, 2);
    f('paint', aluminium, u, 4.18, z - 0.92, w + 0.72, 0.24, 1.73);
  }
  // The one-storey brick return is the sign wall and bicycle parking area.
  f('brick', brick, -12.43, 1.15, -0.11, 22.6, 5.47, 2.85);
  f('paint', 0x676862, -12.43, 3.97, -0.11, 22.96, 0.22, 3.09);
  b.detail('burchard', -7.94, 2.74, -14.58, 6.12, 1.19);
  entrance(f, 9.48, -1.45, 0.13, 2);
  for (let i = 0; i < 6; i++) {
    const hoop = b.wall(-14 + 1.29 * i, -15.56, pi / 2);
    for (const u of [-0.42, 0.42]) hoop('steel', black, u, 0.05, 0, 0.062, 1.56, 0.062);
    arch(hoop, 'steel', black, 0, 0.81, 0, 0.42, 0.23, 0.062, 5);
  }
  for (const k of [-1, 1]) {
    const end = b.wall(k * 24.25, 0, k * pi / 2);
    glazing(end, 1.41, -0.09, 3.3, 1.2, 24.13, 2, 12);
    for (let i = 0; i < 6; i++) end('brick', 0x78382d, 0, i * 4, -0.042, 25, 0.14, 0.08);
  }
  const back = b.wall(0, 13.23, pi);
  for (let j = 0; j < 6; j++) for (let i = -2; i <= 2; i++) {
    glazing(back, i * 8.62, -0.11, 6.71, 1.12 + 4 * j, 3.36 + 4 * j, 4, 1);
  }
  return b.build();
}

// Walker Gymnasium. A rectangular entrance and terrace cut across the oval.
// The foot of the stair is 3.1 m below the centre of the rising site.
const gymBase = -1.84;
const gymAxis = -0.5;
const walkerSteps = [7.5, -26.7, -22.5, -14.05, -1.41, 0.5, 11] as const;
function oval(rx: number, rz: number, n: number): P2[] {
  return Array.from({ length: n }, (_, i) => [rx * sin(i * 2 * pi / n), -rz * cos(i * 2 * pi / n)]);
}
const track = oval(18.18, 14.11, 48);
const trackDoors = [
  gymApproach(5.52, 13.42, pi - 0.24, 2.62, 7, 0.239),
  gymApproach(18.08, -1.58, pi / 2 - 0.132, 0.41, 2, 0.328),
];

// The mapped beds curve away from the stair and wrap around the oval.
// Heights here are relative to the entrance base on the sloping site.
const gymBeds: P2[][] = [
  [[3.53, -22.72], [3.55, -26.94], [7.05, -27.08], [10.6, -26.44], [13.9, -24.2], [16.3, -21.12],
    [18.13, -6.96], [15.58, -9.11], [11.14, -12.54], [10.99, -22.72]],
  [[-4.65, -22.72], [-11.68, -22.72], [-11.88, -13.25], [-16.8, -6], [-19.05, 3.46], [-17.4, 8.31],
    [-20.02, 8.59], [-12.83, -28.42], [-8.53, -27.32], [-4.67, -26.46]],
];
const gymTrees = [[10.12, -0.862, -24.38, 1.21], [14.79, -0.046, -12.76, 1.15],
  [-10.73, -1.09, -25.63, 1.11], [-13.5, 4.16, 18.9, 1.04], [11.96, 2.38, 20.16, 1.16]];
function gymPlanting(b: Building) {
  gymTrees.forEach(([x, y, z, k], i) => shadeTree(b, x, y, z, k, 4 + i * 2));
  const violet = [0x8265b9, 0x88619e, 0xc2b8db, 0x574684, 0xaaa0e3];
  for (const s of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const x = gymAxis + s * (4.7 + 0.84 * j), z = -23.28 - 0.22 * cos(j * 2.41);
      const y = -1.27 + 0.067 * j + 0.05 * s;
      shrub(b, x, y, z, 1.55 + 0.17 * sin(j * 0.65), 1.15 + 0.22 * cos(j * 1.56), j + 52);
      for (let k = 0; k < 3; k++) {
        const t = 3 * j + k, u = x + s * (k - 1) * 0.302, v = -24.68 + 0.41 * cos(t * 0.74);
        const h = y - 0.135 + 0.051 * cos(t);
        b.detail('tuft', 0, h + 0.272, 0, 0.699, 0.57, u, v, t);
        b.bud(u, h + 0.21, v, 0.266, 0.217, t, 0x59632a);
        for (let l = 0; l < 3; l++) {
          const a = l * 2.1 + t;
          b.bud(u + 0.095 * sin(a), h + 0.381 + 0.067 * cos(a), v + 0.12 * cos(a), 0.073, 0.061, a,
            violet[(t + l) % violet.length]);
        }
      }
    }
    for (let j = 0; j < 9; j++) {
      const z = -21.9 + j * 1.27, u = s * (12.51 + j * 0.21);
      shrub(b, u, -0.81 + j * 0.094, z, 1.93, 1.35 + 0.57 * sin(j * 1.902), 73 + j);
    }
  }
  // Shrubs beside the north entry stay behind the line of the through path.
  for (let i = 0; i < 13; i++) {
    const x = 3.1 - i * 1.28, z = 14.82 * Math.sqrt(1 - (x / 19.08) ** 2);
    shrub(b, x, Math.min(3.81, 3.03 - 0.111 * x), z, 1.42, 0.89 + 0.143 * cos(i), 89 + i);
  }
  const sign = b.wall(8.41, 13.41, pi - 0.32);
  for (const u of [-0.67, 0.67]) sign('paint', black, u, 2.8, 0, 0.052, 1.69, 0.05);
  sign('paint', 0x27282c, 0, 3.22, 0, 1.47, 0.85, 0.13);
  sign('paint', 0x872739, 0, 3.21, -0.076, 1.33, 0.64, 0.03);
  word(sign, 'WALKER', 0, 3.33, -0.095, 0.148, false, cream);
  word(sign, 'GYMNASIUM', 0, 3.084, -0.095, 0.126, false, cream);
}

function walkerCourt() {
  const court = stairCourt(...walkerSteps, 8.16, -29.5, 0xaa9986, 0xb28a69, gymBase, gymAxis);
  // The brick parapet edges the terrace. Its two wings are open to walkers.
  const [, , top, door, , , count] = walkerSteps;
  const terrace = rect(21.5, door - top, gymAxis, (top + door) / 2).flat();
  court.slabs[count].p = terrace;
  court.own.push(terrace);
  for (const { bearing, treads } of trackDoors) {
    const f = { x: 0, z: 0, dx: cos(bearing), dz: sin(bearing) };
    for (const { ring, y } of treads) {
      const p = ring.flat();
      court.own.push(p);
      court.slabs.push({ p, f, kind: 1, rgb: 0xb9ac97, up: 0, clear: true,
        share: [1, 1, 1, 1], level: Array(4).fill(y + gymBase), under: 0.1 });
    }
  }
  for (const bed of gymBeds) {
    const p = bed.flat();
    court.own.push(p);
    court.slabs.push({ p, f: { x: 0, z: 0, dx: 1, dz: 0 }, kind: 3.125, rgb: 0x594535, up: 0.067, clear: true });
  }
  return court;
}

function walkerGym() {
  const b = new Building(), brick = 0x714039, terra = 0x955744, frame = 0x344947, stone = 0xe3c6a3;
  gymPlanting(b);
  b.part('brick', prism(track, -5.2, 10.92, brick));
  b.part('copper', prism(oval(19.15, 15.08, 48), 10.92, 11.18, frame));
  b.part('slate', prism(oval(19.19, 15.11, 48), 11.17, 13.61, 0x676463, oval(11.1, 7.05, 48)));
  b.part('slate', prism(oval(11.1, 7.05, 48), 13.61, 14.38, slate, oval(0.9, 0.55, 48)));
  for (let i = 0; i < track.length; i++) {
    const [x, z] = track[i], [u, v] = track[(i + 1) % track.length];
    if (z + v < -20 && Math.abs(x + u) < 20.1) continue;
    const len = Math.hypot(x - u, z - v), g = b.wall((x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x));
    g('brick', terra, 0, 8.2, -0.08, len + 0.1, 0.15, 0.23);
    g('brick', 0x643e34, 0, 1.64, -0.053, len + 0.12, 0.19, 0.16);
    g('paint', frame, len / 2, 10.68, -0.42, 0.13, 0.42, 0.94);
    if (i % 2) {
      glazing(g, 0, -0.13, len * 0.86, 8.33, 10.48, 3, 2, frame);
      if (i !== 11) {
        // The basement emerges above the western path and disappears uphill.
        const sill = i < 16 ? 2.16 : 3.34;
        glazing(g, 0, -0.14, 1.1, sill - 2.58, sill, 2, 4, frame);
        g('brick', terra, 0, sill + 0.137, -0.123, 1.49, 0.241, 0.346);
        g('stone', 0xb39480, 0, sill + 0.269, -0.18, 1.52, 0.074, 0.373);
      }
      if (i % 8 === 1) g('paint', 0x4f443a, len * 0.48, 5.9, -0.23, 0.112, 9.39, 0.097);
    } else {
      g('stone', stone, 0, 9.39, -0.13, len * 0.76, 1.67, 0.22);
      b.detail('urn', 0, 9.39, -0.265, len * 0.78, 1.72, (x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x));
    }
  }
  for (const door of trackDoors) gymEntry(b, door);
  const front = b.wall(gymAxis, -14.14);
  front('brick', brick, 0, 4.66, 2.76, 20.9, 17.86, 5.52);
  front('stone', stone, 0, 13.63, 2.76, 21.24, 0.18, 5.95);
  for (const [y, h, d] of [[11.4, 0.21, 0.42], [11.95, 0.28, 0.9], [12.14, 0.16, 0.97]]) {
    front('stone', stone, 0, y, -d / 3, 21.69, h, d);
  }
  for (let i = -20; i <= 20; i++) front('stone', stone, i * 0.517, 11.67, -0.36, 0.23, 0.32, 0.45);
  front('stone', stone, 0, 10, -0.12, 12.86, 1.2, 0.31);
  b.detail('walker', gymAxis, 10.02, -14.479, 11.02, 1.49);
  for (const s of [-1, 1]) {
    for (const x of [7.96, 9.83]) {
      front('stone', stone, x * s, 10, -0.29, 1.08, 1.26, 0.23);
      b.detail('urn', gymAxis + x * s, 10, -14.569, 1.06, 1.23);
    }
    glazing(front, 8.9 * s, -0.38, 0.81, 9.39, 10.6, 2, 3, frame);
    b.detail('frieze', gymAxis + 5.27 * s, 11.01, -14.495, 10.56, 0.79);
  }
  // Large half-round multi-light steel window and two brick arch rings.
  const r = 3.76, spring = 3.91;
  const opening: P2[] = [[-r, 2.95], [r, 2.95]];
  for (let k = 0; k <= 24; k++) opening.push([r * cos(k * pi / 24), spring + r * sin(k * pi / 24)]);
  panel(b, 'glass', 0x536979, opening, -14.38, 0.15, gymAxis);
  for (const [radius, width, rgb] of [[3.92, 0.27, terra], [4.31, 0.47, 0x9e5341], [4.62, 0.11, terra]]) {
    arch(front, 'brick', rgb, 0, spring, -0.32, radius, radius, width, 30);
  }
  for (let i = -9; i <= 9; i++) {
    const x = i * r / 10, h = Math.sqrt(r * r - x * x) + spring - 2.95;
    front('paint', frame, x, 2.95 + h / 2, -0.29, i % 3 ? 0.033 : 0.108, h, 0.094);
  }
  for (let j = 0; j < 8; j++) {
    const y = 3.4 + j * 0.54;
    front('paint', frame, 0, y, -0.31, 2 * Math.sqrt(r * r - Math.max(0, y - spring) ** 2), 0.048, 0.083);
  }
  for (const s of [-1, 1]) {
    for (const x of [4.01, 4.38, 5.96, 7.82, 10.14]) {
      if (x < 5) front('brick', terra, s * x, 2.3, -0.22, 0.41, 3.26, 0.38);
      else front('brick', brick, s * x, 5.66, -0.11, 0.83, 10.84, 0.41);
    }
    for (const x of [5.97, 8.62]) {
      for (const y of x > 6 ? [3.26, 6.41] : [2.81, 6.07, 8.33]) {
        glazing(front, x * s, -0.43, x > 6 ? 1.1 : 0.59, y - 0.79, y + 0.79, 2, 3, frame);
      }
    }
    front('paint', frame, s * 0.53, 1.69, -0.21, 1.02, 2.53, 0.34);
    glazing(front, s * 0.53, -0.4, 0.77, 0.84, 2.78, 1, 3, frame);
    b.part('lamp', dye(new IcosahedronGeometry(0.27, 1).translate(gymAxis + 2.8 * s, 2.9, -14.88), cream));
    front('paint', black, s * 2.8, 2.41, -0.74, 0.082, 0.67, 0.11);
    // Brick balustrade and short return walls to the upper terrace.
    front('brick', brick, s * 7.25, -1.48, -4.18, 7.04, 3.93, 8.36);
    front('brick', brick, s * 10.53, 0.976, -4.14, 0.37, 1.03, 8.11);
    front('brick', terra, s * 10.53, 1.48, -4.14, 0.442, 0.14, 8.11);
    for (const h of [0.64, 1.46]) front('brick', terra, s * 7.25, h, -8.13, 7.13, 0.24, 0.46);
    for (let k = 0; k < 17; k++) front('brick', brick, s * (3.93 + k * 0.41), 1.01, -8.13, 0.23, 0.82, 0.36);
    for (const x of [3.93, 7.23, 10.51]) front('brick', brick, x * s, 0.89, -8.14, 0.58, 1.54, 0.65);
  }
  front('stone', stone, 0, 2.98, -0.34, 2.65, 0.23, 0.56);
  steps(b, ...walkerSteps, 0xb7a290, 'masonry', 'brick', gymAxis);
  return b.build(0, 0, gymBase);
}

// The towers run diagonally to the street grid. The origin is the midpoint
// of their connecting lounge. There is no wall across the lawn below it.
const harries = rect(17.3, 51.6, -19.5, 15.5), southTower = rect(17.5, 38.5, 19.5, 7.75);
const commons: P2[] = [[24, -14.7], [37.9, -20.1], [52, -21.5], [55.7, -14.6], [61.7, 0.4],
  [39, 16.2], [41.2, 21.1], [19.3, 30.3], [18.7, 28.5], [24.2, 26.1], [24.3, 23.9],
  [28.3, 23.9], [27.6, -11.5], [24.1, -11.5]];
const towerGlass = [0x25534e, 0x336461, 0x436760, 0x234e50, 0x42796f, 0x1d413b];
const fins = 0x284640, panels = 0x37655b;
function residence(b: Building, north: boolean) {
  const x = north ? -19.5 : 19.5, depth = north ? 51.6 : 38.5, z = north ? 15.5 : 7.75;
  const width = north ? 17.3 : 17.5, floors = north ? 18 : 16;
  // Floor lines sit at slightly different elevations on the two sides of the hill.
  const podium = north ? 10.8 : 10.04, pitch = 3.12, height = podium + pitch * floors;
  const core = b.wall(x, z);
  core('paint', fins, 0, (height - 13) / 2, 0, width, height + 13, depth);
  core('paint', mullion, 0, height + 0.18, 0, width + 0.22, 0.37, depth + 0.41);
  core('paint', 0x84929a, 0, height + 1.48, 0, 11, 2.61, 17.3);
  for (const s of [-1, 1]) {
    const side = b.wall(x + s * width / 2, z, s * pi / 2);
    const n = north ? 23 : 17, w = depth / n;
    // Narrow strips of opaque spandrel and individually tinted operable panes.
    for (let col = 0; col < n; col++) {
      const u = (col + 0.5 - n / 2) * w;
      for (let i = 0; i < floors; i++) {
        const k = (i * 73 + col * 31 + s + n) % 19;
        const light = k === 0 || k === 8 || k === 17;
        const y = podium + (i + 0.53) * pitch;
        const slim = col % 4 === 1;
        side('glass', towerGlass[k % 6], u, y, -0.14, w, 2.86, 0);
        if (slim || light) side('paint', light ? 0x93a498 : 0x427460, u - w * 0.23, y + 0.16, -0.173, w * 0.47, 2.38, 0);
        if (!light && !slim && k % 3 === 1) side('paint', 0x132e2c, u - w * 0.21, y + 0.32, -0.178, w * 0.41, 1.41, 0);
      }
      side('paint', fins, u - w / 2, height / 2, -0.17, 0.092, height, 0.17);
      if (col % 4 === 1) side('paint', panels, u + w * 0.24, height / 2, -0.18, w * 0.49, height, 0.12);
    }
    for (let i = 0; i <= floors; i++) side('paint', fins, 0, podium + i * pitch, -0.2, depth + 0.1, 0.16, 0.12);
    glazing(side, 0, -0.1, depth, -7, podium, n, 5);
    if ((s < 0) === north) {
      for (let j = -2; j <= 2; j++) side('stone', 0xac9e8d, j * depth / 5, 1.64, -0.46, 0.57, 17.37, 0.7);
    }

    // The projecting glass stair enclosures have splayed end walls.
    const end = b.wall(x, z - s * depth / 2, s > 0 ? 0 : pi);
    const extension = s > 0 ? 5.21 : 2.36;
    glazing(end, 0, -0.11, width, -8.43, height, 5, floors + 3, fins);
    for (const j of [-1, 1]) {
      end('paint', panels, j * 5.19, height / 2, -0.27, 1.19, height, 0.18);
      end('paint', 0x172e37, j * 4.58, height / 2, -extension / 2, 0.55, height + 0.41, extension + 1.14);
    }
    const slant = (s > 0 ? 0.26 : -0.27) * (north ? 1 : -1);
    const endZ = z - s * depth / 2;
    const outline: P2[] = [[x - 4.58, endZ], [x + 4.58, endZ],
      [x + 4.58, endZ - s * extension + 4.58 * Math.tan(slant)], [x - 4.58, endZ - s * extension - 4.58 * Math.tan(slant)]];
    b.part('paint', prism(outline, -12, height + 0.76, panels));
    const faceZ = endZ - s * extension, turn = (s > 0 ? 0 : pi) + slant;
    const glass = b.wall(x, faceZ, turn);
    glazing(glass, 0, -0.14, 9.37, -8.7, podium, 8, 3, fins);
    glazing(glass, 0, -0.14, 9.37, podium, height + 0.69, 8, floors, 0x4f6872);
    for (let i = 0; i < floors; i++) {
      const y = podium + i * pitch;
      glass('paint', i % 4 ? 0x63818b : 0x9aabb0, 0, y, -0.29, 9.41, 0.67, 0.17);
      glass('paint', 0x35505c, 0, y + 1.12, -0.275, 9.35, 0.098, 0.13);
      if (i % 3 === 0 && i + 2 < floors) {
        for (const dx of [-2.335, 2.335]) b.detail('shades', dx, y + 1.5 * pitch, -0.307, 4.66, 3 * pitch, x, faceZ, turn);
      }
    }
    glass('paint', aluminium, 0, height + 0.79, -0.13, 9.62, 0.32, 0.52);
    if (!north && s > 0) {
      // Individual letters on the river side of South Tower, above a low rail.
      glass('paint', aluminium, 0, height + 1.07, -0.16, 12.7, 0.17, 0.25);
      for (const u of [-4, 0, 4]) glass('paint', mullion, u, height + 1.69, -0.15, 0.12, 1.59, 0.17);
      b.detail('stevens', 0, height + 1.98, -0.405, 13.4, 3.62, x, faceZ, turn);
    }
  }
}

// The lounge looks across a terrace at the height of the campus walk.
// The ground drops away on the river side, exposing a second, enclosed floor.
const terrace = 5.34, riverEdge = -10.25;
const plazaSteps = [0, 1, 2].map(i => ({ z: 25.3 + i * 0.52, y: terrace - i * 0.16 }));
const tablePositions = [[-6, 1.74], [0, 1.74], [6, 1.74], [-7, 14], [-7, 18]];
const courtPiers = [-5.9, 1.6, 9.1, 16.6, 24.1];
const courtBounds = [
  rect(21.76, 1.44, 0, riverEdge + 0.72), rect(0.12, 6.54, -5.68, 24.43), rect(0.12, 6.54, 5.68, 24.43),
  ...[-1, 1].flatMap(s => [rect(1.12, 12.64, s * 10.24, 13.5),
    ...courtPiers.map(z => rect(0.57, 0.57, s * 9.73, z))]),
  ...tablePositions.map(([x, z]) => rect(2.05, 2.05, x, z)),
];

function courtFloor() {
  const f = { x: 0, z: 0, dx: 0, dz: 1 };
  const slab = (x: number, w: number, a: number, b: number, y: number, top = y) => ({
    p: rect(w, b - a, x, (a + b) / 2).flat(), f, kind: 1, rgb: 0xc6beb1, up: 0, clear: true,
    share: [1, 1, 1, 1], level: [y, y, top, top],
  });
  const slabs = [
    slab(0, 21.8, riverEdge, 21.1, terrace),
    slab(0, 11.36, 21.1, 25.3, terrace),
    ...plazaSteps.map(({ z, y }) => slab(0, 11.36, z, z + 0.52, y)),
    slab(0, 11.36, 26.86, 27.7, terrace - 0.48),
    ...[-1, 1].map(s => slab(s * 8.29, 5.22, 21.1, 27.7, terrace, terrace - 0.48)),
    // Blend back onto the sloping, cross-campus walk at the head of the court.
    { ...slab(0, 21.8, 27.7, 33.18, terrace - 0.48), kind: 13.0625, rgb: 0xd0beae, share: [1, 1, 0, 0], up: 0.066 },
  ];
  return { x: 0, z: 0, own: [rect(21.8, 33.18 - riverEdge, 0, (33.18 + riverEdge) / 2).flat()], slabs, kerbs: [] };
}

function towerCourt(b: Building) {
  const f = b.wall(), steel = 0x888b86;
  const base = b.wall(0, riverEdge);
  base('brick', 0x824e3b, 0, -2.1, 17.93, 21.82, 14.48, 35.86);
  glazing(base, 0, -0.16, 20.6, -3.37, 3.56, 13, 2, fins);
  for (const x of [-9.96, -5.8, -1.66, 1.66, 5.8, 9.96]) {
    base('brick', 0x995a46, x, -0.21, -0.31, 0.74, 8.42, 0.76);
  }
  base('paint', 0x323936, 0, 4.01, -0.12, 21.81, 1.33, 0.73);
  base('stone', 0xbab3a7, 0, 4.99, -0.16, 21.84, 0.65, 0.43);
  base('paint', 0x473c29, 0, terrace + 0.07, 0.76, 21.78, 0.21, 1.38);
  for (let i = 0; i < 25; i++) shrub(b, (i - 12) * 0.84, terrace + 0.12, riverEdge + 0.72, 1.23, 0.79 + 0.1 * sin(i), i);
  gardenRail(b, 0, terrace, riverEdge + 0.13, 21.69, 1.12);
  for (const { y, z } of plazaSteps) f('stone', 0xc3bcae, 0, y - 0.13, z + 0.26, 11.36, 0.238, 0.52);
  for (const s of [-1, 1]) {
    const light = b.wall(s * 6.28, 25.47);
    light('paint', 0x918c7e, 0, 6.82, 0, 0.13, 4.04, 0.13);
    light('lamp', cream, 0, 9.58, 0, 0.104, 1.5, 0.104);
    const rail = b.wall(5.68 * s, 0, pi / 2);
    for (const z of [21.21, 23.4, 25.59, 27.67]) rail('steel', steel, z, terrace + 0.18, 0, 0.054, 1.41, 0.054);
    rail('steel', steel, 23.39, terrace + 0.9, 0, 4.46, 0.064, 0.064);
    rail('steel', steel, 26.65, terrace + 0.66, 0, 2.15, 0.064, 0.064, -0.228);
    sapling(b, s * 6.34, terrace, -9.41, 1.26, 3 + s);
    const face = b.wall(10.72 * s, 0, -s * pi / 2);
    face('brick', 0x934f37, -s * 8.2, 8.12, -0.06, 36.4, 5.55, 0.46);
    for (let j = 0; j < 5; j++) {
      const z = courtPiers[j], u = -s * z;
      b.part('stone', dye(rod(0.273, 0.273, 5.77, 9.73 * s, terrace - 0.3, z, 10), 0xd4cabc));
      if (j < 4) glazing(face, u - s * 3.75, -0.34, 5.6, terrace, 10.64, 5, 2, black);
    }
    // A sheltered door between the square brick piers.
    const u = -s * 12.85;
    entrance(face, u, -0.51, terrace - 0.14, 2);
    const lip = s > 0 ? -2.48 : -3.91;
    face('paint', 0x493d32, u, 9.17, lip, 5.58, 0.51, 0.16);
    word(face, s > 0 ? 'CLARK TOWER' : 'HARRIES TOWER', u, 9.17, lip - 0.102, 0.29, false, 0xffefcf);
    if (s < 0) {
      face('glass', 0x90b0ae, u, 8.96, -2.16, 15.12, 0.107, 3.41);
      for (let i = -3; i <= 3; i++) face('steel', steel, u + i * 2.44, 9.09, -2.12, 0.08, 0.18, 3.58);
    }
  }
  for (const [x, z] of tablePositions) {
    const table = b.wall(x, z, 0.7 * z);
    b.part('paint', dye(rod(0.59, 0.59, 0.066, x, terrace + 0.75, z, 12), 0x564c42));
    table('steel', steel, 0, terrace + 0.39, 0, 0.08, 0.77, 0.08);
    for (let j = 0; j < 4; j++) {
      const chair = b.wall(x, z, j * pi / 2 + z * 0.7);
      const tint = j % 2 ? 0x913d2f : 0x353b38;
      chair('paint', tint, 0, terrace + 0.46, -0.79, 0.415, 0.048, 0.39);
      chair('paint', tint, 0, terrace + 0.67, -0.99, 0.41, 0.45, 0.057);
      for (const leg of [-0.176, 0.176]) for (const v of [-0.94, -0.64]) {
        chair('steel', steel, leg, terrace + 0.22, v, 0.029, 0.46, 0.029);
      }
    }
  }
}

function universityCenter() {
  const b = new Building(), f = b.wall();
  residence(b, true);
  residence(b, false);
  towerCourt(b);
  // The cross-campus passage rises above the path between the two halls.
  f('paint', 0x895d45, 0, 12.24, 0, 21.9, 0.71, 9.53);
  for (let j = -12; j <= 12; j++) f('paint', 0x52382c, j * 0.856, 11.88, 0, 0.033, 0.025, 9.46);
  f('paint', fins, 0, 20.64, 0, 21.86, 0.45, 9.36);
  for (const a of [0, pi]) {
    const wall = b.wall(0, 0, a);
    glazing(wall, 0, -4.57, 21.9, 12.56, 20.51, 16, 4, 0x526873);
    for (const h of [13.83, 16.58, 19.72]) wall('paint', fins, 0, h, -4.822, 21.82, 0.109, 0.17);
    wall('paint', 0x895d44, 0, 12.52, -4.7, 21.91, 0.86, 0.32);
    for (let i = 0; i < 8; i++) wall('paint', 0x91a7ad, (i - 3.5) * 2.71, 16.65, -4.73,
      0.17, 7.76, 0.16, (i % 2 ? 1 : -1) * 0.352);
    for (let j = -2; j <= 2; j++) wall('lamp', cream, j * 4.3, 11.83, -3.06, 0.24, 0.08, 0.24);
  }
  // Low pavilion on the uphill side, with stepped roof and folded glass corner.
  b.part('brick', prism(commons, -11.67, 15.32, 0x9d624a));
  b.part('paint', prism(commons, 15.32, 15.82, aluminium));
  for (let j = 0; j < 8; j++) {
    const [x, z] = commons[j], [u, v] = commons[j + 1];
    const len = Math.hypot(u - x, v - z), wall = b.wall((x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x));
    if (len < 4) continue;
    glazing(wall, 0, -0.13, len, 4.41, 14.91, Math.ceil(len / 2), 4);
    for (const y of [4.64, 9.18, 14.99]) wall('paint', 0x464e53, 0, y, -0.28, len + 0.2, 0.47, 0.78);
    for (let i = -1; i <= 1; i++) wall('stone', 0xd2b393, i * len * 0.33, 0, -0.14, 0.72, 11.4, 0.65);
    if (j === 5) entrance(wall, 0, -0.74, 4.37, 3);
  }
  return b.build();
}

// The tower sits on the north side of a lower, dark metal-clad podium.
// Recess the glazing behind the pale piers. The blind end bays conceal the plant.
const howeTower: P2[] = [[-12.3, 2.45], [13.85, 2.45], [13.85, 4.5], [12.25, 4.5],
  [12.25, 9.35], [20.35, 9.35], [20.35, 24.35], [11.75, 24.35], [11.75, 27.35],
  [-3.4, 27.35], [-3.4, 24.15], [-12.3, 24.15]];
const howePodium: P2[] = [[-20.35, -27.35], [13.85, -27.35], [13.85, 2.45], [-12.3, 2.45],
  [-12.3, 10.2], [-20.35, 10.2]];

function howeCenter() {
  const b = new Building(), f = b.wall(), cladding = 0x414044, pier = 0xd9cbb2, iron = 0x2a292d;
  b.part('concrete', prism(howeTower, -6.5, 3.88, 0x585253));
  b.part('paint', prism(howeTower, 3.88, 52.54, cladding));
  b.part('concrete', prism(howeTower, 52.54, 53.04, 0x817f77));
  // Alternate the dark spandrels with bands of strip windows, twelve above the lobby.
  for (const [x, z, a, width, bays, start] of [
    [0.775, 2.45, 0, 26.15, 16, 3], [12.25, 6.92, pi / 2, 4.85, 2, 0],
    [16.3, 9.35, 0, 8.1, 4, 0], [20.35, 16.85, pi / 2, 15, 8, 0],
    [16.05, 24.35, pi, 8.6, 4, 0], [4.175, 27.35, pi, 15.15, 8, 0],
    [-7.85, 24.15, pi, 8.9, 4, 0], [-12.3, 13.3, -pi / 2, 21.7, 13, 0],
  ]) {
    const face = b.wall(x, z, a), w = (width - 2.4) / bays;
    for (const side of [-1, 1]) face('concrete', pier, side * (width / 2 - 0.57), 28.45, -0.09, 1.28, 49.14, 0.5);
    for (let j = 0; j <= bays; j++) {
      const u = (j - bays / 2) * w;
      face('paint', iron, u, 28.5, -0.21, 0.17, 49.23, 0.4);
      if (j === bays) continue;
      face('concrete', pier, u + w / 2, 50.27, -0.11, w - 0.1, 5.45, 0.23);
      for (let i = start; i < 12; i++) {
        const tint = [0x46515a, 0x526068, 0x394851, 0x46535a, 0x637480][(j * 2 + i * 3) % 5];
        face('glass', tint, u + w / 2, 5.66 + i * 3.66, -0.075, w - 0.14, 1.96, 0.11);
      }
    }
  }
  // Metal screens stand proud of an inset glass ground floor and a clerestory.
  b.part('concrete', prism(howePodium, -6.76, 0.06, 0x71685b));
  b.part('paint', prism(howePodium, 0.06, 14.55, cladding));
  for (const [x, z, a, length] of [[-3.25, -27.35, 0, 34.2], [13.85, -12.45, pi / 2, 29.8], [-20.35, -8.575, -pi / 2, 37.55]]) {
    const face = b.wall(x, z, a), bays = Math.round(length / 1.69);
    for (const [y, top] of [[0.07, 3.78], [11.34, 13.84]]) glazing(face, 0, -0.12, length, y, top, bays, 1, iron);
    for (let i = 0; i < bays; i++) {
      face('paint', i % 4 ? 0x48474b : 0x434146, length * ((i + 0.5) / bays - 0.5), 7.6, -0.38, length / bays - 0.047, 7.61, 0.86);
    }
    face('concrete', 0x979184, 0, 14.21, -0.2, length + 0.59, 0.84, 0.69);
  }
  const west = b.wall(20.35, 18.1, pi / 2);
  glazing(west, -1.25, -0.07, 14.84, -0.57, 3.89, 10, 2, iron);
  entrance(west, 0, -0.34, -0.48, 3);
  // The drop-off canopy and its shallow ridge project west toward the lawn.
  west('paint', 0x615f5e, 0, 3.85, -4.52, 8.38, 0.92, 9.24);
  b.part('paint', prism(rect(9.57, 8.82, 24.89, 18.1), 4.31, 5.62, 0xc6ccbe, rect(5, 0.13, 24.89, 18.1)));
  b.detail('howe', 0, 3.87, -9.18, 6.56, 0.98, 20.35, 18.1, pi / 2);
  for (const s of [-1, 1]) {
    west('steel', 0x787a79, 3.79 * s, 1.17, -8.52, 0.32, 4.65, 0.32);
    west('lamp', cream, 2.84 * s, 3.37, -5.27, 0.15, 0.09, 5.64);
  }
  for (const x of [-6, 1.8, 9]) {
    f('paint', 0x73716f, x, 54.14, 15.76, 0.21, 2.64, 0.21);
    f('paint', 0xaba8a0, x, 53.08, 15.76, 1.47, 0.66, 1.47);
  }
  return b.build();
}

// Positions in the anchor's frame. Keep the main sight line along Wittpenn
// Walk open. The tree layer already supplies the large trees beside the path.
const lawnTrees = [
  [-20, -1.39, -50.75, 0.86], [2.26, -1.01, -51.31, 0.7],
  [4.55, -0.86, -48.36, 1.05], [9.52, -0.6, -43.89, 1.12],
  [12.8, -0.19, -34.02, 0.86], [24.07, 0.36, -28.93, 1.09], [17.6, -0.72, -50.54, 0.91],
];
const studyTables = [[-17.33, -1.32, -50.76], [-15.83, -1.17, -40.13]];
const lawnBenches = [[18.56, 1.08, 12.4], [18.27, 1.04, 8.93], [16.94, 0.99, 6.21], [14.22, 0.94, 4.62]]
  .map(([x, y, z]) => ({ x, y, z, a: Math.atan2(13 - x, z - 10.7) }));
const benchFootprint = (x: number, z: number, a: number) =>
  rect(1.92, 0.62).map(([u, v]): P2 => [x + u * cos(a) - v * sin(a), z + v * cos(a) + u * sin(a)]);

function parkBench(b: Building, x: number, y: number, z: number, a: number) {
  const f = b.wall(x, z, a), iron = 0x27322f;
  for (const side of [-0.78, 0.78]) {
    for (const v of [-0.19, 0.21]) f('paint', iron, side, y + 0.23, v, 0.06, 0.72, 0.06);
    f('paint', iron, side, y + 0.62, 0, 0.057, 0.052, 0.49);
    f('paint', iron, side, y + 0.68, 0.215, 0.055, 0.52, 0.055);
  }
  for (let i = 0; i < 6; i++) {
    f('paint', iron, 0, y + 0.45, -0.24 + i * 0.086, 1.92, 0.044, 0.067);
    f('paint', 0x35443f, 0, y + 0.54 + i * 0.072, 0.17, 1.92, 0.055, 0.053);
  }
}

function studyTable(b: Building, x: number, y: number, z: number) {
  const f = b.wall(x, z, -0.49), iron = 0x293934;
  for (let i = -3; i <= 3; i++) f('paint', 0x665441, 0, y + 0.79, i * 0.108, 1.97, 0.068, 0.098);
  for (const s of [-1, 1]) {
    for (const v of [0.71, 0.87]) f('paint', 0x756048, 0, y + 0.45, s * v, 1.97, 0.068, 0.147);
    for (const v of [-0.68, 0.68]) {
      f('paint', iron, v, y + 0.18, 0.65 * s, 0.065, 0.51, 0.067);
      f('paint', iron, v, y + 0.56, 0.31 * s, 0.065, 0.41, 0.067);
    }
    f('paint', iron, s * 0.68, y + 0.39, 0, 0.077, 0.072, 1.82);
  }
}

function libraryGreen(b: Building) {
  for (const [i, [x, y, z, size]] of lawnTrees.entries()) shadeTree(b, x, y, z, size, i + 1);
  for (const { x, y, z, a } of lawnBenches) parkBench(b, x, y, z, a);
  for (const [x, y, z] of studyTables) studyTable(b, x, y, z);

  // The planting wraps around the outside of the circular bench walk.
  for (let j = 0; j < 24; j++) {
    const a = -1.52 + j * 0.091, x = 13 + cos(a) * 7.26, z = 10.7 + sin(a) * 7.26;
    const y = 0.93 + 0.012 * (z - 5);
    shrub(b, x, y, z, 1.45, 0.77 + 0.23 * cos(j * 2.24), j);
    b.detail('tuft', 0, y + 0.26, -0.54, 0.82, 0.64, x, z, a - pi / 2);
  }
}

// S.S. Stevens memorial, looking out over the Hudson from the lawn.
function anchor() {
  const b = new Building(), f = b.wall(), iron = 0x222128;
  libraryGreen(b);
  b.part('stone', prism(oval(2.06, 1.18, 24), -0.32, 0.105, 0x6b5039));
  f('stone', 0xa6a097, 0, 0.235, 0.14, 2.63, 0.36, 0.86);
  f('paint', iron, 0, 0.59, 0, 2, 0.33, 0.39);
  for (const s of [-1, 1]) {
    const arm: P2[] = [[0.38, 0.49], [0.51, 0.8], [0.53, 1.13], [0.65, 1.45], [0.91, 1.74],
      [1.07, 1.53], [1.16, 1.19], [0.99, 0.83], [0.94, 0.47]];
    panel(b, 'paint', iron, arm.map(([x, y]) => [s * x, y]), -0.09, 0.21);
  }
  f('paint', 0x393739, 0, 1.24, -0.2, 0.163, 1.63, 0.19);
  f('paint', iron, 0, 1.96, -0.19, 0.35, 0.17, 0.21);
  // Interlocking chain, alternating between parallel and perpendicular links.
  for (let i = 0; i < 11; i++) {
    const link = b.wall(i * 0.06, -0.22 - 0.13 * Math.sin(i * 0.72), i % 2 ? 1.17 : -0.31);
    for (let k = 0; k < 8; k++) {
      const a = (k + 0.5) * pi / 4;
      link('paint', 0x474548, 0.082 * cos(a), 2.05 - 0.163 * i + 0.135 * sin(a), 0, 0.102, 0.04, 0.045, a + pi / 2);
    }
  }
  for (let i = 0; i < 26; i++) {
    const a = i * 2 * pi / 26, h = 0.2 + 0.22 * Math.abs(sin(a)) ** 6;
    const x = 1.73 * sin(a), z = 0.85 * cos(a);
    shrub(b, x, 0.1, z, 0.58, h, i);
    b.detail('tuft', 0, 0.29, 0, 0.63, h + 0.14, x, z, -a);
  }
  f('paint', iron, 1.77, 0.43, -0.6, 0.053, 1.12, 0.061);
  f('stone', 0xe1d8bf, 1.77, 1.04, -0.64, 0.78, 0.38, 0.054);
  b.detail('anchor', 1.77, 1.04, -0.674, 0.78, 0.346);
  return b.build();
}

// Samuel C. Williams Library. Keep the covered L-shaped approach open from
// both the south lawn and the east arcade. The main doors are inside the cut.
const stacks: P2[] = [[-8.58, -27.85], [17, -27.85], [17.35, 27.8], [-17.18, 27.8],
  [-17.18, 23.38], [-13.28, 23.38], [-13.28, -12.38], [-6.92, -12.38],
  [-6.92, -16.66], [-8.58, -16.66]];
const libraryCorner: P2[] = [[-17.12, -27.85], [-11.93, -27.85], [-11.93, -16.66],
  [-13.28, -16.66], [-13.28, -23.64], [-17.12, -23.64]];
const porchPiers = [[-21.77, 0.57], [-18.56, 0.85], [-12.05, 0.69], [-5.3, 0.79],
  [1.35, 3.3], [8.4, 0.75], [15.2, 0.89], [20.37, 0.75]];

function libraryWalk() {
  const f = { x: 0, z: 0, dx: 1, dz: 0 };
  const own = [rect(3.35, 11.19, -10.255, -22.255), rect(10.3, 4.28, -12.07, -14.52),
    rect(9.6, 2.9, -22.02, -14.42), rect(3.24, 2.35, -10.25, -29.025)].map(r => r.flat());
  const slabs = own.map(p => ({ p, f, kind: 13.0625, rgb: 0xb6a48b, up: 0.064, clear: true }));
  return { x: 0, z: 0, own, slabs, kerbs: [] };
}

// The scattered stars and small raised wings sit on the south wall, above
// the two service doors. Depth separates the silver feathers in grazing light.
function libraryRelief(b: Building) {
  const silver = 0xc1c3c1;
  const cast = (outline: P2[], z: number, tint: number) => b.part('steel',
    prism(outline, z, z + 0.087, tint).rotateX(-pi / 2).translate(-4.55, 9.28, -27.85));
  cast([[-0.39, 0.18], [0.2, 0.52], [0.62, 0.18], [0.28, -0.7], [-0.17, -0.77]], 0.14, 0x9b9d9b);
  for (const s of [-1, 1]) {
    const wing = (p: P2[], layer: number, rgb: number) =>
      cast(p.map(([u, h]): P2 => [s * u, h - s * u * 0.07]), layer, rgb);
    wing([[0.12, 0.45], [0.94, 0.83], [1.88, 0.73], [2.21, 1.01], [1.32, 0.09], [0.47, -0.28]], 0.045, silver);
    for (let j = 0; j < 5; j++) {
      const x = 0.34 + j * 0.23, y = -0.97 + j * 0.33;
      wing([[x, 0.18 + j * 0.097], [x + 0.26, 0.24 + j * 0.1],
        [x + 0.38 + j * 0.184, y + 0.34], [x + 0.11 + j * 0.15, y]], 0.13, j % 2 ? silver : 0x8e9a9f);
    }
  }
  cast([[-0.11, 0.36], [0.02, 0.78], [0.43, 0.86], [0.68, 0.59], [0.38, 0.58], [0.25, 0.09]], 0.23, 0xe0dfd6);
  cast([[-0.13, -0.42], [0.21, -0.43], [0.84, -1.21], [0.03, -1.45], [-0.62, -1.3]], 0.063, silver);
  // The trailing arc is asymmetrical, like the composition on the building.
  for (const [x, y] of [[-2.72, 1.34], [-2.34, -0.14], [-1.58, -1.1], [1.61, -1.01],
    [2.64, -0.45], [2.26, -1.68], [3.25, -1.28], [3.68, -0.14], [3.91, -1.95], [4.7, -1.06], [4.52, 0.24]]) {
    cast(Array.from({ length: 10 }, (_, j): P2 => {
      const a = 2 * j * pi / 10, r = j % 2 ? 0.09 : 0.217;
      return [x + sin(a) * r, y + cos(a) * r];
    }), 0.072, silver);
  }
}

const libraryTrees = [[-23.66, 2.16, -22.64, 1.48], [-24.89, 2.24, -18.21, 1.69],
  [-23.93, 2.21, -20.28, 1.22], [-24.66, 2.42, -3.87, 1.48], [-29.76, 2.83, 19.21, 1.46]];
const libraryLights = [[-31.55, 1.99, -27.88], [-23.81, 2.68, 31.16]];
function libraryGrounds(b: Building) {
  const f = b.wall();
  for (const [x, y, z] of libraryLights) lantern(b, x, z, y, 4.32);
  libraryTrees.forEach(([x, y, z, size], i) => sapling(b, x, y, z, size, i + 19));
  for (const [start, end, colour] of [[-23.6, -16.74, 0x564134], [-11.9, -4.6, 0x59432e],
    [-2.06, 7.1, 0x4e392a], [9.32, 17.96, 0x554136]]) {
    const level = (z: number) => 2.39 + 0.012 * z;
    for (let z = start + 0.42; z < end; z += 0.84) {
      const y = level(z), x = -22.71 + 0.16 * cos(z * 2);
      const seed = Math.round(56 + z * 2);
      f('paint', colour, x, y - 0.054, z, 1.42, 0.24, 0.91);
      shrub(b, x, y - 0.03, z, 1.35 + cos(z) * 0.12, 0.92 + 0.14 * sin(z * 1.5), seed);
      if (seed % 3 === 0) b.detail('tuft', 0, y + 0.195, 0, 0.88, 0.42, x - 0.72, z, seed);
    }
  }
  // Bin and a low red wayfinding panel at the left edge of the walk.
  f('paint', 0x343631, -21.49, 2.73, -17.93, 0.69, 1.13, 0.68);
  f('paint', 0x171d1e, -21.49, 3.33, -17.93, 0.78, 0.14, 0.78);
  for (const z of [-17.33, -16.42]) f('paint', black, -21.64, 2.79, z, 0.056, 1.44, 0.056);
  f('paint', 0x8e223b, -21.64, 3.23, -16.875, 0.081, 0.58, 0.97);
  const sign = b.wall(-21.64, -16.875, -pi / 2);
  word(sign, 'LIBRARY', 0, 3.28, -0.052, 0.108, false, 0xffefd7);
  sign('paint', 0xffefd7, 0, 3.142, -0.053, 0.69, 0.013, 0);
}

function williamsLibrary() {
  const b = new Building(), brick = 0x865142, soffit = 0xc1ac8a;
  libraryGrounds(b);
  libraryRelief(b);
  b.part('brick', prism(stacks, -4.8, 16.28, brick));
  b.part('brick', prism(libraryCorner, -4.8, 16.28, brick));
  const f = b.wall();
  f('brick', brick, -10.255, 12.18, -22.255, 3.36, 8.2, 11.19);
  f('concrete', soffit, -10.255, 8.06, -22.255, 3.35, 0.13, 11.19);
  for (let i = 0; i < 3; i++) f('lamp', cream, -10.25, 7.98, -25.8 + i * 3.42, 0.43, 0.09, 0.43);
  const south = b.wall(0, -27.85);
  for (const y of [5.5, 12.86]) south('paint', 0x633f37, 4.21, y, -0.038, 25.39, 0.063, 0.046);
  for (const x of [-6.29, 2.51, 10.81]) south('paint', 0x704639, x, 8.5, -0.041, 0.044, 15.86, 0.048);
  for (const x of [0.11, 1.62]) f('steel', 0xb5b8b6, x, 18.28, -25.67, 0.046, 4.96, 0.046);
  for (let j = 0; j < 3; j++) {
    f('paint', 0x525a60, -12.36, 16.85, -23.4 + 3.24 * j, 2.03, 0.99, 2.98);
    f('steel', 0xb4bcc2, -12.36, 17.38, -23.4 + 3.24 * j, 2.22, 0.09, 3.12);
  }
  for (const [u, y, w] of [[-5.11, 1.19, 1.32], [-0.88, 0.56, 2.05]]) {
    south('paint', black, u, y + 1.45, -0.08, w + 0.24, 3.2, 0.2);
    for (const side of [-1, 1]) {
      south('glass', pane, u + side * w / 4, y + 1.26, -0.2, w / 2 - 0.09, 2.26, 0);
      south('steel', aluminium, u + side * 0.14, y + 1.15, -0.24, 0.04, 0.63, 0.11);
    }
    south('glass', 0x536369, u, y + 2.71, -0.2, w - 0.14, 0.36, 0);
    south('steel', 0x8d8274, u, y + 3.15, -0.12, w + 0.43, 0.095, 0.32);
  }
  f('brick', brick, -12.05, 14.7, 0.09, 10.11, 3.16, 48.1);
  f('concrete', soffit, -15.15, 13.04, -0.02, 3.84, 0.16, 47.74);
  for (const [z, span] of porchPiers) f('brick', 0x854d3f, -15.18, 6.28, z, 3.89, 14.4, span);
  const east = b.wall(-13.28, 0, -pi / 2);
  for (const [z, len] of [[-20.1, 6.52], [-6.14, 12.28], [13.24, 20.24]]) {
    glazing(east, -z, -0.07, len, 1.35, 12.8, Math.ceil(len / 1.54), 3, 0x373536);
    for (const y of [5.14, 8.94]) east('paint', 0x51372f, -z, y, -0.13, len, 1.31, 0.42);
  }
  for (const [z, span] of porchPiers) {
    if (span > 1) continue;
    f('lamp', cream, -15.2, 12.89, z + 1.35, 0.53, 0.13, 0.55);
  }
  // Deep entrance bay, with the lettering on the lintel facing the walk.
  const door = b.wall(-6.92, -14.42, -pi / 2);
  glazing(door, 0, -0.03, 4.1, 0.85, 8.03, 4, 2);
  entrance(door, 0, -0.25, 1.02, 1);
  f('brick', brick, -10.08, 10.59, -14.52, 6.32, 5.09, 4.28);
  f('concrete', soffit, -10.08, 8.02, -14.52, 6.32, 0.11, 4.28);
  f('lamp', cream, -10.12, 7.94, -14.41, 0.48, 0.08, 0.48);
  f('paint', 0x2c2927, -13.4, 7.9, -14.52, 0.38, 1.15, 4.34);
  b.detail('williams', 14.52, 7.89, -0.34, 4.21, 0.91, -13.28, 0, -pi / 2);
  f('concrete', 0x827470, 0, 16.4, 0, 34.5, 0.28, 55.91);
  f('paint', 0x6b6a68, 0, 17.46, -2.5, 15, 1.98, 20.1);
  for (const s of [-1, 1]) {
    const side = b.wall(0, 27.8, pi);
    for (let j = 0; j < 5; j++) for (const y of [5.72, 10.62]) {
      side('glass', 0x30383b, s * (1.15 + j * 1.98), y, -0.1, 0.66, 1.75, 0);
    }
  }
  entrance(b.wall(0, 27.8, pi), -12.81, -0.16, -0.84, 1);
  f('brick', brick, -15.18, 5.64, 22.06, 3.89, 15, 2.65);
  const northEntry = b.wall(-17.12, 22.06, -pi / 2);
  northEntry('paint', black, 0, 3.55, -0.045, 2.2, 3.16, 0.11);
  for (const s of [-1, 1]) {
    northEntry('glass', pane, s * 0.501, 3.41, -0.14, 0.93, 2.39, 0);
    northEntry('steel', aluminium, s * 0.116, 3.26, -0.18, 0.04, 0.68, 0.12);
  }
  northEntry('glass', pane, 0, 4.86, -0.14, 1.94, 0.33, 0);
  return b.build();
}

// City Hall. Two forward wings flank the recessed porch. The post clock stands
// separately, on the Washington Street side of the public walk.
const citySteps = [7.64, -23.84, -19.32, -14.21, 0.66, 2.62, 11] as const;
const portico = 0x725046, limestone = 0xe7d6b7;
const civicRear: P2[] = [[-17.18, -8.88], [17.18, -8.88], [17.18, 18.46], [5.98, 18.46],
  [5.98, 8.67], [2.68, 8.67], [2.68, 11.05], [-1.58, 11.05], [-1.58, 8.67],
  [-5.18, 8.67], [-5.18, 18.46], [-17.18, 18.46]];

function municipalWindow(f: Wall, u: number, center: number, w: number, h: number, double = false) {
  f('stone', portico, u, center, -0.076, w + 0.42, h + 0.45, 0.24);
  f('paint', bronze, u, center, -0.188, w + 0.14, h + 0.17, 0.12);
  f('glass', pane, u, center, -0.27, w, h, 0.091);
  f('paint', black, u, center + h * 0.17, -0.36, w, 0.097, 0.13);
  if (double) {
    f('paint', black, u, center - h * 0.17, -0.36, 0.145, h * 0.67, 0.13);
    f('paint', black, u, center - h * 0.18, -0.36, w, 0.079, 0.13);
  }
  for (const sign of [-1, 1]) f('stone', sign > 0 ? 0x8f6b5a : portico, u,
    center + sign * (h / 2 + 0.17), -0.2, w + 0.73, 0.24, 0.56);
}

function civicClock(b: Building) {
  const z = -27.56, y = 5.82;
  for (const [level, h, l, r] of [[0.19, 0.69, 0.46, 0.37], [0.88, 0.87, 0.34, 0.31], [1.75, 0.18, 0.4, 0.3],
    [1.93, 2.72, 0.21, 0.142], [4.65, 0.47, 0.21, 0.36], [6.57, 0.32, 0.36, 0.16], [6.9, 0.43, 0.13, 0.015]]) {
    b.part('paint', dye(rod(l, r, h, 0, level, z, 14), black));
  }
  for (const a of [0, pi]) {
    dial(b, 0, y, z, a, 0.414, -0.086);
  }
  const frame = b.wall(0, z);
  for (const s of [-1, 1]) {
    frame('paint', black, 0.938 * s, y, 0, 0.166, 1.72, 0.13);
    frame('copper', 0xc59a63, 0.925 * s, y + 0.79, 0, 0.213, 0.21, 0.32, pi / 4);
    frame('paint', black, 0, 5.81 + 0.86 * s, 0, 1.98, 0.24, 0.18);
  }
  for (const s of [-1, 1]) {
    const post = b.wall(5.06 * s, -20.32);
    post('paint', black, 0, 2.35, 0, 0.121, 4.71, 0.121);
    post('paint', black, 0, 1.08, 0, 0.32, 1.85, 0.32);
    post('paint', black, 0, 4, 0, 1.35, 0.105, 0.105);
    for (const offset of [-0.59, 0, 0.59]) {
      b.part('opal', dye(new IcosahedronGeometry(0.28, 1).translate(5.06 * s + offset, offset ? 4.33 : 4.94, -20.32), 0xfff0d7));
    }
  }
}

function cityHall() {
  const b = new Building(), f = b.wall();
  b.part('ashlar', prism(civicRear, -3, 3.18, portico));
  b.part('brick', prism(civicRear, 3.18, 19.16, limestone));
  b.part('paint', prism(rect(34.66, 17.74, 0, -0.1), 19.22, 21.11, 0xbf705c, rect(30.32, 0.16, 0, -0.1)));
  for (const [y, h, w, d, rgb] of [[3.13, 0.25, 34.65, 17.79, portico], [8.4, 0.25, 34.74, 17.83, portico],
    [13.8, 0.32, 34.99, 17.94, portico], [18.71, 0.34, 35.17, 18.16, copper], [19.17, 0.23, 35.7, 18.42, edge]]) {
    f(y > 18 ? 'copper' : 'stone', rgb, 0, y, -0.1, w, h, d);
  }
  const front = b.wall(0, -8.88);
  for (let i = -4; i <= 4; i++) {
    const x = i * 3.71;
    municipalWindow(front, x, 16.48, i ? 1.51 : 2.3, 3.18);
    if (Math.abs(i) <= 1) {
      municipalWindow(front, x, 11.39, 1.78, 3.13);
      for (const s of [-1, 1]) front('stone', portico, x + s * 0.69, 13.27, -0.25, 1.49, 0.29, 0.78, -s * 0.27);
    }
  }
  for (const s of [-1, 1]) {
    const x = 11.9 * s, end = b.wall(17.18 * s, 0, s * pi / 2);
    f('ashlar', 0x795348, x, 0.11, -13.57, 12.93, 6.02, 9.51);
    f('brick', limestone, x, 8.8, -13.57, 12.93, 11.36, 9.51);
    const wing = b.wall(x, -18.325);
    for (const u of [-2.89, 2.89]) {
      municipalWindow(wing, u, 1.97, 2.42, 1.13, true);
      for (const y of [5.84, 11.14]) municipalWindow(wing, u, y, 2.81, 3.36, true);
    }
    for (const [y, h, w] of [[3.11, 0.37, 13.45], [8.31, 0.29, 13.36], [11.85, 0.12, 13.09],
      [13.8, 0.22, 13.39], [14.22, 0.36, 13.87], [14.51, 0.22, 14.26]]) {
      f(y >= 13.8 ? 'copper' : 'stone', y >= 13.8 ? copper : portico, x, y, -13.57, w, h, w - 3.42);
    }
    for (let j = -7; j <= 7; j++) {
      wing('copper', dark, j * 0.87, 13.85, -0.45, 0.26, 0.59, 0.59);
      wing('stone', ivory, j * 0.83, 14.93, -0.1, 0.21, 0.73, 0.26);
    }
    wing('stone', ivory, 0, 15.37, -0.1, 12.82, 0.22, 0.43);
    for (const u of [-6.21, 0, 6.21]) wing('stone', 0xc5b29b, u, 15.05, -0.1, 0.71, 1.16, 0.57);
    // Return the same reveals along Newark and First, including the courtyard wings.
    for (let i = 0; i < 6; i++) {
      for (const y of [5.84, 11.14, 16.48]) municipalWindow(end, (-6.26 + 4.33 * i) * s, y, 1.61, 3.12);
    }
    for (const a of [pi / 2, -pi / 2]) {
      const side = b.wall(x + sin(a) * 6.47, -13.57, a);
      for (const u of [-2.24, 2.24]) for (const y of [5.84, 11.14]) municipalWindow(side, u, y, 1.44, 3.05);
    }
    const back = b.wall(s * 11.56, 18.46, pi);
    for (const u of [-3.46, 0, 3.46]) for (const y of [5.84, 11.14, 16.48]) municipalWindow(back, u, y, 1.49, 3.16);
    f('copper', copper, 11.56 * s, 19.21, 13.61, 12.51, 0.31, 10.46);
    f('stone', portico, 1.86 * s, 16.59, -9.14, 0.39, 5.58, 0.49);
    f('stone', portico, 1.34 * s, 20.14, -8.36, 0.83, 2.23, 1.46);
    f('copper', 0xd4a44f, 1.34 * s, 21.67, -8.52, 0.32, 1.17, 0.32);
    for (const dir of [-1, 1]) f('copper', 0xedc578, 1.34 * s + dir * 0.34, 21.99, -8.52, 0.87, 0.28, 0.23, dir * 0.72);
    f('copper', copper, 1.25 * s, 19.58, -9.5, 2.95, 0.47, 1.03, -s * 0.43);
  }
  panel(b, 'copper', dark, [[-2.49, 18.92], [2.49, 18.92], [0, 20.14]], -9.64, 0.66);
  // Recessed doors, paired columns, entablature and balcony above the stairs.
  const porch = b.wall(0, -14.34);
  porch('stone', 0x795c4e, 0, 2.53, 2.65, 10.94, 11.43, 5.32);
  porch('paint', bronze, 0, 4.98, -0.14, 4.29, 4.87, 0.24);
  for (const s of [-1, 1]) {
    porch('glass', pane, 0.86 * s, 4.24, -0.29, 1.54, 3.06, 0.12);
    porch('paint', 0xd6b26b, 0.19 * s, 4, -0.41, 0.086, 0.8, 0.12);
    for (const u of [2.93, 4.86]) {
      b.part('stone', dye(rod(0.34, 0.28, 6.25, u * s, 1.86, -18.27, 12), portico));
      f('stone', portico, u * s, 1.47, -18.27, 0.88, 3.91, 0.88);
      f('stone', 0x926f5b, u * s, 7.53, -18.27, 0.95, 0.46, 0.93);
    }
  }
  arch(porch, 'stone', ivory, 0, 5.79, -0.36, 1.89, 1.32, 0.22);
  word(porch, 'HOBOKEN', 0, 6.28, -0.35, 0.33);
  f('stone', portico, 0, 8.31, -13.86, 11.21, 1.23, 10.07);
  f('stone', 0x916f5c, 0, 8.84, -13.86, 11.38, 0.24, 10.39);
  for (let i = -13; i <= 13; i++) f('stone', portico, i * 0.39, 9.46, -18.63, 0.19, 1.09, 0.28);
  f('stone', portico, 0, 10.02, -18.63, 11.23, 0.21, 0.43);
  word(f, 'CITY HALL', 0, 8.29, -18.96, 0.51, false, ivory);
  for (let i = -2; i <= 2; i++) f('lamp', cream, 2.14 * i, 7.63, -16.41, 0.44, 0.12, 0.44);
  steps(b, ...citySteps, 0xb19b86, true);
  civicClock(b);
  return b.build();
}

// McLean faces River Terrace at the south end of the block. Keep the vestibule
// back from the brick piers. The long bands turn the corner past the stair slot.
function mcLean() {
  const b = new Building(), f = b.wall(), clay = 0x825548, sash = 0x773f3c;
  f('brick', clay, 0, 11.24, 0.82, 59.75, 27.28, 19.44);
  for (const [x, w] of [[-4.65, 50.45], [26.58, 6.59]]) f('brick', clay, x, 15.22, -9.68, w, 19.29, 1.79);
  f('paint', 0x5a4741, 0, 24.94, 0, 59.93, 0.16, 21.29);
  f('brick', clay, -1.75, 25.7, 0.92, 37, 1.75, 8.9);
  for (const [x, w] of [[-11.1, 37.55], [13.53, 0.6], [20.02, 0.77], [26.92, 5.91]]) {
    f('brick', clay, x, 1.82, -9.69, w, 7.52, 1.77);
  }
  // Dark burgundy tracks surround the low opening lights in each group of four.
  for (let i = 0; i < 4; i++) {
    const y = 7.07 + i * 4.28;
    for (let j = 0; j < 8; j++) {
      const x = 16.88 - 5.96 * j;
      glazing(f, x, -10.62, 5.25, y, y + 2.22, 4, 1, sash);
      f('paint', sash, x, y + 0.69, -10.74, 5.33, 0.086, 0.19);
      if ((i + j) % 3 !== 1) b.detail('shades', x, y + 1.46, -10.71, 5.17, 1.45);
    }
  }
  f('paint', 0x4a4342, -3.71, 3.02, -10.62, 9.5, 1.96, 0.17);
  for (let j = 0; j < 44; j++) f('paint', 0xa29688, -8.37 + j * 0.216, 3.03, -10.75, 0.08, 1.91, 0.14);
  for (const x of [-17.43, 4.95, 16.78]) {
    f('paint', 0x453937, x, 5.61, -10.72, 0.32, 0.26, 0.36);
    f('lamp', cream, x, 5.57, -10.92, 0.23, 0.1, 0.05);
  }
  glazing(f, 22.17, -9.08, 3.59, 1.91, 24.39, 2, 12, sash);
  for (const x of [20.52, 23.69]) f('brick', clay, x, 12.98, -10.63, 0.85, 23.77, 0.35);
  glazing(f, 10.43, -9.05, 5.58, 1.7, 5.48, 4, 2, sash);
  glazing(f, 16.72, -9.05, 5.88, 2, 5.48, 6, 1, sash);
  f('paint', sash, 16.72, 4.64, -9.19, 5.86, 0.11, 0.17);
  for (const x of [15.74, 17.7]) {
    for (const s of [-1, 1]) f('paint', aluminium, x + s * 0.14, 3.25, -9.29, 0.06, 0.83, 0.14);
    f('lamp', cream, x, 5.54, -9.79, 1.34, 0.08, 0.32);
  }
  for (const [i, line] of ['MCLEAN HALL', 'CHEMICAL', 'SCIENCES AND', 'ENGINEERING'].entries()) {
    word(f, line, 26.87, 7.48 - i * 0.61, -10.68, i ? 0.385 : 0.45, false, 0xf2e1c3);
  }
  f('lamp', cream, 26.85, 8.23, -10.94, 3.87, 0.1, 0.15);
  for (const s of [-1, 1]) {
    const end = b.wall(29.88 * s, 0, s * pi / 2);
    for (let i = 0; i < 5; i++) glazing(end, s * 4.02, -0.04, 11.8, 2.79 + i * 4.28, 5.02 + i * 4.28, 8, 1, sash);
  }
  const rear = b.wall(0, 10.55, pi);
  for (let i = 0; i < 5; i++) glazing(rear, 0, -0.05, 48.33, 2.79 + i * 4.28, 5.02 + i * 4.28, 30, 1, sash);
  return b.build();
}

// Carnegie Laboratory. The arched lights span both upper floors. The smaller
// segmental windows sit under a continuous limestone inscription band.
// The Hudson sidewalk runs across the foot of the stairs. A broad apron
// narrows towards the doors, with two shorter risers at the threshold.
const labApron = [-13.04, -12.64, -12.24, -11.84, -10.04, -9.59, -8.39];
const labRadii = [8.28, 7.88, 7.48, 7.08, 5.28, 4.83, 3.63];
const labSteps = labApron.slice(1).map((z, i) => {
  const r = labRadii[i], s = labRadii[i + 1], start = labApron[i];
  const ring: P2[] = [[-r, start], [r, start], [s, z], [-s, z]];
  return { ring, y: -0.3 + (i + 1) * 0.174 };
});
const labBeds = [-1, 1].map((s): P2[] => [[8.28 * s, -13.04], [18.96 * s, -13.04],
  [18.96 * s, -8.39], [3.63 * s, -8.39]]);
function labCourt() {
  const f = { x: 0, z: 0, dx: 1, dz: 0 };
  const slabs = labSteps.map(({ ring, y }) => ({
    p: ring.flat(), f, kind: 1, rgb: 0xc3bcb1, up: 0, clear: true,
    share: [1, 1, 1, 1], level: Array(4).fill(y), under: 0.1,
  }));
  return { x: 0, z: 0, own: [...slabs.map(s => s.p), ...labBeds.map(p => p.flat())], slabs, kerbs: [] };
}
function labGarden(b: Building) {
  const f = b.wall();
  for (const { ring, y } of labSteps) {
    b.part('stone', prism(ring, y - 0.24, y, 0xbcb5ac));
    const [r, z] = ring[1];
    f('stone', 0xd3cfc3, 0, y - 0.025, z - 0.025, r * 2, 0.052, 0.058);
  }
  for (const bed of labBeds) {
    const s = Math.sign(bed[0][0]);
    b.part('stone', prism(bed, -0.76, 0.065, 0xaaa79b));
    b.part('paint', prism(bed, 0.065, 0.105, 0x647533));
    f('stone', 0xd4cbb8, s * 13.62, 0.12, -12.94, 10.72, 0.14, 0.28);
    b.wall(5.96 * s, -10.715, -s * pi / 4)('stone', 0xd4cbb8, 0, 0.19, 0, 6.6, 0.25, 0.25);
    gardenRail(b, s * 13.62, 0.18, -12.94, 10.42, 0.46);
    f('paint', 0x493f2a, s * 11.75, 0.105, -9.39, 13.85, 0.07, 1);
    for (let i = 0; i < 15; i++) {
      shrub(b, s * (5.35 + 0.91 * i), 0.08, -9.51, 1.34, 0.91 + 0.13 * cos(i * 4), i);
    }
    for (let i = 0; i < 5; i++) {
      shrub(b, s * (7.78 + i * 2.53), 0.08, -11.27, 1.48, i % 2 ? 0.79 : 1.16, i + 2);
    }
    sapling(b, 10.21 * s, 0.08, -11.33, s === 1 ? 1.04 : 0.9, 3 + s);
    sapling(b, 16.35 * s, 0.08, -11.57, s === 1 ? 0.76 : 0.92, 6 + s);
  }
}
function carnegie() {
  const b = new Building(), f = b.wall(), clay = 0x9f614b, creamStone = 0xe2d9c3, iron = 0x292b30;
  f('brick', clay, 0, 6.57, 0, 38, 17.96, 16.78);
  f('stone', 0xb9ac99, 0, -0.52, 0, 38.26, 3.24, 17);
  for (const [y, h, over] of [[1.16, 0.2, 0.23], [5.35, 0.19, 0.25], [5.87, 0.87, 0.16],
    [6.35, 0.14, 0.28], [14.98, 0.32, 0.26], [15.36, 0.42, 0.44], [15.82, 0.27, 0.86], [16.04, 0.2, 1.01]]) {
    f('stone', creamStone, 0, y, 0, 38 + over * 2, h, 16.78 + over * 2);
  }
  f('paint', 0x657570, 0, 16.21, 0, 40.13, 0.15, 18.92);
  f('brick', clay, 0, 16.51, 0, 37.8, 0.55, 16.4);
  f('paint', 0x7c7772, 0, 16.85, 0, 38, 0.13, 16.6);
  const face = b.wall(0, -8.39);
  for (let i = -38; i <= 38; i++) face('stone', 0xd0bd9d, i * 0.503, 15.64, -0.56, 0.21, 0.24, 0.56);
  for (let j = -3; j <= 3; j++) {
    const x = j * 5.16;
    for (const upper of [true, false]) {
      const y = upper ? 12.47 : j ? 4.21 : 4.57, low = upper ? 6.63 : j ? 1.48 : 0.72;
      const r = upper ? 1.73 : 1.28, rise = upper ? r : 0.36, edge = !upper && !j;
      const cut: P2[] = [[x + r, low]];
      for (let i = 0; i <= 12; i++) cut.push([x + r * cos(i * pi / 12), y + rise * sin(i * pi / 12)]);
      cut.push([x - r, low]);
      panel(b, 'glass', upper ? [0x4a616a, 0x385865][Math.abs(j % 2)] : pane, cut, -0.22, 0.18, 0, -8.39);
      arch(face, edge ? 'stone' : 'brick', edge ? creamStone : 0x904730, x, y, -0.14, r + 0.23, rise + 0.23, 0.44);
      arch(face, 'paint', iron, x, y, -0.26, r, rise, 0.13);
      for (const s of [-1, 1]) {
        face('paint', iron, x + s * r, (low + y) / 2, -0.26, 0.13, y - low + 0.1, 0.19);
        if (edge) face('stone', creamStone, x + s * (r + 0.29), 2.62, -0.29, 0.54, 3.98, 0.6);
        if (upper) face('brick', clay, x + s * 2.07, 9.47, -0.1, 0.44, 6.12, 0.29);
      }
      if (!edge) {
        for (let i = -1; i <= 1; i++) {
          const shade = (j * 7 + i * 3 + 30) % 9;
          if (shade < 5) {
            const h = 0.46 + (shade + 1) * (upper ? 0.39 : 0.23);
            const high = upper ? 9.84 : 4.18;
            face('paint', shade % 2 ? 0xa7a89e : 0x899396, x + i * r * 2 / 3, high - h / 2, -0.242, r * 2 / 3, h, 0);
          }
          if (upper && shade >= 6) face('paint', 0xabb3ac, x + i * 1.15, 11.85, -0.242, 1.15, 1.21, 0);
        }
      }
      for (const dx of edge ? [0] : [-r / 3, r / 3]) {
        const top = y + rise * Math.sqrt(1 - (dx / r) ** 2);
        face('paint', iron, x + dx, (low + top) / 2, -0.28, 0.1, top - low, 0.14);
      }
      for (const h of upper ? [8.01, 9.89, 11.13, 12.47] : [3.11]) face('paint', iron, x, h, -0.31, r * 2, 0.11, 0.17);
      if (upper) {
        b.detail('arch', x, 13.43, -8.8, 4.22, 2.28);
        for (let i = -1; i <= 1; i++) {
          face('paint', 0x4d5854, x + i * 1.16, 10.51, -0.27, 1.05, 1.15, 0.12);
          face('paint', 0x3c4545, x + i * 1.16, 10.51, -0.34, 0.84, 0.89, 0.05);
        }
      } else if (j) {
        panel(b, 'stone', creamStone, [[x - 0.16, 4.52], [x + 0.16, 4.52], [x + 0.26, 5.33], [x - 0.26, 5.33]], -8.84, 0.47);
      }
      if (!edge) face('stone', creamStone, x, low - 0.12, -0.19, r * 2 + 0.43, 0.24, 0.57);
    }
  }
  b.detail('carnegie', 0, 5.86, -8.62, 14.72, 0.88);
  // A shallow stone hood above a glazed transom. Raised wood panels and
  // bronze pulls separate the double doors from the larger windows.
  panel(b, 'stone', creamStone, [[-2, 4.41], [2, 4.41], [2, 4.83], [0, 5.3], [-2, 4.83]],
    -9.02, 0.64);
  for (let j = -3; j <= 3; j++) face('paint', iron, j * 0.32, 4.02, -0.45, 0.049, 0.85, 0.08);
  face('paint', iron, 0, 3.58, -0.44, 2.56, 0.15, 0.18);
  face('stone', 0xb3a181, 0, 4.93, -0.73, 0.7, 0.76, 0.2);
  b.detail('urn', 0, 4.94, -9.24, 0.67, 0.69);
  for (const s of [-1, 1]) {
    face('paint', iron, s * 0.62, 2.12, -0.34, 1.21, 2.85, 0.16);
    for (const y of [1.19, 2.14, 3.08]) {
      face('paint', 0x514335, s * 0.62, y, -0.431, 0.93, 0.71, 0.064);
      face('paint', 0x272628, s * 0.62, y, -0.461, 0.82, 0.62, 0.04);
    }
    face('paint', 0xc8ab70, s * 0.19, 1.96, -0.55, 0.056, 0.57, 0.09);
    b.detail('rose', s * 1.52, 4.71, -9.055, 0.37, 0.37);
    face('stone', creamStone, s * 1.56, 4.44, -0.4, 0.84, 0.24, 0.74);
    face('paint', 0x382c22, s * 2.39, 2.22, -0.13, 0.52, 0.71, 0.23);
    face('paint', 0xb2935f, s * 2.39, 2.22, -0.27, 0.46, 0.63, 0.06);
    const side = b.wall(19 * s, 0, s * pi / 2);
    for (const x of [-5.25, 0, 5.25]) {
      glazing(side, x, -0.1, 2.41, 1.43, 4.13, 2, 2, iron);
      glazing(side, x, -0.09, 2.76, 6.65, 13.61, 3, 4, iron);
    }
  }
  const back = b.wall(0, 8.39, pi);
  for (let j = -3; j <= 3; j++) glazing(back, j * 5.16, -0.12, 3.44, 1.43, 13.53, 3, 6, iron);
  glazing(face, 19.63, 0.74, 1.29, -0.32, 14.16, 2, 7, iron);
  labGarden(b);
  return b.build();
}

// The long glazed lobby faces the lawn. The playing-field side drops about
// three metres and has a rounded north annex tucked behind the library.
const schaeferHall: P2[] = [[-21.3, -14.6], [24, -14.6], [24, -18.5], [28.1, -18], [33.1, -15.8],
  [37.1, -12.5], [39.3, -9.1], [40.9, -5.2], [41.5, -1.2], [41.6, 18.4], [-21, 18.6],
  [-25.2, 17.4], [-30.9, 17.9], [-34.9, 16.7], [-37.2, 15], [-40, 11.9], [-41.1, 9.3],
  [-41.6, 1.6], [-24.8, 1.9], [-25, -1.5], [-23.7, -6.2], [-25.1, -6.2], [-25.1, -7.6], [-21.3, -7.6]];
const schaeferPiers = Array.from({ length: 11 }, (_, j) => -20.94 + j * 4.48).filter((_, i) => i !== 9);
// The two curved beds are on opposite sides of the east walk. The
// picnic table stands under the trees at the south end, off the route.
const schaeferBeds: P2[][] = [
  [[8.44, -21.37], [9.22, -23.61], [11.22, -25.45], [17.19, -28.96], [17.4, -25.09],
    [16.04, -24.69], [14.85, -23.8], [14.2, -21.78]],
  [[21.71, -29.89], [21.64, -25.02], [23.26, -24.2], [24.41, -22.87], [24.7, -21.47],
    [28.86, -20.56], [28.74, -23.16], [27.85, -25.2], [26.15, -27.38], [23.2, -29.38]],
];
const schaeferTrees = [[2.85, 2.404, -25.46, 1.44], [-3.08, 2.78, -29.61, 1.6],
  [-10.86, 2.72, -27.03, 1.31], [-7.51, 2.88, -29.63, 1.11], [39.01, 0.99, -20.13, 1.68],
  [36.01, 1.14, -19.9, 1.23], [37.78, 0.97, -18.58, 1.44]];

function schaeferGarden(b: Building) {
  const f = b.wall();
  schaeferTrees.forEach(([x, y, z, k], i) => sapling(b, x, y, z, k, i + 31));
  studyTable(b, 43, 0.745, -19.01);
  // The sign sits down among the shrubs, with yellow-green topiary behind it.
  f('paint', 0x353933, 12.33, 2.655, -24.17, 3.79, 1.53, 0.33);
  f('paint', 0x666353, 12.33, 3.42, -24.17, 3.85, 0.069, 0.39);
  word(f, 'SCHAEFER', 12.33, 3.188, -24.348, 0.239, false, 0xfdf2cf);
  word(f, 'ATHLETIC CENTER', 12.33, 2.854, -24.348, 0.176, false, 0xe7dfbe);
  for (const [x, y, z, w, h] of [[10.49, 2.11, -22.58, 2.52, 1.3], [12.54, 2.04, -22.75, 2.22, 2.47],
    [15.7, 1.99, -25.9, 1.77, 1.62], [23.08, 1.77, -26.39, 2.11, 1.46],
    [25.34, 1.602, -24.15, 3.61, 2.21], [27.57, 1.53, -22.27, 1.78, 1.19]]) {
    shrub(b, x, y, z, w, h, Math.floor(x));
    b.bud(x, y + h * 0.64, z, w * 0.23, h * 0.29, x, 0x879b3d);
    for (let i = 0; i < 8; i++) {
      const a = i * pi / 4 + x;
      b.detail('crown', 0, y + h * (0.694 + 0.046 * sin(a)), -w * 0.252, w * 0.79, h * 0.79, x, z, a, 0xebff9a);
    }
  }
  for (const s of [-1, 1]) for (let j = 0; j <= 13; j++) {
    const x = 19.46 + s * (2.81 + 0.437 * j), z = -28.38 + 0.32 * j + s * 0.16 * sin(j);
    const y = 1.92 - 0.044 * (x - 19.46) - 0.01 * j;
    shrub(b, x, y - 0.06, z, 0.998, 0.49 + 0.081 * sin(2.47 * j), j + 28);
    b.detail('tuft', 0, y + 0.181, 0, 0.77, 0.453, x, z - 0.349, -s * 0.67);
    for (let k = 0; k < 3; k++) b.bud(x + 0.16 * cos(k * 2), y + 0.44 + 0.075 * sin(j - k),
      z + sin(j + k) * 0.118, 0.083, 0.058, j + k, j % 4 > 1 ? 0xf2ded7 : 0xaf506f);
  }
}

function schaefer() {
  const b = new Building(), f = b.wall(), brick = 0x834f42, frame = 0xbdb9ab;
  b.part('brick', prism(schaeferHall, -3.42, 9.63, brick));
  b.part('paint', prism(schaeferHall, 9.63, 9.88, 0x736f69));
  const lobby = b.wall(0, -14.6);
  for (const u of schaeferPiers) {
    f('brick', brick, u, 4.48, -18.16, 0.61, 9.89, 0.92);
    f('paint', 0x776151, u, 8.68, -18.16, 0.69, 0.24, 1);
  }
  for (let i = 0; i < 8; i++) {
    const x = -18.7 + 4.48 * i;
    if (i === 1 || i === 3 || i === 6) {
      lobby('brick', 0x613a32, x, 4.44, -0.08, 4.45, 8.55, 0.22);
    } else glazing(lobby, x, -0.09, 4.33, i === 0 ? 1.42 : 2.19, 8.53, 5, 7, frame);
    lobby('lamp', cream, x, 8.52, -2.33, 1.06, 0.08, 0.28);
  }
  // A double bay opens onto the main walk. Keep both the sightline to
  // the doors and the through path between the piers and lobby unobstructed.
  const entry = b.wall(19.4, -14.6);
  glazing(entry, 0, -0.09, 8.81, 1.31, 8.53, 10, 7, frame);
  entrance(entry, 0, -0.405, 1.366, 2);
  entry('paint', 0x595348, 0, 5.42, -0.35, 5.46, 0.594, 0.233);
  word(entry, 'SCHAEFER', 0, 5.425, -0.48, 0.286, false, cream);
  for (const s of [-1, 1]) {
    entry('lamp', cream, s * 3.29, 8.52, -2.33, 1.06, 0.08, 0.28);
    entry('paint', frame, s * 3.23, 3.208, -0.43, 0.095, 3.62, 0.13);
    entry('paint', frame, s * 3.23, 3.21, -0.466, 1.99, 0.073, 0.09);
  }
  // The outer canopy is an open truss. Leave a continuous path behind the piers.
  f('paint', 0x787568, 1.4, 8.81, -17.13, 45.7, 0.39, 5.29);
  for (const y of [8.26, 8.69]) f('paint', frame, 1.41, y, -19.9, 45.74, 0.1, 0.17);
  for (let i = 0; i < 100; i++) f('paint', frame, -21.04 + 0.454 * i, 8.47, -19.9, 0.65, 0.064, 0.1, i % 2 ? 0.76 : -0.76);
  for (const u of schaeferPiers) f('paint', frame, u, 8.44, -18.24, 0.11, 0.39, 3.56);
  // Two sloping metal roofs with a raised strip of clerestory glass between them.
  b.part('paint', prism(rect(45.8, 37.44, 1.4, -0.45), 8.94, 10.63, 0xa39f94, rect(45.8, 30, 1.4, 0.41)));
  f('paint', 0x797870, 1.4, 11.41, 0.43, 45.67, 1.69, 30.14);
  for (const a of [0, pi]) {
    const side = b.wall(1.4, 0.43, a);
    glazing(side, 0, -15.11, 34.34, 10.66, 12.2, 33, 2, frame);
    for (let k = 0; k < 7; k++) side('paint', 0xccc4b7, 0, 10.7 + k * 0.24, -15.18, 45.62, 0.05, 0.09);
  }
  b.part('paint', prism(rect(46.16, 30.96, 1.4, 0.44), 12.25, 14.49, 0x878a85, rect(46.16, 4.23, 1.4, 0.44)));
  f('paint', frame, 1.4, 12.34, -15.06, 46.22, 0.21, 0.39);
  for (let k = 0; k < 10; k++) f('paint', 0x52534e, k * 4.74 - 19.78, 13.76, -7.42, 1.53, 0.41, 1.44);
  for (let k = 2; k < 8; k++) {
    const [x, z] = schaeferHall[k], [dx, dz] = schaeferHall[k + 1];
    const curve = b.wall((x + dx) / 2, (z + dz) / 2, Math.atan2(dz - z, dx - x));
    glazing(curve, 0, -0.11, 2.94, 2.16, 7.47, 3, 5, frame);
    curve('paint', 0xc3baaa, 0, 2.054, -0.174, 3.22, 0.152, 0.407);
    curve('paint', frame, 0, 8.76, -0.24, Math.hypot(dx - x, dz - z) + 0.24, 0.28, 0.73);
  }
  const west = b.wall(0, 18.55, pi);
  for (let i = -6; i <= 3; i++) {
    west('brick', 0x704334, i * 5.55, 3.76, -0.21, 0.77, 11.58, 0.55);
    glazing(west, 2.77 + i * 5.55, -0.18, 4.51, 5.27, 8.46, 5, 3, frame);
  }
  schaeferGarden(b);
  return b.build();
}

// Morton, Peirce and Kidde are on different levels on River Terrace. A single
// origin keeps the two upper-storey links aligned across the pedestrian passages.
const riverHalls = [
  { x: -26.9, z: -19.12, w: 17.38, d: 37.29, foot: -2.28, name: 'MORTON' },
  { x: 0, z: -22.3, w: 26.55, d: 16.8, foot: -1.02, name: 'PEIRCE' },
  { x: 26.7, z: -19.12, w: 17.72, d: 37.72, foot: 0.03, name: 'KIDDE' },
];
const riverSteps = (z: number, foot: number) => [4.62, z - 3.47, z - 1.69, z, foot, foot + 0.88, 5] as const;
const labBrick = 0x95523f, labStone = 0xe0d5bf, labCopper = 0x679587;
function labDoor(f: Wall, name: string, level: number) {
  f('stone', labStone, 0, level + 2.15, -0.23, 3.79, 4.39, 0.49);
  f('paint', 0x43362e, 0, level + 1.88, -0.52, 2.71, 3.76, 0.21);
  for (const s of [-1, 1]) {
    f('glass', pane, s * 0.62, level + 1.96, -0.67, 0.83, 1.09, 0.12);
    f('paint', 0xb5955e, s * 0.18, level + 1.17, -0.71, 0.06, 0.64, 0.14);
    f('stone', labStone, s * 2.07, level + 1.77, -0.44, 0.36, 3.66, 0.52);
  }
  f('glass', 0x283738, 0, level + 3.09, -0.66, 2.4, 0.98, 0.07);
  f('stone', labStone, 0, level + 4.44, -0.42, 4.91, 0.28, 1.09);
  word(f, name, 0, level + 4, -0.49, 0.32, false, 0x64503f);
}
function dormerRoof(b: Building, x: number, z: number, w: number, d: number, y: number) {
  // The ridge runs along the long dimension in each of the two northern halls.
  const turn = w > d ? 0 : pi / 2, span = Math.max(w, d), depth = Math.min(w, d);
  b.part('paint', prism(rect(span + 0.48, depth + 0.47), y, y + 4.47, 0x5a626a, rect(span - 5, 1.31))
    .rotateY(-turn).translate(x, 0, z));
  for (const a of [turn, turn + pi]) {
    const g = b.wall(x, z, a), v = -depth / 2 + 1.27;
    for (let i = -Math.floor((span - 5.79) / 9.4); i <= Math.floor((span - 5.79) / 9.4); i++) {
      const u = i * 4.7;
      g('paint', labStone, u, y + 1.25, v + 1.13, 1.98, 2.37, 2.49);
      glazing(g, u, v - 0.17, 1.38, y + 0.44, y + 2.14, 2, 2, labStone);
      panel(b, 'paint', labStone, [[u - 1.19, y + 2.36], [u + 1.19, y + 2.36], [u, y + 3.25]], v - 0.31, 3.82, x, z, a);
      for (const s of [-1, 1]) g('paint', 0x858181, u + s * 0.61, y + 2.82, v + 1.45, 1.68, 0.14, 3.92, -s * 0.64);
    }
  }
}
function riverLabs() {
  const b = new Building(), f = b.wall();
  for (const { x, z, w, d, foot, name } of riverHalls) {
    const front = b.wall(x, z), level = foot + 0.88, top = level + (x < 0 ? 17.63 : 13.08), mid = z + d / 2;
    f('brick', labBrick, x, (top - 5) / 2, mid, w, top + 5, d);
    f('stone', 0xbaa998, x, (level - 4.43) / 2, mid, w + 0.14, level + 5.49, d + 0.14);
    for (const [y, h, over] of [[level + 0.66, 0.18, 0.39], [level + 4.82, 0.43, 0.46],
      [top - 0.78, 0.18, 0.39], [top - 0.34, 0.52, 0.66], [top, 0.26, 1.09]]) {
      f('stone', labStone, x, y, mid, w + over, h, d + over);
    }
    if (x < 0) {
      f('brick', labBrick, x, top + 0.53, mid, w - 0.63, 1.02, d - 0.51);
      f('stone', labStone, x, top + 1.11, mid, w - 0.39, 0.14, d - 0.25);
      for (const s of [-1, 1]) for (let j = -3; j <= 3; j++) {
        const u = x + s * (w / 2 - 0.81), v = mid + j * 4.93;
        f('brick', labBrick, u, top + 1.15, v, 1.33, 3.18, 1.06);
        f('stone', labStone, u, top + 2.76, v, 1.49, 0.28, 1.31);
        f('paint', 0x6e625b, u, top + 3, v, 1.33, 0.21, 1.16);
      }
    } else dormerRoof(b, x, mid, w, d, top);
    for (const a of [0, pi, pi / 2, -pi / 2]) {
      const width = a === 0 || a === pi ? w : d;
      const cx = x + w / 2 * sin(a), cz = mid - d / 2 * cos(a);
      const side = b.wall(cx, cz, a), bays = x < 0 ? (width === w ? 3 : 7) : 2 * Math.floor((width - 2) / 6.8) + 1;
      const span = (width - 1.82) / bays;
      for (let j = 0; j < bays; j++) {
        const u = (j + 0.5 - bays / 2) * span, center = j === (bays - 1) / 2;
        if (x < 0) {
          const small = width === w && !center, wide = small ? 1.63 : 3.31;
          const high = top - (small ? 4.01 : 1.88);
          glazing(side, u, -0.18, wide, level + 5.14, high, small ? 1 : 3, 4, labCopper);
          for (const s of [-1, 1]) {
            side('brick', 0x8b4936, u + s * 2.04, level + 10.58, -0.15, 0.56, 11.27, 0.42);
            side('stone', labStone, u + s * 2.04, top - 1.12, -0.23, 0.84, 0.54, 0.62);
          }
          const y = (level + 5.14 + high) / 2;
          for (let k = -1; k <= 1; k++) {
            const pos = u + k * wide / 3;
            side('paint', labCopper, pos, y, -0.34, wide / 3 - 0.025, 1.56, 0.23);
            side('paint', 0x83b7a6, pos, y, -0.47, wide / 3 - 0.17, 1.23, 0.08);
            side('paint', labCopper, pos, y, -0.52, wide / 3 - 0.36, 1.04, 0.05);
          }
          side('stone', labStone, u, high + 0.16, -0.19, wide + 0.51, 0.31, 0.48);
          if (center && width === w) arch(side, 'stone', labStone, u, high + 0.16, -0.34, wide / 2 + 0.18, 0.53, 0.34, 9);
        }
        for (let row = 0; row < (x < 0 ? 1 : 3); row++) {
          if (!row && center && (a === 0 || (a === pi && x < 0))) continue;
          const bottom = level + 1.03 + row * 4.32, height = row === 2 ? 1.94 : 2.36;
          side('glass', pane, u, bottom + height / 2, -0.12, 1.37, height, 0.15);
          b.detail('sash', u, bottom + height / 2, -0.24, 1.38, height, cx, cz, a);
          side('paint', x < 0 ? bronze : labStone, u, bottom + height / 2, -0.27, 0.07, height, 0.075);
          side('stone', labStone, u, bottom - 0.08, -0.17, 1.67, 0.15, 0.41);
          side('stone', labStone, u, bottom + height + 0.07, -0.13, 1.61, 0.18, 0.32);
          side('stone', labStone, u, bottom + height + 0.09, -0.21, 0.27, 0.39, 0.26);
        }
      }
    }
    if (x < 0) {
      // The end facing the Gate House sits lower. The basement vents are exposed here.
      const east = b.wall(x, z + d, pi);
      labDoor(east, name, -2.82);
      for (const u of [-5.17, 5.17]) {
        east('paint', black, u, -1.46, -0.15, 1.19, 1.61, 0.15);
        for (let k = 0; k < 10; k++) east('paint', mullion, u, -2.13 + k * 0.15, -0.25, 1.08, 0.046, 0.11);
      }
    }
    labDoor(front, name, level);
    steps(b, ...riverSteps(z, foot), 0xb4a997, false, 'stone', x);
  }
  for (const x of [-15.74, 15.55]) {
    const width = x < 0 ? 5.17 : 4.71;
    f('paint', mullion, x, 8.38, -15.1, width, 8.56, 3.78);
    for (const a of [0, pi]) glazing(b.wall(x, -15.1, a), 0, -1.91, width - 0.12, 4.37, 12.39, 4, 4, black);
  }
  return b.build();
}

export default [
  {
    name: 'Hoboken Terminal', lat: 40.734954, lon: -74.027593, high: true,
    clear: 28, spots: [[-66, -1, 30], [-46, -28, 19], [9, -53, 12], [-118, 0, 42]],
    frontage: { width: 0, noParking: 0,
      free: [[-3, -64, 34], [26, -87, 23], [2, -30, 19]],
      lights: [[-13, 5.3, -32, 53, 17, 0, 0, 1, 0.79, 0.57], [9, 6.7, -32, 58, 19, 0, 0, 1, 0.79, 0.57]] },
    body: terminalBody.map(ring => ring.map(([x, z]): P2 => [x + 13.5, z - 110])),
    build: terminal,
    move(o, _, night) { flood(o, night, 0xffd6ad, 0.68, 76); shine(o, night, 2.1); },
  },
  {
    name: 'Edwin A. Stevens Hall', alias: 'Edwin A. Stevens Hall and DeBaun Auditorium',
    lat: 40.7424611, lon: -74.0277144, look: 193, clear: 21,
    spots: [[-19, -11, 9], [20, -10, 9], [0, 18, 7]],
    body: [eastHall, rect(0.1, 7.1, 0, -31),
      ...westLawns.map(([a, b]) => rect(0.81, b - a, 32.12, (a + b) / 2)),
      ...[-1, 1].flatMap(s => [
        rect(5.25, 0.34, 29.82, westDoor + s * westWidth / 2),
        rect(21.96, 0.86, s * 16.98, -52.81), rect(0.41, 0.41, s * 19.1, -27.82),
        rect(0.35, 9.6, s * 4.3, -29.7), rect(1.05, 13.9, s * 4, -46.7),
        rect(0.24, 0.24, s * 6.3, -35), rect(0.24, 0.24, s * 5.4, -47),
      ])],
    frontage: { width: 0, noParking: 0, free: [[0, -33, 12], [0, -46, 11], [0, -55, 7], [0, -66, 6]],
      lights: [[-6, 3.2, -35, 28, 11, 0, 0, 1, 0.78, 0.52], [6, 3.2, -35, 28, 11, 0, 0, 1, 0.78, 0.52]] },
    floor: hallGround,
    build: stevensHall,
    move(o, _, night) { flood(o, night, 0xffd5ac, 0.57, 39); shine(o, night, 1.9); },
  },
  {
    name: 'Gateway Academic Center', alias: 'Gateway Academic Center Skybridge',
    lat: 40.7432195, lon: -74.0275987, look: 283, clear: 4.5,
    spots: [[19.2, -5.2, 11], [-18.1, -6, 11], [-30, 2, 9], [-43, 4, 6]],
    frontage: { width: 0, noParking: 0, free: [[0, -2, 7.7], [0, -13, 8.8], [0, 8.5, 7.8]],
      lights: [[0, 7.4, -1.6, 71, 13, 0, 0, 1, 0.88, 0.71], [0, 7.4, 1.6, 71, 13, 0, 0, 1, 0.88, 0.71]] },
    body: [gatewaySouth, gianforte, rect(22.24, 2.98, 19.2, -21.94), rect(19.94, 2.34, -18.05, -22.87),
      ...[-1, 1].flatMap(s => [rect(0.26, 0.26, 6.83 * s, -12.07), rect(0.86, 5.36, 7.17 * s, 0)])],
    build: gateway,
    move(o, _, night) { flood(o, night, 0xffebcd, 0.37, 35); shine(o, night, 1.7); },
  },
  {
    name: 'Babbio Center', lat: 40.7427086, lon: -74.0266059, look: 283, clear: 20,
    spots: [[-22, -6, 8], [21.7, -6, 8], [-22, -23, 9], [14, 14, 4]], body: [babbioBody, rect(23.9, 6.85, -16.3, -23.63),
      rect(19.7, 6.85, 14.2, -23.63), rect(0.13, 3.3, 0, -25.4)],
    frontage: { width: 0, noParking: 0, free: [[0, -27, 7], [-14, -25, 7], [15, -25, 7], [0, -36, 11], [0, -44, 9]],
      lights: [[0, 7.32, -22, 38, 11, 0, 0, 1, 0.88, 0.74]] },
    floor: () => stairCourt(...babbioStairs, 5.5, -31, 0xb4a595, 0xa99486),
    build: babbio,
    move(o, _, night) { flood(o, night, 0xffe4bf, 0.45, 47); shine(o, night); },
  },
  {
    name: 'Burchard Building', lat: 40.7428756, lon: -74.0273716, look: 103, clear: 12.2,
    spots: [[-16, 0, 10], [16, 0, 10]], body: [rect(48.5, 25.6, 0, 0.4),
      rect(22.6, 2.9, -12.43, -13.1), rect(18.7, 2, 14.35, -12.96)],
    frontage: { width: 0, noParking: 0, free: [[8, -15, 5.7], [-10, -15, 5.2]] },
    build: burchard, move(o, _, night) { shine(o, night); },
  },
  {
    name: 'Walker Gymnasium', lat: 40.7437786, lon: -74.025764, look: 209, clear: 15.6,
    body: [track, ...gymTrees.map(([x, , z]) => rect(0.51, 0.51, x, z)), rect(1.42, 0.23, 8.41, 13.41),
      ...trackDoors.flatMap(door => door.blocks), rect(20.9, 5.52, gymAxis, -11.38),
      ...[-1, 1].flatMap(s => [rect(7.04, 0.45, gymAxis + 7.25 * s, -22.27),
        rect(0.38, 8.11, gymAxis + 10.53 * s, -18.28), rect(0.37, 4.2, gymAxis + 3.75 * s, -24.6)])],
    frontage: { width: 0, noParking: 0, free: [[0, -22, 12], [0, -32, 8], [10, -24, 5.8], [-10, -25, 5.2], [14.79, -12.76, 4.7], [5.9, 15.7, 3.9]] },
    floor: walkerCourt,
    build: walkerGym, move(o, _, night) { flood(o, night, 0xffce96, 0.49, 27); shine(o, night); },
  },
  {
    name: 'University Center Complex', lat: 40.7439818, lon: -74.0246527, look: 151.65, high: true,
    clear: 5.6, spots: [[-19.5, 13, 12], [-19.5, -5, 8.75], [-19.5, 30, 9],
      [19.5, 7, 12], [19.5, -6, 8.75], [19.5, 22, 8.75], [40.1, 4.4, 18], [32, 23, 9]],
    body: [harries, southTower, commons, ...courtBounds, rect(9.3, 5.4, -19.5, -12.83), rect(9.3, 5.4, 19.5, -14.1),
      rect(9.3, 2.5, -19.5, 42.5), rect(9.3, 2.5, 19.5, 28.14)],
    frontage: { width: 0, noParking: 0, free: [[0, 0, 10.7], [1, 16, 9.8], [3, 36, 6.5]],
      lights: [[0, 11.8, 0, 100, 20, 0, 0, 1, 0.9, 0.74]] },
    floor: courtFloor, build: universityCenter, move(o, _, night) { shine(o, night); },
  },
  {
    name: 'Wesley J. Howe Center', lat: 40.7448209, lon: -74.0238943, look: 193, high: true, clear: 14,
    spots: [[4, 15, 13], [-4, -10, 14], [24.5, 18.1, 7], [-14, -24, 6], [7, -25, 6]],
    body: [howeTower, howePodium, rect(0.32, 0.32, 28.87, 14.31), rect(0.32, 0.32, 28.87, 21.89)],
    frontage: { width: 0, noParking: 0, free: [[24.9, 18.1, 7], [17, -12, 4]] },
    build: howeCenter, move(o, _, night) { shine(o, night); },
  },
  {
    name: 'S.S. Stevens Memorial Anchor', lat: 40.7445881, lon: -74.0244522, look: 283, clear: 1.5,
    body: [oval(1.94, 0.96, 14), ...lawnTrees.map(([x, , z]) => rect(0.53, 0.53, x, z)),
      ...studyTables.map(([x, , z]) => rect(2.07, 1.91, x, z)),
      ...lawnBenches.map(({ x, z, a }) => benchFootprint(x, z, a))],
    frontage: { width: 0, noParking: 0, free: [[0, 0, 3.5]] },
    build: anchor,
  },
  torch,
  {
    name: 'Samuel C. Williams Library', lat: 40.7447889, lon: -74.0253343, look: 193,
    clear: 15.72, spots: [[-11.8, -14.5, 4.67], [11, -29.75, 4.6]],
    body: [stacks, libraryCorner, rect(3.89, 2.65, -15.18, 22.06), ...porchPiers.map(([z, w]) => rect(3.89, w, -15.18, z)),
      ...libraryTrees.map(([x, , z]) => rect(0.26, 0.26, x, z)),
      ...libraryLights.map(([x, , z]) => rect(0.27, 0.27, x, z)),
      rect(0.83, 2.06, -21.52, -17.36)],
    frontage: { width: 0, noParking: 0, free: [[-15.6, -7.2, 4.35], [-15.7, -14, 4.4], [-25.2, -21.6, 6.2], [-26.8, -11.7, 5.2]] },
    floor: libraryWalk, build: williamsLibrary, move(o, _, night) { shine(o, night); },
  },
  {
    name: 'Hoboken City Hall', lat: 40.7372437, lon: -74.0314042, look: 103, clear: 17.3,
    body: [civicRear, rect(10.94, 5.42, 0, -11.64), rect(0.72, 0.72, 0, -27.56),
      rect(0.11, 4.52, 0, -21.58), ...[-1, 1].flatMap(s => [
        rect(12.93, 9.51, 11.9 * s, -13.57), rect(0.32, 9.54, 3.82 * s, -19.07),
        rect(0.88, 0.88, 2.93 * s, -18.27), rect(0.88, 0.88, 4.86 * s, -18.27),
        rect(0.32, 0.32, 5.06 * s, -20.32),
      ])],
    frontage: { width: 0, noParking: 0, free: [[0, -22.31, 8.13], [0, -29.32, 6.3], [0, -43.61, 4.45]],
      lights: [[0, 7.52, -16.4, 52, 14, 0, 0, 1, 0.8, 0.58]] },
    floor: () => stairCourt(...citySteps, 7.72, -26.88, 0xb29d89, 0x9a887d),
    build: cityHall, move(o, _, night) { flood(o, night, 0xffd9b3, 0.54, 28); shine(o, night); },
  },
  {
    name: 'McLean Hall', alias: 'McLean Building', lat: 40.742146, lon: -74.0269723, look: 283, clear: 10.51,
    body: [rect(59.75, 19.44, 0, 0.82), rect(37.55, 1.77, -11.1, -9.69), rect(5.91, 1.77, 26.92, -9.69),
      rect(0.6, 1.77, 13.53, -9.69), rect(0.81, 1.91, 20.15, -9.79)],
    frontage: { width: 0, noParking: 0, free: [[16.8, -10.5, 3.7]] },
    build: mcLean, move(o, _, night) { shine(o, night); },
  },
  {
    name: 'Carnegie Laboratory', lat: 40.7428182, lon: -74.0278719, look: 283, clear: 8.2,
    body: [rect(38, 16.78), ...labBeds, rect(1.3, 1.12, 19.62, -7.1)],
    frontage: { width: 0, noParking: 0, free: [[0, -11.77, 5.65], [0, -14.61, 3.1]] },
    floor: labCourt,
    build: carnegie,
  },
  {
    name: 'Schaefer Athletic Center', lat: 40.7443727, lon: -74.0257422, look: 103, clear: 16.8,
    spots: [[-29.4, 10, 6.22], [28.2, -1.3, 10.42]],
    body: [schaeferHall, ...schaeferPiers.map(u => rect(0.61, 0.92, u, -18.16)),
      ...schaeferBeds, rect(2.02, 1.93, 43, -19.01), ...schaeferTrees.map(([x, , z]) => rect(0.38, 0.38, x, z))],
    frontage: { width: 0, noParking: 0, free: [[1.41, -24.73, 5.86], [18.9, -19.72, 5.61], [-7.8, -28.55, 5.34], [38.6, -19.8, 5.1]] },
    // Connect the sheltered path to the east-west walk at the southern end.
    floor() {
      const own = [rect(45.24, 5.8, 1.37, -17.45).flat(), rect(4.24, 9.51, 19.42, -25.105).flat()];
      const f = { x: 0, z: 0, dx: 1, dz: 0 };
      const slabs = own.map(p => ({ p, f, kind: 1, rgb: 0xbfb4a3, up: 0.064, clear: true }));
      for (const bed of schaeferBeds) {
        const p = bed.flat();
        own.push(p);
        slabs.push({ p, f, kind: 3.125, rgb: 0x55412e, up: 0.076, clear: true });
      }
      return { x: 0, z: 0, own, slabs, kerbs: [] };
    },
    build: schaefer, move(o, _, night) { shine(o, night); },
  },
  {
    name: 'Morton, Peirce and Kidde Halls', lat: 40.74342, lon: -74.0265, look: 283,
    spots: [...riverHalls.map(({ x, z, w, d }): [number, number, number] => [x, z + d / 2, Math.min(w, d) * 0.47]),
      [-15.74, -15.1, 1.95], [15.55, -15.1, 1.86]],
    body: riverHalls.flatMap(({ x, z, w, d }) => [rect(w, d, x, z + d / 2),
      ...[-1, 1].map(s => rect(0.32, 3.47, x + s * 2.31, z - 1.735))]),
    frontage: { width: 0, noParking: 0, free: riverHalls.map(({ x, z }) => [x, z - 3, 3.67]),
      lights: riverHalls.map(({ x, z }) => [x, 5, z - 1.28, 23, 9, 0, 0, 1, 0.78, 0.57]) },
    floor() {
      const courts = riverHalls.map(({ x, z, foot }) =>
        stairCourt(...riverSteps(z, foot), 4.68, -26.97, 0xb4a997, 0xaa9789, 0, x));
      const paths = [-15.72, 15.54].map(x => rect(2.89, 23, x, -14.9).flat());
      const stone = paths.map(p => ({ p, f: { x: 0, z: 0, dx: 0, dz: 1 }, kind: 1, rgb: 0xbcaf9e, up: 0.05, clear: true }));
      return { x: 0, z: 0, own: [...courts.flatMap(c => c.own), ...paths], slabs: [...courts.flatMap(c => c.slabs), ...stone], kerbs: [] };
    },
    build: riverLabs,
  },
] satisfies Landmark[];
