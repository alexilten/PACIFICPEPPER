# Coastal Works: Pacific Pepper Project

A living, hand-drawn atlas of the Santa Barbara coast. The map is the website.

    npm install
    npm run dev        # http://localhost:5180   (opens on the introduction; add ?map to skip it)
    npm run build      # static site in dist/

| Where | What |
|---|---|
| `src/content/sauces.ts` | All recipe copy, coordinates, colours, Field Notes and their references. Add a location here. |
| `src/content/site.ts` | Brand and narrative copy |
| `src/atlas/` | Map: `Atlas.ts` camera, input and rings; `shaders.ts` paper, sea and inked coast; `life.ts` ranges, highways, figures and movement; `sprites.ts` the drawings; `palette.ts` every ink |
| `src/atlas/scenes.ts` | The landscape that wakes up around each location, and the strip at the head of its Field Notes |
| `src/atlas/journey.ts` | Trace the vine |
| `server/buoy.ts` | Live readings from NOAA Station 46053, served at `/api/buoy` |
| `src/botanicals/` | Pen-and-ink plants. Register new artwork in `index.ts` |
| `src/ui/` | Brand legend, compass, product panel, bag and checkout preview |
| `public/bottles/` | Transparent bottle renders, made by `tools/bottle/` |
| `pipeline/` | Rebuilds the coastline, skylines and highways from public data |
| `src/atlas/print.json`, `public/geo/print-landscape.webp` | Still map shown when WebGL is unavailable |

Map data: NOAA NCEI (seafloor), USGS 3DEP via Terrain Tiles (elevation), © OpenStreetMap contributors, ODbL (coastline), US Census TIGERweb (highways).
Coast, range positions, skylines and roads follow real data, then are simplified and exaggerated by hand. Not for navigation.
`archive/v01-relief/` holds the first, more topographic version; `archive/v02a-five-locations/` the five-location one.
The map credit at the foot of every Field Notes is required by the OpenStreetMap licence.

The bag and checkout are a preview and cannot take money. The plan is Apple Pay and Bitcoin side by side.


## Publishing

Every push to `main` runs `.github/workflows/site.yml`, which publishes to https://alexilten.github.io/PACIFICPEPPER/. GitHub Pages has no server, so there the page reads the buoy straight from IOOS (`src/state/host.ts`), with a copy saved at each publish as a fallback, and the bitcoin price from Coinbase. Real payments will need a host that can run the handlers in `server/`.

### The buoy

NOAA does not let a web page read its feed directly, so `server/buoy.ts` fetches and caches it (10 minutes). Development and `npm run preview` run it automatically. A published site must also serve its `GET` handler at `/api/buoy` as a small edge or serverless function; without it the instrument says the station can't be reached. Fields the station does not report show "Not reporting". Nothing is ever estimated.

## Field Notes

Documented history and ecology need a reference in `sauces.ts`. Inspiration is ours to write. Do not imply an ingredient is sourced from a place, or that a partnership (for example with Rusack Vineyards) exists.
