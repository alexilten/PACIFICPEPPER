/**
 * Master product and editorial content. This is the one file to edit to change copy,
 * and the place to add a location: append a Sauce, then register its artwork in
 * src/botanicals/index.ts and its vignette in src/atlas/scenes.ts.
 *
 * Keep three things apart when writing: documented history (needs a reference),
 * ecology (needs a reference), and culinary inspiration (ours). Never imply that an
 * ingredient is sourced from a place, or that a partnership exists, until it does.
 */
export interface FieldNotes {
  title: string;
  narrative: string[];
  historicalPeriod?: string;
  /** Where each documented claim was checked. */
  references: { title: string; url: string }[];
  specialInteraction?: 'liveBuoy' | 'vineJourney';
}
export interface Sauce {
  id: string;
  location: string;
  region?: string;
  latitude: number;
  longitude: number;
  landscape: string;
  /** Map colour: the sauce, slightly desaturated. */
  color: string;
  ingredients: string[];
  /** Three or four words for the map legend: the taste, never the place. */
  legend: string;
  tagline: string;
  introduction: string;
  fieldNotes: FieldNotes;
  flavorProfile: string[];
  pairings: string[];
  /** Intended heat, 1 to 5. A creative target, not a lab measurement. */
  heat: number;
  allergens?: string[];
  volume: string;
  /** Placeholder until pricing is set. Not shown while ordering is deferred. */
  price: number;
  bottleAsset: string;
  botanicalAsset: string;
  /** Happenings on the map tied to this place. Ids live in src/atlas/life.ts. */
  ambientEvents: string[];
  /** Only the Carpinteria recipe has been made so far. */
  stage: 'first recipe' | 'in development';
  available: boolean;
}

const common = { volume: '5 FL OZ / 148 ML', price: 16, stage: 'in development' as const, available: false };

