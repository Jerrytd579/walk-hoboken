import { BufferAttribute, BufferGeometry, Color, Mesh, MeshStandardMaterial } from 'three';
import type { Landmark } from '../../../src/landmarks';
import { ngon, type P2 } from '../../../src/landmarks/kit';

const { sin, cos, PI } = Math;
const turn = PI * 2;
const grade = (x: number, z: number) => 0.021 * x - 0.043 * z;
const beds = [[0.36, 1.38, 4.75], [-1.21, -0.19, 4.92], [-2.74, -1.68, 4.93], [1.96, 2.95, 4.75]];
const polar = (r: number, a: number): P2 => [r * cos(a), r * sin(a)];
function bed(start: number, end: number, inner: number) {
  const arc = (r: number) => Array.from({ length: 10 }, (_, i) => polar(r, start + i * (end - start) / 9));
  return [...arc(6), ...arc(inner).reverse()];
}

// One vertex-coloured mesh for the cast figures, pedestal and flower beds.
type Section = [x: number, y: number, z: number, radius: number, depth?: number];
class Casting {
  readonly pos: number[] = [];
  readonly colors: number[] = [];
  readonly faces: number[] = [];
  private tint = new Color();

  vertex(x: number, y: number, z: number, rgb: number, light = 1) {
    const c = this.tint.setHex(rgb);
    this.colors.push(c.r * light, c.g * light, c.b * light);
    return this.pos.push(x, y, z) / 3 - 1;
  }

  stitch(a: number, b: number, n: number) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      this.faces.push(a + i, a + j, b + j, a + i, b + j, b + i);
    }
  }

  // Sweep elliptical sections along the profile. Narrow sections give sharp
  // bends at the hocks and knees without a pile of overlapping cylinders.
  form(rgb: number, path: Section[], n = 9) {
    for (let i = 0; i < path.length; i++) {
      const [x, y, z, r, d = r] = path[i], lo = path[Math.max(0, i - 1)], hi = path[Math.min(path.length - 1, i + 1)];
      const a = Math.atan2(hi[1] - lo[1], hi[0] - lo[0]), start = this.pos.length / 3;
      for (let j = 0; j < n; j++) {
        const angle = j * turn / n, t = r * cos(angle);
        this.vertex(x - sin(a) * t, y + cos(a) * t, z + d * sin(angle), rgb, 0.93 + 0.07 * cos(angle + i * 0.36));
      }
      if (i) this.stitch(start - n, start, n);
      if (i === 0 || i === path.length - 1) {
        for (let j = 1; j < n - 1; j++) this.faces.push(start, start + j + (i ? 0 : 1), start + j + (i ? 1 : 0));
      }
    }
  }

  // Rings run clockwise from above, so the outside faces up as they taper in.
  ring(points: P2[], layers: [scale: number, height: number, rgb: number][], slope: boolean) {
    for (let i = 0; i < layers.length; i++) {
      const [s, h, rgb] = layers[i], start = this.pos.length / 3;
      for (const [x, z] of points) this.vertex(s * x, h + (slope ? grade(s * x, s * z) : 0), s * z, rgb);
      if (i) this.stitch(start, start - points.length, points.length);
    }
  }

  finish() {
    const g = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3))
      .setAttribute('color', new BufferAttribute(new Float32Array(this.colors), 3)).setIndex(this.faces);
    g.computeVertexNormals();
    return new Mesh(g, new MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.18 }));
  }
}

