import { expect, it } from 'vitest';
import { mirrors, reflectTown } from '../src/scene/mirror';

it('keeps reflection keys with the matching walls, paint and tree across texture swaps', () => {
  const map = mirrors.uGlass!.value;
  const block = {
    x: 0, z: 0, size: 64,
    faces: new Float32Array([1, 2, 3].flatMap(i => [
      0, i * 2, 4, 0, 0, 8 * i, 4, 0, 0x201000 + i, 1, .2, 3,
    ])),
    trees: new Float32Array([2, 0, 2, 1, 0, 0]),
    forms: new Float32Array([0, 10, 2, .5]),
  };
  const rebuild = (version: number, blocks: typeof block[]) => {
    const previous = map.version;
    for (let i = 0; i < 200 && map.version === previous; i++) reflectTown(blocks, version, 0, 0, 0, 1);
    expect(map.version).toBeGreaterThan(previous);
    const { width, data } = map.image;
    if (!data) throw Error('Empty reflection texture');
    const centre = (width * (width / 2) + width / 2) * 4;
    return (layer: number) => {
      const at = centre + layer * width * width * 4;
      return Array.from(data.slice(at, at + 4));
    };
  };

  try {
    const view = rebuild(1, [block]);
    expect(view(10)).toEqual([56, 88, 120, 70]); // three eastward walls and a ten-metre tree
    expect(view(0)).toEqual([32768, 33024, 33280, 33024]);
    expect(view(3).slice(0, 2)).toEqual([33024, 33024]);
    expect([7, 8, 9].map(layer => view(layer)[0])).toEqual([0x1001, 0x1002, 0x1003]);
    // Both buffers cycle back into use. Nothing from the old block may be visible.
    for (const version of [2, 3]) expect(rebuild(version, [])(10)).toEqual([0, 0, 0, 0]);
  } finally {
    reflectTown([], -1, 0, 0, 0, 0);
  }
});
