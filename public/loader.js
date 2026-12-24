/*
 * First-visit loader. Runs in a worker, so it keeps its frame rate while the site boots on the main thread.
 *
 * Chase a spider down a web tunnel, through one universe after another. When the page is ready ("hit")
 * it lunges at the screen, the glass cracks along web lines and falls away, and the site is behind it.
 */
const LUNGE = 0.34, CRACK = 0.42, SHATTER = LUNGE + 0.62, FALL = 1.25;

const SCENE = `#version 300 es
precision highp float;
uniform vec2 R; uniform float T, H, hasLogo; uniform sampler2D logo;
out vec4 o;
const vec3 RED = vec3(1., 0., .2), CY = vec3(0., .824, 1.), YE = vec3(1., .902, 0.), INK = vec3(.02, .024, .059), PA = vec3(.953, .961, .992);
const float TAU = 6.2831853;
float hash(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.31); }
float far(float t) { return t * 1.1 + t * t * .55; }

/* The inside of one universe: web threads over panels, each world printed its own way */
vec3 world(vec2 q, float id, float px) {
  float r = max(length(q), .004), w = mod(id, 4.);
  float turn = (mod(w, 2.) < .5 ? 1. : -1.);
  float n = w < .5 ? 14. : w < 1.5 ? 10. : w < 2.5 ? 12. : 16.;
  float s = (atan(q.y, q.x) / TAU + .5 + turn * T * .045 + turn * .035 / r) * n;
  float sf = fract(s), si = mod(floor(s), n);
  float sag = 4. * sf * (1. - sf);
  float z = .62 / r + far(T) + sag * .26;
  float zf = fract(z), zi = floor(z);
  float as = px * n / (TAU * r), az = px * .62 / (r * r);
  float k = hash(vec2(si + 3., mod(zi, 97.) + w * 19.));

  vec3 base, one, two, line, shade;
  if (w < .5) { base = INK; one = RED; two = vec3(.10, .03, .16); line = PA; shade = INK; }
  else if (w < 1.5) { base = CY; one = PA; two = INK; line = INK; shade = vec3(0., .25, .75); }
  else if (w < 2.5) { base = YE; one = RED; two = INK; line = INK; shade = vec3(1., .42, 0.); }
  else { base = PA; one = INK; two = RED; line = INK; shade = vec3(.55, .58, .68); }

  vec3 c = k < .30 ? one : k < .46 ? two : base;
  /* Lit windows: some panels are tower blocks rushing past */
  if (k > .66) {
    vec2 g = vec2(sf * 3., zf * 4.), f = fract(g);
    float on = step(.42, hash(floor(g) + vec2(si * 7., mod(zi, 97.) * 5.)));
    float pane = smoothstep(.16, .16 + as * 3., f.x) * smoothstep(.84, .84 - as * 3., f.x) * smoothstep(.2, .2 + az * 4., f.y) * smoothstep(.8, .8 - az * 4., f.y);
    c = mix(w < .5 ? vec3(.05, .06, .16) : INK, w < .5 || w > 2.5 ? YE : base, pane * on);
  }
  /* Halftone, heavier towards the far end */
  vec2 h = mat2(.7071, .7071, -.7071, .7071) * gl_FragCoord.xy * px / .026;
  float dark = 1. - smoothstep(.10, .95, r), dotR = sqrt(dark) * .72;
  c = mix(c, shade, smoothstep(dotR + .07, dotR - .07, length(fract(h) - .5)) * step(.01, dark));
  /* Threads */
  float ds = min(sf, 1. - sf), dz = min(zf, 1. - zf);
  float t = max(smoothstep(.022 + as, .022, ds), smoothstep(.035 + az, .035, dz) * smoothstep(1.2, .3, az));
  c = mix(c, line, t);
  /* Speed streaks */
  float lane = floor((atan(q.y, q.x) / TAU + .5) * 110.), hr = hash(vec2(lane, floor(T * 9.) + w));
  c = mix(c, w < .5 ? PA : INK, step(.93, hr) * smoothstep(.25 + hr * .3, 1.3, r) * .9);
  return mix(c, shade, smoothstep(.13, .05, r));
}

float seg(vec2 p, vec2 a, vec2 b, float ra, float rb) {
  vec2 d = b - a; float h = clamp(dot(p - a, d) / dot(d, d), 0., 1.);
  return length(p - a - d * h) - mix(ra, rb, h);
}
float ell(vec2 p, vec2 r) { float k = length(p / r); return (k - 1.) * min(r.x, r.y); }
float spider(vec2 p) {
  float side = p.x < 0. ? 1.3 : 0., d = min(ell(p - vec2(0., .42), vec2(.40, .54)), ell(p + vec2(0., .30), vec2(.27, .30)));
  p.x = abs(p.x);
  for (int i = 0; i < 4; i++) {
    float f = float(i), kick = sin(T * 13. + f * 1.9 + side);
    vec2 root = vec2(.14, -.12 - f * .09);
    vec2 knee = i == 0 ? vec2(.62, .72) : i == 1 ? vec2(.94, .34) : i == 2 ? vec2(.92, -.38) : vec2(.52, -.84);
    vec2 foot = i == 0 ? vec2(.74, 1.52) : i == 1 ? vec2(1.52, .72) : i == 2 ? vec2(1.42, -.98) : vec2(.62, -1.62);
    knee += kick * vec2(.05, .07); foot += kick * vec2(.10, .16);
    d = min(d, min(seg(p, root, knee, .075, .06), seg(p, knee, foot, .06, .018)));
  }
  return d;
}

/* Tunnel, with the next universe arriving from its far end */
vec3 fall(vec2 q, float px) {
  float w = T / .74, id = floor(w), f = w - id;
  float r = length(q), a = atan(q.y, q.x) / TAU + T * .12;
  float open = pow(clamp((f - .38) / .62, 0., 1.), 3.) * 3.2;
  float edge = r * (1. + .34 * abs(fract(a * 11.) - .5) * 2.);
  if (open <= 0. || edge > open * 1.14 + .012) return world(q, id, px);
  if (edge > open) return mod(id, 2.) < .5 ? YE : RED;
  return world(q, id + 1., px);
}

void main() {
  float px = 2. / sqrt(R.x * R.y);
  vec2 q = (gl_FragCoord.xy - .5 * R) * px, ext = .5 * R * px;
  float hit = max(H - ${LUNGE.toFixed(2)}, 0.), after = step(${LUNGE.toFixed(2)}, H);
  float shake = after * exp(-hit * 9.) * .07;
  q += shake * vec2(sin(hit * 91.), cos(hit * 77.));

  vec3 c;
  if (after < .5) {
    vec2 sway = vec2(sin(T * 1.9) * .13, cos(T * 1.4) * .09);
    vec2 p = q - sway * .8;
    /* Red plate slips further out of register towards the edges */
    vec2 slip = p * .012 + vec2(.0025, 0.);
    c = fall(p, px); c.r = fall(p + slip, px).r;

    float go = clamp(H / ${LUNGE.toFixed(2)}, 0., 1.);
    float size = min(ext.x, ext.y) * mix(.24, .30, sin(T * 2.3) * .5 + .5) * smoothstep(0., .5, T);
    size = max(size * (1. - .35 * sin(clamp(go * 2., 0., 1.) * 3.14159)), .001) + pow(go, 4.) * 9.;
    vec2 at = sway * (1. + go) * (1. - pow(go, 2.));
    /* Its thread runs up and past the camera */
    float th = seg(q, at, vec2(at.x * .3 + .12, ext.y + .3), .004, .022);
    c = mix(c, INK, smoothstep(px, 0., th - .009)); c = mix(c, PA, smoothstep(px, 0., th));
    float spin = sin(T * 2.7) * .35 * (1. - go);
    vec2 l = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * (q - at) / size;
    if (dot(l, l) < 5.) {
      float d = spider(l) * size;
      c = mix(c, PA, smoothstep(px, 0., d - .013));
      c = mix(c, INK, smoothstep(px, 0., d));
      vec2 e = vec2(abs(l.x) - .10, l.y + .42);
      c = mix(c, RED, smoothstep(px, 0., (length(e) - .055) * size) * (1. - go));
    }
  } else {
    /* The pane it hit: a burst behind the logo */
    float a = atan(q.y, q.x) / TAU, r = length(q);
    float pop = 1. - pow(1. - clamp(hit / .22, 0., 1.), 3.);
    float k = 1. - abs(fract(a * 15. + .1) - .5) * 2.;
    float jag = r / (1. + .42 * k + .10 * sin(a * TAU * 4. + 1.)) / pop;
    float half_ = min(ext.x * .86, .78);
    vec2 h = mat2(.7071, .7071, -.7071, .7071) * gl_FragCoord.xy * px / .03;
    float dotR = clamp((r - .35) * .5, 0., .62);
    c = mix(RED, INK, smoothstep(dotR + .06, dotR - .06, length(fract(h) - .5)));
    c = mix(c, YE, smoothstep(px * 2., 0., jag - half_ * .98));
    c = mix(c, INK, smoothstep(px * 2., 0., jag - half_ * .90));
    if (hasLogo > .5) {
      float s = half_ * mix(2.6, 1., pop);
      vec2 u = q / s;
      /* The lettering's box inside logo.png */
      vec2 uv = vec2(.498 + u.x * .30, .474 - u.y * .30 * (776. / 437.));
      if (abs(u.x) < 1.2 && abs(u.y) < .6) { vec4 t = texture(logo, uv); c = c * (1. - t.a) + t.rgb; }
    }
  }
  o = vec4(c, 1.);
}`;
const SCENE_VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;

