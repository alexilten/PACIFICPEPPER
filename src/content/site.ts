export const site = {
  brand: 'Coastal Works',
  series: 'Pacific Pepper Project',
  when: 'coming 2027',
  collection: 'Collection 01 — Seven locations',
  enter: 'Explore the project ↗',
  continue: 'Explore the coast →',
  headline: 'Every sauce begins with a place.',
  intro: [
    'An ongoing exploration of California’s Central Coast through small-batch hot sauces. From the citrus orchards of Ojai and the vineyards of the Santa Ynez Valley to the depths of the Santa Barbara Channel and the historic olive groves of Santa Cruz Island, each recipe carries the coordinates of the landscape that inspired it.',
    'Together, they form an edible atlas of the region.',
  ],
  journey: {
    action: 'Trace the vine ↗',
    title: 'The same vines. A new landscape.',
    text: 'Descendants of Santa Cruz Island’s historic Zinfandel vineyards continue to grow in the Santa Ynez Valley.',
    note: 'The line marks a relationship, not a route.',
    back: 'Return to Smugglers Cove',
    /** Ballard Canyon, where the cuttings were planted. */
    to: [34.632, -120.158] as [number, number],
  },
  /** Closes the sources in every Field Notes. OpenStreetMap's licence asks for its name to stay within reach. */
  credit: { by: 'Map: NOAA, USGS, US Census, ', osm: '© OpenStreetMap contributors', url: 'https://www.openstreetmap.org/copyright' },
};
