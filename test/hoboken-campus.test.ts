import { Line3, Vector3 } from 'three';
import { expect, it } from 'vitest';
import models from '../cities/hoboken/landmarks';
import { bodiesOf, type Landmark } from '../src/landmarks';
import { Floors, holds } from '../src/shared/floor';

type Point = [number, number];

function site(name: string): Landmark {
  const mark = models.find(m => m.name === name);
  if (!mark) throw new Error(name);
  return mark;
}

// Sample in the same local metres as each building, before the whole site is
// rotated. Test the actual walls, including railings, tree trunks and piers.
function sample(path: Point[], visit: (x: number, z: number) => void) {
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1], dx = path[i][0] - x, dz = path[i][1] - z;
    const count = Math.ceil(Math.hypot(dx, dz) / 0.025);
    for (let j = 0; j <= count; j++) visit(x + dx * j / count, z + dz * j / count);
  }
}

function clearance(mark: Landmark, path: Point[]) {
  const lines = bodiesOf([{ mark: { ...mark, look: 0 }, x: 0, z: 0 }]);
  const edges: Line3[] = [];
  for (let i = 0; i < lines.length; i += 4) {
    edges.push(new Line3(new Vector3(lines[i], 0, lines[i + 1]), new Vector3(lines[i + 2], 0, lines[i + 3])));
  }
  const p = new Vector3(), near = new Vector3();
  let width = Infinity;
  sample(path, (x, z) => {
    p.set(x, 0, z);
    for (const edge of edges) width = Math.min(width, p.distanceToSquared(edge.closestPointToPoint(p, true, near)));
  });
  return Math.sqrt(width);
}

it('keeps every ground piece convex so the walker and the paving use the same outline', () => {
  for (const mark of models as Landmark[]) {
    const floor = mark.floor?.();
    if (!floor) continue;
    for (const p of [...floor.own, ...floor.slabs.map(s => s.p)]) {
      for (let i = 0; i < p.length; i += 2) {
        expect(holds(p, p[i], p[i + 1]), `${mark.name} near ${p[i]}, ${p[i + 1]}`).toBe(true);
      }
    }
  }
});

const howe = site('Wesley J. Howe Center');
const ramp: Point[] = [[23.3, 13.49], [21.76, 13.49], [21.76, 5.81], [19.82, 5.81], [19.82, 15.27], [20.9, 15.27]];

it('connects both Howe ramp runs to the same landing as the four steps', () => {
  const floors = new Floors([howe.floor!()], (x, z) => x === 0 && z === 0 ? 0 : -0.44);
  const height = (x: number, z: number) => {
    const rise = floors.rise(x, z);
    if (rise === undefined) throw new Error(`Missing paving at ${x}, ${z}`);
    return rise - 0.44;
  };
  let previous = height(...ramp[0]), largest = 0;
  sample(ramp, (x, z) => {
    const y = height(x, z);
    largest = Math.max(largest, Math.abs(y - previous));
    previous = y;
  });
  expect(largest).toBeLessThan(0.025);
  const levels = [23.3, 22.61, 22.23, 21.85, 21.47, 20.9].map(x => height(x, 16.74));
  for (let i = 1; i <= 4; i++) expect(levels[i] - levels[i - 1]).toBeCloseTo(0.16, 2);
  expect(levels[4]).toBeCloseTo(levels[5]);
  expect(previous).toBeCloseTo(levels[5]);
});

it('keeps the covered lane and both approaches open behind the glass', () => {
  expect(clearance(howe, ramp)).toBeGreaterThan(0.32);
  expect(clearance(howe, [[26.8, 8], [26.8, 26]])).toBeGreaterThan(0.32);
  expect(clearance(howe, [[26.8, 16.74], [20.94, 16.74]])).toBeGreaterThan(0.32);
  expect(clearance(howe, [[31, 16.74], [27, 16.74]])).toBeLessThan(0.02);
});

it('leaves a central aisle between the two rows of tables on the Howe terrace', () => {
  expect(clearance(howe, [[20.69, -7.77], [14.76, -7.77]])).toBeGreaterThan(0.32);
});

it('keeps the lawn path and crosswalk under the Schaefer canopy clear of piers and planting', () => {
  const gym = site('Schaefer Athletic Center');
  expect(clearance(gym, [[19.4, -41.2], [19.4, -15.5]])).toBeGreaterThan(0.32);
  expect(clearance(gym, [[-20, -16.43], [23.34, -16.43]])).toBeGreaterThan(0.32);
});

it('connects the Williams Library arcade to its front door', () => {
  const library = site('Samuel C. Williams Library');
  expect(clearance(library, [[-10.25, -31], [-10.25, -14.43], [-7.58, -14.43]])).toBeGreaterThan(0.32);
  expect(clearance(library, [[-34, -14.43], [-10.25, -14.43]])).toBeGreaterThan(0.32);
});
