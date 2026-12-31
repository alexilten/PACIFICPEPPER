"""Downloads the raw public data used by build_geo.py.  python pipeline/fetch_raw.py <raw dir>"""
import sys, os, io, math, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
raw = sys.argv[1]; os.makedirs(raw, exist_ok=True)
W, S, E, N = -121.25, 33.75, -118.65, 35.05
def get(u, data=None):
    return urllib.request.urlopen(urllib.request.Request(u, data, {'User-Agent': 'geo-pipeline/1.0'}), timeout=180).read()
if not os.path.exists(f'{raw}/dem.tif'):   # NOAA NCEI topo-bathy mosaic
    open(f'{raw}/dem.tif', 'wb').write(get('https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_all/ImageServer/exportImage?'
        f'bbox={W},{S},{E},{N}&bboxSR=4326&imageSR=4326&size=3600,2184&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image'))
if not os.path.exists(f'{raw}/coast.json'):  # OpenStreetMap coastline
    q = '[out:json][timeout:150];way["natural"="coastline"](33.6,-121.4,35.2,-118.5);out geom;'
    open(f'{raw}/coast.json', 'wb').write(get('https://overpass-api.de/api/interpreter', urllib.parse.urlencode({'data': q}).encode()))
Z = 11; n = 2 ** Z                          # Terrain Tiles (USGS 3DEP) for land
fx = lambda lon: (lon + 180) / 360 * n
fy = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
x0, x1, y0, y1 = int(fx(W)), int(fx(E)), int(fy(N)), int(fy(S))
def tile(t):
    a = np.asarray(Image.open(io.BytesIO(get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{t[0]}/{t[1]}.png'))).convert('RGB')).astype(np.float32)
    return t, a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
M = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
with ThreadPoolExecutor(12) as ex:
    for (x, y), a in ex.map(tile, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]):
        M[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a
np.savez(f'{raw}/land.npz', m=M, x0=x0, y0=y0, z=Z)
print('land tiles', M.shape, M.min(), M.max())
