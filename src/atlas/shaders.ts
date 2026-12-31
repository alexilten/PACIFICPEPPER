import { tone } from './palette';
const v3 = (h: string) => `vec3(${[1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).join(',')})`;

export const terrainVert = /* glsl */ `
varying vec2 vW;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xz; gl_Position = projectionMatrix * viewMatrix * wp; }`;

/** A flat, cut-paper map with an inked coast. No light, no relief. */
export const terrainFrag = /* glsl */ `
uniform sampler2D uGeo, uNoise;
uniform vec4 uExtent; uniform vec2 uTexel;
uniform float uTime, uKmPx, uReveal, uFocus, uLife;
uniform vec3 uFocusCol;
varying vec2 vW;

const vec3 PORCELAIN = vec3(.961,.957,.937);
const vec3 LAND = ${v3(tone.land)};
const vec3 SEA = ${v3(tone.sea)}, DEEP = ${v3(tone.deep)}, FOAM = ${v3(tone.foam)}, SEALINE = ${v3(tone.seaLine)};
const vec3 INK = vec3(.172,.176,.161);

float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return texture2D(uNoise, (i + f + .5) / 256.).r; }
float fbm(vec2 p){ return noise(p)*.55 + noise(p*2.1+17.1)*.3 + noise(p*4.3+5.3)*.15; }
vec2 geo(vec2 uv){                                       // bicubic: smooth, pen-like edges at any zoom
  vec2 st = uv / uTexel - .5, i = floor(st), f = st - i, f2 = f*f, f3 = f2*f;
  vec2 w0 = (1.-f)*(1.-f)*(1.-f)/6., w1 = (4.-6.*f2+3.*f3)/6., w3 = f3/6., w2 = 1.-w0-w1-w3;
  vec2 g0 = w0+w1, g1 = w2+w3, h0 = (i - .5 + w1/g0) * uTexel, h1 = (i + 1.5 + w3/g1) * uTexel;
  return g0.y*(g0.x*texture2D(uGeo, h0).rg + g1.x*texture2D(uGeo, vec2(h1.x,h0.y)).rg)
       + g1.y*(g0.x*texture2D(uGeo, vec2(h0.x,h1.y)).rg + g1.x*texture2D(uGeo, h1).rg);
}
float cut(float d, float e){ return smoothstep(-e, e, d); }
/** A pen line of half-width w px where the distance d (km) is zero. */
float pen(float d, float w){ return 1. - smoothstep(w - .55, w + .55, abs(d) / uKmPx); }
void main(){
  vec2 uv = (vW - uExtent.xy) / uExtent.zw, g = geo(uv);
  float hand = fbm(vW * .42) - .5, sd = g.g, e = uKmPx * .6;
  float slope = clamp(length(vec2(dFdx(sd), dFdy(sd))) / uKmPx, .35, 1.2);  // keeps the pen even around tight points
  float near = clamp(log2(.104 / uKmPx) * .5, 0., 1.);     // pens get a little heavier as you lean in

  vec3 lc = LAND;

  vec3 oc = mix(SEA, mix(SEA, DEEP, .45), cut(-g.r + hand*.05 - .30, max(fwidth(g.r), 1e-4)*.7));
  // the coast echoes outward: a pale shelf, then hand-ruled lines that wander shoreward
  float d = -sd + hand * .30;
  float breathe = .10 * sin(uTime * .5 + hand * 9.) * uLife;
  oc = mix(oc, FOAM, cut(1.05 + breathe - d, e));
  for(int i = 0; i < 3; i++){
    float k = float(i), r = 1.05 + k*1.02 + k*k*.17 + breathe * (1. - k*.12) - .10*k*sin(uTime*.27 + k*1.9 + hand*5.)*uLife;
    float gap = smoothstep(.16 + k*.07, .20 + k*.07, noise(vW*.26 + k*13.7 + uTime*.012));
    oc = mix(oc, i == 0 ? SEALINE : mix(SEALINE, FOAM, .12*k), pen(d - r, 1.35 - k*.22 + near*.3) * gap * (1. - k*.2));
  }
  vec3 col = mix(oc, lc, cut(sd, e));
  col = mix(col, INK, pen(sd / slope, 1.0 + (noise(vW*.7) - .4)*.7 + near*.5));

  // stock: a slightly uneven flat ink on toothy paper
  float tooth = texture2D(uNoise, gl_FragCoord.xy / 256.).g - .5, wash = fbm(vW * .09 + 40.) - .5;
  col += tooth * .016 + wash * .014;

  col = mix(mix(vec3(dot(col, vec3(.3,.59,.11))), col, .62) * .36 + PORCELAIN * .64, col, uReveal);
  col = mix(col, mix(PORCELAIN, uFocusCol, .13), uFocus * .50);
  vec2 ed = min(uv, 1.-uv) * uExtent.zw;
  col = mix(PORCELAIN, col, smoothstep(0., 1.5, min(ed.x, ed.y)));
  gl_FragColor = vec4(col, 1.);
}`;

export const labelVert = /* glsl */ `
varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;
export const labelFrag = /* glsl */ `
uniform sampler2D uMap; uniform float uAlpha; uniform vec3 uCol; varying vec2 vUv;
void main(){ float a = texture2D(uMap, vUv).a * uAlpha; if(a<.004) discard; gl_FragColor = vec4(uCol, a); }`;
