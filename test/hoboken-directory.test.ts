import { expect, it } from 'vitest';
import { directory, hobokenStops } from '../src/hoboken-directory';
import { inHoboken, START, stopsOf } from '../src/places';

const names = (query: string) => directory(query).map(entry => entry.stop.name);

it('uses the actual jump targets and leaves the original landmark order intact', () => {
  const places = stopsOf(START);
  expect(places).toBe(hobokenStops);
  const before = [...places], campus = directory('', 'campus'), town = directory('', 'town');
  expect(campus).toHaveLength(17);
  expect(town).toHaveLength(8);
  expect(new Set([...campus, ...town].map(p => p.stop))).toEqual(new Set(before));
  expect(directory('').map(p => p.stop)).toEqual(before);
  expect(places.every(s => s.exact && Number.isFinite(s.look) && inHoboken(s))).toBe(true);
});

it('sorts campus results by printed map number, then lists scenic stops', () => {
  const results = directory('', 'campus');
  expect(results.flatMap(r => r.numbers)).toEqual([1, 2, 3, 4, 5, 6, 7, 12, 13, 14, 34, 35, 36, 37, 38, 39, 40]);
  expect(results.slice(-3).map(r => r.numbers)).toEqual([[], [], []]);
  expect(results.at(-2)?.subtitle).toContain('Hudson River');
  expect(results.at(-1)?.stop.name).toBe('The Torch Bearers');
});

it('finds the sculpture without inventing a campus map number', () => {
  for (const query of ['torch', 'torchbearers', 'horse statue', 'Huntington', 'sculpture']) {
    expect(names(query)).toEqual(['The Torch Bearers']);
  }
  expect(directory('horse', 'town')).toHaveLength(0);
  expect(names('#35 sculpture')).toEqual([]);
});

it('matches a whole map number even alongside a name', () => {
  expect(names('1')).toEqual(['Edwin A. Stevens Hall']);
  expect(names('  #13  ')).toEqual(['Peirce Hall']);
  expect(names('Building 14')).toEqual(['Kidde Hall']);
  expect(names('map #35 Williams')).toEqual(['Samuel C. Williams Library']);
  expect(names('1 Morton')).toEqual([]);
  expect(names('99')).toEqual([]);
});

it('finds either wing of Gateway and both residential towers at their shared views', () => {
  for (const word of ['#6 South Hall', '7', 'Gianforte Family Hall']) expect(names(word)).toEqual(['Gateway Academic Center']);
  for (const word of ['37 Harries', 'Clark Tower', '38', 'U.C.C.', 'Map 39']) expect(names(word)).toEqual(['University Center Complex']);
});

it('pairs each wing or tower with its own map number', () => {
  expect(directory('#6')[0]).toMatchObject({ numbers: [6], subtitle: 'South Hall' });
  expect(directory('#7')[0].subtitle).toBe('Gianforte Family Hall');
  expect(directory('#37')[0].subtitle).toBe('Harries Tower');
  expect(directory('#38')[0].subtitle).toBe('Clark Tower');
  expect(directory('UCC')[0].numbers).toEqual([37, 38, 39]);
  expect(directory('Harries')[0].numbers).toEqual([37]);
  expect(directory('Gianforte')[0].numbers).toEqual([7]);
  expect(names('37 Clark')).toEqual([]);
  expect(names('7 South Hall')).toEqual([]);
});

it('recognizes alternate names and keeps the two libraries distinct', () => {
  expect(names('TRAC')).toEqual(['Samuel C. Williams Library']);
  expect(names('Pierce')).toEqual(['Peirce Hall']);
  expect(names('pier')).toEqual(['Pier A Park']);
  expect(names('deBaun')).toEqual(['Edwin A. Stevens Hall']);
  expect(names('S.S. Stevens anchor')).toEqual(['Stevens Institute of Technology']);
  expect(names('path')).toEqual(['Hoboken Terminal']);
  expect(names('library')).toHaveLength(2);
  expect(directory('library', 'town')[0].stop.name).toBe('Hoboken Public Library');
  expect(directory('library', 'campus')[0].numbers).toEqual([35]);
  expect(directory('UCC', 'town')).toHaveLength(0);
});