/* The pane: cells of a web, each one a piece of glass */
const GLASS_VS = `#version 300 es
in vec2 p, mid, cell; in vec3 rnd;
uniform vec2 ext; uniform float S;
out vec2 uv, edge; out float reach; flat out float back;
void main() {
  float d = length(mid), t = max(S - d * .16 - rnd.x * .10, 0.);
  vec3 axis = normalize(vec3(rnd.y - .5, rnd.z - .5, .25));
  float a = t * (3. + 7. * rnd.x) * (rnd.y < .5 ? 1. : -1.), c = cos(a), s = sin(a);
  vec3 v = vec3(p - mid, 0.);
  v = v * c + cross(axis, v) * s + axis * dot(axis, v) * (1. - c);
  vec2 out_ = d > .001 ? mid / d : vec2(0.);
  vec3 at = vec3(mid + out_ * t * (.5 + rnd.z * 1.3), t * (1.1 + rnd.y * 2.6)) + v;
  at.y -= t * t * 3.4;
  float w = max(1. - at.z * .33, .05);
  gl_Position = vec4(at.xy / ext, -at.z * .1 * w, w);
  uv = p / ext * .5 + .5; edge = cell; back = rnd.x; reach = length(p);
}`;
const GLASS_FS = `#version 300 es
precision highp float;
in vec2 uv, edge; in float reach; flat in float back;
uniform sampler2D scene; uniform float C;
out vec4 o;
void main() {
  vec2 f = min(edge, 1. - edge), w = fwidth(edge);
  float line = 1. - min(smoothstep(w.x * .6, w.x * 2.2, f.x), smoothstep(w.y * .6, w.y * 2.2, f.y));
  vec3 c = texture(scene, clamp(uv, 0., 1.)).rgb;
  if (!gl_FrontFacing) c = mix(vec3(0., .824, 1.), vec3(1., .902, 0.), step(.5, back));
  c = mix(c, vec3(.953, .961, .992), line * step(reach, C));
  o = vec4(c, 1.);
}`;

