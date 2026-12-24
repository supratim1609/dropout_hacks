/** GLSL for the hero scene. Everything is flat, banded and dotted on purpose: it should read as printed ink. */

const NOISE = /* glsl */ `
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hash31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise3(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(
    mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x), mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x), mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`;

const PALETTE = /* glsl */ `
uniform vec3 uPrimary; uniform vec3 uSecondary; uniform vec3 uAccent; uniform vec3 uBg;
uniform float uTime;
`;

const FOG = /* glsl */ `
vec3 aerial(vec3 col, vec3 world){
  float d = clamp((length(world - cameraPosition) - 90.) / 330., 0., 1.);
  vec3 haze = mix(uBg, uPrimary, .42);
  return mix(col, haze, d * d * .2 + d * .7);
}
`;

/** Buildings, bridge steel and traffic all share one instanced material. aKind: 0 building, 1 steel, 2 light */
export const solidVert = /* glsl */ `
attribute vec3 aSize; attribute vec2 aInfo;
uniform float uTime;
varying vec3 vWorld; varying vec3 vN; varying vec3 vFace; varying vec3 vSize; varying vec2 vInfo;
void main(){
  vInfo = aInfo; vSize = aSize; vFace = position * aSize; 
  vec4 w = instanceMatrix * vec4(position, 1.);
  if (aInfo.x > 1.5) {
    float dir = aInfo.y > .5 ? 1. : -1.;
    w.x = mod(w.x + uTime * dir * (9. + aInfo.y * 8.) + 95., 190.) - 95.;
  }
  vN = normalize(mat3(instanceMatrix) * (normal / (aSize * aSize)));
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const solidFrag = /* glsl */ `
${PALETTE}
varying vec3 vWorld; varying vec3 vN; varying vec3 vFace; varying vec3 vSize; varying vec2 vInfo;
${NOISE}
${FOG}
void main(){
  if (vInfo.x > 1.5) { gl_FragColor = vec4(mix(uAccent, uSecondary, step(.5, vInfo.y)) * 1.7, 1.); return; }
  vec3 n = normalize(vN);
  vec3 L = vec3(0., 56., -18.) - vWorld; float dist = length(L); L /= dist;
  float lit = dot(n, L);
  float reach = smoothstep(230., 25., dist);
  bool sky = vWorld.y > 72.;
  vec3 tint = sky ? uSecondary : uPrimary;
  vec3 deep = mix(uBg, tint, sky ? .16 : .13);
  vec3 col = deep;
  if (vInfo.x > .5) {
    col = mix(uBg, uSecondary, .22);
    float l = lit * .5 + .5;
    col = mix(col, mix(uBg, uPrimary, .72), step(.42, l) * reach);
    col = mix(col, uPrimary * 1.05 + .06, step(.7, l) * reach);
    col = mix(col, vec3(1.), step(.93, l) * reach * .75);
    // key light from the reader's side keeps the truss readable against the rift
    col += mix(uSecondary, vec3(1.), .25) * step(.55, dot(n, normalize(vec3(-.5, .35, .8)))) * .2;
  } else {
    col = mix(col, mix(uBg, tint, .5), step(.12, lit) * reach);
    col = mix(col, mix(uBg, tint, .95), step(.55, lit) * reach);
    if (abs(n.y) < .5) {
      vec2 f = vec2(abs(n.x) > .5 ? vFace.z : vFace.x, vFace.y);
      vec2 cell = f / vec2(1.9, 2.5); vec2 id = floor(cell); vec2 g = fract(cell);
      float seed = hash21(id + vInfo.y * 91.7 + floor(n.xz * 3.));
      float win = step(.24, g.x) * step(g.x, .76) * step(.26, g.y) * step(g.y, .78);
      float on = step(.66, seed);
      on *= step(.04, fract(seed * 17. + uTime * .05));
      vec3 wc = seed > .92 ? uSecondary : (seed > .8 ? vec3(1.) : uAccent);
      if (sky) wc = seed > .85 ? uPrimary : mix(uSecondary, vec3(1.), .35);
      float far = smoothstep(280., 120., length(vWorld - cameraPosition));
      col = mix(col, wc * 1.12, win * on * mix(.35, 1., far));
    }
  }
  gl_FragColor = vec4(aerial(col, vWorld), 1.);
}`;

/** Web strands: ribbons expanded in screen space so they stay crisp at any distance. */
export const webVert = /* glsl */ `
attribute vec3 aA; attribute vec3 aB; attribute vec2 aCorner; attribute float aW;
uniform vec2 uRes; uniform float uTime; uniform vec3 uHit; uniform float uPluck; uniform float uTear; uniform float uWidth;
uniform vec3 uHub;
varying float vR; varying float vSide;
vec3 bend(vec3 p){
  vec2 d = p.xy - uHub.xy; float r = length(d); vec2 dir = d / max(r, .001);
  p.z += sin(uTime * .8 + r * .16) * .5 * smoothstep(40., 5., r);
  float h = length(p.xy - uHit.xy);
  p.z += sin(h * .55 - uTime * 9.) * uPluck * exp(-h * .07) * smoothstep(44., 20., r);
  p.xy += dir * uTear * 26. * exp(-r * .09);
  p.z -= uTear * 12. * exp(-r * .06);
  return p;
}
void main(){
  vec4 a = projectionMatrix * viewMatrix * vec4(bend(aA), 1.);
  vec4 b = projectionMatrix * viewMatrix * vec4(bend(aB), 1.);
  // Trim strands at the lens instead of dropping them
  if (a.w < 1.1 && b.w > 1.1) a = mix(a, b, (1.1 - a.w) / (b.w - a.w));
  else if (b.w < 1.1 && a.w > 1.1) b = mix(b, a, (1.1 - b.w) / (a.w - b.w));
  vec3 here = mix(aA, aB, aCorner.x);
  vR = length(here.xy - uHub.xy); vSide = aCorner.y;
  vec4 c = mix(a, b, aCorner.x);
  if (a.w < .5 || b.w < .5) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec2 d = normalize((b.xy / b.w - a.xy / a.w) * uRes + 1e-5);
  float px = clamp(uWidth * aW * 110. / c.w, .9, 9.) * uRes.y / 900.;
  c.xy += vec2(-d.y, d.x) * aCorner.y * px / uRes * c.w;
  gl_Position = c;
}`;

export const webFrag = /* glsl */ `
${PALETTE}
uniform float uReveal;
varying float vR; varying float vSide;
void main(){
  if (vR > uReveal) discard;
  float tip = smoothstep(uReveal - 6., uReveal, vR);
  vec3 col = mix(vec3(1.25), uAccent * 2., tip);
  gl_FragColor = vec4(col, smoothstep(1., .55, abs(vSide)) * mix(1., .55, smoothstep(26., 60., vR)));
}`;

export const planeVert = /* glsl */ `
varying vec2 vUv; varying vec3 vWorld;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

