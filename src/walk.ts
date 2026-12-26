import { clamp } from './shared/geo';
import type { Input, Movers } from './rider';
import type { Road } from './shared/types';
import type { World } from './world';

// Distances in metres. One short step at a time, even when the browser misses a frame.
const RADIUS = 0.32, STEP = 0.36, GRAVITY = 9.81;
export const WALK_SPEED = 1.65, RUN_SPEED = 4.55;
export type WalkWorld = Pick<World, 'floor' | 'land' | 'push' | 'shove' | 'confine' | 'wet' | 'onPier' | 'gather' | 'under' | 'walkway' | 'tile'>;
export interface Walker {
  x: number; y: number; z: number; yaw: number; v: number; vy: number;
  air: boolean; deck: boolean; roof: boolean; tunnel?: Road['tunnel']; ridden: number;
}

/** A standing person has a circular footprint and can turn in place or step sideways. */
export class Walk {
  private vx = 0;
  private vz = 0;
  private stride = 0;
  private phase = 0;
  private strength = 0;
  footfall = false;
  ground = 0;

  reset(y: number) {
    this.vx = this.vz = this.stride = this.phase = this.strength = 0;
    this.ground = y;
    this.footfall = false;
  }

  get bob() { return this.strength * Math.sin(this.phase) * 0.018; }

  update(dt: number, input: Input, p: Walker, world: WalkWorld, movers?: Movers) {
    this.footfall = false;
    if (dt <= 0) return;
    const forward = input.go - input.brake, side = input.strafe ?? 0;
    const pace = input.sprint && forward > 0 ? RUN_SPEED : WALK_SPEED;
    const speed = pace / Math.max(1, Math.hypot(forward, side));
    p.yaw += input.turn * 2.15 * dt;
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
    const gain = 1 - Math.exp(-dt * (p.air ? 4 : forward || side ? 15 : 24));
    this.vx += ((s * forward + c * side) * speed - this.vx) * gain;
    this.vz += ((-c * forward + s * side) * speed - this.vz) * gain;
    if (Math.hypot(this.vx, this.vz) < 0.005) this.vx = this.vz = 0;
    if (input.hop && !p.air) { p.air = true; p.vy = 3.65; }

    const steps = Math.max(1, Math.ceil(dt * Math.max(30, Math.hypot(this.vx, this.vz) / 0.12)));
    const h = dt / steps, was = p.ridden;
    for (let n = 0; n < steps; n++) {
      const at = { x: p.x + h * this.vx, z: p.z + h * this.vz };
      const deck = p.deck ? p.y - world.land(p.x, p.z) : 0;
      const over = deck > 2.2 && world.walkway(p.x, p.z, this.ground - 0.01) === undefined;
      // Resolve the street a second time if a moving vehicle pushes us against a wall.
      const walls = () => {
        if (p.roof) world.shove(at, RADIUS, p.y);
        else if (p.tunnel && deck < -1.5) world.confine(at, RADIUS);
        else if (!over) world.push(at, RADIUS, Math.max(0, deck, p.y - this.ground));
      };
      if (p.roof) world.gather(p.x, p.z, true);
      walls();
      if (movers?.push(at, RADIUS, p.y)) walls();
      const floor: ReturnType<World['under']> = p.roof ? world.under(at.x, at.z, p.y) : world.floor(at.x, at.z, p.y);
      const drop = this.ground - floor.y;
      // Piers are dry above water. Don't snap to a bridge overhead or fall off a quay.
      if (world.tile(at.x, at.z) && (floor.deck || !world.wet(at.x, at.z) || world.onPier(at.x, at.z))
          && (drop <= 1.25 || p.roof) && floor.y <= Math.max(this.ground, p.y) + STEP) {
        const distance = Math.hypot(at.x - p.x, at.z - p.z);
        p.ridden += distance;
        if (!p.air && drop > STEP) p.air = true;
        p.x = at.x; p.z = at.z; p.deck = floor.deck; p.tunnel = floor.tunnel;
        this.ground = floor.y;
        if (!p.air || floor.roof) p.roof = !!floor.roof;
      }
      if (p.air) {
        p.vy = Math.max(p.vy - GRAVITY * h, -42);
        p.y += p.vy * h;
        if (p.y <= this.ground) {
          p.y = this.ground; p.air = false; p.vy = 0;
          p.roof = !!floor.roof && p.x === at.x && p.z === at.z;
          this.footfall = true;
        }
      } else {
        // Smooth the camera over curb lips, but never let smoothing change collision height.
        p.y += (this.ground - p.y) * (1 - Math.exp(-h * 19));
      }
    }
    const distance = p.ridden - was;
    p.v = Math.min(RUN_SPEED, distance / dt);
    this.strength += ((p.air ? 0 : clamp(p.v / WALK_SPEED, 0, 1)) - this.strength) * (1 - Math.exp(-dt * 15));
    if (!p.air) {
      const cycles = distance / (0.68 + p.v * 0.14);
      this.phase = (this.phase + cycles * 2 * Math.PI) % (Math.PI * 2);
      this.stride += cycles;
      if (this.stride >= 1) { this.footfall = true; this.stride %= 1; }
    }
  }
}
