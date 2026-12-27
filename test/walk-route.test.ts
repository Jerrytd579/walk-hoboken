import { expect, it } from 'vitest';
import { toStevens } from '../cities/hoboken/city';
import { originAt } from '../src/shared/geo';
import { walkDistance, WalkRoute } from '../src/walk-route';

const origin = originAt(40.735942, -74.027433);
const walk = new WalkRoute(origin, toStevens);

it('measures the actual bends of the Hoboken walk and faces along the first leg', () => {
  const start = walk.guide(0, 0, 208 * Math.PI / 180);
  expect(start.progress).toBe(0);
  expect(start.next).toBe('Hudson Place');
  expect(start.turn).toBe('right');
  expect(Math.abs(start.bearing)).toBeLessThan(0.03);
  expect(walk.length).toBeCloseTo(1145, -1);
  expect(walkDistance(walk.length)).toBe('0.71 mi');
  expect(walkDistance(15.24)).toBe('50 ft');
});

it('announces street changes and skips the small bends around obstacles', () => {
  const changes = walk.points.slice(0, -1).map((a, i) => {
    const b = walk.points[i + 1], yaw = Math.atan2(b.x - a.x, a.z - b.z);
    const g = walk.guide((a.x + b.x) / 2, (a.z + b.z) / 2, yaw);
    return g.turn + ' ' + g.next;
  });
  expect([...new Set(changes)]).toEqual(['right Hudson Place', 'right Hudson Street', 'left Newark Street',
    'right Washington Street', 'right 5th Street', 'left Hudson Street', 'finish Stevens Institute of Technology']);
});

it('rejoins from either side, gives a U-turn when facing back and accepts joining mid-route', () => {
  const a = walk.points[8], b = walk.points[9], x = (a.x + b.x) / 2, z = (a.z + b.z) / 2;
  const forward = walk.guide(x, z, 0.22);
  expect(forward.progress).toBeCloseTo((a.at + b.at) / (2 * walk.length), 5);
  expect(forward.street).toBe('Washington Street');
  expect(walk.guide(x, z, Math.PI).turn).toBe('back');
  expect(walk.guide(x + 70, z, 0).turn).toBe('rejoin');
  expect(walk.guide(x + 70, z, 0).bearing).toBeLessThan(0);
  expect(walk.guide(x - 70, z, 0).bearing).toBeGreaterThan(0);
});

it('uses distance to campus for arrival, even when starting from a different map origin', () => {
  const route = new WalkRoute(originAt(40.742423, -74.0281399), toStevens);
  expect(route.guide(0, 0, 0)).toMatchObject({ turn: 'arrived', remaining: 0, progress: 1 });
  expect(route.guide(0, -30, 0).turn).toBe('rejoin');
});
