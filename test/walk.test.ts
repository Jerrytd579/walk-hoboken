import { expect, it } from 'vitest';
import { Walk, RUN_SPEED, WALK_SPEED, type Walker, type WalkWorld } from '../src/walk';
import type { Input } from '../src/rider';

function street(changes: Partial<WalkWorld> = {}) {
  const world: WalkWorld = {
    floor: () => ({ y: 0, rise: 0, deck: false }),
    tile: () => ({} as NonNullable<ReturnType<WalkWorld['tile']>>),
    land: () => 0, wet: () => false, onPier: () => false,
    push: () => 0, confine: () => 0, shove: () => 0, gather: () => true,
    walkway: () => undefined, under: () => ({ y: 0, rise: 0, deck: false }), ...changes,
  };
  const p: Walker = { x: 0, y: 0, z: 0, yaw: 0, v: 0, vy: 0, ridden: 0, air: false, roof: false, deck: false };
  const walk = new Walk();
  const move = (keys: Partial<Input>, frames = 60) => {
    for (let n = 0; n < frames; n++) walk.update(1 / 60, { go: 0, brake: 0, turn: 0, hop: false, sprint: false, ...keys }, p, world);
  };
  return { p, walk, move };
}

it('walks at human pace, strafes relative to heading and limits diagonals', () => {
  const a = street(), b = street(), c = street();
  a.move({ go: 1 });
  b.move({ go: 1, strafe: 1 });
  c.p.yaw = Math.PI / 2;
  c.move({ strafe: 1 });
  expect(a.p.v).toBeCloseTo(WALK_SPEED);
  expect(-a.p.z).toBeCloseTo(b.p.ridden);
  expect(b.p.x).toBeCloseTo(-b.p.z);
  expect(c.p.z).toBeCloseTo(-a.p.z);
  expect(c.p.x).toBeCloseTo(0);
  a.move({ go: 1, sprint: true });
  expect(a.p.v).toBeCloseTo(RUN_SPEED);
  a.move({});
  expect(a.p.v).toBe(0);
});

it('turns without rolling and backs up independently of pitch', () => {
  const { p, move } = street();
  move({ turn: 1 });
  expect(p.ridden).toBe(0);
  expect(p.yaw).toBeCloseTo(2.15);
  move({ brake: 1 });
  expect(p.x).toBeLessThan(0);
});

it('steps over a curb and rejects unwalkable ledges and water', () => {
  const curb = (height: number) => street({ floor: (_x, z) => ({ y: z < -0.5 ? height : 0, rise: 0, deck: false }) });
  const a = curb(0.15), b = curb(3), c = street({ wet: (_, z) => z < -0.5 });
  for (const s of [a, b, c]) s.move({ go: 1 });
  expect(a.p.y).toBeCloseTo(0.15);
  expect(b.p.z).toBeGreaterThanOrEqual(-0.5);
  expect(c.p.z).toBeGreaterThanOrEqual(-0.5);
  expect(c.p.v).toBe(0);
});

it('can cross a deck over water and stops at an unloaded tile', () => {
  const a = street({ wet: () => true, floor: () => ({ y: 0, deck: true, rise: 0 }) });
  a.move({ go: 1 });
  expect(a.p.z).toBeLessThan(-1);
  const b = street({ tile: () => undefined });
  b.move({ go: 1 });
  expect(b.p.ridden).toBe(0);
});

it('slides along walls without a bicycle nose or a speed boost', () => {
  const { p, move } = street({ push: (point, r) => {
    const d = Math.max(0, point.x + r - 1);
    point.x -= d;
    return d;
  } });
  move({ go: 1, strafe: 1, sprint: true });
  expect(p.x).toBeCloseTo(0.68);
  expect(p.z).toBeLessThan(-2);
});

it('jumps, rejects a second jump in the air and lands on the pavement', () => {
  const { p, move, walk } = street();
  move({ hop: true }, 1);
  move({}, 17);
  expect(p.air).toBe(true);
  expect(p.y).toBeGreaterThan(0.5);
  move({ hop: true }, 1);
  expect(p.vy).toBeLessThan(1);
  move({}, 40);
  expect(p.air).toBe(false);
  expect(p.y).toBe(0);
  expect(walk.ground).toBe(0);
});