let gl, canvas, scene, glass, tex, fbo, count, size = null, hitAt = null, started = 0, opened = false, over = false, logoReady = 0;
const U = {};

const program = (vs, fs, names) => {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join("\n") || "link");
  for (const n of names) U[n] = gl.getUniformLocation(p, n);
  return p;
};

/** Triangles between neighbouring spokes and rings, bent a little so no two pieces match */
const pane = () => {
  const spokes = 19, radii = [0, 0.13, 0.29, 0.48, 0.72, 1.02, 1.42, 1.95, 3.2], out = [];
  const jit = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const at = (i, j) => {
    const s = i % spokes, a = ((s + (jit(s, 1) - 0.5) * 0.55) / spokes) * Math.PI * 2, r = radii[j] * (j && j < 8 ? 0.86 + jit(s, j + 5) * 0.28 : 1);
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  for (let i = 0; i < spokes; i++) for (let j = 0; j < radii.length - 1; j++) {
    const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const mid = [0, 1].map((k) => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4), rnd = [jit(i, j), jit(i + 40, j), jit(i, j + 40)];
    for (const k of [0, 3, 2, 0, 2, 1]) out.push(...q[k], ...mid, ...uv[k], ...rnd);
  }
  return new Float32Array(out);
};

const setup = () => {
  gl = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("no webgl2");
  scene = program(SCENE_VS, SCENE, ["R", "T", "H", "hasLogo", "logo"]);
  glass = program(GLASS_VS, GLASS_FS, ["ext", "S", "scene", "C"]);
  const attr = (p, name, n, stride, offset) => { const l = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride * 4, offset * 4); };
  scene.vao = gl.createVertexArray();
  gl.bindVertexArray(scene.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  attr(scene, "p", 2, 2, 0);
  glass.vao = gl.createVertexArray();
  gl.bindVertexArray(glass.vao);
  const data = pane();
  count = data.length / 9;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  attr(glass, "p", 2, 9, 0); attr(glass, "mid", 2, 9, 2); attr(glass, "cell", 2, 9, 4); attr(glass, "rnd", 3, 9, 6);
  const texture = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return t;
  };
  gl.activeTexture(gl.TEXTURE1);
  texture();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.activeTexture(gl.TEXTURE0);
  tex = texture();
  fbo = gl.createFramebuffer();
  fetch("/logo.png").then((r) => r.blob()).then((b) => createImageBitmap(b, { premultiplyAlpha: "premultiply" })).then((img) => {
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.activeTexture(gl.TEXTURE0);
    logoReady = 1;
  }).catch(() => { /* the burst plays without it */ });
};