/** The rift: a starburst tear with ink streaks rushing out of a dark centre. */
export const riftFrag = /* glsl */ `
${PALETTE}
uniform float uOpen; uniform float uPulse;
varying vec2 vUv;
${NOISE}
float burst(float a, float points, float seed){
  float k = (a / 6.28318 + .5) * points; float id = floor(k), f = fract(k);
  float tip = .68 + .32 * hash11(mod(id, points) + seed);
  float dip0 = .5 + .08 * hash11(mod(id, points) + seed + 40.);
  float dip1 = .5 + .08 * hash11(mod(id + 1., points) + seed + 40.);
  return f < .5 ? mix(dip0, tip, f * 2.) : mix(tip, dip1, f * 2. - 1.);
}
float streak(vec2 dir, float depth, float fine, float speed){
  return noise3(vec3(dir * fine, depth - uTime * speed));
}
void main(){
  vec2 p = (vUv - .5) * 2.; float r = length(p); float a = atan(p.y, p.x);
  float beat = floor(uTime * 3.);
  float edge = burst(a, 19., mod(beat, 4.) * 7.) * uOpen;
  if (r > edge) discard;
  float inner = r / edge;
  float depth = log(r + .02);
  float tw = depth * .38; vec2 dir = vec2(cos(a + tw), sin(a + tw));
  float wide = streak(dir, depth * .9, 3.2, .5);
  float thin = streak(dir, depth * .55, 15., .95);
  float n = wide * .5 + thin * .5 + inner * .26 - .17 + uPulse * .14;
  // Halftone between the ink bands: dots grow with the tone, in polar rows that shrink into the centre
  vec2 cell = fract(vec2(a * 22.282, depth * 14. - uTime * .9)) - .5;
  float tone = smoothstep(.3, .54, n);
  float dotted = step(length(cell), tone * .62);
  vec3 col = mix(uBg, uPrimary, .16);
  col = mix(col, uPrimary, dotted);
  col = mix(col, uPrimary, step(.5, n));
  col = mix(col, uSecondary, step(.575, n) * step(.28, r / uOpen));
  col = mix(col, uAccent, step(.655, n));
  col = mix(col, vec3(1.25), step(.725, n));
  col = mix(col, uBg * .5, smoothstep(.07, .03, r));
  col = mix(col, vec3(1.35), step(edge - .032, r));
  gl_FragColor = vec4(col, 1.);
}`;