function planting(m: Casting, start: number, end: number, inside: number, outside: number) {
  const n = Math.ceil((end - start) * outside / 0.19);
  // A lip on each side of the bed follows the slope across the lawn.
  const layers = [
    [inside, -0.14, 0x776d5f], [inside, 0.16, 0xa99a89], [inside + 0.085, 0.18, 0xd6c5ae],
    [inside + 0.09, 0.14, 0x42371e], [(inside + outside) / 2, 0.22, 0x465624],
    [outside - 0.09, 0.14, 0x42371e], [outside - 0.085, 0.18, 0xd6c5ae],
    [outside, 0.16, 0xa99a89], [outside, -0.14, 0x776d5f],
  ];
  const base = m.pos.length / 3, cols = layers.length;
  for (let i = 0; i <= n; i++) {
    const a = start + (end - start) * i / n, at = base + i * cols;
    for (const [r, y, rgb] of layers) {
      const [x, z] = polar(r, a);
      m.vertex(x, grade(x, z) + y, z, rgb);
    }
    if (i) for (let j = at; j < at + cols - 1; j++) {
      m.faces.push(j - cols, j, j + 1, j - cols, j + 1, j + 1 - cols);
    }
    if (i === 0 || i === n) for (let k = at + 1; k < at + cols - 1; k++) {
      m.faces.push(at, k + (i ? 1 : 0), k + (i ? 0 : 1));
    }
  }

  if (end - start < turn) for (const a of [start, end - 0.018]) {
    const [x0, z0] = polar(inside, a), [x1, z1] = polar(outside, a);
    const [x2, z2] = polar(outside, a + 0.018), [x3, z3] = polar(inside, a + 0.018);
    const rim: P2[] = [[x0, z0], [x1, z1], [x2, z2], [x3, z3]];
    m.ring(rim, [[1, -0.075, 0x786954], [1, 0.183, 0xc9bca3]], true);
    const k = m.pos.length / 3 - 4;
    m.faces.push(k, k + 2, k + 1, k, k + 3, k + 2);
  }

  const rows = Math.max(2, Math.round((outside - inside) / 0.24));
  const bloom = [0x5942ad, 0x442b7a, 0x9073e2, 0xe3e5fb, 0x66339b, 0x673bcd, 0x321f78];
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
    const t = i * 13 + j * 7.3;
    const a = start + (end - start) * (i + 0.5 + 0.24 * sin(t)) / n;
    const [x, z] = polar(inside + 0.08 + (outside - inside - 0.16) * (j + 0.5 + 0.18 * cos(t)) / rows, a);
    const y = grade(x, z) + 0.265 + 0.041 * sin(t * 0.83);
    const p = m.vertex(x, y, z, 0x65872d);
    for (let k = 0; k < 5; k++) {
      const angle = t + k * turn / 5;
      m.vertex(x + 0.17 * cos(angle), y - 0.108, z + 0.17 * sin(angle), 0x2f471f);
      m.faces.push(p, p + 1 + (k + 1) % 5, p + k + 1);
    }
    const tint = bloom[(i + j * 3) % bloom.length];
    for (let k = 0; k < 4; k++) {
      const angle = a + t + k * PI / 2;
      m.vertex(x + 0.067 * cos(angle), y + 0.052, z + 0.067 * sin(angle), tint);
    }
    const tip = m.vertex(x, y + 0.084, z, i % 3 ? tint : 0xe1c18a);
    for (let k = 0; k < 4; k++) {
      const v = p + 6 + k, w = p + 6 + (k + 1) % 4;
      m.faces.push(p, v, w, tip, w, v);
    }
  }
}

function foundation(m: Casting) {
  const concrete = 0x9a998f, lip = 0xd8cfbe;
  m.ring(ngon(1, 56), [
    [2.4, -0.24, 0x655f56], [2.4, 0.65, concrete], [2.38, 0.69, lip],
    [2.32, 0.71, lip], [1.87, 0.71, concrete], [0, 0.71, concrete],
  ], false);
  const rock = ngon(1, 26).map(([x, z], i): P2 => [2.03 * x + 0.07 * sin(i * 8), 1.26 * z + 0.081 * cos(i * 17)]);
  for (let i = 0; i < 4; i++) {
    const start = m.pos.length / 3;
    for (let j = 0; j < rock.length; j++) {
      const [x, z] = rock[j], s = [1, 0.95, 0.82, 0][i], relief = (0.18 * x * s + 0.06 * sin(j * 14) * s);
      m.vertex(s * x, [0.67, 0.95 + relief * 0.65, 1.24 + relief, 1.32][i], s * z,
        [0x69665c, 0x938e81, 0xb1ad9e, 0x9c9b8e][i], 0.93 + 0.07 * sin(j * 7));
    }
    if (i) m.stitch(start, start - rock.length, rock.length);
  }
  planting(m, 0, turn, 2.37, 2.92);
  for (const [start, end, inner] of beds) planting(m, start, end, inner, 6);
}