const fit = () => {
  // Enough pixels to look printed, few enough for a phone
  const { w, h, dpr } = size, scale = Math.min(dpr, 1.75, Math.sqrt(1500000 / (w * h)));
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  size = null;
};

let still = false;
const drawScene = (t, h, target) => {
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(scene);
  gl.bindVertexArray(scene.vao);
  gl.uniform2f(U.R, canvas.width, canvas.height);
  gl.uniform1f(U.T, t);
  gl.uniform1f(U.H, h);
  gl.uniform1f(U.hasLogo, logoReady);
  gl.uniform1i(U.logo, 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
};

const frame = (now) => {
  if (over) return;
  if (size) { fit(); still = false; }
  started = started || now;
  const t = (now - started) / 1000;
  if (hitAt === true) hitAt = now;
  const h = hitAt === null ? -1 : (now - hitAt) / 1000;
  if (h < LUNGE) drawScene(t, h, null);
  else {
    // The picture on the glass stops changing once it breaks
    if (h < SHATTER || !still) { drawScene(t, Math.min(h, SHATTER), fbo); still = h >= SHATTER; }
    const px = 2 / Math.sqrt(canvas.width * canvas.height), s = h - SHATTER;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(glass);
    gl.bindVertexArray(glass.vao);
    gl.uniform2f(U.ext, canvas.width * px * 0.5, canvas.height * px * 0.5);
    gl.uniform1f(U.S, Math.max(s, 0));
    gl.uniform1f(U.C, Math.pow(Math.max(h - LUNGE, 0) / CRACK, 1.6) * 2.4);
    gl.uniform1i(U.scene, 0);
    gl.drawArrays(gl.TRIANGLES, 0, count);
    if (s >= 0 && !opened) { opened = true; postMessage("open"); }
    if (s > FALL) { over = true; postMessage("done"); return; }
  }
  requestAnimationFrame(frame);
};

onmessage = ({ data }) => {
  if (data.size) size = data.size;
  if (data.hit && hitAt === null) hitAt = true;
  if (!data.canvas) return;
  canvas = data.canvas;
  try { setup(); requestAnimationFrame(frame); } catch (e) { console.warn("loader:", e.message); postMessage("fail"); }
};
