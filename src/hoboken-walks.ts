import { campusWalk, toStevens } from '../cities/hoboken/city';
import { inHoboken, START, writeHash, type Place, type Stop } from './places';
import type { Origin } from './shared/geo';
import { WalkRoute } from './walk-route';

export const walks = {
  terminal: {
    title: 'Terminal to Stevens', start: 'Hoboken Terminal', destination: 'Stevens',
    arrival: 'Edwin A. Stevens Hall', look: 208, path: toStevens,
  },
  campus: {
    title: 'Stevens campus', start: 'Edwin A. Stevens Hall', destination: 'Castle Point Lawn',
    arrival: 'S.S. Stevens anchor', look: 358, path: campusWalk,
  },
} as const;

export type GuidedWalk = keyof typeof walks;
export type WalkChoice = GuidedWalk | 'free';

/** A jump may change the origin. Keep the choice and reproject the path. */
export function routeFor(origin: Origin, choice: WalkChoice) {
  if (choice === 'free' || !inHoboken(origin)) return;
  return new WalkRoute(origin, walks[choice].path);
}

export function startOf(choice: GuidedWalk): Stop {
  const { path, start, look } = walks[choice];
  const [lat, lon] = path[0];
  return { name: start, kind: 'Landmark', lat, lon, look, exact: true };
}

/** The pin stays in the existing city hash, so older links still open. */
export function readWalk(search: string): WalkChoice {
  const choice = new URLSearchParams(search).get('walk');
  return choice === 'campus' || choice === 'free' ? choice : 'terminal';
}

export function walkHome(choice: WalkChoice): Place {
  if (choice !== 'campus') return START;
  const { lat, lon, look } = startOf(choice);
  return { ...START, lat, lon, look, exact: true };
}

export function walkLink(href: string, place: Place, choice: WalkChoice) {
  const url = new URL(href);
  if (choice === 'terminal' || !inHoboken(place)) url.searchParams.delete('walk');
  else url.searchParams.set('walk', choice);
  url.hash = writeHash(place);
  return url.href;
}