// A small, stylized silhouette for the campus tour. Local +x points toward
// the river. The rider reaches down on the side facing the University Center.
const alloy = 0xc0bdaf, shine = 0xe0ded5, shadow = 0x8f918c, dark = 0x555957;
function horse(m: Casting) {
  // Rump, barrel, chest and the arch of the neck.
  m.form(alloy, [
    [-1.33, 2.53, 0, 0.12], [-1.19, 2.56, 0, 0.37, 0.4], [-0.89, 2.63, 0, 0.52, 0.51],
    [-0.49, 2.75, 0, 0.49, 0.42], [-0.07, 2.94, 0, 0.56, 0.49], [0.35, 3.14, 0, 0.63, 0.54],
    [0.65, 3.29, 0, 0.56, 0.46], [0.83, 3.37, 0, 0.35], [0.92, 3.45, 0, 0.17],
  ], 16);
  m.form(alloy, [
    [0.46, 3.35, 0, 0.5, 0.39], [0.41, 3.63, 0, 0.46, 0.34], [0.31, 3.89, 0, 0.37, 0.29],
    [0.28, 4.15, 0, 0.26, 0.22], [0.4, 4.4, 0, 0.21, 0.2],
  ], 13);
  m.form(shine, [
    [0.16, 4.39, 0, 0.11], [0.31, 4.4, 0, 0.23, 0.21], [0.53, 4.41, 0, 0.27, 0.24],
    [0.7, 4.4, 0, 0.22, 0.18], [1.05, 4.36, 0, 0.12, 0.14], [1.24, 4.37, 0, 0.14, 0.15],
    [1.31, 4.38, 0, 0.07, 0.09],
  ], 13);
  m.form(alloy, [[0.54, 4.25, 0, 0.12], [0.83, 4.2, 0, 0.085], [1.16, 4.12, 0, 0.048, 0.11]]);
  for (const s of [-1, 1]) {
    m.form(alloy, [[0.29, 4.52, s * 0.11, 0.11], [0.24, 4.7, s * 0.15, 0.078], [0.23, 4.86, s * 0.21, 0.009]], 7);
    m.form(dark, [[0.57, 4.47, 0.21 * s, 0.014], [0.63, 4.48, 0.217 * s, 0.041], [0.68, 4.49, 0.19 * s, 0.01]]);
    m.form(dark, [[1.16, 4.38, 0.14 * s, 0.018], [1.21, 4.4, 0.14 * s, 0.034], [1.25, 4.43, 0.122 * s, 0.008]]);
    m.form(shadow, [[0.22, 4.44, s * 0.093, 0.081], [0.02, 4.15, s * 0.123, 0.111],
      [-0.053, 3.93, s * 0.128, 0.082], [-0.28, 3.58, s * 0.23, 0.02]]);
    for (let i = 0; i < 6; i++) {
      const y = 4.45 - i * 0.114;
      m.form(i % 2 ? alloy : shine, [[0.16, y, s * 0.14, 0.069], [-0.038, y - 0.137, 0.165 * s, 0.062],
        [-0.15 + 0.07 * sin(i), y - 0.21, s * 0.15, 0.008]], 5);
    }
    // Haunches, bent hocks and feet bear weight at different points of the rock.
    const z = s * 0.315, x = s < 0 ? 0.29 : -0.41;
    m.form(alloy, [[-0.96, 2.97, z, 0.127], [-0.95, 2.65, z, 0.366, 0.242],
      [-0.81, 2.35, z, 0.272, 0.205], [-0.68, 2.19, z, 0.204], [-0.94, 2.04, z, 0.145],
      [-1.16 + x, 1.78, z, 0.092], [-1.06 + x, 1.7, z, 0.08],
      [-0.49 + x, 1.4 + x * 0.2, z, 0.073], [-0.43 + x, 1.33 + x * 0.2, z, 0.098]]);
    m.form(shadow, [[-0.44 + x, 1.36 + x * 0.2, z, 0.092], [-0.28 + x, 1.24 + x * 0.2, z, 0.119],
      [-0.21 + x, 1.18 + x * 0.2, z, 0.135]]);
    m.form(alloy, [[0.23, 3.57, z, 0.114], [0.45, 3.29, z, 0.256, 0.217], [0.69, 3.06, z, 0.181]]);
  }
  m.form(alloy, [[0.56, 3.11, 0.31, 0.17], [0.89, 3.24, 0.33, 0.146], [1.49, 3.39, 0.38, 0.079],
    [1.69, 3.45, 0.4, 0.106], [1.76, 3.32, 0.4, 0.085], [1.74, 2.99, 0.41, 0.067],
    [1.69, 2.87, 0.41, 0.086], [1.55, 2.8, 0.41, 0.072]]);
  m.form(shadow, [[1.61, 2.82, 0.41, 0.082], [1.52, 2.8, 0.41, 0.113], [1.36, 2.77, 0.41, 0.123]]);
  m.form(alloy, [[0.6, 3.2, -0.32, 0.18], [0.84, 2.95, -0.31, 0.148], [0.91, 2.56, -0.3, 0.088],
    [0.99, 2.41, -0.28, 0.106], [1.05, 1.86, -0.28, 0.069], [1.1, 1.74, -0.26, 0.095],
    [1.17, 1.63, -0.26, 0.075]]);
  m.form(shadow, [[1.13, 1.7, -0.26, 0.087], [1.21, 1.58, -0.26, 0.134], [1.28, 1.45, -0.26, 0.144]]);
  for (let i = -1; i <= 1; i++) {
    m.form(i ? shadow : alloy, [[-1.12, 2.76, 0.09 * i, 0.118], [-1.4, 2.71, 0.13 * i, 0.134],
      [-1.66, 2.47 + 0.09 * i, 0.17 * i, 0.099], [-1.92, 2.43 + 0.12 * i, 0.2 * i, 0.065],
      [-2.11, 2.54 + 0.19 * i, 0.236 * i, 0.008]]);
  }
}

