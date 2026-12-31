/**
 * Master product content. This is the one file to edit to change copy,
 * and the place to add a new location: append a Sauce, then register its
 * botanical in src/botanicals/index.ts.
 */
export interface Sauce {
  id: string;
  location: string;
  latitude: number;
  longitude: number;
  /** Map colour: the sauce, slightly desaturated. */
  color: string;
  ingredients: string[];
  narrative: string;
  flavorProfile: string[];
  pairings: string[];
  /** Intended heat, 1 to 5. A creative target, not a lab measurement. */
  heat: number;
  landscape: string;
  volume: string;
  /** Placeholder until pricing is set. Not shown while ordering is deferred. */
  price: number;
  bottleAsset: string;
  botanicalAsset: string;
  available: boolean;
}

export const sauces: Sauce[] = [
  {
    id: 'jalama',
    location: 'Jalama',
    latitude: 34.509,
    longitude: -120.5003,
    color: '#BC5040',
    ingredients: ['Fresno', 'Roasted Garlic', 'Smoked Sea Salt'],
    narrative:
      'A West Coast sriracha inspired by the winding ranch roads, open fires and legendary burgers at the edge of the Pacific.',
    flavorProfile: ['Garlicky', 'smoky', 'savory', 'slightly sweet'],
    pairings: ['Burgers', 'tri-tip', 'breakfast burritos'],
    heat: 3,
    landscape: 'Coastal ranchland',
    volume: '5 FL OZ / 148 ML',
    price: 16,
    bottleAsset: '/bottles/jalama.webp',
    botanicalAsset: 'jalama',
    available: false,
  },
  {
    id: 'el-cap',
    location: 'El Cap',
    latitude: 34.4624,
    longitude: -120.0218,
    color: '#788846',
    ingredients: ['Serrano', 'Tomatillo', 'Pacific Kelp'],
    narrative:
      'A coastal verde inspired by the kelp forests beneath the surf and the sycamore-lined shores of El Capitán.',
    flavorProfile: ['Bright', 'vegetal', 'acidic', 'subtly briny'],
    pairings: ['Fish tacos', 'oysters', 'ceviche'],
    heat: 3,
    landscape: 'Kelp forests',
    volume: '5 FL OZ / 148 ML',
    price: 16,
    bottleAsset: '/bottles/el-cap.webp',
    botanicalAsset: 'el-cap',
    available: false,
  },
  {
    id: 'carpinteria',
    location: 'Carpinteria',
    latitude: 34.3918,
    longitude: -119.5213,
    color: '#DA843B',
    ingredients: ['Habanero', 'Carrot', 'Pineapple'],
    narrative:
      'A tropical expression of Carpinteria’s agricultural coastline, where cultivated foothills meet the Pacific.',
    flavorProfile: ['Sweet', 'earthy', 'tropical', 'lingering heat'],
    pairings: ['Shrimp', 'carnitas', 'grilled chicken'],
    heat: 4,
    landscape: 'Coastal agriculture',
    volume: '5 FL OZ / 148 ML',
    price: 16,
    bottleAsset: '/bottles/carpinteria.webp',
    botanicalAsset: 'carpinteria',
    available: false,
  },
  {
    id: 'ojai',
    location: 'Ojai',
    latitude: 34.448,
    longitude: -119.2429,
    color: '#DFB746',
    ingredients: ['Banana Pepper', 'Yellow Peach', 'Meyer Lemon'],
    narrative:
      'An orchard-inspired sauce capturing the golden afternoon light, summer stone fruit and citrus groves of the Ojai Valley.',
    flavorProfile: ['Tangy', 'floral', 'juicy', 'delicately sweet'],
    pairings: ['Fried chicken', 'grilled white fish', 'summer salads'],
    heat: 2,
    landscape: 'Citrus orchards',
    volume: '5 FL OZ / 148 ML',
    price: 16,
    bottleAsset: '/bottles/ojai.webp',
    botanicalAsset: 'ojai',
    available: false,
  },
  {
    id: 'los-olivos',
    location: 'Los Olivos',
    latitude: 34.6639,
    longitude: -120.1175,
    color: '#82445F',
    ingredients: ['Blackberry', 'Scorpion Pepper', 'Red Wine Vinegar'],
    narrative:
      'A deep, fruit-forward sauce inspired by the vineyards, oak-studded hills and long harvest evenings of the Santa Ynez Valley.',
    flavorProfile: ['Jammy', 'tart', 'complex', 'intensely hot'],
    pairings: ['Steak', 'pork', 'aged cheese', 'vanilla ice cream'],
    heat: 5,
    landscape: 'Wine country',
    volume: '5 FL OZ / 148 ML',
    price: 16,
    bottleAsset: '/bottles/los-olivos.webp',
    botanicalAsset: 'los-olivos',
    available: false,
  },
];

export const coordinates = (s: Sauce) =>
  `${s.latitude.toFixed(4)}° N ${Math.abs(s.longitude).toFixed(4)}° W`;
