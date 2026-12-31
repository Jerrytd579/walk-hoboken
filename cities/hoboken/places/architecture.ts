// Geometry and plantings shared by Hoboken's on-demand landmark models.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, IcosahedronGeometry, Mesh, MeshStandardMaterial, SRGBColorSpace, TextureLoader, type Texture } from 'three';
import { box, dye, lights, made, prism, rect, rod, type Made, type Parts, type P2 } from '../../../src/landmarks/kit';

// Windows, cornices, clock markings and ironwork share a small number of meshes.
// Batch the cuboids before making the meshes to avoid a geometry allocation per pane.
export type Finish = Made | 'lamp' | 'opal';
type Block = [number, number, number, number, number, number, number, number, number, number];
const cube = box(1, 1, 1).toNonIndexed();
const sin = Math.sin, cos = Math.cos, pi = Math.PI;
function blocks(list: Block[]) {
  // A depth of zero requests just the outside face (-z) of the unit cube.
  // Flush glazing and painted letters don't need five more faces behind them.
  const face = 6 * 3, n = list.reduce((sum, item) => sum + (item[5] ? 6 : 1) * face, 0);
  const p = new Float32Array(n), normal = new Float32Array(n), colour = new Float32Array(n);
  const pt = cube.attributes.position.array, vn = cube.attributes.normal.array, tint = new Color();
  let i = 0;
  for (const [x, y, z, w, h, d, rgb, a, b, roll] of list) {
    tint.setHex(rgb);
    const c = cos(roll), s = sin(roll);
    for (let j = d ? 0 : pt.length - face; j < pt.length; j += 3, i += 3) {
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

// One atlas for original architectural details and planting. Each entry
// gives the top left corner and size in the 1024 x 1792 sheet.
const tiles = {
  hood: [0, 0, 256, 256], rose: [256, 0, 256, 256], paired: [512, 0, 256, 256], fanlight: [768, 0, 256, 256],
  urn: [0, 256, 256, 256], arch: [256, 256, 256, 256], sash: [512, 256, 256, 256], shades: [768, 256, 256, 256],
  walker: [0, 512, 512, 128], howe: [512, 512, 512, 128], anchor: [0, 640, 512, 128], williams: [512, 640, 512, 128],
  debaun: [0, 768, 512, 128], burchard: [512, 768, 512, 128], stevens: [0, 896, 512, 128], frieze: [512, 896, 512, 128],
  carnegie: [0, 1024, 1024, 64], gianforte: [0, 1088, 512, 128], south: [512, 1088, 512, 128],
  roundel: [0, 1216, 256, 256], boxwood: [256, 1216, 256, 256], crown: [512, 1216, 256, 256],
  tuft: [768, 1216, 256, 256], pickets: [0, 1472, 512, 64], hall: [512, 1472, 512, 64],
  violets: [0, 1536, 256, 256], pinks: [256, 1536, 256, 256], daisies: [512, 1536, 256, 256],
  maple: [768, 1536, 256, 256],
};
type Tile = keyof typeof tiles;
let trimSheet: Texture | undefined;
function campusTrim() {
  if (typeof document === 'undefined') return null;
  if (!trimSheet) {
    trimSheet = new TextureLoader().load('hoboken/stevens-trim.png');
    trimSheet.colorSpace = SRGBColorSpace;
    trimSheet.anisotropy = 4;
  }
  return trimSheet;
}

// Build the solid parts of the planting in a single pass. The leafy
// outlines are drawn by the textured sprays on the same landmark.
type Bud = [number, number, number, number, number, number, number];
const clump = new IcosahedronGeometry(1, 0);
function plantShapes(buds: Bud[]) {
  const vertices = clump.attributes.position.array, p = new Float32Array(buds.length * vertices.length);
  const rgb = new Float32Array(p.length), tint = new Color();
  let i = 0;
  for (const [x, y, z, r, h, turn, paint] of buds) {
    const c = r * cos(turn), s = r * sin(turn);
    tint.setHex(paint);
    for (let j = 0; j < vertices.length; j += 3, i += 3) {
      const u = vertices[j], v = vertices[j + 2];
      p[i] = x + u * c + v * s;
      p[i + 1] = y + h * vertices[j + 1];
      p[i + 2] = z - u * s + v * c;
      rgb[i] = tint.r; rgb[i + 1] = tint.g; rgb[i + 2] = tint.b;
    }
  }
  const g = new BufferGeometry().setAttribute('position', new BufferAttribute(p, 3))
    .setAttribute('color', new BufferAttribute(rgb, 3));
  g.computeVertexNormals();
  return g;
}

const cutoutColour = new Color();
export class Building {
  private readonly buds: Bud[] = [];
  bud(...shape: Bud) { this.buds.push(shape); }
  private readonly detailColour: number[] = [];
  private readonly detailPosition: number[] = [];
  private readonly detailUV: number[] = [];
  // Coordinates follow wall(). At most one extra draw per decorated building.
  detail(tile: Tile, u: number, y: number, v: number, w: number, h: number, x = 0, z = 0, a = 0, rgb = 0xffffff) {
    const [left, top, width, height] = tiles[tile];
    const tint = cutoutColour.setHex(rgb);
    const c = cos(a), s = sin(a);
    for (const j of [0, 2, 3, 0, 3, 1]) {
      const r = j % 2, d = j >> 1, dx = u + (0.5 - r) * w;
      this.detailPosition.push(x + dx * c - v * s, y + (0.5 - d) * h, z + dx * s + v * c);
      this.detailColour.push(tint.r, tint.g, tint.b);
      this.detailUV.push((left + 2 + r * (width - 4)) / 1024, 1 - (top + 2 + d * (height - 4)) / 1792);
    }
  }
  // Cross the sprays so that the flowers also read from the side of the bed.
  flowers(kind: 'violets' | 'pinks' | 'daisies', x: number, y: number, z: number, w: number, h: number, seed: number) {
    for (let i = 0; i < 3; i++) {
      const a = seed * 2.42 + i * pi / 3;
      const rise = h * (0.94 + 0.12 * sin(a * 4.3));
      this.detail(kind, 0, y + rise * 0.45, w * sin(a) * 0.11, w, rise, x, z, a);
    }
  }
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
  build(x = 0, z = 0, y = 0) {
    const g = new Group();
    if (this.buds.length) this.part('paint', plantShapes(this.buds));
    if (this.detailPosition.length) {
      const surface = new BufferGeometry()
        .setAttribute('position', new BufferAttribute(new Float32Array(this.detailPosition), 3))
        .setAttribute('color', new BufferAttribute(new Float32Array(this.detailColour), 3))
        .setAttribute('uv', new BufferAttribute(new Float32Array(this.detailUV), 2));
      surface.computeVertexNormals();
      const details = new Mesh(surface, new MeshStandardMaterial({
        map: campusTrim(), vertexColors: true, side: DoubleSide, roughness: 0.78, alphaTest: 0.38, polygonOffset: true, polygonOffsetFactor: -1,
      }));
      details.receiveShadow = true;
      details.position.set(x, y, z);
      g.add(details);
    }
    for (const [m, { cubes, other }] of this.layers) {
      if (cubes.length) other.push(blocks(cubes));
      const mesh = m === 'lamp' || m === 'opal' ? lights(other, m === 'lamp' ? 0xffbe73 : 0xffedcc) : made(other, m);
      mesh.position.set(x, y, z);
      g.add(mesh);
    }
    return g;
  }
}
export type Wall = ReturnType<Building['wall']>;

export const black = 0x27292c, pane = 0x334c54, cream = 0xffecbc;
// A solid core casts a shadow. Overlapping sprays break up the silhouette
// from both the street and the paths alongside the planting beds.
export function shrub(b: Building, x: number, y: number, z: number, w: number, h: number, seed: number, tree = false) {
  const tint = tree ? 0x677630 : seed % 3 ? 0x435425 : 0x54692e;
  b.bud(x, y + h * 0.46, z, w * 0.245, h * 0.325, seed * 1.7, tint);
  const n = tree ? 7 : 5;
  for (let j = 0; j < n; j++) {
    const a = 2 * pi * j / n + seed * 2.4, k = 0.95 + 0.09 * sin(seed + j * 1.7);
    b.detail(tree ? 'crown' : 'boxwood', 0, y + h * (0.52 + 0.047 * cos(seed + j)), -w * 0.245, w * k, h * k, x, z, a,
      tree ? 0xe4f3da : seed % 3 ? 0xc6e1bf : 0xd2eac6);
  }
  b.detail(tree ? 'crown' : 'boxwood', 0, y + h * 0.58, 0, w * 0.93, h * 0.96, x, z, seed * 1.4);
}

export function sapling(b: Building, x: number, y: number, z: number, scale: number, seed: number) {
  const bark = seed % 2 ? 0x605141 : 0x79634e;
  b.part('paint', dye(rod(0.11 * scale, 0.036 * scale, 3.23 * scale, x, y - 0.11, z, 6), bark));
  for (let i = 0; i < 5; i++) {
    const turn = i * 2.4 + seed, reach = (0.58 + 0.12 * sin(i * 2.2)) * scale;
    const at = y + (1.29 + 0.28 * i) * scale;
    b.part('paint', dye(rod(0.054, 0.018, 1.58 * scale, 0, 0, 0, 5).rotateZ(-0.45)
      .rotateY(-turn).translate(x, at, z), bark));
    shrub(b, x + reach * cos(turn), at + 0.85 * scale, z + reach * sin(turn),
      (1.59 + i % 2 * 0.36) * scale, 1.94 * scale, seed + i, true);
  }
  shrub(b, x, y + 3.24 * scale, z, 2.03 * scale, 2.11 * scale, seed, true);
}

export function gardenRail(b: Building, x: number, y: number, z: number, length: number, height: number, turn = 0) {
  const f = b.wall(x, z, turn), spans = Math.ceil(length / 2.8), pitch = length / spans;
  for (const h of [0.066, height]) f('paint', black, 0, y + h, 0, length, 0.042, 0.05);
  for (let i = 0; i <= spans; i++) {
    const u = -length / 2 + i * pitch;
    f('paint', black, u, y + height / 2, 0, 0.054, height + 0.17, 0.054);
    if (i < spans) b.detail('pickets', u + pitch / 2, y + (height + 0.066) / 2, 0, pitch, height - 0.046, x, z, turn);
  }
}

// The high canopy leaves the space beneath the branches open.
export function shadeTree(b: Building, x: number, y: number, z: number, scale: number, seed: number) {
  const bark = 0x57483b;
  b.part('paint', dye(rod(0.31 * scale, 0.19 * scale, scale * 4.65, x, y - 0.28, z, 9), bark));
  for (let j = 0; j < 7; j++) {
    const turn = 2.4 * j + seed, pitch = 0.79 - j * 0.075, len = scale * (3.71 + 0.56 * cos(j));
    const foot = y + scale * (2.83 + j * 0.24), reach = len * sin(pitch);
    b.part('paint', dye(rod(0.147 * scale, 0.035, len, 0, 0, 0, 6).rotateZ(-pitch).rotateY(-turn).translate(x, foot, z), bark));
    shrub(b, x + reach * cos(turn), foot + len * cos(pitch) - 1.25 * scale, z + reach * sin(turn),
      scale * (4.52 + 0.52 * sin(turn)), scale * 4.3, seed + j, true);
  }
}

export function evergreen(b: Building, x: number, y: number, z: number, h: number) {
  b.part('paint', dye(rod(0.18, 0.06, h * 0.8, x, y - 0.15, z), 0x594535));
  for (let i = 0; i < 9; i++) {
    const t = i / 9, at = y + h * (0.06 + 0.84 * t), r = h * (0.235 - t * 0.213);
    b.part('grass', dye(rod(r, r * 0.12, h * 0.21, x, at, z, 9), 0x3e541f));
    for (let j = 0; j < 8; j++) {
      const a = j * pi / 4 + i * 1.2;
      b.detail('crown', 0, at + 0.36 + 0.13 * sin(j + i), -r * 0.84, 1.29 * r, h * 0.168, x, z, a,
        j % 3 === 0 ? 0x9ebcbd : 0xb9c9ce);
    }
  }
}

// Entries around the rounded wall of Walker Gym. The higher door faces
// the path to the library. The shorter stair is beside the campus walk.
export function gymApproach(x: number, z: number, bearing: number, start: number, n: number, run: number) {
  const tall = n > 2, w = tall ? 2.28 : 1.91, rise = 0.165, level = start + n * rise;
  const lead = tall ? 0.62 : 0.96, range = lead + n * run;
  const c = cos(bearing), s = sin(bearing);
  const boxAt = (width: number, from: number, to: number, offset = 0) =>
    rect(width, to - from, offset, (to + from) / 2)
      .map(([u, v]): [number, number] => [x + c * u - s * v, z + s * u + c * v]);
  const treads = [...Array.from({ length: n }, (_, j) => {
    const v = -range + j * run;
    return { v, y: start + (j + 1) * rise, ring: boxAt(w, v, v + run) };
  }), { v: -lead, y: level, ring: boxAt(w, -lead, 0) }];
  const blocks = [boxAt(2.27, -0.48, 0.27), ...[-1, 1].map(side => boxAt(0.18, -range, -0.38, side * w / 2))];
  return { x, z, bearing, tall, w, lead, range, start, n, rise, run, level, treads, blocks };
}

export function gymEntry(b: Building, entry: ReturnType<typeof gymApproach>) {
  const { x, z, bearing, tall, w, lead, range, start, n, rise, run, level } = entry;
  const f = b.wall(x, z, bearing), cap = 0xc4b89e, trim = 0xe0d5be, door = 0x202d2b;
  f('brick', 0x59362c, 0, level + 1.61, 0.11, w + 0.34, 3.65, 0.81);
  f('paint', 0x191d1c, 0, level + 1.48, -0.345, 1.93, 3.02, 0.16);
  for (const side of [-1, 1]) {
    f('paint', door, 0.439 * side, level + 1.19, -0.46, 0.841, 2.37, 0.087);
    for (const u of [0.237, 0.621]) for (const [y, height] of [[1.02, 1.71], [2.06, 0.29]]) {
      f('paint', 0x38423f, u * side, level + y, -0.515, 0.351, height, 0);
      f('paint', door, u * side, level + y, -0.525, 0.281, height - 0.076, 0);
    }
    f('paint', 0xbbb6a5, side * 0.074, level + 1.16, -0.56, 0.041, 0.53, 0.084);
    f('stone', cap, side * 1.016, level + 1.57, -0.336, 0.243, 3.14, 0.35);
    f('stone', trim, side * 1.02, level + 1.58, -0.512, 0.139, 3.16, 0.071);
    f('stone', cap, side * 1.037, level + 3.03, -0.405, 0.331, 0.216, 0.43);
  }
  f('glass', 0x415956, 0, level + 2.698, -0.477, 1.714, 0.483, 0);
  f('stone', cap, 0, level + 3.26, -0.344, 2.49, 0.25, 0.61);
  f('stone', trim, 0, level + 3.42, -0.39, 2.79, 0.115, 0.79);
  f('lamp', 0xffedc0, 0, level + 3.07, -0.523, 0.32, 0.121, 0.1);
  f('stone', cap, 0, level - 0.73, -lead / 2, w, 1.46, lead);
  for (const { v, y } of entry.treads.slice(0, n)) {
    f('stone', 0xb2a48d, 0, y - 0.35, v + run * 0.5, w, 0.7, run);
    f('stone', trim, 0, y - 0.016, v - 0.008, w, 0.032, 0.037);
  }
  for (const side of [-1, 1]) {
    const u = side * w / 2, rail = b.wall(x + u * cos(bearing), z + u * sin(bearing), bearing + pi / 2);
    const pitch = Math.atan2(n * rise, n * run);
    if (tall) {
      for (let i = 0; i < n; i++) {
        rail('brick', 0x693f33, -range + run * (i + 0.5), start + i * rise - 0.42, 0, run, 1.42, 0.22);
      }
      rail('stone', cap, -range + run * n / 2, (level + start) / 2 + 0.298, 0,
        Math.hypot(n * run, n * rise) + 0.103, 0.174, 0.283, pitch);
    } else {
      for (const v of [-0.58, -range]) rail('paint', black, v, (v < -1 ? start : level) + 0.39, 0, 0.046, 1.21, 0.046);
      rail('paint', black, -range + run, (level + start) / 2 + 0.96, 0, Math.hypot(n * run, n * rise), 0.058, 0.054, pitch);
      rail('paint', black, -lead + 0.195, level + 0.96, 0, 0.423, 0.058, 0.055);
    }
  }
}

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
export function word(f: Wall, text: string, x: number, y: number, z: number, h: number, vertical = false, ink?: number) {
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

// A fanlight with a raised surround. Straight joints between the individual arch stones.
export function arch(f: Wall, m: Finish, colour: number, x: number, y: number, z: number, radius: number, rise: number, width: number, n = 13) {
  for (let j = 0; j < n; j++) {
    const a = j * pi / n, b = (j + 1) * pi / n;
    const dx = radius * (cos(b) - cos(a)), dy = rise * (sin(b) - sin(a));
    f(m, colour, x + radius * cos(a) + dx / 2, y + rise * sin(a) + dy / 2, z,
      Math.hypot(dx, dy) + width * 0.12, width, width * 0.86, Math.atan2(dy, dx));
  }
}

// A wall has its own horizontal axis, with negative depth towards the viewer.
// Panels are drawn in elevation, then turned into the same frame as the masonry.
export function panel(b: Building, m: Finish, rgb: number, outline: P2[], z: number, d: number,
  x = 0, depth = 0, turn = 0) {
  const g = prism(outline.map(([u, y]) => [u, -y]), z, z + d, rgb);
  b.part(m, g.rotateX(pi / 2).rotateY(-turn).translate(x, 0, depth));
}

export function lantern(b: Building, x: number, z: number, foot: number, h: number) {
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
export function stairCourt(width: number, from: number, to: number, door: number, base: number, top: number,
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

export function steps(b: Building, width: number, from: number, to: number, door: number, base: number,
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

// Continuous glass, split into individual panes so the reflections vary across a bay.
export const mullion = 0x48515a, aluminium = 0xbac1c2, blueGlass = [0x3d677a, 0x48788b, 0x4c8499, 0x365867];
export function glazing(f: Wall, x: number, z: number, width: number, low: number, high: number, cols: number, rows: number, frame = mullion) {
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

export function entrance(f: Wall, u: number, v: number, level: number, bays: number) {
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

export function parkBench(b: Building, x: number, y: number, z: number, a: number) {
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

export function studyTable(b: Building, x: number, y: number, z: number) {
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