function bearers(m: Casting) {
  // Rider, seated behind the shoulders with one knee bent toward the neck.
  m.form(alloy, [[-0.54, 3.19, 0, 0.21], [-0.53, 3.38, 0.09, 0.218, 0.245],
    [-0.46, 3.56, 0.19, 0.156, 0.185], [-0.28, 3.74, 0.37, 0.206, 0.241],
    [-0.14, 3.79, 0.54, 0.172, 0.212], [-0.02, 3.81, 0.62, 0.096]]);
  m.form(shine, [[-0.054, 3.79, 0.61, 0.08], [0.06, 3.88, 0.68, 0.15, 0.132],
    [0.19, 3.87, 0.72, 0.16, 0.14], [0.263, 3.79, 0.749, 0.085]]);
  m.form(shadow, [[-0.065, 3.89, 0.64, 0.071], [0.08, 3.97, 0.68, 0.092, 0.146],
    [0.21, 3.96, 0.73, 0.079, 0.128], [0.27, 3.905, 0.741, 0.036]]);
  m.form(shadow, [[-0.65, 3.28, 0, 0.181, 0.29], [-0.48, 3.33, 0, 0.194, 0.346],
    [-0.33, 3.37, 0.061, 0.126, 0.289]]);
  for (const side of [-1, 1]) {
    m.form(alloy, [[-0.54, 3.32, 0.21 * side, 0.168], [-0.27, 3.34, side * 0.455, 0.156],
      [0.036, 3.4, side * 0.511, 0.114], [0.133, 3.41, side * 0.547, 0.095],
      [0.34, 3.16, side * 0.554, 0.095], [0.665, 2.88, side * 0.538, 0.049],
      [0.696, 2.833, side * 0.536, 0.062], [0.916, 2.89, side * 0.536, 0.05]]);
  }
  m.form(alloy, [[-0.145, 3.83, 0.339, 0.123], [-0.038, 3.94, 0.246, 0.091],
    [0.094, 4.08, 0.175, 0.077], [0.246, 4.23, 0.181, 0.063], [0.29, 4.28, 0.181, 0.087]]);
  m.form(shine, [[-0.224, 3.737, 0.637, 0.127], [-0.215, 3.603, 0.731, 0.108],
    [-0.181, 3.373, 0.85, 0.09], [-0.148, 3.243, 0.916, 0.076],
    [0.024, 3.023, 0.989, 0.06], [0.107, 2.91, 1.004, 0.076]]);

  // A second figure braces against the boulder, passing up the torch.
  for (const side of [-1, 1]) {
    const z = 0.67 + 0.13 * side;
    m.form(alloy, [[-0.38, 1.419, z, 0.141], [-0.615, 1.385, z, 0.139],
      [-0.956, 1.278 + 0.021 * side, z, 0.093], [-1.182, 1.23, z, 0.105],
      [-1.512, 1.087, z + 0.03 * side, 0.044], [-1.635, 1.056, z, 0.058], [-1.747, 1.002, z, 0.035]]);
  }
  m.form(shadow, [[-0.684, 1.377, 0.67, 0.164, 0.281], [-0.44, 1.421, 0.67, 0.202, 0.267],
    [-0.294, 1.476, 0.67, 0.161, 0.205]]);
  m.form(alloy, [[-0.373, 1.447, 0.67, 0.171], [-0.185, 1.52, 0.68, 0.176, 0.21],
    [0.18, 1.64, 0.653, 0.21, 0.277], [0.38, 1.755, 0.67, 0.173, 0.254], [0.482, 1.846, 0.67, 0.103]]);
  m.form(shine, [[0.429, 1.78, 0.658, 0.087], [0.54, 1.901, 0.67, 0.165, 0.147],
    [0.648, 2.038, 0.644, 0.144], [0.667, 2.121, 0.634, 0.07]]);
  m.form(shadow, [[0.587, 1.879, 0.583, 0.042], [0.727, 1.969, 0.604, 0.089, 0.143],
    [0.728, 2.088, 0.633, 0.092, 0.121], [0.624, 2.15, 0.665, 0.045]]);
  m.form(alloy, [[0.28, 1.737, 0.487, 0.11], [0.567, 1.524, 0.434, 0.091],
    [0.721, 1.465, 0.47, 0.079], [1.029, 1.51, 0.54, 0.056], [1.15, 1.469, 0.54, 0.06]]);
  m.form(shine, [[0.291, 1.719, 0.832, 0.132], [0.325, 1.944, 0.926, 0.103],
    [0.313, 2.125, 1.037, 0.074], [0.22, 2.324, 1.017, 0.066],
    [0.176, 2.482, 1.01, 0.053], [0.155, 2.553, 1.008, 0.076]]);

  m.form(shadow, [[0.18, 2.385, 1.01, 0.042], [0.079, 3.072, 1, 0.048],
    [0.066, 3.12, 1, 0.132], [0.064, 3.154, 1, 0.131]]);
  for (const s of [-1, 0, 1]) {
    m.form(shine, [[0.06 + 0.051 * s, 3.135, 1, 0.079], [0.113 + s * 0.09, 3.24, 1, 0.063],
      [0.07 + 0.134 * s, 3.354, 1 + 0.047 * s, 0.043], [0.078 + s * 0.14, s ? 3.472 : 3.615, 1, 0.006]]);
  }
}

function build() {
  const m = new Casting();
  foundation(m);
  horse(m);
  bearers(m);
  return m.finish();
}

export const torch: Landmark = {
  name: 'The Torch Bearers', lat: 40.7446213, lon: -74.0247849, look: 13,
  body: [ngon(2.85, 24), ...beds.map(([a, b, r]) => bed(a, b, r))],
  frontage: { width: 0, noParking: 0, free: [[0, 0, 6.4]] },
  floor() {
    const p = ngon(6, 48).flat(), f = { x: 0, z: 0, dx: 1, dz: 0 };
    return { x: 0, z: 0, own: [p], slabs: [{ p, f, kind: 13.0625, rgb: 0xc7bba5, up: 0.075, clear: true }], kerbs: [] };
  },
  build,
};
