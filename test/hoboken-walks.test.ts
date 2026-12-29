import { expect, it } from 'vitest';
import hoboken, { toStevens } from '../cities/hoboken/city';
import { readHash } from '../src/places';
import { readWalk, routeFor, startOf, walkHome, walkLink, walks } from '../src/hoboken-walks';
import { originAt, toLocal } from '../src/shared/geo';
import { walkDistance } from '../src/walk-route';

const origin = originAt(hoboken.start.lat, hoboken.start.lon);

it('joins the two walks at Stevens Hall and finishes beside the anchor', () => {
  expect(startOf('terminal')).toMatchObject({ lat: hoboken.start.lat, lon: hoboken.start.lon, look: hoboken.start.look });
  const [lat, lon] = toStevens.at(-1)!;
  expect(startOf('campus')).toMatchObject({ lat, lon, exact: true });
  const walk = routeFor(origin, 'campus')!;
  const last = routeFor(origin, 'terminal')!.points.at(-1)!;
  expect(walk.points[0]).toMatchObject({ x: last.x, z: last.z });
  expect(walk.length).toBeGreaterThan(470);
  expect(walkDistance(walk.length)).toBe('0.30 mi');
  expect(walk.guide(last.x, last.z, walks.campus.look * Math.PI / 180)).toMatchObject({
    next: '6th Street', turn: 'right', progress: 0,
  });
  const lawn = hoboken.stops.find(s => s.name === 'Stevens Institute of Technology')!;
  const at = originAt(lawn.lat, lawn.lon);
  expect(routeFor(at, 'campus')!.guide(0, 0, 0)).toMatchObject({ turn: 'arrived', remaining: 0 });
});

it('follows the north sidewalk under Gateway, turns at River Terrace and passes Morton', () => {
  const walk = routeFor(origin, 'campus')!;
  const turns = walk.points.flatMap((a, i) => {
    const b = walk.points[i + 1];
    if (!b || !a.turn) return [];
    const yaw = Math.atan2(b.x - a.x, a.z - b.z);
    const d = walk.guide(a.x, a.z, yaw);
    return [d.turn + ' ' + d.next];
  });
  expect(turns).toEqual(['right 6th Street', 'left River Terrace', 'right Morton Hall', 'left Kidde Hall',
    'right Walker Gym', 'left Schaefer Center', 'right University Center', 'left Campus lawn', 'finish Castle Point Lawn']);
  const [x, z] = toLocal(origin, 40.7432672, -74.0275845);
  const bridge = walk.guide(x, z, 103 * Math.PI / 180);
  expect(bridge.gap).toBeLessThan(1);
  expect(bridge.turn).toBe('left');
  expect(bridge.next).toBe('River Terrace');
  expect(walk.guide(x, z, -1.34).turn).toBe('back');
  expect(walk.guide(0, 0, 0).turn).toBe('rejoin');
});

it('removes the guide in free walk and outside Hoboken', () => {
  expect(routeFor(origin, 'free')).toBeUndefined();
  expect(routeFor(originAt(47.60932, -122.33942), 'campus')).toBeUndefined();
});

it('opens a campus link at Stevens Hall and shares the chosen walk with an exact pin', () => {
  expect(walkHome(readWalk('?walk=campus'))).toMatchObject({ lat: startOf('campus').lat, lon: startOf('campus').lon, exact: true });
  for (const mode of ['terminal', 'campus', 'free'] as const) {
    const pin = { ...hoboken.start, lat: 40.743268, lon: -74.027585, look: 103, aim: [19.49, 4.5, 13] as [number, number, number] };
    const url = new URL(walkLink('https://example.org/walk-hoboken/?lang=en&walk=free#old', pin, mode));
    expect(url.pathname).toBe('/walk-hoboken/');
    expect(url.searchParams.get('lang')).toBe('en');
    expect(readWalk(url.search)).toBe(mode);
    expect(readHash(url.hash)).toMatchObject(pin);
  }
});

it('keeps old links and other cities independent of the new choices', () => {
  expect(readWalk('')).toBe('terminal');
  expect(readWalk('?walk=unknown')).toBe('terminal');
  expect(walkHome('free')).toEqual(hoboken.start);
  const other = { lat: 47.61, lon: -122.33, cc: 'us', name: 'Seattle' };
  const url = new URL(walkLink('https://example.org/?walk=campus', other, 'campus'));
  expect(url.searchParams.has('walk')).toBe(false);
  expect(readHash(url.hash)).toMatchObject(other);
});
