/** GLSL for the roadmap flight. Shares the hero's print look: flat bands, halftone, hard ink. */

export const STREET = { firstGate: -130, block: 190, gates: 4 };

const COMMON = /* glsl */ `
uniform vec3 uPrimary; uniform vec3 uSecondary; uniform vec3 uAccent; uniform vec3 uBg; uniform float uTime;
float hash21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
/* Every gate opens into another universe, each printed in its own ink */
float zoneAt(float z){ return clamp(floor((${STREET.firstGate.toFixed(1)} - z) / ${STREET.block.toFixed(1)}) + 1., 0., 4.); }
vec3 toneOf(float zone){
  if (zone < .5) return uPrimary; if (zone < 1.5) return uSecondary; if (zone < 2.5) return vec3(.95, .96, 1.); if (zone < 3.5) return uAccent; return uPrimary;
}
vec3 sparkOf(float zone){
  if (zone < .5) return uAccent; if (zone < 1.5) return vec3(1.); if (zone < 2.5) return uPrimary; if (zone < 3.5) return uPrimary; return uSecondary;
}
vec3 haze(vec3 col, vec3 world, vec3 tone){
  float d = clamp((length(world - cameraPosition) - 110.) / 420., 0., 1.);
  return mix(col, mix(uBg, tone, .5), d * .82);
}
`;

/** aInfo.x: 0 building, 1 steel, 2 traffic, 3 billboard */
export const cityVert = /* glsl */ `
attribute vec3 aSize; attribute vec2 aInfo; uniform float uTime;
varying vec3 vWorld; varying vec3 vN; varying vec3 vFace; varying vec3 vSize; varying vec2 vInfo;
void main(){
  vInfo = aInfo; vSize = aSize; vFace = position * aSize;
  vec4 w = instanceMatrix * vec4(position, 1.);
  if (aInfo.x > 1.5 && aInfo.x < 2.5) {
    float dir = aInfo.y > .5 ? 1. : -1.;
    w.z = mod(w.z + uTime * dir * (26. + aInfo.y * 22.) + 960., 1100.) - 960.;
  }
  vN = normalize(mat3(instanceMatrix) * (normal / (aSize * aSize)));
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const cityFrag = /* glsl */ `
${COMMON}
varying vec3 vWorld; varying vec3 vN; varying vec3 vFace; varying vec3 vSize; varying vec2 vInfo;
void main(){
  float zone = zoneAt(vWorld.z); vec3 tone = toneOf(zone); vec3 spark = sparkOf(zone);
  vec3 n = normalize(vN);
  if (vInfo.x > 1.5 && vInfo.x < 2.5) { gl_FragColor = vec4((vInfo.y > .5 ? vec3(1.2, 1.15, 1.) : uPrimary * 1.5), 1.); return; }
  bool sky = vWorld.y > 150.;
  vec3 col;
  if (vInfo.x > 2.5) {
    vec2 f = vec2(abs(n.x) > .5 ? vFace.z / vSize.z : vFace.x / vSize.x, vFace.y / vSize.y) + .5;
    vec2 px = abs(n.x) > .5 ? vSize.zy : vSize.xy;
    vec2 c = fract(f * px / 1.1) - .5;
    float ramp = fract(vInfo.y * 7.) > .5 ? f.y : 1. - f.x;
    col = mix(tone, spark, step(length(c), ramp * .72));
    vec2 rim = min(f, 1. - f) * px; if (min(rim.x, rim.y) < .7) col = vec3(1.1);
  } else if (vInfo.x > .5) {
    col = mix(uBg, tone, .3); col = mix(col, tone, step(.3, dot(n, normalize(vec3(-.4, .8, .5)))) * .7);
  } else {
    float street = abs(n.x);
    // Light climbs the canyon walls from the street in three flat bands
    float climb = sky ? smoothstep(260., 150., vWorld.y) : 1. - vWorld.y / 120.;
    float l = climb * (street > .5 ? 1. : .55) + (hash21(vec2(vInfo.y * 77., 3.)) - .5) * .3;
    col = mix(uBg, tone, .1);
    col = mix(col, mix(uBg, tone, .3), step(.2, l));
    col = mix(col, mix(uBg, tone, .58), step(.52, l));
    col = mix(col, tone * .95, step(.84, l));
    if (n.y > .5) col = mix(uBg, tone, .75);
    if (abs(n.y) < .5) {
      vec2 f = vec2(street > .5 ? vFace.z : vFace.x, vFace.y);
      vec2 cell = f / vec2(3.1, 4.); vec2 id = floor(cell), g = fract(cell);
      float seed = hash21(id + vInfo.y * 91.7 + floor(n.xz * 3.));
      float win = step(.22, g.x) * step(g.x, .78) * step(.24, g.y) * step(g.y, .8);
      col = mix(col, uBg, win * .55);
      float on = step(.62, seed) * step(.05, fract(seed * 17. + uTime * .05));
      col = mix(col, seed > .9 ? vec3(1.1) : spark * 1.05, win * on * .95);
    }
  }
  gl_FragColor = vec4(haze(col, vWorld, tone), 1.);
}`;

export const roadFrag = /* glsl */ `
${COMMON}
varying vec3 vWorld;
void main(){
  float zone = zoneAt(vWorld.z); vec3 tone = toneOf(zone);
  float x = abs(vWorld.x);
  vec3 col = mix(uBg, tone, .16);
  col = mix(col, mix(uBg, tone, .42), step(27., x));
  float dash = step(.45, fract(vWorld.z / 16.));
  col = mix(col, vec3(1.05), step(abs(x - 9.), .45) * dash);
  col = mix(col, sparkOf(zone), step(abs(x - .9), .32));
  float gate = mod(${STREET.firstGate.toFixed(1)} - vWorld.z + 45., ${STREET.block.toFixed(1)});
  col = mix(col, vec3(1.), step(gate, 11.) * step(.5, fract(vWorld.x / 5.)) * step(x, 26.));
  gl_FragColor = vec4(haze(col, vWorld, tone), 1.);
}`;

/** Extruded letters as stacked slices. uIn flies the pieces together, uOut blows them apart. */
export const letterVert = /* glsl */ `
attribute vec3 aCenter; attribute vec2 aLayer; attribute vec3 aRand;
uniform float uIn; uniform float uOut; uniform float uTime; uniform vec3 uAt; uniform vec2 uTurn;
varying vec2 vUv; varying float vLayer; varying float vY;
mat3 rot(vec3 e){ vec3 s = sin(e), c = cos(e);
  return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.) * mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x) * mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y); }
