"""Coastal Works geographic pipeline.

Turns public elevation / seafloor data (NOAA NCEI DEM mosaic, public domain) and
OpenStreetMap coastline geometry (ODbL) into the compact fields the atlas shader reads.

  python pipeline/build_geo.py <raw dir with dem.tif + coast.json> <output dir>

Outputs
  terrain.bin   two uint16 planes, 2-D delta coded: elevation, signed coast distance
  relief.webp      grey atlas: ambient occlusion (top) and soft cast shadow (bottom)
  geo.json         extents and encoding constants
"""
import sys, json, gzip, math, os
import numpy as np, tifffile
from PIL import Image, ImageDraw
from scipy import ndimage as nd

raw, out = sys.argv[1], sys.argv[2]
W, S, E, N = -121.25, 33.75, -118.65, 35.05
LAT0 = 34.40
KX, KY = 111.32 * math.cos(math.radians(LAT0)), 110.93
GW, GH = 2400, 1456
wkm, hkm = (E - W) * KX, (N - S) * KY
km = wkm / GW

# ---------------------------------------------------------------- coastline
ways = [[(p['lon'], p['lat']) for p in e['geometry']]
        for e in json.load(open(f'{raw}/coast.json'))['elements'] if e['type'] == 'way']
starts = {w[0]: i for i, w in enumerate(ways)}
used, chains = set(), []
ends = {w[-1] for w in ways}
order = [i for i, w in enumerate(ways) if w[0] not in ends] + list(range(len(ways)))
for i in order:
    if i in used: continue
    used.add(i); c = list(ways[i])
    while c[-1] in starts and starts[c[-1]] not in used:
        j = starts[c[-1]]; used.add(j); c += ways[j][1:]
    chains.append(c)
rings = [c for c in chains if c[0] == c[-1]]
opens = [c for c in chains if c[0] != c[-1]]
print('rings', len(rings), 'open', [(len(o), o[0], o[-1]) for o in opens])
SS = 4
mw, mh = GW * SS, GH * SS
px = lambda p: ((p[0] - W) / (E - W) * mw, (N - p[1]) / (N - S) * mh)
im = Image.new('1', (mw, mh)); d = ImageDraw.Draw(im)
for o in opens:                      # mainland: close the shape around the inland corners
    if len(o) < 50: continue
    a, b = o[0], o[-1]
    lo, hi = (a, b) if a[0] < b[0] else (b, a)
    pts = o if o[0] == lo else o[::-1]
    poly = pts + [(-117, hi[1]), (-117, 37), (lo[0], 37)]
    d.polygon([px(p) for p in poly], fill=1)
for r in rings:
    if len(r) > 3: d.polygon([px(p) for p in r], fill=1)
mask = np.asarray(im)
print('land share', mask.mean())
di = nd.distance_transform_edt(mask).astype(np.float32)
do = nd.distance_transform_edt(~mask).astype(np.float32)
sdf = (np.where(mask, di - .5, .5 - do)) * km / SS       # km, + on land
del di, do
sdf = sdf.reshape(GH, SS, GW, SS).mean((1, 3))
land = sdf > 0

# ---------------------------------------------------------------- elevation
dem = tifffile.imread(f'{raw}/dem.tif').astype(np.float32)
bad = ~np.isfinite(dem) | (np.abs(dem) > 9000)
print('bad cells', bad.sum(), 'range', dem[~bad].min(), dem[~bad].max())
dem[bad] = 0
z = nd.zoom(nd.gaussian_filter(dem, .6), (GH / dem.shape[0], GW / dem.shape[1]), order=1, grid_mode=True, mode='nearest')
tl = np.load(f'{raw}/land.npz'); n = 2 ** int(tl['z'])       # USGS land tiles (web mercator) -> our grid
lon = W + (np.arange(GW) + .5) / GW * (E - W); lat = N - (np.arange(GH) + .5) / GH * (N - S)
cx = ((lon + 180) / 360 * n - tl['x0']) * 256 - .5
cy = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - tl['y0']) * 256 - .5
zt = nd.map_coordinates(nd.gaussian_filter(tl['m'], .7), np.meshgrid(cy, cx, indexing='ij'), order=1, mode='nearest')
def masked_blur(a, m, s):
    w = nd.gaussian_filter(m.astype(np.float32), s)
    return nd.gaussian_filter(np.where(m, a, 0), s) / np.maximum(w, 1e-4)
