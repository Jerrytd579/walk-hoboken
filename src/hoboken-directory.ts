import hoboken from '../cities/hoboken/city';
import { say } from './guide';
import type { Stop } from './places';

export type Area = 'all' | 'campus' | 'town';
export const hobokenStops: readonly Stop[] = hoboken.stops;

// August 2025 Stevens campus map (see cities/hoboken/NOTES.md).
// Connected buildings share an outdoor view. Scenic stops have no map number.
const campus: Record<string, { numbers: number[]; detail?: string; aliases?: string }> = {
  'Edwin A. Stevens Hall': { numbers: [1], detail: 'DeBaun Auditorium', aliases: 'EAS theater theatre' },
  'McLean Hall': { numbers: [2] },
  'Babbio Center': { numbers: [3], detail: 'River Terrace' },
  'Burchard Hall': { numbers: [4], aliases: 'Burchard Building' },
  'Carnegie Laboratory': { numbers: [5] },
  'Gateway Academic Center': { numbers: [6, 7], detail: 'South & Gianforte Halls', aliases: 'bridge' },
  'Morton Hall': { numbers: [12] },
  'Peirce Hall': { numbers: [13] },
  'Kidde Hall': { numbers: [14] },
  'Wesley J. Howe Center': { numbers: [34] },
  'Samuel C. Williams Library': { numbers: [35], aliases: 'Technology Resources and Assistance Center' },
  'Schaefer Athletic Center': { numbers: [36], aliases: 'gym sports' },
  'University Center Complex': { numbers: [37, 38, 39], detail: 'UCC · Harries & Clark', aliases: 'UCC residential towers' },
  'Walker Gymnasium': { numbers: [40], detail: 'Athletics' },
  'Stevens Institute of Technology': { numbers: [], detail: 'Castle Point Lawn · S.S. Stevens anchor' },
  'Castle Point': { numbers: [], detail: 'Hudson River overlook', aliases: 'waterfront skyline' },
  'The Torch Bearers': { numbers: [], aliases: 'horse equestrian statue monument torchbearers' },
};

// For a precise search, identify which part of a shared view the number means.
const buildings: Record<number, string> = {
  6: 'South Hall', 7: 'Gianforte Family Hall', 37: 'Harries Tower', 38: 'Clark Tower', 39: 'UCC',
};

const town: Record<string, string> = {
  'Hoboken Terminal': 'PATH · NJ Transit · Ferry',
  'Washington Street': 'Shops & restaurants',
  'Pier A Park': 'Hudson River waterfront',
};

const normalize = (s: string) => s.toLowerCase().normalize('NFKD').replace(/\p{Mark}|[.']/gu, '')
  .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\bpierce\b/g, 'peirce');

export function directory(query: string, area: Area = 'all') {
  const terms = normalize(query).replace(/\b(?:map|building) *(?=\d)/g, '').split(' ');
  const ids = terms.filter(t => /^\d+$/.test(t)).map(Number);
  const names = terms.filter(t => !/^\d+$/.test(t));
  const results = [];
  for (const stop of hobokenStops) {
    const site = campus[stop.name];
    if ((area === 'campus' && !site) || (area === 'town' && site)) continue;
    const numbers = site?.numbers ?? [];
    const detail = site?.detail ?? stop.everyday ?? town[stop.name] ?? say(stop.kind);
    // A number is a complete map reference, so 1 never returns 12–14.
    if (!ids.every(id => numbers.includes(id))) continue;
    const matches = (label: string) => {
      const words = normalize([stop.name, label, site?.aliases].join(' '));
      return names.every(term => words.includes(term));
    };
    if (numbers.length > 1) {
      // Match the name and number of the same building within the complex.
      const parts = (ids.length ? ids : numbers).filter(id => matches(buildings[id]));
      if (!parts.length) continue;
      results.push({ stop, numbers: parts, subtitle: parts.length === 1 ? buildings[parts[0]] : detail });
    } else if (matches(detail)) results.push({ stop, numbers, subtitle: detail });
  }
  if (area === 'campus') results.sort((a, b) => (a.numbers[0] ?? Infinity) - (b.numbers[0] ?? Infinity));
  return results;
}
