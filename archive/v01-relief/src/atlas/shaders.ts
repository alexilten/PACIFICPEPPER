export const EXAGGERATION = 2.3;

const common = /* glsl */ `
uniform sampler2D uGeo;
uniform sampler2D uNoise;
uniform vec4 uExtent;     // x0, z0, w, h
uniform vec2 uTexel;
uniform float uTime;
uniform vec2 uZone[ZONES];
uniform float uLift[ZONES];
uniform float uZoneR[ZONES];
vec2 geoUv(vec2 w){ return (w - uExtent.xy) / uExtent.zw; }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return texture2D(uNoise, (i + f + .5) / 256.).r; }
float fbm(vec2 p){ return noise(p)*.5 + noise(p*2.03+17.1)*.27 + noise(p*4.1+5.3)*.15 + noise(p*8.2+9.7)*.08; }
float liftAt(vec2 w){
  float l = 0.;
  for(int i=0;i<ZONES;i++){ float d = length(w - uZone[i]) / uZoneR[i]; l += uLift[i] * exp(-d*d*1.3); }
  return l;
}
`;

export const terrainVert = /* glsl */ `
${common}
uniform float uEx;
varying vec2 vW;
varying float vLift;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.);
  vec2 g = texture2D(uGeo, geoUv(wp.xz)).rg;
  vLift = liftAt(wp.xz);
  wp.y = max(g.r, 0.) * uEx * (1. + vLift * .55) + smoothstep(0., .5, g.g) * .12;
  vW = wp.xz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

export const terrainFrag = /* glsl */ `
${common}
uniform sampler2D uRelief;
uniform float uKmPx;       // kilometres per css pixel at the focus
uniform float uReveal;     // 0 ghosted .. 1 clear
uniform float uFocus;      // product view amount
uniform vec2 uFocusAt;
uniform vec3 uFocusCol;
uniform vec3 uZoneCol[ZONES];
uniform float uZoneAmt[ZONES];
uniform float uZoneT[ZONES];
uniform float uLife;
uniform vec2 uUp;          // screen-up in world space
varying vec2 vW;
varying float vLift;

const vec3 PORCELAIN = vec3(.961,.957,.937);
const vec3 LAND = vec3(.936,.931,.905);
const vec3 LIME = vec3(.868,.862,.826);
const vec3 SEA = vec3(.850,.894,.898);
const vec3 DEEP = vec3(.768,.832,.843);
const vec3 INK = vec3(.38,.385,.36);

