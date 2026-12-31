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

// Continue from the end of the first walk. Follow the north sidewalk under
// Gateway, pass under the Morton–Peirce link and round the outside of Walker.
export const campusWalk = [
  [40.742423, -74.0281399, 'Stevens Hall'],
  [40.7424881, -74.0281432],
  [40.7429783, -74.0279938],
  [40.74303, -74.0279732],
  [40.7432234, -74.0279191],
  [40.7433179, -74.0278903, '6th Street'],
  [40.7432672, -74.0275845],
  [40.7431711, -74.0270723],
  [40.7431436, -74.0269152, 'River Terrace'],
  [40.7433329, -74.0268587, 'Morton Hall'],
  [40.7432958, -74.0266206],
  [40.7432461, -74.0263047, 'Kidde Hall'],
  [40.7436422, -74.02615],
  [40.7437072, -74.0260998],
  [40.7438294, -74.0260078],
  [40.7439264, -74.0259295, 'Walker Gym'],
  [40.7439492, -74.0258496],
  [40.7439485, -74.0257768],
  [40.7439335, -74.0257278, 'Schaefer Center'],
  [40.7439385, -74.0256825],
  [40.7439392, -74.0255971],
  [40.7439896, -74.0254479],
  [40.7441184, -74.025304, 'University Center'],
  [40.7440903, -74.0251325, 'Campus lawn'],
  [40.7442689, -74.0249308],
  [40.7445247, -74.0246782, 'Castle Point Lawn'],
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
    { name: 'Church Square Park', kind: 'Park', lat: 40.741912, lon: -74.032245, look: 279, exact: true, up: 4 },
    { name: 'Our Lady of Grace Church', kind: 'Church', lat: 40.742085, lon: -74.033013, look: 282, exact: true, up: 16 },
    { name: 'Pier A Park', kind: 'Water', lat: 40.736611, lon: -74.0252103, look: 204, exact: true, up: 3 },
    // Student destinations have smaller map pins. Keep the original tour stops in order.
    { name: 'McLean Hall', kind: 'Landmark', everyday: 'Chemical engineering', lat: 40.74252, lon: -74.027224, look: 137, exact: true, up: 17 },
    { name: 'Burchard Hall', kind: 'Landmark', everyday: 'River Terrace', lat: 40.7427908, lon: -74.0268863, look: 282, exact: true, up: 21 },
    { name: 'Carnegie Laboratory', kind: 'Landmark', everyday: 'Hudson Street', lat: 40.742967, lon: -74.028154, look: 129, exact: true, up: 19 },
    { name: 'Morton Hall', kind: 'Landmark', everyday: 'River Terrace', lat: 40.7432663, lon: -74.0270336, look: 103, exact: true, up: 20 },
    { name: 'Peirce Hall', kind: 'Landmark', everyday: 'River Terrace', lat: 40.7434988, lon: -74.0269506, look: 103, exact: true, up: 15 },
    { name: 'Kidde Hall', kind: 'Landmark', everyday: 'River Terrace', lat: 40.7437316, lon: -74.0268796, look: 103, exact: true, up: 16 },
    { name: 'Wesley J. Howe Center', kind: 'Tower', everyday: 'Administration', lat: 40.744695, lon: -74.02459, look: 55, exact: true, up: 21 },
    { name: 'Samuel C. Williams Library', kind: 'Library', everyday: 'Library & TRAC', lat: 40.744601, lon: -74.025018, look: 283, exact: true, up: 13 },
    { name: 'Schaefer Athletic Center', kind: 'Stadium', everyday: 'Athletics & recreation', lat: 40.744119, lon: -74.025318, look: 276, exact: true, up: 10 },
    { name: 'The Torch Bearers', kind: 'Landmark', everyday: 'Sculpture by Anna Hyatt Huntington', lat: 40.7445425, lon: -74.0248089, look: 13, exact: true, up: 8 },
  ],
} satisfies City;
