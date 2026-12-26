import type { City } from '../../src/city';

export default {
  state: 'soon',
  author: 'Jerrytd579',
  start: { name: 'Hoboken', cc: 'us', lat: 40.735942, lon: -74.027433, look: 242, exact: true },
  stops: [
    { name: 'Hoboken Terminal', kind: 'Landmark', lat: 40.735942, lon: -74.027433, look: 211, exact: true, up: 13 },
    { name: 'Hoboken Post Office', kind: 'Landmark', lat: 40.736334, lon: -74.028035, look: 318, exact: true, up: 8 },
    { name: 'Hoboken City Hall', kind: 'Landmark', lat: 40.737291, lon: -74.030881, look: 259, exact: true, up: 12 },
    { name: 'Washington Street', kind: 'Street', lat: 40.73895, lon: -74.030444, look: 13, exact: true, up: 3 },
    { name: 'Edwin A. Stevens Hall', kind: 'Landmark', lat: 40.742245, lon: -74.028385, look: 70, exact: true, up: 14 },
    { name: 'Stevens Institute of Technology', kind: 'Square', lat: 40.743347, lon: -74.028243, look: 102, exact: true, up: 9 },
    { name: 'Castle Point', kind: 'Viewpoint', lat: 40.744448, lon: -74.023552, look: 75, exact: true, up: 1 },
    { name: 'Hoboken Public Library', kind: 'Library', lat: 40.742532, lon: -74.032075, look: 340, exact: true, up: 11 },
    { name: 'Church Square Park', kind: 'Park', lat: 40.741608, lon: -74.031812, look: 330, exact: true, up: 4 },
    { name: 'Our Lady of Grace Church', kind: 'Church', lat: 40.742085, lon: -74.033013, look: 282, exact: true, up: 16 },
    { name: 'Pier A Park', kind: 'Water', lat: 40.736756, lon: -74.026148, look: 103, exact: true, up: 1 },
  ],
} satisfies City;