// Bicubic B-spline: keeps contours and coastline smooth at any zoom.
vec2 geoSmooth(vec2 uv){
  vec2 st = uv / uTexel - .5, i = floor(st), f = st - i;
  vec2 f2 = f*f, f3 = f2*f;
  vec2 w0 = (1.-f)*(1.-f)*(1.-f)/6., w1 = (4.-6.*f2+3.*f3)/6., w3 = f3/6., w2 = 1.-w0-w1-w3;
  vec2 g0 = w0+w1, g1 = w2+w3;
  vec2 h0 = (i - .5 + w1/g0) * uTexel, h1 = (i + 1.5 + w3/g1) * uTexel;
  return g0.y*(g0.x*texture2D(uGeo, vec2(h0.x,h0.y)).rg + g1.x*texture2D(uGeo, vec2(h1.x,h0.y)).rg)
       + g1.y*(g0.x*texture2D(uGeo, vec2(h0.x,h1.y)).rg + g1.x*texture2D(uGeo, vec2(h1.x,h1.y)).rg);
}
float isoline(float v, float width){
  float fw = max(fwidth(v), 1e-5);
  float d = abs(fract(v - .5) - .5) / fw;
  return (1. - smoothstep(width - .5, width + .7, d)) * (1. - smoothstep(.22, .55, fw));
}
void main(){
  vec2 uv = geoUv(vW);
  vec2 g = geoSmooth(uv);
  float h = g.r, sd = g.g;
  float aa = max(fwidth(sd), 1e-4);
  float land = smoothstep(-aa*.5, aa*.5, sd);
  float n1 = fbm(vW * .16);
  float grain = noise(gl_FragCoord.xy * .9) - .5;
  vec3 col;
  float close = smoothstep(.09, .035, uKmPx);           // 0 overview, 1 near

  // ------------------------------------------------------------ land
  vec2 e = uTexel * 1.1;
  vec2 kmE = 2. * e * uExtent.zw;
  float hx = texture2D(uGeo, uv + vec2(e.x,0.)).r - texture2D(uGeo, uv - vec2(e.x,0.)).r;
  float hz = texture2D(uGeo, uv + vec2(0.,e.y)).r - texture2D(uGeo, uv - vec2(0.,e.y)).r;
  vec2 slope = vec2(hx, hz) / kmE * step(0., h);
  vec3 N = normalize(vec3(-slope.x * 2.6, 1., -slope.y * 2.6));
  float sun = uTime * .035;
  vec3 L = normalize(vec3(-.62 + .16*sin(sun), .82, -.55 + .14*cos(sun*.8)));
  float lam = dot(N, L) / L.y;
  float relief = clamp((lam - 1.) , -1., 1.);

  float ao = texture2D(uRelief, vec2(uv.x, 1. - uv.y*.5)).r;
  float sh = texture2D(uRelief, vec2(uv.x, .5 - uv.y*.5)).r;

  float high = smoothstep(.08, 1.5, h);
  vec3 lc = mix(LAND, LIME, high);
  lc = mix(lc, vec3(.905,.912,.872), smoothstep(.55,.1,h) * smoothstep(.42,.66,n1) * .55);   // valley green
  lc *= 1. + relief * (relief > 0. ? .085 : .165) * (1. + vLift*.5);
  lc *= mix(1., .80 + .29*ao, .92);
  lc *= mix(vec3(1.), vec3(.885,.89,.898), 1. - sh);

  // illuminated contours: lit edges read as stacked paper, shaded edges as ink
  float minorI = 1. / mix(.1, .05, step(.5, close));
  float m1 = isoline(h * 10., .28) * (1. - close*.25);
  float m2 = isoline(h * 20., .22) * smoothstep(.0,.7,close);
  float major = isoline(h * 2., .55);
  float facing = dot(normalize(slope + 1e-5), normalize(L.xz));     // >0 faces away from the light
  vec3 lineC = mix(lc * .74, min(lc * 1.09 + .012, vec3(.995)), smoothstep(-.35, .45, -facing));
  lineC = mix(lineC, lc*.72, .28);
  float lines = max(max(m1*.78, m2*.5), major) * smoothstep(.004,.02,h);
  lc = mix(lc, lineC, lines * .86);

  // cultivated ground: field parcels in the farmed valleys
  float flatness = smoothstep(.13, .03, length(slope)) * smoothstep(.25,.6,sd);
  float farm = 0.;
  for(int i=2;i<ZONES && i<5;i++) farm = max(farm, smoothstep(1.25,.35, length((vW-uZone[i])/vec2(1.3,.8)) / (uZoneR[i]*1.05) + (n1-.5)*.9));
  farm *= flatness;
  if(farm > .01){
    vec2 q = mat2(.94,.34,-.34,.94) * vW / vec2(1.25,.85);
    vec2 id = floor(q + vec2(0., .5*mod(floor(q.x),2.))); vec2 f = fract(q + vec2(0., .5*mod(floor(q.x),2.)));
    float r = texture2D(uNoise, (id + .5)/256.).g, r2 = texture2D(uNoise, (id + .5)/256.).b;
    float has = step(.38, r2);
    float ang = r > .5 ? .35 : 1.92; vec2 dir = vec2(cos(ang), sin(ang));
    float inset = min(min(f.x,1.-f.x)*1.25, min(f.y,1.-f.y)*.85);
    float inside = smoothstep(.03,.05,inset) * has;
    float edge = (1.-smoothstep(uKmPx*.5, uKmPx*1.4, abs(inset-.045))) * has;
    float rows = isoline(dot(vW, dir) * mix(7., 11., r), .35);
    lc = mix(lc, lc * mix(vec3(.93,.95,.89), vec3(.975,.955,.915), r), inside * farm * .75);
    lc = mix(lc, lc * .80, max(rows * inside * close * .75, edge * mix(.35,.6,close)) * farm);
  }
  // shoreline: a narrow band of sand
  lc = mix(lc, vec3(.968,.957,.925), smoothstep(.30, .02, sd) * .7);

  // ------------------------------------------------------------ ocean
  float depth = max(-h, 0.);
  float shelf = 1. - exp(-depth * 2.6);
  vec3 oc = mix(SEA, DEEP, shelf);
  oc = mix(oc, vec3(.886,.924,.918), exp(sd * 1.15) * .75);                 // shallows
  vec2 drift = vec2(uTime*.012, -uTime*.006);
  float swell = fbm(vW*.10 + drift) - .5;
  oc += swell * vec3(.030,.030,.026);
  float bathy = max(isoline(depth * 10., .2) * step(depth,.6) * .7, isoline(depth * 2., .4));
  oc = mix(oc, oc * .915, bathy * .75 * smoothstep(-.8,-2., sd));
  // long, low swell travelling in from the west
  float sw = dot(vW, normalize(vec2(.93,-.36))) + (n1-.5)*5.;
  float crest = pow(.5+.5*sin(sw*1.5 - uTime*.34), 5.) * smoothstep(.45,.8, noise(vW*.17 + drift*5.));
  oc += crest * .012 * uLife;
  // fine white lines easing toward the shore
  float sc = mix(.85, .36, close);
  float dSea = -sd + (noise(vW*1.1)-.5)*.28*sc;
  float ph = dSea/sc + uTime*.075;
  float wid = floor(ph);
  float wl = isoline(ph, .42 + .3*close);
  float brk = smoothstep(.36,.62, noise(vW*vec2(.55,.55) + wid*7.31));
  float near = exp(-dSea/(sc*2.0)) * smoothstep(0.,.10*sc, dSea);
  oc = mix(oc, vec3(.992,.994,.988), wl * brk * near * .95 * mix(.55,1.,uLife));
  // swash: the last wave breathing on the sand
  float swash = .10 + .07*sin(uTime*.55 + n1*24.);
  oc = mix(oc, vec3(.985,.989,.98), smoothstep(swash+.05, swash-.03, -sd) * .75);
  // glints
  vec2 gp = vW * mix(1.6, 3.4, close); vec2 gi = floor(gp);
  vec4 gr = texture2D(uNoise, (gi+.5)/256.);
  vec2 gc = fract(gp) - .25 - gr.gb*.5;
  float tw = pow(max(sin(uTime*(.35+gr.r*.5) + gr.a*40.),0.), 26.);
  float streak = exp(-dot(gc*vec2(5.,34.), gc*vec2(5.,34.)));
  oc += streak * tw * step(.72, gr.r) * .16 * uLife * smoothstep(-.6,-2.5,sd);
  // the land casts a soft edge on the water
  float shade = texture2D(uGeo, uv + normalize(vec2(-.6,-.6))*vec2(.42)/uExtent.zw).g;
  oc *= 1. - .085 * smoothstep(-.25,.35, shade) ;

  col = mix(oc, lc, land);
  col = mix(col, INK, (1. - smoothstep(.35, 1.25, abs(sd)/aa)) * .50);       // coastline

  // cloud shadows
  float cl = smoothstep(.56,.74, fbm(vW*.035 + vec2(uTime*.0045, uTime*.0016)));
  col *= 1. - cl * .055 * uLife;

  // ------------------------------------------------------------ pigment
  vec3 pig = vec3(1.); float ringA = 0.; vec3 ringC = vec3(0.);
  float n2 = noise(vW*.55+31.)*.6 + noise(vW*1.7)*.4;
  for(int i=0;i<ZONES;i++){
    vec2 p = vW - uZone[i];
    float R = uZoneR[i] * (1. + .06*sin(uZoneT[i]*6.2832) + uLift[i]*.38);
    
    float d = length(p)/R + (n1-.5)*.95 + (n2-.5)*.22 + max(h,0.)*.22 - (1.-ao)*.12;
    float a = smoothstep(1.02,.0,d); a = a*a*.75 + smoothstep(1.,.78,d)*.06 + smoothstep(.055,.0,abs(d-.93))*.07;
    a *= .78 + .5*n2;
    float core = exp(-dot(p,p)/(R*R)*9.);
    float k = uZoneAmt[i];
    pig *= mix(vec3(1.), uZoneCol[i]*.72+.30, clamp((a + core*.35)*k, 0., .92));
    float dr = length(p)/R + (n1-.5)*.5;
    for(int j=0;j<2;j++){
      float r = fract(uZoneT[i]*.62 + float(j)*.5);
      float rr = r*1.15+.06;
      float ln = 1. - smoothstep(.4,1.5, abs(dr-rr)*R/uKmPx);
      float s = ln * (1.-r)*(1.-r) * smoothstep(0.,.12,r) * k * .62;
      ringC = mix(ringC, uZoneCol[i], step(ringA, s)); ringA = max(ringA, s);
    }
  }
  col *= pig;
  col = mix(col, ringC, ringA);

  // ------------------------------------------------------------ atmosphere
  col += grain * .012;
  float lum = dot(col, vec3(.3,.59,.11));
  vec3 ghost = mix(mix(col, vec3(lum), .35), PORCELAIN, .60);
  col = mix(ghost, col, uReveal);
  if(uFocus > .001){
    float fd = length((vW - uFocusAt)) / (uZoneR[0]*2.2);
    float away = smoothstep(.45, 1.6, fd);
    vec3 soft = mix(vec3(lum), col, .6);
    soft = mix(soft, PORCELAIN, .46) * mix(vec3(1.), uFocusCol*.5+.53, .20);
    col = mix(col, soft, away * uFocus);
  }
  // the sheet ends in open paper
  vec2 ed = min(uv, 1.-uv) * uExtent.zw;
  float edge = smoothstep(0., 15., min(ed.x, ed.y));
  col = mix(PORCELAIN, col, edge);
  gl_FragColor = vec4(col, 1.);
}`;

// Small planted marks: oaks, orchard trees, vines, dune grass. One instanced draw.
export const floraVert = /* glsl */ `
${common}
uniform float uEx, uKmPx, uGrow;
uniform vec3 uRight, uTop;
attribute vec4 aAt;        // x, z, size km, kind
attribute vec2 aRnd;
varying vec2 vP; varying float vKind; varying float vA; varying float vR; varying vec2 vWp;
void main(){
  vec2 w = aAt.xy;
  float h = max(texture2D(uGeo, geoUv(w)).r, 0.) * uEx * (1. + liftAt(w)*.55) + .12;
  float s = max(aAt.z, uKmPx * 1.7) * (.8 + .4*aRnd.x);
  vec2 p = position.xy;                              // -1..1, root at y=-1
  vP = p; vKind = aAt.w; vR = aRnd.y; vWp = w;
  float gust = sin(uTime*1.1 + w.x*.8 + aRnd.x*4.) * .6 + sin(uTime*.47 + w.y*.6)*.4;
  float wind = gust * (.10 + .12*liftAt(w)) * (p.y*.5+.5);
  vec3 wp = vec3(w.x, h, w.y) + (uRight*(p.x + wind) + uTop*(p.y + .9)) * s;
  vA = mix(.30, 1., smoothstep(uKmPx*3., uKmPx*6.5, aAt.z*2.));
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.);
}`;
export const floraFrag = /* glsl */ `
precision highp float;
uniform float uReveal, uFocus; uniform vec2 uFocusAt;
varying vec2 vP; varying float vKind; varying float vA; varying float vR; varying vec2 vWp;
float ln(float d, float w){ float f = fwidth(d); return 1. - smoothstep(w, w + f*1.3, abs(d)); }
void main(){
  vec2 p = vP; float a = 0.; vec3 c = vec3(.45,.47,.40); float fill = 0.; vec3 fc = vec3(.83,.85,.78);
  float sh = exp(-dot((p-vec2(.42,-.86))*vec2(1.5,5.), (p-vec2(.42,-.86))*vec2(1.5,5.))) * .28;
  if(vKind < .5){                                    // oak
    vec2 q = p - vec2(0.,.12); float an = atan(q.y,q.x);
    float r = .56 + .055*sin(an*5.+vR*6.) + .04*sin(an*9.+vR*20.);
    float d = length(q*vec2(.86,1.12)) - r;
    fill = smoothstep(.03,-.03,d); a = ln(d,.018);
    a = max(a, ln(p.x + .03*sin(p.y*9.), .022) * step(p.y,-.28) * step(-.92,p.y));
    a = max(a, ln(length(q-vec2(.14,-.12)) - .27, .008)*.5 * step(q.y, .0) * step(0.,q.x));
  } else if(vKind < 1.5){                            // orchard
    vec2 q = p - vec2(0.,.05); float d = length(q) - .50;
    fill = smoothstep(.03,-.03,d); fc = vec3(.86,.87,.77); a = ln(d,.018);
    a = max(a, ln(p.x,.022) * step(p.y,-.42)*step(-.88,p.y));
    float dots = min(min(length(q-vec2(.17,.1)),length(q-vec2(-.16,-.08))),length(q-vec2(-.02,.27)));
    float o = 1.-smoothstep(.055,.085,dots); c = mix(c, vec3(.86,.66,.25), o); a = max(a,o);
  } else if(vKind < 2.5){                            // vine
    a = ln(p.x,.03)*step(p.y,.35)*step(-.9,p.y);
    a = max(a, ln(p.y - .22 - .09*sin(p.x*7.+vR*6.), .03)*step(abs(p.x),.92));
    float d = min(length((p-vec2(.42,.02))*vec2(1.,.8)),length((p-vec2(-.4,.05))*vec2(1.,.8))) - .15;
    float o = smoothstep(.03,-.03,d); c = mix(c, vec3(.55,.36,.45), o*.8); a = max(a,o*.85); sh*=.6;
  } else {                                           // grass
    float k = p.y*.5+.5;
    a = max(ln(p.x-.34*k*k-.02,.022)*step(k,.8), max(ln(p.x+.28*k*k,.022)*step(k,.72), ln(p.x-.05*k,.022)*step(k,.95)));
    c = vec3(.56,.55,.46); sh *= .3;
  }
  vec3 col = mix(vec3(.42,.43,.40), fc, fill); float al = max(fill*.88, sh*(1.-fill));
  col = mix(col, c, a); al = max(al, a*.85);
  al *= vA * mix(.32,1.,uReveal) * (1. - uFocus*.65*smoothstep(12.,34.,length(vWp-uFocusAt)));
  if(al < .01) discard;
  gl_FragColor = vec4(col, al);
}`;

export const labelVert = /* glsl */ `
${common}
uniform float uEx;
varying vec2 vUv;
void main(){
  vUv = uv; vec4 wp = modelMatrix * vec4(position,1.);
  wp.y += .3;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
export const labelFrag = /* glsl */ `
uniform sampler2D uMap; uniform float uAlpha; uniform vec3 uCol; varying vec2 vUv;
void main(){ float a = texture2D(uMap, vUv).a * uAlpha; if(a<.004) discard; gl_FragColor = vec4(uCol, a); }`;