export const sauces: Sauce[] = [
  {
    ...common,
    id: 'jalama', location: 'Jalama', latitude: 34.509, longitude: -120.5003, landscape: 'Coastal ranchland', color: '#BC5040',
    ingredients: ['Fresno', 'Roasted Garlic', 'Smoked Sea Salt'],
    legend: 'Garlic over open fire',
    tagline: 'Coastal ranchland. Open fire. The end of the road.',
    introduction: 'A West Coast interpretation of sriracha inspired by the winding ranch roads, open fires and legendary burgers at the edge of the Pacific.',
    fieldNotes: {
      title: 'The End of the Road', historicalPeriod: '1943 to today',
      narrative: [
        'At the end of a winding road through California ranch country, Jalama opens onto an isolated stretch of Pacific coastline. In 1943, a donation of coastal land established what would become Jalama Beach County Park. Decades later, in 1978, the family behind the Jalama Beach Store began building a destination around a remarkably simple pleasure. A burger by the ocean.',
        'Our interpretation brings together the sweetness of red Fresno peppers, the depth of roasted garlic and the lingering character of smoke.',
      ],
      references: [
        { title: 'Santa Barbara County Parks', url: 'https://www.countyofsb.org/parks/jalama.sbc' },
        { title: 'Santa Barbara Independent, 2014', url: 'https://www.independent.com/2014/03/18/35-years-jalama-burger/' },
      ],
    },
    flavorProfile: ['Garlicky', 'smoky', 'savory', 'slightly sweet'], pairings: ['Burgers', 'tri-tip', 'breakfast burritos'], heat: 3,
    bottleAsset: '/bottles/jalama.webp', botanicalAsset: 'jalama', ambientEvents: ['pickup'],
  },
  {
    ...common,
    id: 'el-cap', location: 'El Cap', latitude: 34.4624, longitude: -120.0218, landscape: 'Coastal kelp forests', color: '#788846',
    ingredients: ['Serrano', 'Tomatillo', 'Pacific Kelp'],
    legend: 'Green, bright, faintly briny',
    tagline: 'Where the forest meets the ocean.',
    introduction: 'A coastal verde inspired by the underwater forests and sycamore-lined shoreline of El Capitán.',
    fieldNotes: {
      title: 'Two Forests',
      narrative: [
        'At El Capitán, sycamores and coastal oaks follow the creek toward the Pacific. Beneath the surface of the Santa Barbara Channel, another forest grows. Giant kelp rises from the ocean floor, forming an underwater canopy that supports an extraordinary community of marine life.',
        'These two landscapes inspired a bright, vegetal verde. Serrano and tomatillo bring the freshness of the land, while Pacific kelp introduces a subtle mineral depth from the ocean.',
      ],
      references: [
        { title: 'California State Parks', url: 'https://www.parks.ca.gov/?page_id=601' },
        { title: 'Santa Barbara Coastal LTER, UCSB', url: 'https://sbclter.msi.ucsb.edu/' },
      ],
    },
    flavorProfile: ['Bright', 'vegetal', 'acidic', 'subtly briny'], pairings: ['Fish tacos', 'oysters', 'ceviche'], heat: 3,
    bottleAsset: '/bottles/el-cap.webp', botanicalAsset: 'el-cap', ambientEvents: ['surfer', 'surfers', 'school'],
  },
  {
    ...common,
    id: 'carpinteria', location: 'Carpinteria', latitude: 34.3918, longitude: -119.5213, landscape: 'Coastal agriculture', color: '#DA843B',
    ingredients: ['Habanero', 'Carrot', 'Pineapple'],
    legend: 'Sweet earth, slow heat',
    tagline: 'The original kitchen experiment.',
    introduction: 'A tropical expression of Carpinteria’s agricultural coastline, where cultivated foothills meet the Pacific.',
    fieldNotes: {
      title: 'From Field to Sea', historicalPeriod: '1870s to 1887',
      // Narrowed to what the references support: the wharf at Serena, and beans.
      narrative: [
        'Before the railroad arrived in 1887, Carpinteria sent its harvests out by sea. In the 1870s a wooden wharf went up at nearby Serena, and by 1880 the valley’s lima beans were leaving by steamer, connecting its fertile soil to markets beyond the mountains.',
        'The first recipe in the Pacific Pepper Project draws inspiration from that relationship between agriculture and ocean. The natural sweetness of carrot, the brightness of pineapple and the slow-building heat of habanero.',
        'This is where our collection began.',
      ],
      references: [
        { title: 'The Serena Wharf, Santa Barbara Independent', url: 'https://www.independent.com/2009/08/29/what-is-history-serena-wharf/' },
        { title: 'Lima Bean historical marker', url: 'https://www.hmdb.org/m.asp?m=152496' },
      ],
    },
    flavorProfile: ['Sweet', 'earthy', 'tropical', 'lingering heat'], pairings: ['Shrimp', 'carnitas', 'grilled chicken'], heat: 4,
    bottleAsset: '/bottles/carpinteria.webp', botanicalAsset: 'carpinteria', ambientEvents: ['wharf'], stage: 'first recipe',
  },
  {
    ...common,
    id: 'ojai', location: 'Ojai', latitude: 34.448, longitude: -119.2429, landscape: 'Citrus orchards', color: '#DFB746',
    ingredients: ['Banana Pepper', 'Yellow Peach', 'Meyer Lemon'],
    legend: 'Golden, floral, barely hot',
    tagline: 'Golden afternoon light, bottled.',
    introduction: 'An orchard-inspired sauce capturing the summer stone fruit, citrus groves and warm afternoon light of the Ojai Valley.',
    fieldNotes: {
      title: 'The Golden Valley', historicalPeriod: '1960s to today',
      // The growers' own history dates the first trees to trials before the 1965 release, and the association to the mid-1990s.
      narrative: [
        'Ojai’s celebrated Pixie tangerines began as an experiment. While the variety was still in development, university breeders asked local grower Frank Noyes to try it in his orchard. It was released in 1965 as a backyard tree. By the mid-1990s, a small group of family farms had formed an association around the valley’s distinctive citrus.',
        'That spirit of small-scale cultivation inspires our most delicate sauce. Yellow peach brings softness, banana pepper introduces a gentle tang and Meyer lemon captures the brightness of an orchard in bloom.',
      ],
      references: [{ title: 'Ojai Pixie Growers Association', url: 'https://www.ojaipixies.com/ojai-pixie-history/' }],
    },
    flavorProfile: ['Tangy', 'floral', 'juicy', 'delicately sweet'], pairings: ['Fried chicken', 'grilled white fish', 'summer salads'], heat: 2,
    bottleAsset: '/bottles/ojai.webp', botanicalAsset: 'ojai', ambientEvents: ['golden'],
  },
  {
    ...common,
    id: 'los-olivos', location: 'Los Olivos', latitude: 34.6639, longitude: -120.1175, landscape: 'Wine country', color: '#82445F',
    ingredients: ['Blackberry', 'Scorpion Pepper', 'Red Wine Vinegar'],
    legend: 'Dark fruit, fierce heat',
    tagline: 'The darker side of harvest.',
    introduction: 'A deep, fruit-forward sauce inspired by the vineyards, oak-studded hills and long harvest evenings of the Santa Ynez Valley.',
    fieldNotes: {
      title: 'The Last Stop', historicalPeriod: '1887',
      narrative: [
        'In 1887, the arrival of a narrow-gauge railway helped establish the small town of Los Olivos. Once a meeting point for travelers, stagecoaches and agricultural commerce, the surrounding landscape would eventually become home to one of the Santa Ynez Valley’s greatest concentrations of vineyards.',
        'Our darkest fruit expression draws from the character of harvest season. Ripe blackberry, the acidity of red wine vinegar and the unexpected intensity of Scorpion pepper.',
      ],
      references: [
        { title: 'Los Olivos 1887 historical marker', url: 'https://www.hmdb.org/m.asp?m=161827' },
        { title: 'Santa Barbara Vintners', url: 'https://sbcountywines.com/portfolio_page/los-olivos-district/' },
      ],
    },
    flavorProfile: ['Jammy', 'tart', 'complex', 'intensely hot'], pairings: ['Steak', 'pork', 'aged cheese', 'vanilla ice cream'], heat: 5,
    bottleAsset: '/bottles/los-olivos.webp', botanicalAsset: 'los-olivos', ambientEvents: ['tractor', 'train', 'motorcyclists'],
  },
  {
    ...common,
    // The published position of NOAA Station 46053. It stands for the Channel, not a harvest site.
    id: 'channel', location: 'Santa Barbara Channel', latitude: 34.246, longitude: -119.842, landscape: 'Deep ocean', color: '#D58578',
    ingredients: ['Chile de Árbol', 'Spot Prawn', 'Finger Lime'],
    legend: 'Cold brine, sharp citrus',
    tagline: 'An exploration beneath the surface.',
    introduction: 'A deep-water expression of the Santa Barbara Channel, bringing together the natural sweetness of Pacific spot prawns, the sharpness of citrus and the lingering heat of dried chilies.',
    fieldNotes: {
      title: 'Twelve Nautical Miles',
      narrative: [
        'Twelve nautical miles southwest of Santa Barbara, a small weather buoy rises and falls with the Pacific. Known to mariners as Station 46053, it records the changing conditions of the Santa Barbara Channel.',
        'Far beneath the surface, the Channel supports a remarkable deep-water fishery, including the prized Pacific spot prawn.',
        'This recipe imagines the meeting of these two worlds. The sweetness of the deep ocean, the brightness of finger lime and the sharp heat of chile de árbol.',
      ],
      references: [
        { title: 'NOAA National Data Buoy Center', url: 'https://www.ndbc.noaa.gov/station_page.php?station=46053' },
        { title: 'California Sea Grant', url: 'https://caseagrant.ucsd.edu/seafood-profiles/spot-prawn' },
      ],
      specialInteraction: 'liveBuoy',
    },
    flavorProfile: ['Briny', 'savory', 'citrusy', 'umami'], pairings: ['Oysters', 'grilled fish', 'sushi', 'crudo', 'lobster rolls'], heat: 4, allergens: ['crustacean shellfish'],
    bottleAsset: '/bottles/channel.webp', botanicalAsset: 'channel', ambientEvents: ['swell', 'boat'],
  },
  {
    ...common,
    id: 'smugglers-cove', location: 'Smugglers Cove', region: 'Santa Cruz Island', latitude: 34.0219, longitude: -119.542, landscape: 'Historic island agriculture', color: '#59443A',
    ingredients: ['Ancho', 'Black Olive', 'Zinfandel'],
    legend: 'Earth, smoke, red wine',
    tagline: 'The forgotten vineyards of Santa Cruz Island.',
    introduction: 'An homage to the agricultural history of Santa Cruz Island, where olive groves and vineyards once flourished above the Pacific.',
    fieldNotes: {
      title: 'The Surviving Vines', historicalPeriod: '1880s to today',
      narrative: [
        'In the late nineteenth century, Santa Cruz Island supported an extraordinary agricultural enterprise. Vineyards, orchards, olive groves and a working winery formed part of an ambitious island ranching operation under Justinian Caire.',
        'Above Smugglers Cove, a historic olive grove survives to this day.',
        'Perhaps more remarkable is the journey of the island’s Zinfandel. Cuttings from some of its last surviving vines found their way back to the mainland, where they were cultivated in Ballard Canyon by Rusack Vineyards. A piece of the island’s agricultural history continues to grow across the Channel.',
        'Our interpretation brings together the deep character of dried ancho peppers, the earthiness of black olives and the complexity of Zinfandel.',
      ],
      references: [
        { title: 'National Park Service', url: 'https://www.nps.gov/places/000/olive-grove.htm' },
        { title: 'UCSB Santa Cruz Island Reserve', url: 'https://santacruz.nrs.ucsb.edu/natural-resources/history' },
        { title: 'Rusack Vineyards', url: 'https://global-uploads.webflow.com/5f7b5574577b9a0c7e04b2da/6058b9811286f64ac350ed74_2017ZinBCE.pdf' },
      ],
      specialInteraction: 'vineJourney',
    },
    flavorProfile: ['Earthy', 'smoky', 'savory', 'tannic'], pairings: ['Lamb', 'ribeye', 'grilled octopus', 'sourdough', 'aged Manchego'], heat: 3,
    bottleAsset: '/bottles/smugglers-cove.webp', botanicalAsset: 'smugglers-cove', ambientEvents: ['schooner'],
  },
];

export const coordinates = (s: Sauce) =>
  `${s.latitude.toFixed(4)}° N ${Math.abs(s.longitude).toFixed(4)}° W`;
