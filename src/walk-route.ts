import { clamp, toLocal, type Origin } from './shared/geo';

type Waypoint = readonly [number, number, string?];
interface Point { x: number; z: number; at: number; street: string; turn?: string }
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const angle = (n: number) => Math.atan2(Math.sin(n), Math.cos(n));

/** A guide, not a checkpoint list. You can leave the route, walk back or join it halfway. */
export class WalkRoute {
  readonly points: Point[] = [];
  readonly length: number;

  constructor(origin: Origin, path: readonly Waypoint[]) {
    let at = 0, street = '';
    for (const [lat, lon, turn] of path) {
      const [x, z] = toLocal(origin, lat, lon);
      street = turn ?? street;
      const point = { x, z, at, street, turn };
      const previous = this.points.at(-1);
      if (previous) {
        const d = distance(previous, point);
        if (d < 0.01) continue;
        at += d; point.at = at;
      }
      this.points.push(point);
    }
    if (this.points.length < 2) throw new Error('A walking route needs two different positions.');
    this.length = at;
  }

  /** Shared by the moving compass and the full map. The canvas is in local metres. */
  draw(g: CanvasRenderingContext2D, x: number, z: number, scale: number, d: Direction) {
    const end = this.points[this.points.length - 1];
    g.save();
    g.translate(-x, -z);
    g.lineCap = g.lineJoin = 'round';
    const ink = (width: number, colour: string) => {
      g.lineWidth = width / scale; g.strokeStyle = colour; g.stroke();
    };
    g.beginPath();
    for (const p of this.points) g.lineTo(p.x, p.z);
    ink(7, '#ffffff'); ink(4.5, '#7e939f');
    g.beginPath(); g.moveTo(d.x, d.z);
    for (let i = d.leg + 1; i < this.points.length; i++) g.lineTo(this.points[i].x, this.points[i].z);
    ink(4.5, '#007979');
    if (d.turn === 'rejoin') {
      g.setLineDash([3 / scale, 6 / scale]);
      g.beginPath(); g.moveTo(x, z); g.lineTo(d.x, d.z); ink(2.5, '#046164');
      g.setLineDash([]);
    }
    for (const p of [this.points[0], end]) {
      g.beginPath(); g.arc(p.x, p.z, 5 / scale, 0, Math.PI * 2);
      g.fillStyle = p === end ? '#ffa739' : '#006b70'; g.fill(); ink(2, '#fff');
    }
    g.restore();
  }

  guide(x: number, z: number, yaw: number) {
    const points = this.points, end = points[points.length - 1];
    let gap = Infinity, along = 0, leg = 0, px = x, pz = z;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i], dx = b.x - a.x, dz = b.z - a.z;
      const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
      const u = a.x + t * dx, v = a.z + t * dz, d = Math.hypot(u - x, v - z);
      if (d < gap) {
        gap = d; leg = i - 1; along = a.at + t * (b.at - a.at); px = u; pz = v;
      }
    }
    const arrived = Math.hypot(x - end.x, z - end.z) <= 9;
    const off = gap > 18, remaining = arrived ? 0 : this.length - along + gap;
    const a = points[leg], b = points[leg + 1];
    // Aim along the path. At a corner look a little way down the next street.
    const ahead = Math.min(this.length, along + 14);
    let i = leg + 1;
    while (points[i].at < ahead) i++;
    const p = points[i - 1], q = points[i], t = (ahead - p.at) / (q.at - p.at);
    const tx = off ? px : p.x + (q.x - p.x) * t, tz = off ? pz : p.z + (q.z - p.z) * t;
    const bearing = angle(Math.atan2(tx - x, z - tz) - yaw);
    const facingBack = !off && Math.abs(angle(Math.atan2(b.x - a.x, a.z - b.z) - yaw)) > 2.25;
    const next = points.find((v) => v.turn && v.at > along + 3) ?? end;
    const k = points.indexOf(next), before = points[k - 1], after = points[k + 1];
    const bend = after ? angle(Math.atan2(after.x - next.x, next.z - after.z) - Math.atan2(next.x - before.x, before.z - next.z)) : 0;
    const turn = arrived ? 'arrived' : off ? 'rejoin' : facingBack ? 'back' : !after ? 'finish' : bend > 0 ? 'right' : 'left';
    return { turn, street: a.street, next: off ? a.street : next.street,
      metres: off ? gap : Math.max(0, next.at - along), remaining, bearing, gap,
      progress: arrived ? 1 : along / this.length, x: px, z: pz, leg } as const;
  }
}

export type Direction = ReturnType<WalkRoute['guide']>;

export function walkDistance(metres: number) {
  return metres >= 305 ? (metres / 1609.344).toFixed(2) + ' mi'
    : Math.max(5, 5 * Math.round(metres / 1.524)) + ' ft';
}