zl = np.maximum(masked_blur(np.maximum(zt, 0), land, 0.9), 0.6)
zs = np.minimum(masked_blur(np.minimum(z, -1), ~land, 4.0), -0.6)
fade = np.clip(np.abs(sdf) / .15, 0, 1)
h = np.where(land, zl, zs) * (0.15 + .85 * fade)
print('peak', h.max(), 'deepest', h.min())

# ---------------------------------------------------------------- relief light
hl = np.maximum(h, 0) / 1000 / km                         # in cells
ao = np.zeros_like(hl)
for s, k in ((2, .55), (6, .5), (16, .45), (40, .35)):
    ao += k * np.tanh((nd.gaussian_filter(hl, s) - hl) / (s * .16))
ao = np.clip(.62 - .42 * ao, 0, 1)
EX = 2.4                                                   # exaggeration for shadows
sh = np.zeros_like(hl)
az = [292, 300, 308, 316, 324, 332, 340]; el = [12, 16, 21]
zz = hl[::2, ::2] / 2 * EX
acc = np.zeros_like(zz)
for a in az:
    dx, dy = math.sin(math.radians(a)), -math.cos(math.radians(a))
    for e in el:
        t = math.tan(math.radians(e)); lit = np.zeros_like(zz)
        yy, xx = np.mgrid[0:zz.shape[0], 0:zz.shape[1]].astype(np.float32)
        for st in np.geomspace(1.5, 70, 26):
            r = nd.map_coordinates(zz, [yy + dy * st, xx + dx * st], order=1, mode='nearest')
            lit = np.maximum(lit, r - zz - t * st)
        acc += np.clip(lit * 1.4, 0, 1)
acc = nd.gaussian_filter(acc / (len(az) * len(el)), .8)
half = nd.zoom(ao, .5, order=1, grid_mode=True, mode='nearest')
atlas = np.vstack([half, 1 - acc])
Image.fromarray((np.clip(atlas, 0, 1) * 255).astype(np.uint8)).save(f'{out}/relief.webp', quality=88, method=6)

# ---------------------------------------------------------------- pack
HO, SO, SC = 12000, 32768, 15.0
H = np.round(np.where(h > 0, h * 4, h * 2)).astype(np.int32) + HO
SD = np.round(np.clip(sdf, -SC, SC) / SC * 7500).astype(np.int32) + SO
def delta(a):
    a = a.astype(np.int64)
    p = np.zeros_like(a)
    p[0, 1:] = a[0, :-1]; p[1:, 0] = a[:-1, 0]
    p[1:, 1:] = a[1:, :-1] + a[:-1, 1:] - a[:-1, :-1]
    r = (a - p); r = np.where(r >= 0, r * 2, -r * 2 - 1)    # zig-zag
    return (r & 0xffff).astype('<u2')
planes = [delta(H), delta(SD)]
buf = b''.join((p & 255).astype(np.uint8).tobytes() + (p >> 8).astype(np.uint8).tobytes() for p in planes)
with gzip.GzipFile(f'{out}/terrain.bin', 'wb', 9, mtime=0) as f: f.write(buf)
json.dump(dict(west=W, south=S, east=E, north=N, lat0=LAT0, kx=KX, ky=KY, width=GW, height=GH,
               widthKm=wkm, heightKm=hkm, heightOffset=HO, landScale=.25, seaScale=.5,
               sdfOffset=SO, sdfScale=SC / 7500), open('src/atlas/geo.json', 'w'), indent=1)
np.save(f'{raw}/h.npy', h.astype(np.float32)); np.save(f'{raw}/sdf.npy', sdf)
for f in os.listdir(out): print(f, os.path.getsize(f'{out}/{f}') // 1024, 'KB')