void main(){
  vUv = uv; vLayer = aLayer.x; vY = aLayer.y;
  float e = 1. - uIn; e = clamp(e * (1. + aRand.x * .5), 0., 1.); e *= e;
  vec3 p = rot((aRand - .5) * (e * 11. + uOut * 7.)) * position;
  vec3 c = aCenter;
  c += vec3((aRand.x - .5) * 150., (aRand.y - .3) * 130., (aRand.z - .5) * 130.) * e;
  c.xy += (normalize(aCenter.xy + vec2((aRand.x - .5) * 6., (aRand.y - .5) * 20. + .01)) * 62.) * uOut;
  c.z += (aRand.z * 26. + 4.) * uOut;
  c.y += sin(uTime * 1.3 + aRand.x * 6.) * .5;
  vec3 w = rot(vec3(uTurn.y, uTurn.x, 0.)) * (c + p) + uAt;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}`;

export const letterFrag = /* glsl */ `
${COMMON}
uniform sampler2D tText; uniform float uZone; uniform float uTall;
varying vec2 vUv; varying float vLayer; varying float vY;
void main(){
  if (texture2D(tText, vUv).a < .5) discard;
  vec3 tone = toneOf(uZone);
  bool noir = uZone > 1.5 && uZone < 2.5;
  vec3 fill = noir ? uPrimary : tone;
  vec3 col = mix(uBg, fill, .55 - vLayer * .3);
  if (vLayer < .01) {
    // White face, with halftone ink rising from the baseline
    vec2 g = mat2(.7071, -.7071, .7071, .7071) * gl_FragCoord.xy / (uTall * .0125);
    float ramp = clamp(.74 - vY, 0., 1.) * 1.35;
    col = mix(vec3(1.12), fill, smoothstep(.02, -.02, length(fract(g) - .5) - ramp));
  }
  gl_FragColor = vec4(col, 1.);
}`;

/** The line you are swinging on */
export const strandVert = /* glsl */ `
attribute vec2 aCorner; attribute float aW; attribute vec2 aSplit;
uniform vec3 uFrom; uniform vec3 uTo; uniform vec2 uSpan; uniform vec2 uRes; uniform vec3 uSide;
varying float vSide;
void main(){
  vSide = aCorner.y;
  vec4 a = projectionMatrix * viewMatrix * vec4(mix(uFrom + uSide * aSplit.x, uTo, uSpan.x), 1.);
  vec4 b = projectionMatrix * viewMatrix * vec4(mix(uFrom, uTo + uSide * aSplit.y * 9., uSpan.y), 1.);
  if (uSpan.y - uSpan.x < .005 || (a.w < 1.1 && b.w < 1.1)) { gl_Position = vec4(2., 2., 2., 1.); return; }
  if (a.w < 1.1) a = mix(a, b, (1.1 - a.w) / (b.w - a.w)); else if (b.w < 1.1) b = mix(b, a, (1.1 - b.w) / (a.w - b.w));
  vec4 c = mix(a, b, aCorner.x);
  vec2 d = normalize((b.xy / b.w - a.xy / a.w) * uRes + 1e-5);
  float px = clamp(aW * 150. / c.w, 2.2, 13.) * uRes.y / 900.;
  c.xy += vec2(-d.y, d.x) * aCorner.y * px / uRes * c.w;
  gl_Position = c;
}`;

export const strandFrag = /* glsl */ `varying float vSide; void main(){ gl_FragColor = vec4(vec3(1.2), smoothstep(1., .6, abs(vSide))); }`;
