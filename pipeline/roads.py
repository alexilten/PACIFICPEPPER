"""Major highways as single drawn lines.  python pipeline/roads.py <raw dir> <out.json>
Source: US Census TIGERweb primary and secondary roads (public domain). Each route is the shortest
path along that network through a few waypoints, then smoothed so it reads as one stroke of a pen."""
import sys, os, json, urllib.request, urllib.parse
import numpy as np, scipy.ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
raw, out = sys.argv[1:3]; KX, KY = 91.8516, 110.93
cache = f'{raw}/roads.json'
if not os.path.exists(cache):
    lines = []
    for layer in (2, 6):
        off = 0
        while True:
            q = dict(where='1=1', geometry='-121.0,33.9,-118.6,35.04', geometryType='esriGeometryEnvelope', inSR=4326, outSR=4326, outFields='NAME', returnGeometry='true', resultOffset=off, resultRecordCount=1000, f='json')
            d = json.load(urllib.request.urlopen(urllib.request.Request(f'https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer/{layer}/query?' + urllib.parse.urlencode(q), headers={'User-Agent': 'geo-pipeline/1.0'}), timeout=180))
            f = d.get('features', []); lines += [p for x in f for p in x['geometry']['paths']]; off += len(f)
            print(layer, off)
            if not f or not d.get('exceededTransferLimit'): break
    json.dump(lines, open(cache, 'w'))
pts, ed = [], []
for l in json.load(open(cache)):
    p = np.array(l)[:, :2] * [KX, KY]; q = [p[0]]
    for a, b in zip(p[:-1], p[1:]): n = max(1, int(np.hypot(*(b - a)) / .25)); q += [a + (b - a) * i / n for i in range(1, n + 1)]
    b = len(pts); pts += q; ed += [(b + i, b + i + 1, 1) for i in range(len(q) - 1)]
P = np.array(pts); T = cKDTree(P)
ed += [(a, b, 4) for a, b in T.query_pairs(.12)]
e = np.array(ed); w = np.hypot(*(P[e[:, 0]] - P[e[:, 1]]).T) * e[:, 2] + 1e-4
G = coo_matrix((w, (e[:, 0], e[:, 1])), (len(P),) * 2).tocsr()
routes = {
 '101': [(-120.435, 34.99), (-120.28, 34.744), (-120.193, 34.614), (-120.23, 34.475), (-119.83, 34.44), (-119.70, 34.417), (-119.52, 34.40), (-119.28, 34.275), (-119.04, 34.216), (-118.80, 34.15)],
 '1': [(-120.458, 34.64), (-120.228, 34.51)],
 '1s': [(-119.175, 34.235), (-119.06, 34.086), (-118.72, 34.035)],
 '154': [(-120.165, 34.69), (-120.10, 34.663), (-119.825, 34.513), (-119.757, 34.442)],
 '246': [(-120.458, 34.639), (-120.193, 34.614), (-120.05, 34.607)],
 '33': [(-119.30, 34.283), (-119.26, 34.44), (-119.29, 34.51), (-119.37, 34.70), (-119.44, 34.95)],
 '150': [(-119.47, 34.385), (-119.26, 34.44), (-119.07, 34.355)],
 '126': [(-119.20, 34.27), (-119.07, 34.355), (-118.70, 34.41)]}
res = {}
for k, wp in routes.items():
    ids = [T.query([a * KX, b * KY])[1] for a, b in wp]; path = []
    for a, b in zip(ids[:-1], ids[1:]):
        dist, pre = dijkstra(G, directed=False, indices=a, return_predecessors=True); s = [b]
        if not np.isfinite(dist[b]): print('no path', k, P[a] / [KX, KY], P[b] / [KX, KY]); s = [b, a]
        while s[-1] != a: s.append(pre[s[-1]])
        path += s[::-1]
    q = P[path]; q = q[np.r_[True, np.hypot(*np.diff(q, axis=0).T) > 1e-6]]
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; u = np.linspace(0, L[-1], max(3, int(L[-1] / .4)))
    q = np.stack([np.interp(u, L, q[:, i]) for i in (0, 1)], 1); s = nd.gaussian_filter1d(q, 2.2, axis=0, mode='nearest'); s[0], s[-1] = q[0], q[-1]
    res[k] = [[round(a / KX, 4), round(b / KY, 4)] for a, b in np.r_[s[::3], s[-1:]]]; print(k, round(L[-1]), 'km', len(res[k]))
main = np.array(res['101']); north = np.array(res['1'])
def join(k, end, line, reach=6):          # finish a stroke on the road it meets
    p = np.array(res[k][end]); d = np.hypot(*((line - p) * [KX, KY]).T); i = d.argmin()
    if d[i] < reach: res[k].insert(0, line[i].tolist()) if end == 0 else res[k].append(line[i].tolist())
join('1', -1, main); join('1s', 0, main); join('126', 0, main); join('33', 0, main); join('154', 0, main); join('154', -1, main); join('150', 0, main); join('150', -1, np.array(res['126'])); join('246', 0, north); join('246', -1, np.array(res['154']))
# the one local road that matters here: Jalama Road, the long way to the beach
J = f'{raw}/jalama.json'
if os.path.exists(J):
    p = max((f['geometry']['paths'][0] for f in json.load(open(J))['features']), key=len); q = np.array(p)[:, :2] * [KX, KY]; q = np.vstack([[-120.5003 * KX, 34.509 * KY], q])
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; u = np.linspace(0, L[-1], int(L[-1] / .4)); q = np.stack([np.interp(u, L, q[:, i]) for i in (0, 1)], 1); s = nd.gaussian_filter1d(q, 1.3, axis=0, mode='nearest')
    res['jalama'] = [[round(a / KX, 4), round(b / KY, 4)] for a, b in s[::2]]; join('jalama', -1, north)
json.dump(res, open(out, 'w'), separators=(',', ':'))