/** Sky: ink gradient with speed-lines radiating from the rift. */
export const skyFrag = /* glsl */ `
${PALETTE}
uniform float uPulse; uniform vec3 uRift;
varying vec3 vWorld;
${NOISE}
void main(){
  vec3 d = normalize(vWorld - cameraPosition);
  vec3 c = normalize(uRift - cameraPosition);
  vec2 o = d.xy / max(abs(d.z), .15) - c.xy / max(abs(c.z), .15);
  float r = length(o); float a = atan(o.y, o.x);
  float glow = exp(-r * 2.1);
  float horizon = exp(-abs(d.y + .02) * 5.);
  vec3 col = mix(uBg, uPrimary, clamp(horizon * .42 + glow * .5, 0., .8));
  col = mix(col, uSecondary, clamp((d.y - .12) * .34, 0., .22));
  float k = a * 22.; float id = floor(k);
  float wdt = hash11(id + 3.) ; 
  float line = step(abs(fract(k) - .5), wdt * .34) * step(.52, hash11(id * 1.7 + floor(uTime * 2.)));
  line *= smoothstep(.32, .75, r) * smoothstep(2.6, .7, r);
  col += line * mix(uPrimary, uSecondary, hash11(id)) * (.13 + uPulse * .7);
  gl_FragColor = vec4(col, 1.);
}`;

export const waterFrag = /* glsl */ `
${PALETTE}
varying vec3 vWorld;
${NOISE}
${FOG}
void main(){
  vec3 col = mix(uBg, uPrimary, .1);
  float lane = abs(vWorld.x) / (9. + max(0., 40. - vWorld.z) * .12);
  float wave = noise3(vec3(vWorld.x * .16, vWorld.z * .55, uTime * .7));
  float glint = step(.35 + lane * .17, wave);
  col = mix(col, uPrimary, glint * .8);
  col = mix(col, uSecondary, step(.5 + lane * .2, wave) * .95);
  col = mix(col, vec3(1.15), step(.66 + lane * .24, wave));
  gl_FragColor = vec4(aerial(col, vWorld), 1.);
}`;

