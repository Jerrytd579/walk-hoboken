import type { City } from '../../src/city';

// North sidewalk on Hudson Place and 5th, east sidewalk on Washington.
// Unlabelled points run around street furniture without adding a turn prompt.
export const toStevens = [
  [40.735942, -74.027433, 'Hoboken Terminal'],
  [40.735783, -74.0275444, 'Hudson Place'],
  [40.735762, -74.0278598],
  [40.7358737, -74.0286403],
  [40.7359159, -74.0287625],
  [40.7359187, -74.0289548],
  [40.7360774, -74.0300627, 'Hudson Street'],
  [40.7367243, -74.0298782, 'Newark Street'],
  [40.7369132, -74.0309389, 'Washington Street'],
  [40.7422228, -74.0293271, '5th Street'],
  [40.7420378, -74.0282563, 'Hudson Street'],
  [40.742423, -74.0281399, 'Stevens Institute of Technology'],
] as const;

export default {
  state: 'soon',
  author: 'Jerrytd579',
  start: { name: 'Hoboken', cc: 'us', lat: 40.735942, lon: -74.027433, look: 208, exact: true },
  stops: [
    { name: 'Hoboken Terminal', kind: 'Landmark', lat: 40.735942, lon: -74.027433, look: 208, exact: true, up: 8 },
    { name: 'Hoboken Post Office', kind: 'Landmark', lat: 40.736334, lon: -74.028035, look: 318, exact: true, up: 8 },
    { name: 'Hoboken City Hall', kind: 'Landmark', lat: 40.7372208, lon: -74.0308515, look: 272, exact: true, up: 14 },
    { name: 'Washington Street', kind: 'Street', lat: 40.73892, lon: -74.0303297, look: 13, exact: true, up: 6 },
    { name: 'Edwin A. Stevens Hall', kind: 'Landmark', lat: 40.741976, lon: -74.027862, look: 13, exact: true, up: 21 },
    { name: 'Stevens Institute of Technology', kind: 'Square', lat: 40.7445247, lon: -74.0246782, look: 60, exact: true, up: 17 },
    { name: 'Gateway Academic Center', kind: 'Bridge', lat: 40.7433394, lon: -74.0280733, look: 109, exact: true, up: 13 },
    { name: 'Babbio Center', kind: 'Landmark', lat: 40.7428056, lon: -74.0271604, look: 101, exact: true, up: 21 },
    { name: 'Walker Gymnasium', kind: 'Landmark', lat: 40.7434828, lon: -74.0259891, look: 29, exact: true, up: 11 },
    { name: 'University Center Complex', kind: 'Tower', lat: 40.744716, lon: -74.02514, look: 149, exact: true, up: 28 },
    { name: 'Castle Point', kind: 'Viewpoint', lat: 40.744414, lon: -74.023252, look: 86, exact: true, up: 1 },
    { name: 'Hoboken Public Library', kind: 'Library', lat: 40.742532, lon: -74.032075, look: 340, exact: true, up: 11 },
    { name: 'Church Square Park', kind: 'Park', lat: 40.741608, lon: -74.031812, look: 330, exact: true, up: 4 },
    { name: 'Our Lady of Grace Church', kind: 'Church', lat: 40.742085, lon: -74.033013, look: 282, exact: true, up: 16 },
    { name: 'Pier A Park', kind: 'Water', lat: 40.736611, lon: -74.0252103, look: 204, exact: true, up: 3 },
  ],
} satisfies City;
