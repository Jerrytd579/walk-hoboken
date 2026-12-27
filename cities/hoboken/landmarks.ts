import { BufferAttribute, BufferGeometry, Color, Group } from 'three';
import type { Landmark } from '../../src/landmarks';
import { box, dye, flood, lights, made, prism, rect, rod, shine, type Made, type P2, type Parts } from '../../src/landmarks/kit';

// Windows, cornices, clock markings and ironwork share a small number of meshes.
// Batch the cuboids before making the meshes to avoid a geometry allocation per pane.
type Finish = Made | 'lamp' | 'opal';
type Block = [number, number, number, number, number, number, number, number, number, number];
const cube = box(1, 1, 1).toNonIndexed();
const sin = Math.sin, cos = Math.cos, pi = Math.PI;
function blocks(list: Block[]) {
  const n = list.length * 108, p = new Float32Array(n), normal = new Float32Array(n), colour = new Float32Array(n);
  const pt = cube.attributes.position.array, vn = cube.attributes.normal.array, tint = new Color();
  let i = 0;
  for (const [x, y, z, w, h, d, rgb, a, b, roll] of list) {
    tint.setHex(rgb);
    const c = cos(roll), s = sin(roll);
    for (let j = 0; j < pt.length; j += 3, i += 3) {
      const u = pt[j] * w, v = pt[j + 1] * h, r = u * c - v * s, q = pt[j + 2] * d;
      p[i] = x + r * a - q * b; p[i + 1] = y + v * c + u * s; p[i + 2] = z + r * b + q * a;
      const t = vn[j] * c - vn[j + 1] * s;
      normal[i] = t * a - vn[j + 2] * b; normal[i + 1] = vn[j + 1] * c + vn[j] * s; normal[i + 2] = t * b + vn[j + 2] * a;
      colour[i] = tint.r; colour[i + 1] = tint.g; colour[i + 2] = tint.b;
    }
  }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(p, 3))
    .setAttribute('normal', new BufferAttribute(normal, 3)).setAttribute('color', new BufferAttribute(colour, 3));
}

class Building {
  private readonly layers = new Map<Finish, { cubes: Block[]; other: Parts }>();
  layer(m: Finish) {
    if (!this.layers.has(m)) this.layers.set(m, { cubes: [], other: [] });
    return this.layers.get(m)!;
  }
  part(m: Finish, g: BufferGeometry) { this.layer(m).other.push(g); }
  // Local x follows the wall. Negative z is outside.
  wall(x = 0, z = 0, turn = 0) {
    const a = cos(turn), b = sin(turn);
    return (m: Finish, rgb: number, u: number, y: number, v: number, w: number, h: number, d: number, roll = 0) => {
      this.layer(m).cubes.push([x + a * u - b * v, y, z + b * u + a * v, w, h, d, rgb, a, b, roll]);
    };
  }
  build(x = 0, z = 0) {
    const g = new Group();
    for (const [m, { cubes, other }] of this.layers) {
      if (cubes.length) other.push(blocks(cubes));
      const mesh = m === 'lamp' || m === 'opal' ? lights(other, m === 'lamp' ? 0xffbe73 : 0xffedcc) : made(other, m);
      mesh.position.set(x, 0, z);
      g.add(mesh);
    }
    return g;
  }
}
type Wall = ReturnType<Building['wall']>;

const bronze = 0x493932, trim = 0x755548, black = 0x27292c, copper = 0x53857a, edge = 0x84b1a0;
const dark = 0x284c49, granite = 0x988d7d, ivory = 0xd6c4a6, pane = 0x334c54, cream = 0xffecbc;

// Letters over the platform doors and down the four sides of the tower.
// Strokes on a three by five grid, laid out looking towards the building.
const strokes: Record<string, string[]> = {
  A: ['0410', '1024', '0323'], B: ['0004', '0010', '1021', '2112', '1202', '1223', '2314', '1404'],
  C: ['0020', '0004', '0424'], E: ['2000', '0004', '0424', '0212'], G: ['2000', '0004', '0424', '2422', '2212'],
  H: ['0004', '2024', '0222'], I: ['0020', '1014', '0424'], K: ['0004', '0220', '0224'], L: ['0004', '0424'],
  N: ['0400', '0024', '2420'], O: ['0020', '2024', '2404', '0400'], R: ['0400', '0020', '2022', '2202', '1224'],
  S: ['2000', '0002', '0222', '2224', '2404'], T: ['0020', '1014'], V: ['0014', '1420'],
  W: ['0004', '0412', '1224', '2420'],
};
function word(f: Wall, text: string, x: number, y: number, z: number, h: number, vertical = false) {
  for (let i = 0; i < text.length; i++) {
    const offset = (text.length - 1) / 2 - i;
    for (const line of strokes[text[i]] ?? []) {
      const [a, b, c, d] = Array.from(line, Number);
      const dx = (a - c) * h * 0.31, dy = (b - d) * h * 0.25;
      f('lamp', 0xe6c180, x + (vertical ? 0 : offset * h * 0.94) + (2 - a - c) * h * 0.155,
        y + (vertical ? offset * h * 1.51 : 0) + (4 - b - d) * h * 0.125, z,
        Math.hypot(dx, dy) + h * 0.069, h * 0.105, 0.065, Math.atan2(dy, dx));
    }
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
    const disc = (r: number, depth: number, m: Finish, rgb: number) => {
      const dial = dye(rod(r, r, 0.15, 0, 0, 0, 48), rgb);
      b.part(m, dial.rotateX(-pi / 2).translate(0, 46.65, depth).rotateY(-a).translate(x, 0, z));
    };
    disc(2.19, -3.78, 'copper', 0x281f1a);
    disc(1.99, -3.96, 'copper', 0xa5855b);
    disc(1.83, -4.13, 'opal', 0xfff4db);
    for (let j = 0; j < 12; j++) {
      const t = j * pi / 6;
      f('paint', black, -1.56 * sin(t), 46.65 + 1.56 * cos(t), -4.33, 0.13, 0.38, 0.09, t);
    }
    for (const [t, len] of [[8.33 * pi / 6, 1.05], [2 * pi / 3, 1.45]]) {
      f('paint', black, -len / 2 * sin(t), 46.65 + len / 2 * cos(t), -4.44, 0.155, len, 0.12, t);
    }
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
] satisfies Landmark[];