export const shardVert = /* glsl */ `
attribute vec4 aOrbit; attribute vec3 aSpin; attribute float aTone;
uniform float uTime; uniform vec3 uRift; uniform float uPulse; uniform float uOpen;
varying vec3 vN; varying float vTone; varying vec3 vWorld;
mat3 rot(vec3 e){ vec3 s = sin(e), c = cos(e);
  return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.) * mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x) * mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y); }
void main(){
  mat3 m = rot(aSpin * (uTime * .35 + 9.));
  float a = aOrbit.x + uTime * .05 * (1.4 - aOrbit.y / 70.);
  float rad = aOrbit.y * (.25 + .75 * uOpen) * (1. + uPulse * .35) + sin(uTime * .5 + aOrbit.x * 5.) * 1.4;
  vec3 c = uRift + vec3(cos(a) * rad, sin(a) * rad * .92, aOrbit.z);
  vec3 w = c + m * (position * vec3(1., 1.7, .5) * aOrbit.w);
  vN = m * normal; vTone = aTone; vWorld = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}`;

export const shardFrag = /* glsl */ `
${PALETTE}
varying vec3 vN; varying float vTone; varying vec3 vWorld;
void main(){
  vec3 base = vTone < .4 ? uPrimary : (vTone < .72 ? uSecondary : uAccent);
  float l = dot(normalize(vN), normalize(vec3(-.4, .6, .7)));
  vec3 col = mix(uBg, base, .38); col = mix(col, base, step(-.1, l)); col = mix(col, vec3(1.2), step(.72, l));
  gl_FragColor = vec4(col, 1.);
}`;

export const postVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

/** Print pass: plate misregistration, ink outlines, halftone shadows, glow and the ink wipe out of the hero. */
export const postFrag = /* glsl */ `
uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 uRes; uniform float uDot;
uniform float uNear; uniform float uFar; uniform float uSplit; uniform float uWipe; uniform vec3 uWipeColor; uniform vec2 uFocus;
varying vec2 vUv;
float lin(vec2 uv){ float z = texture2D(tDepth, uv).x * 2. - 1.; return 2. * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
void main(){
  vec2 px = 1. / uRes; vec2 d = vUv - uFocus; 
  vec2 off = d * uSplit * smoothstep(.12, .9, length(d));
  vec3 col = vec3(texture2D(tColor, vUv + off).r, texture2D(tColor, vUv).g, texture2D(tColor, vUv - off).b);
  float s = uRes.y / 900.;
  float c = lin(vUv), e = 0.;
  e += abs(lin(vUv + vec2(px.x, 0.) * 1.3 * s) + lin(vUv - vec2(px.x, 0.) * 1.3 * s) - 2. * c);
  e += abs(lin(vUv + vec2(0., px.y) * 1.3 * s) + lin(vUv - vec2(0., px.y) * 1.3 * s) - 2. * c);
  float ink = smoothstep(.05, .14, e / c) * smoothstep(260., 120., c);
  col *= 1. - ink * .82;
  vec3 glow = vec3(0.);
  for (int i = 0; i < 5; i++) {
    float a = float(i) * 1.2566 + .4; vec2 o = vec2(cos(a), sin(a) * uRes.x / uRes.y);
    glow += max(textureLod(tColor, vUv + o * .012, 3.).rgb - .62, 0.) + max(textureLod(tColor, vUv + o * .034, 5.).rgb - .5, 0.);
  }
  col += glow * .099;
  float lum = dot(col, vec3(.3, .59, .11));
  vec2 g = mat2(.7071, -.7071, .7071, .7071) * (vUv * uRes) / uDot;
  float dot_ = length(fract(g) - .5);
  float want = (1. - smoothstep(.02, .5, lum)) * .46;
  float shade = smoothstep(want + .07, want - .07, dot_);
  col *= 1. - shade * .36;
  col = pow(max(col, 0.), vec3(.94));
  if (uWipe > 0.) {
    vec2 wg = mat2(.7071, -.7071, .7071, .7071) * (vUv * uRes) / (uDot * 5.);
    float w = length(fract(wg) - .5);
    float t = clamp(uWipe * 1.9 - length(d) * .8, 0., 1.);
    col = mix(col, uWipeColor, smoothstep(0., .04, t * .78 - w));
  }
  gl_FragColor = vec4(col, 1.);
}`;
