// Builds the city from MAP: light, sky, ground, roads, buildings, planting, circuit furniture.
const V3 = THREE.Vector3, PI = Math.PI;
const SUN = new V3(-.80, .43, .28).normalize();
const TIME = { value: 0 };
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rr = (a, b) => a + rnd() * (b - a);
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- haze that glows toward the sun ---------- */
THREE.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG
varying vec3 vFogW;
#endif`;
THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG
vFogW=(inverse(viewMatrix)*vec4(mvPosition.xyz,1.)).xyz-cameraPosition;
#endif`;
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
varying vec3 vFogW; uniform vec3 fogColor; uniform float fogDensity;
#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
{float d=length(vFogW);float f=1.-exp(-fogDensity*max(d-30.,0.));
float s=pow(max(dot(vFogW/max(d,.001),vec3(${SUN.x.toFixed(4)},${SUN.y.toFixed(4)},${SUN.z.toFixed(4)})),0.),5.);
gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,vec3(1.55,.92,.46),s*.85),f);}
#endif`;

const SKY_FRAG = `varying vec3 vD; uniform float t; uniform float clouds;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec3 d=normalize(vD),S=vec3(${SUN.x.toFixed(4)},${SUN.y.toFixed(4)},${SUN.z.toFixed(4)});
float y=max(d.y,0.),s=max(dot(d,S),0.);
vec3 c=mix(vec3(.93,.80,.66),vec3(.34,.57,.80),smoothstep(0.,.24,y));
c=mix(c,vec3(.085,.24,.52),smoothstep(.16,.85,y));
c+=vec3(1.,.50,.17)*pow(s,6.)*.55*(1.-y*.6);
c+=vec3(1.,.75,.42)*pow(s,60.)*.9;
if(clouds>.5&&d.y>.02){vec2 p=d.xz/(d.y+.13)*1.15+t*.004;float q=fbm(p),m=smoothstep(.50,.76,q)*smoothstep(.02,.16,d.y);
float l=clamp((q-fbm(p+S.xz*.16))*3.2+.55,0.,1.);
c=mix(c,mix(vec3(.60,.52,.56),vec3(1.5,1.18,.88),l),m*.88);
float w=fbm(vec2(p.x*.5+p.y*.2,p.y*2.6)+20.);c=mix(c,vec3(1.25,1.02,.84),smoothstep(.5,.85,w)*.32*smoothstep(.1,.35,d.y));}
c+=vec3(9.,6.6,3.8)*smoothstep(.9992,.9997,s);
if(d.y<0.)c=mix(c,vec3(.42,.40,.32),smoothstep(0.,-.12,d.y));
gl_FragColor=vec4(c,1.);}`;
function skyMesh(clouds, r) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { t: TIME, clouds: { value: clouds } },
    vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKY_FRAG
  }));
  m.renderOrder = -100; m.frustumCulled = false; return m;
}

/* ---------- canvas textures ---------- */
let MAXA = 8;
function canv(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function tex(c, srgb = true, wrap = true) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.encoding = THREE.sRGBEncoding;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = MAXA; return t;
}
function speckle(g, w, h, n, a, cols, s = 2) { for (let i = 0; i < n; i++) { g.globalAlpha = rnd() * a; g.fillStyle = pick(cols); const q = 1 + rnd() * s; g.fillRect(rnd() * w, rnd() * h, q, q); } g.globalAlpha = 1; }
// colour + (roughness, metalness) painted together so glass reflects and plaster does not
function facade(w, h, base, paint) {
  const c = document.createElement('canvas'), r = document.createElement('canvas'); c.width = r.width = w; c.height = r.height = h;
  const g = c.getContext('2d'), q = r.getContext('2d');
  const R = (x, y, a, b, col, rough = .85, met = 0) => { g.fillStyle = col; g.fillRect(x, y, a, b); q.fillStyle = `rgb(0,${rough * 255 | 0},${met * 255 | 0})`; q.fillRect(x, y, a, b); };
  R(0, 0, w, h, base); paint(R, g, w, h);
  speckle(g, w, h, w * h / 90, .06, ['#000', '#fff']);
  const rm = tex(r, false);
  return new THREE.MeshStandardMaterial({ map: tex(c), roughnessMap: rm, metalnessMap: rm, roughness: 1, metalness: 1, vertexColors: true, envMapIntensity: 1.1 });
}
const glassGrad = (g, x, y, w, h, a, b) => { const k = g.createLinearGradient(x, y, x + w * .3, y + h); k.addColorStop(0, a); k.addColorStop(1, b); return k; };

const SHOPS = [['KEDAI KOPI SINAR', '#b3261e', '#fff'], ['CASSIA DENTAL', '#0b7a75', '#fff'], ['MAMAK 24 JAM', '#f2b705', '#1a1a1a'], ['BUBBLE TEH', '#5b2a86', '#ffd9ec'], ['BATU BARBER', '#111', '#f5f5f5'], ['ROTI & CO', '#c65d21', '#fff4dd'], ['TYRE KING', '#14365f', '#ffd400'], ['DOBI CEPAT', '#1583c7', '#fff'], ['CHAR KOAY TEOW', '#8e1b1b', '#ffe08a'], ['GYM KUAT', '#1b1b1b', '#e9412b'], ['FARMASI PRAI', '#1d8a3f', '#fff'], ['PHONE CLINIC', '#e8e8e8', '#111'], ['LAKSA HOUSE', '#d9532c', '#fff'], ['OPTIK JELAS', '#17466e', '#fff'], ['DIM SUM PAGI', '#a3121f', '#ffe9b0'], ['PETS & PAWS', '#f08a24', '#fff']];
const MAT = {};
function buildMaterials() {
  MAT.front = facade(2048, 192, '#8d877c', (R, g, w, h) => {
    const n = 16, sw = w / n;
    SHOPS.forEach((s, i) => {
      const x = i * sw;
      R(x + 5, 62, sw - 10, h - 68, glassGrad(g, x, 62, sw, 120, '#4d5a60', '#1b2226'), .08, .75);
      g.fillStyle = 'rgba(255,205,130,.35)'; g.fillRect(x + 9, 74, sw - 18, 26);
      g.fillStyle = 'rgba(20,16,12,.6)'; for (let k = 0; k < 5; k++) g.fillRect(x + 10 + k * 22, h - 30 - rnd() * 30, 14, 50);
      R(x + sw * .5 - 2, 62, 4, h - 62, '#cfd2d2', .4, .6); R(x + sw * .72, 62, 3, h - 62, '#cfd2d2', .4, .6);
      R(x, 40, sw, 10, '#4a4640', .9);
      R(x + 3, 6, sw - 6, 40, s[1], .5); g.fillStyle = s[2]; g.font = '700 21px "Barlow Condensed",Arial Narrow,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s[0], x + sw / 2, 27, sw - 16);
      R(x - 4, 0, 8, h, '#d8d0c2', .9);
    }); R(0, h - 7, w, 7, '#5d5850');
  });
  MAT.shop = facade(1024, 256, '#e6dccb', (R, g, w, h) => {
    for (let i = 0; i < 4; i++) {
      const x = i * 256;
      R(x + 26, 54, 204, 142, '#f4eee2'); R(x + 34, 62, 188, 126, glassGrad(g, x, 62, 188, 126, '#7e96a3', '#26343d'), .07, .8);
      if (i % 2) R(x + 36, 64, 60, 122, '#c9bfae', .9);
      for (const k of [.33, .66]) R(x + 34 + 188 * k, 62, 5, 126, '#e9e4da', .5); R(x + 34, 98, 188, 4, '#e9e4da', .5);
      R(x + 18, 198, 220, 9, '#b9ad9a'); g.fillStyle = 'rgba(60,45,30,.16)'; g.fillRect(x + 26, 207, 204, 14);
      g.fillStyle = 'rgba(70,50,35,.10)'; for (let k = 0; k < 6; k++) g.fillRect(x + 20 + rnd() * 210, 206, 3, 30 + rnd() * 20);
      R(x + 176, 206, 46, 30, '#dcdad4', .6); g.fillStyle = '#8f8f8b'; g.beginPath(); g.arc(x + 199, 221, 11, 0, 7); g.fill();
    } R(0, 0, w, 12, '#cbbfaa'); R(0, 240, w, 5, '#b3a690');
  });
  MAT.tower = facade(512, 512, '#efe9de', (R, g, w, h) => {
    for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) {
      const x = i * 256, y = r * 128, lit = rnd();
      R(x + 14, y + 14, 110, 90, glassGrad(g, x, y, 110, 90, '#5b7280', '#1f2c35'), .06, .8); R(x + 66, y + 14, 4, 90, '#f3f0e8', .5);
      if (lit > .6) { g.fillStyle = 'rgba(240,225,200,.55)'; g.fillRect(x + 16, y + 16, 46, 88); }
      R(x + 10, y + 74, 120, 36, 'rgba(150,196,208,.75)', .08, .7); R(x + 10, y + 71, 120, 4, '#fff', .4);
      R(x + 158, y + 30, 66, 54, glassGrad(g, x + 158, y, 66, 54, '#6d8796', '#25333c'), .06, .8); R(x + 189, y + 30, 3, 54, '#fff');
      R(x + 234, y, 14, 128, '#9b6b47', .8);
      R(x, y + 112, 256, 13, '#fffaf0', .8); g.fillStyle = 'rgba(40,30,25,.25)'; g.fillRect(x, y + 125, 234, 3); g.fillRect(x + 10, y, 120, 12);
    }
  });
  MAT.hosp = facade(512, 256, '#f3f3ef', (R, g, w, h) => {
    for (let r = 0; r < 2; r++) { const y = r * 128; R(0, y + 34, w, 62, glassGrad(g, 0, y, w, 90, '#5f93ad', '#1d4358'), .05, .85); for (let x = 0; x < w; x += 42) R(x, y + 34, 3, 62, '#dfe9ec', .4); R(0, y + 98, w, 8, '#2f7fa8', .5); }
  });
  MAT.box = facade(512, 512, '#ffffff', (R, g, w, h) => { for (let x = 0; x < w; x += 16) { R(x, 0, 8, h, '#eee', .55); R(x + 8, 0, 2, h, '#bbb', .55); } for (let y = 0; y < h; y += 128) R(0, y, w, 3, '#c4c4c4'); });
  MAT.house = facade(512, 512, '#f1e8d8', (R, g, w, h) => { R(60, 90, 160, 110, '#3b4b54', .08, .7); R(300, 90, 130, 110, '#3b4b54', .08, .7); R(0, 240, w, 16, '#b9a88e'); R(50, 310, 230, 202, '#4a3a2e', .7); R(320, 320, 120, 130, '#3b4b54', .08, .7); });
  MAT.roof = facade(256, 256, '#a9a49b', (R, g, w, h) => { speckle(g, w, h, 1500, .15, ['#555', '#ddd'], 5); for (let i = 0; i < 256; i += 64) R(0, i, w, 1, '#8c877e'); });
  landmarkMaterials();
  MAT.plain = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .1 });
}

/* ---------- geometry batching, split into cells so the camera can cull them ---------- */
class Batch {
  constructor() { this.m = new Map(); }
  g(mat, x, z) { const k = mat + '|' + Math.floor(x / 260) + '|' + Math.floor(z / 260); let b = this.m.get(k); if (!b) this.m.set(k, b = { mat, p: [], n: [], u: [], c: [] }); return b; }
  tri(b, A, B, C, n, ua, ub, uc, c) { b.p.push(...A, ...B, ...C); b.n.push(...n, ...n, ...n); b.u.push(...ua, ...ub, ...uc); for (let i = 0; i < 3; i++) b.c.push(...c); }
  wall(mat, x0, z0, x1, z1, y0, y1, u0, u1, v0, v1, c) {
    const b = this.g(mat, x0, z0), dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, n = [dz / L, 0, -dx / L];
    const A = [x0, y0, z0], B = [x1, y0, z1], C = [x1, y1, z1], D = [x0, y1, z0]; [u0, u1] = [-u0, -u1]; // outward view runs right to left
    this.tri(b, A, D, C, n, [u0, v0], [u0, v1], [u1, v1], c); this.tri(b, A, C, B, n, [u0, v0], [u1, v1], [u1, v0], c);
  }
  flat(mat, pts, y, s, c) {
    const v = pts.map(p => new THREE.Vector2(p[0], p[1])), b = this.g(mat, pts[0][0], pts[0][1]);
    for (const t of THREE.ShapeUtils.triangulateShape(v, [])) {
      let [i, j, k] = t; const A = pts[i], B = pts[j], C = pts[k]; if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) > 0) [j, k] = [k, j];
      const q = a => [pts[a][0], y, pts[a][1]], u = a => [pts[a][0] / s, pts[a][1] / s]; this.tri(b, q(i), q(j), q(k), [0, 1, 0], u(i), u(j), u(k), c);
    }
  }
  box(mat, cx, cz, a, w, d, y0, y1, c, su = 12, sv = 12.8, roof = 'roof') {
    const p = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => [cx + (x * Math.cos(a) - z * Math.sin(a)) / 2, cz + (x * Math.sin(a) + z * Math.cos(a)) / 2]);
    this.prism(mat, p, y0, y1, c, su, sv, roof);
  }
  prism(mat, p, y0, y1, c, su, sv, roof = 'roof', rc = [.8, .78, .74]) {
    p = ccw(p); let u = 0;
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); this.wall(mat, a[0], a[1], b[0], b[1], y0, y1, u / su, (u + L) / su, y0 / sv, y1 / sv, c); u += L; }
    if (roof) this.flat(roof, p, y1 - .5, 10, rc);
  }
  build(scene) {
    for (const b of this.m.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      const m = new THREE.Mesh(g, MAT[b.mat]); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m);
    }
  }
}
// orient so that wall() normals point outward
function ccw(p) { let a = 0; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; }); return a > 0 ? p : p.slice().reverse(); }
const pairs = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const hex = h => { const c = new THREE.Color(h).convertSRGBToLinear(); return [c.r, c.g, c.b]; };

function mergeG(list) { // [geometry, colour, matrix?]
  const P = [], N = [], U = [], C = [];
  for (const [g0, col, m] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); if (m) g.applyMatrix4(m);
    const c = hex(col), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); C.push(...c); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, s = 10) => new THREE.CylinderGeometry(a, b, h, s);

// instanced scatter: items {x,y,z,a,s,c}; one InstancedMesh per 260 m cell
function scatter(scene, geo, mat, items, shadow = true, rad = 14) {
  const cells = new Map(), o = new THREE.Object3D(), out = [];
  for (const i of items) { const k = Math.floor(i.x / 260) + '|' + Math.floor(i.z / 260); cells.has(k) ? cells.get(k).push(i) : cells.set(k, [i]); }
  for (const L of cells.values()) {
    const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); if (geo.index) g.setIndex(geo.index);
    const bb = new THREE.Box3(); L.forEach(i => bb.expandByPoint(new V3(i.x, i.y || 0, i.z))); g.boundingSphere = bb.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += rad;
    const m = new THREE.InstancedMesh(g, mat, L.length);
    L.forEach((i, k) => { o.position.set(i.x, i.y || 0, i.z); o.rotation.set(0, i.a || 0, 0); o.scale.setScalar(i.s || 1); o.updateMatrix(); m.setMatrixAt(k, o.matrix); if (i.c) m.setColorAt(k, new THREE.Color(i.c).convertSRGBToLinear()); });
    m.castShadow = shadow; m.receiveShadow = true; scene.add(m); out.push(m);
  } return out;
}

/* ---------- circuit centreline ---------- */
function makeTrack() {
  const P = pairs(MAP.track), n = P.length, raw = [];
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => P[(i + k + n) % n]); for (let j = 0; j < 24; j++) { const u = j / 24, f = k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); raw.push([f(0), f(1)]); } }
  let L = 0; const acc = raw.map((p, i) => { const q = raw[(i + 1) % raw.length], s = L; L += Math.hypot(q[0] - p[0], q[1] - p[1]); return s; });
  const N = Math.round(L / 2), T = { n: N, len: L, ds: L / N, x: [], z: [], tx: [], tz: [], w: [], k: [], line: [], v: [] };
  for (let i = 0, j = 0; i < N; i++) { const s = i * T.ds; while (j < raw.length - 1 && acc[j + 1] <= s) j++; const a = raw[j], b = raw[(j + 1) % raw.length], u = (s - acc[j]) / ((acc[j + 1] || L) - acc[j]); T.x.push(lerp(a[0], b[0], u)); T.z.push(lerp(a[1], b[1], u)); }
  const sm = (a, r) => a.map((_, i) => { let s = 0; for (let k = -r; k <= r; k++) s += a[(i + k + N) % N]; return s / (2 * r + 1); });
  T.x = sm(T.x, 3); T.z = sm(T.z, 3);
  for (let i = 0; i < N; i++) { const a = (i + N - 1) % N, b = (i + 1) % N; let x = T.x[b] - T.x[a], z = T.z[b] - T.z[a]; const l = Math.hypot(x, z); T.tx.push(x / l); T.tz.push(z / l); T.w.push(T.x[i] > -148 && T.x[i] < -42 && T.z[i] > -346 && T.z[i] < -300 ? 4.2 : T.z[i] < -330 && T.z[i] > -690 && T.x[i] < -30 && T.x[i] > -135 ? 5.9 : 6.6); }
  T.w = sm(T.w, 4);
  const curv = (x, z) => sm(x.map((_, i) => { const a = (i + N - 4) % N, b = (i + 4) % N, ax = x[i] - x[a], az = z[i] - z[a], bx = x[b] - x[i], bz = z[b] - z[i]; return Math.atan2(ax * bz - az * bx, ax * bx + az * bz) / (4 * T.ds); }), 2);
  T.k = curv(T.x, T.z);
  const o = new Array(N).fill(0), PX = i => T.x[i] - T.tz[i] * o[i], PZ = i => T.z[i] + T.tx[i] * o[i];
  for (let it = 0; it < 900; it++) for (let i = 0; i < N; i++) { const a = (i + N - 3) % N, b = (i + 3) % N, mx = (PX(a) + PX(b)) / 2 - PX(i), mz = (PZ(a) + PZ(b)) / 2 - PZ(i), m = T.w[i] - 1.7; o[i] = clamp(o[i] + .6 * (-mx * T.tz[i] + mz * T.tx[i]), -m, m); }
  T.line = sm(o, 4);
  const lk = curv(T.x.map((_, i) => T.x[i] - T.tz[i] * T.line[i]), T.z.map((_, i) => T.z[i] + T.tx[i] * T.line[i]));
  T.v = lk.map(k => Math.min(35.5, Math.sqrt(27 / (Math.abs(k) + 1e-4))));
  for (let p = 0; p < 2; p++) { for (let i = N - 1; i >= 0; i--) T.v[i] = Math.min(T.v[i], Math.sqrt(T.v[(i + 1) % N] ** 2 + 2 * 17 * T.ds)); for (let i = 0; i < N; i++) T.v[(i + 1) % N] = Math.min(T.v[(i + 1) % N], Math.sqrt(T.v[i] ** 2 + 2 * 9 * T.ds)); }
  T.at = (s, l = 0) => { s = ((s % L) + L) % L; const f = s / T.ds, i = Math.floor(f) % N, j = (i + 1) % N, u = f - Math.floor(f), tx = lerp(T.tx[i], T.tx[j], u), tz = lerp(T.tz[i], T.tz[j], u); return { i, x: lerp(T.x[i], T.x[j], u) - tz * l, z: lerp(T.z[i], T.z[j], u) + tx * l, tx, tz, w: T.w[i], h: Math.atan2(tx, -tz) }; };
  T.near = (x, z, hint) => { let b = -1, bd = 1e9; const f = i => { const d = (T.x[i] - x) ** 2 + (T.z[i] - z) ** 2; if (d < bd) bd = d, b = i; }; if (hint == null) for (let i = 0; i < N; i++) f(i); else for (let k = -12; k <= 12; k++) f((hint + k + N) % N); const dx = x - T.x[b], dz = z - T.z[b]; return { i: b, s: b * T.ds + dx * T.tx[b] + dz * T.tz[b], l: -dx * T.tz[b] + dz * T.tx[b], d: Math.sqrt(bd) }; };
  return T;
}

/* ---------- occupancy mask: red building, green road, blue water ---------- */
const MX = -1000, MZ = -1060, MS = 2, MW = 830;
let MASK;
function drawMask(T) {
  const c = canv(MW, MW, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, MW, MW); g.globalCompositeOperation = 'lighter'; g.setTransform(1 / MS, 0, 0, 1 / MS, -MX / MS, -MZ / MS); g.lineJoin = g.lineCap = 'round';
    const path = p => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); };
    MAP.roads.forEach(r => { g.strokeStyle = '#0f0'; g.lineWidth = MAP.w[r[0]] + 1; path(pairs(r[1])); g.stroke(); });
    g.strokeStyle = '#0f0'; g.lineWidth = 17; path(T.x.map((x, i) => [x, T.z[i]])); g.closePath(); g.stroke();
    MAP.bld.forEach(b => { g.fillStyle = '#f00'; path(pairs(b[3])); g.fill(); }); MAP.water.forEach(w => { g.fillStyle = '#00f'; path(pairs(w)); g.fill(); });
  });
  MASK = c.getContext('2d').getImageData(0, 0, MW, MW).data;
}
const cell = (x, z) => { const i = Math.round((x - MX) / MS), j = Math.round((z - MZ) / MS); return i < 0 || j < 0 || i >= MW || j >= MW ? -1 : (j * MW + i) * 4; };
const solid = (x, z) => { const c = cell(x, z); return c < 0 || MASK[c] > 120 || MASK[c + 2] > 120; };
const isRoad = (x, z) => { const c = cell(x, z); return c >= 0 && MASK[c + 1] > 100; };
const free = (x, z, r = 2) => { for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const c = cell(x + a, z + b); if (c < 0 || MASK[c] > 60 || MASK[c + 1] > 60 || MASK[c + 2] > 60) return false; } return true; };

/* ---------- ribbons on the ground, painted in order without writing depth ---------- */
function ribbon(pts, hw, v = 10, closed = false, off = 0) {
  const p = [], u = [], ix = [], n = pts.length, m = closed ? n + 1 : n; let L = 0;
  for (let q = 0; q < m; q++) {
    const i = q % n, a = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], c = pts[i]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const w = typeof hw === 'function' ? hw(i) : hw, o = typeof off === 'function' ? off(i) : off; if (q) { const e = pts[(q - 1) % n]; L += Math.hypot(c[0] - e[0], c[1] - e[1]); }
    p.push(c[0] - tz * (o - w), 0, c[1] + tx * (o - w), c[0] - tz * (o + w), 0, c[1] + tx * (o + w)); u.push(0, L / v, 1, L / v); if (q) { const k = q * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  } return { p, u, ix };
}
function groundMesh(scene, parts, mat, order) {
  const P = [], U = [], I = []; for (const r of parts) { const o = P.length / 3; for (const v of r.p) P.push(v); for (const v of r.u) U.push(v); for (const i of r.ix) I.push(i + o); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I);
  mat.depthWrite = false; mat.side = THREE.DoubleSide; const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = order; m.frustumCulled = false; scene.add(m); return m;
}
const macro = m => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vWP;float mh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float mn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x),f.y);}`).replace('#include <map_fragment>', `#include <map_fragment>
float mm=mn(vWP*.021)*.6+mn(vWP*.09)*.4;diffuseColor.rgb*=.72+mm*.56;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.08,.66),smoothstep(.45,.8,mm)*MDRY);`.replace('MDRY', m.userData.dry || '0.')); }; return m; };

function asphalt(lines, groove) {
  return canv(256, 1024, (g, w, h) => {
    g.fillStyle = groove ? '#4b4a4b' : '#5b5957'; g.fillRect(0, 0, w, h); speckle(g, w, h, 24000, .22, ['#111', '#ddd', '#8a7f72', '#222'], 1.6);
    if (groove) for (const x of [.3, .5, .7]) { const k = g.createLinearGradient((x - .13) * w, 0, (x + .13) * w, 0); k.addColorStop(0, 'rgba(15,14,16,0)'); k.addColorStop(.5, 'rgba(15,14,16,.26)'); k.addColorStop(1, 'rgba(15,14,16,0)'); g.fillStyle = k; g.fillRect(0, 0, w, h); }
    g.lineCap = 'round'; for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(20,18,18,.5)'; g.lineWidth = 1 + rnd() * 1.4; g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let k = 0; k < 7; k++) g.lineTo(x += rr(-22, 22), y += rr(8, 44)); g.stroke(); }
    if (groove) for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(12,11,12,.32)'; g.lineWidth = 5; const x = rr(.2, .7) * w, y = rr(0, .7) * h, d = rr(-30, 30), l = rr(120, 260); for (const o of [0, 26]) { g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o, y + l / 2, x + o + d, y + l); g.stroke(); } }
    for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(38,37,38,.45)'; g.fillRect(rr(.1, .6) * w, rnd() * h * .8, rr(30, 90), rr(40, 130)); }
    if (lines) { g.fillStyle = '#e9e5da'; g.fillRect(7, 0, 6, h); g.fillRect(w - 13, 0, 6, h); for (let y = 0; y < h; y += 512) g.fillRect(w / 2 - 3, y + 60, 6, 210); speckle(g, w, h, 5000, .35, ['#5b5957']); }
  });
}

/* ---------- planting ---------- */
function palmGeos() {
  const H = 9, tr = new THREE.CylinderGeometry(.17, .3, H, 7, 8); tr.translate(0, H / 2, 0); const p = tr.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / H; p.setX(i, p.getX(i) * (1 + .12 * Math.sin(y * 60)) + y * y * .7); } tr.computeVertexNormals();
  const P = [], N = [], U = [], I = []; const F = 17, S = 6;
  for (let f = 0; f < F; f++) {
    const a = f / F * 2 * PI * 2.4, up = 1.15 - f / F * 1.5, L = 3.7 + rnd() * .6, ca = Math.cos(a), sa = Math.sin(a); let x = 0, y = 0, e = up;
    for (let s = 0; s <= S; s++) {
      const b = P.length / 3, w = .95; for (const q of [-1, 0, 1]) { const dy = q ? -.34 : 0; P.push(.7 + ca * x - sa * q * w, H + y + dy, sa * x + ca * q * w); const nx = ca * .4, nz = sa * .4; const l = Math.hypot(nx, 1, nz); N.push(nx / l, 1 / l, nz / l); U.push(.5 + q * .5, s / S); }
      if (s) for (const k of [0, 1]) I.push(b - 3 + k, b - 2 + k, b + k, b - 2 + k, b + 1 + k, b + k);
      x += Math.cos(e) * L / S; y += Math.sin(e) * L / S; e -= .33;
    }
  }
  const fr = new THREE.BufferGeometry(); fr.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); fr.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); fr.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); fr.setIndex(I);
  const ft = canv(128, 512, (g, w, h) => { g.lineCap = 'round'; for (let y = 12; y < h - 6; y += 11) for (const s of [-1, 1]) { const k = 1 - y / h, l = 60 * Math.pow(Math.sin(PI * clamp(k * .9 + .1, 0, 1)), .55); g.strokeStyle = pick(['#3d5c22', '#50702a', '#2f4a1a', '#6b7f33', '#466526']); g.lineWidth = 4.6; g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + s * l * .6, y - 8, w / 2 + s * l, y - 26); g.stroke(); } g.strokeStyle = '#a5a052'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 8); g.stroke(); });
  return { tr, fr, ft };
}
function treeGeos() {
  const tr = mergeG([[cyl(.16, .3, 3.6, 7), '#6d5a48', M4(0, 1.8, 0)], [cyl(.08, .15, 2.6, 5), '#6d5a48', M4(.7, 4, 0, 0, 0, -.7)], [cyl(.08, .15, 2.6, 5), '#6d5a48', M4(-.6, 4, .3, .3, 0, .7)]]);
  const P = [], N = [], U = [], C = [], I = [], bl = [[0, 5.6, 0, 2.3], [1.8, 5, .5, 1.7], [-1.7, 5.1, .4, 1.8], [.3, 5, 1.8, 1.7], [-.2, 4.9, -1.8, 1.7]];
  for (const [bx, by, bz, R] of bl) for (let k = 0; k < 15; k++) {
    const y = 1 - 2 * (k + .5) / 15, r = Math.sqrt(1 - y * y), a = k * 2.4, d = new V3(Math.cos(a) * r, y * .75, Math.sin(a) * r), s = 1.25, q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), d.clone().add(new V3(rr(-.5, .5), rr(-.5, .5), rr(-.5, .5))).normalize()), b = P.length / 3;
    [[-s, -s], [s, -s], [s, s], [-s, s]].forEach(([u, v], j) => { const c = new V3(u, v, 0).applyQuaternion(q).addScaledVector(d, R * .8).add(new V3(bx, by, bz)); P.push(c.x, c.y, c.z); const n = c.clone().sub(new V3(0, 4.4, 0)).normalize(); N.push(n.x, n.y, n.z); U.push(j === 1 || j === 2 ? 1 : 0, j > 1 ? 1 : 0); const o = clamp(.45 + (c.y - 3.4) * .17, .4, 1.05); C.push(o, o, o); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const lf = new THREE.BufferGeometry(); lf.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lf.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); lf.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); lf.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); lf.setIndex(I);
  const lt = canv(256, 256, g => { for (let i = 0; i < 430; i++) { const a = rnd() * 7, r = Math.sqrt(rnd()) * 112, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; g.fillStyle = pick(['#3d5822', '#546e2b', '#2d4619', '#6b8038', '#456224']); g.save(); g.translate(x, y); g.rotate(rnd() * 7); g.beginPath(); g.ellipse(0, 0, 10, 4.6, 0, 0, 7); g.fill(); g.restore(); } });
  return { tr, lf, lt };
}
const leafMat = (map, vc) => { const m = new THREE.MeshStandardMaterial({ map: tex(map, true, false), alphaTest: .42, side: THREE.DoubleSide, roughness: .75, vertexColors: !!vc, emissive: 0x1c2606, emissiveIntensity: .3 }); m.onBeforeCompile = s => { s.uniforms.uT = TIME; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;
#ifdef USE_INSTANCING
float ph=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2;transformed.x+=sin(uT*1.5+ph+position.y)*.012*position.y;transformed.y+=sin(uT*2.3+ph+position.x*2.)*.05;
#endif`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); }; return m; };

/* ---------- vehicles and people for dressing ---------- */
function carGeo() {
  const body = (pts, w, b) => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(w - 2 * b) / 2); g.rotateY(PI / 2); return g; };
  const L = [[body([[-2, .35], [2, .35], [2.05, .72], [1.2, .92], [-1.7, .95], [-2.05, .8]], 1.75, .08), '#ffffff'], [body([[1.05, .9], [.35, 1.38], [-1.05, 1.4], [-1.65, .92]], 1.5, .07), '#1a2126'], [body([[.32, 1.38], [-1.02, 1.4], [-1.05, 1.47], [.25, 1.46]], 1.36, .05), '#ffffff'],
  [box(1.3, .12, .06), '#ffeec0', M4(0, .7, -2.12)], [box(1.4, .12, .06), '#b0100c', M4(0, .76, 2.12)], [box(1.6, .16, .1), '#1c1c1c', M4(0, .42, -2.1)], [box(.5, .13, .03), '#f0f0f0', M4(0, .5, 2.15)]];
  for (const x of [-.82, .82]) for (const z of [-1.3, 1.3]) { L.push([cyl(.33, .33, .22, 14), '#141414', M4(x, .33, z, 0, 0, PI / 2)]); L.push([cyl(.2, .2, .24, 8), '#a8adb0', M4(x, .33, z, 0, 0, PI / 2)]); }
  return mergeG(L);
}
function personGeo() {
  const sp = (r, s) => new THREE.SphereGeometry(r, 8, 6);
  return mergeG([[cyl(.09, .08, .8, 6), '#2a3040', M4(-.1, .4, 0)], [cyl(.09, .08, .8, 6), '#2a3040', M4(.1, .4, 0)], [cyl(.22, .17, .62, 8), '#ffffff', M4(0, 1.08, 0)], [sp(.21), '#ffffff', M4(0, 1.36, 0, 0, 0, 0, 1, .6, .8)], [sp(.13), '#8a5a3c', M4(0, 1.62, 0)], [sp(.142), '#17110d', M4(0, 1.67, -.02, 0, 0, 0, 1, .8, 1)],
  [cyl(.05, .06, .62, 5), '#8a5a3c', M4(-.34, 1.6, 0, 0, 0, .5)], [cyl(.05, .06, .62, 5), '#8a5a3c', M4(.34, 1.6, 0, 0, 0, -.5)]]);
}

/* ---------- signage ---------- */
const FONT = '"Anton",Impact,sans-serif';
const ADS = [
  ['#f4c20d', '#14110c', 'KOPI KAW', 'So black it has its own shadow'], ['#0f6f8c', '#fff3d6', 'AIR DURIAN', 'Now boarding. Windows open.'], ['#c4281c', '#fff', 'BANK TELUR', 'All your eggs. One basket.'],
  ['#1d1d22', '#ff5f8f', 'CLUB JAMBATAN', '24 km long. 0 exits.'], ['#e9e2d0', '#1c5f3a', 'SAMBAL SURE', 'Legally a fuel in nine states'], ['#ff7a1a', '#1a1009', 'TYRE KING', 'You will need us by lap two'], ['#3a1f5c', '#ffe06b', 'TEH TARIK TURBO', 'Pull harder']];
function adTex([bg, fg, a, b], w = 1024, h = 440) { return tex(canv(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.save(); g.globalAlpha = .16; g.fillStyle = fg; g.translate(w * .8, h * .5); for (let i = 0; i < 18; i++) { g.rotate(PI / 9); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, -46); g.lineTo(w, 46); g.fill(); } g.restore(); g.fillStyle = fg; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = '200px ' + FONT; g.fillText(a, 46, 262, w - 92); g.font = '600 60px "Barlow Condensed",sans-serif'; g.fillText(b, 50, 356, w - 100); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); }), true, false); }
function textTex(t, bg, fg, w, h, size) { return tex(canv(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = size + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = t.split('\n'); L.forEach((s, i) => g.fillText(s, w / 2, h * (i + .5) / L.length + size * .04, w * .92)); }), true, false); }

/* ---------- build it all ---------- */
const LANDMARKS = [['Aspen Sales Gallery', 34, -725, 75], ['Vervea High Street', -76, -510, 95], ['Vertu Resort', -350, -490, 115], ['Klippa Shopping Centre', -96, 50, 75], ['IKEA Batu Kawan', 15, 45, 125], ['Central Park Water Jet', -360, -176, 150], ['Viluxe', -600, -270, 135], ['Vivo Executive Apartment', -831, 335, 120], ['Versa', -700, 310, 105], ['Columbia Asia Hospital', -448, -603, 85]];
function buildWorld(scene, renderer) {
  MAXA = Math.min(8, renderer.capabilities.getMaxAnisotropy()); buildMaterials();
  const T = makeTrack(); drawMask(T);
  const W = { T, race: new THREE.Group(), anim: [] }; scene.add(W.race);
  /* light */
  const env = new THREE.Scene(); env.add(skyMesh(0, 50)); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0, .1, 100).texture;
  W.sky = skyMesh(1, 3000); scene.add(W.sky); scene.fog = new THREE.FogExp2(new THREE.Color(.70, .69, .70), .00078);
  scene.add(new THREE.HemisphereLight(new THREE.Color(.50, .66, .95), new THREE.Color(.46, .36, .24), .42));
  const sun = W.sun = new THREE.DirectionalLight(new THREE.Color(1, .76, .47), 3.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 10, far: 420 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; scene.add(sun, sun.target);

  /* ground */
  const grass = tex(canv(512, 512, (g, w, h) => { g.fillStyle = '#6b703c'; g.fillRect(0, 0, w, h); speckle(g, w, h, 26000, .5, ['#454f22', '#8a8c4c', '#a39a5a', '#5d682f', '#3b441c'], 3); })); grass.repeat.set(900, 900);
  const gm = new THREE.MeshStandardMaterial({ map: grass, roughness: 1, depthWrite: false }); gm.userData.dry = '.8'; const gr = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), macro(gm)); gr.rotation.x = -PI / 2; gr.receiveShadow = true; gr.renderOrder = -50; scene.add(gr);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2600, 9000), new THREE.MeshStandardMaterial({ color: 0x24505c, roughness: .12, metalness: .5, depthWrite: false })); sea.rotation.x = -PI / 2; sea.position.x = -3200; sea.renderOrder = -49; scene.add(sea);
  const poly = (p, s) => { const v = pairs(p), P = [], U = [], ix = []; v.forEach(q => { P.push(q[0], 0, q[1]); U.push(q[0] / s, q[1] / s); }); THREE.ShapeUtils.triangulateShape(v.map(q => new THREE.Vector2(...q)), []).forEach(t => ix.push(...t)); return { p: P, u: U, ix }; };
  const pave = tex(canv(512, 512, (g, w, h) => { g.fillStyle = '#a89f90'; g.fillRect(0, 0, w, h); for (let y = 0; y < 512; y += 32) for (let x = 0; x < 512; x += 64) { g.fillStyle = pick(['#a39a8b', '#b1a898', '#9a9183', '#aba190']); g.fillRect(x + (y / 32 % 2) * 32, y, 62, 30); } speckle(g, w, h, 5000, .2, ['#333', '#fff']); }));
  groundMesh(scene, MAP.pads.concat([[-232, -620, -10, -672, 60, -690, 136, -388, 92, -318, -35, -285, -112, -268, -160, -325], [12, -757, 58, -769, 72, -715, 62, -686, 14, -688, 8, -740]]).map(p => poly(p, 5)), macro(new THREE.MeshStandardMaterial({ map: pave, roughness: .9 })), -40);
  const byW = [[], []]; MAP.roads.forEach(r => byW[r[0] < 6 ? 0 : 1].push([r[0], pairs(r[1])]));
  const kerb = new THREE.MeshStandardMaterial({ color: 0x9b958a, roughness: .95 });
  groundMesh(scene, byW.flat().map(([c, p]) => ribbon(p, MAP.w[c] / 2 + (c > 5 ? 1.3 : .5), 10)), kerb, -38);
  groundMesh(scene, byW[1].map(([c, p]) => ribbon(p, MAP.w[c] / 2, 16)), macro(new THREE.MeshStandardMaterial({ map: tex(asphalt(0)), roughness: .85 })), -37);
  groundMesh(scene, byW[0].map(([c, p]) => ribbon(p, MAP.w[c] / 2, 24)), macro(new THREE.MeshStandardMaterial({ map: tex(asphalt(1)), roughness: .85 })), -36);
  const TP = T.x.map((x, i) => [x, T.z[i]]);
  groundMesh(scene, [ribbon(TP, i => T.w[i] + 1.6, 10, true)], new THREE.MeshStandardMaterial({ color: 0x8d877c, roughness: .95 }), -30);
  groundMesh(scene, [ribbon(TP, i => T.w[i], 26, true)], macro(new THREE.MeshStandardMaterial({ map: tex(asphalt(1, 1)), roughness: .72 })), -29);
  { // kerbs through the bends
    const kt = tex(canv(8, 64, (g) => { g.fillStyle = '#c3281f'; g.fillRect(0, 0, 8, 32); g.fillStyle = '#efe9dc'; g.fillRect(0, 32, 8, 32); })), parts = [];
    for (const s of [-1, 1]) { let run = []; for (let i = 0; i <= T.n; i++) { const j = i % T.n, on = Math.abs(T.k[j]) > .011 && i < T.n; if (on) run.push([T.x[j] - T.tz[j] * s * (T.w[j] - .45), T.z[j] + T.tx[j] * s * (T.w[j] - .45)]); if (!on && run.length) { if (run.length > 5) parts.push(ribbon(run, .5, 2.4)); run = []; } } }
    W.race.add(groundMesh(scene, parts, new THREE.MeshStandardMaterial({ map: kt, roughness: .6 }), -28));
  }
  { const c = tex(canv(256, 64, g => { for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#f4f1ea' : '#131313'; g.fillRect(x * 16, y * 16, 16, 16); } }), true, false); const p = [T.at(-1.6), T.at(1.6)].map(q => [q.x, q.z]); W.race.add(groundMesh(scene, [ribbon(p, T.w[0] - .3, 3.2)], new THREE.MeshStandardMaterial({ map: c, roughness: .7 }), -27)); }
  const wn = tex(canv(256, 256, (g, w, h) => { const d = g.createImageData(w, h), f = (x, y) => [[3, 1], [1, 4], [5, 3], [7, -6], [-9, 8]].reduce((s, [a, b], i) => s + Math.sin((a * x + b * y) / 256 * 2 * PI + i * 1.7) / (i + 1.5), 0); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; d.data[o] = 128 + (f(x + 1, y) - f(x - 1, y)) * 260; d.data[o + 1] = 128 + (f(x, y + 1) - f(x, y - 1)) * 260; d.data[o + 2] = 255; d.data[o + 3] = 255; } g.putImageData(d, 0, 0); }), false);
  groundMesh(scene, MAP.water.map(w => { const v = pairs(w); return ribbon(v, 2.2, 6, true); }), new THREE.MeshStandardMaterial({ color: 0x9a8f7a, roughness: 1 }), -26);
  groundMesh(scene, MAP.water.map(p => poly(p, 14)), new THREE.MeshStandardMaterial({ color: 0x1d4a4d, roughness: .06, metalness: .55, normalMap: wn, normalScale: new THREE.Vector2(.35, .35), envMapIntensity: 1.5 }), -25); W.anim.push(t => wn.offset.set(t * .012, t * .008));

  /* buildings */
  const B = new Batch(), pastel = ['#fff4e2', '#ffe9cf', '#f7e3d6', '#e9efe9', '#fdf0d0', '#f0dccb'].map(hex);
  const roofKit = (p, y, n) => { const xs = p.map(q => q[0]), zs = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs); for (let i = 0, k = 0; i < n && k < 40; k++) { const x = rr(x0, x1), z = rr(z0, z1); if ([[2, 2], [-2, 2], [2, -2], [-2, -2]].some(([a, b]) => { const c = cell(x + a, z + b); return c < 0 || MASK[c] < 200; })) continue; i++; if (rnd() < .4) B.box('plain', x, z, rnd() * 3, 2.2, 2.2, y - .5, y + 2.2, hex('#d9d6cd')); else B.box('plain', x, z, .25, rr(1.5, 3), rr(1.2, 2), y - .5, y + 1, hex('#9aa0a2')); } };
  MAP.bld.forEach(([k, h, name, f]) => {
    const p = pairs(f), c = pick(pastel); let ar = 0; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; ar += (q[0] * r[1] - r[0] * q[1]) / 2; }); ar = Math.abs(ar);
    if (k === 'lm' || k === 'verv' || k === 'vilx') return;
    if (k === 'shop') { const u = ccw(p); let L = Math.floor(rnd() * 16) * 6; const c0 = c; for (let i = 0; i < u.length; i++) { const a = u[i], b = u[(i + 1) % u.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); B.wall('front', a[0], a[1], b[0], b[1], 0, 4.6, L / 96, (L + d) / 96, 0, 1, [1, 1, 1]); B.wall('shop', a[0], a[1], b[0], b[1], 4.6, h, L / 24, (L + d) / 24, 0, (h - 4.6) / 4, c0); L += d; } B.flat('roof', u, h - .6, 10, [.8, .78, .74]); roofKit(p, h, Math.min(6, ar / 160 | 0)); }
    else if (k === 'tower') {
      const pod = 13; B.prism('box', p, 0, pod, hex('#d9d0c0'), 16, 16); roofKit(p, pod, 6);
      let bl = 0, a = 0; p.forEach((q, i) => { const r = p[(i + 1) % p.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l > bl) bl = l, a = Math.atan2(r[1] - q[1], r[0] - q[0]); });
      const ca = Math.cos(a), sa = Math.sin(a), us = p.map(q => q[0] * ca + q[1] * sa), vs = p.map(q => -q[0] * sa + q[1] * ca), u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs), nu = Math.max(1, Math.round((u1 - u0) / 62)), nv = Math.max(1, Math.round((v1 - v0) / 48)), ac = hex(pick(['#c9683c', '#2f6f86', '#8a6a4a', '#5d7a56']));
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = lerp(u0, u1, (i + .5) / nu), v = lerp(v0, v1, (j + .5) / nv), x = u * ca - v * sa, z = u * sa + v * ca, q = cell(x, z); if (q < 0 || MASK[q] < 200) continue; const wd = Math.min(42, (u1 - u0) / nu * .72), dp = Math.min(19, (v1 - v0) / nv * .72), H = h * 3.2 + rr(-8, 10); B.box('tower', x, z, a, wd, dp, pod - .6, H, c); B.box('tower', x, z, a, wd * .34, dp + 5, pod - .6, H + 4, c); B.box('plain', x, z, a, wd * .36, dp + 5.4, H + 3, H + 7, ac); B.box('plain', x, z, a, wd * .9, 1.2, H - .5, H + 2.6, ac); }
    }
    else if (k === 'hosp') { B.prism('hosp', p, 0, h, [1, 1, 1], 14, 8); roofKit(p, h, 6); }
    else if (k === 'house') B.prism('house', p, 0, h, c, 9, 7, 'roof', hex('#b5583a'));
    else { const col = name === 'IKEA' ? hex('#0b57a8') : name === "McDonald's" ? hex('#5a3a2c') : name === 'KFC' ? hex('#b8242a') : name === 'Decathlon' ? hex('#2f55c8') : pick([hex('#e8e2d6'), hex('#d3d7d6'), hex('#e6d9c2')]); B.prism('box', p, 0, h, col, 16, 16); if (ar > 900) { roofKit(p, h, 10); } }
  });
  for (let i = 0; i < 70; i++) { const a = rnd() * 2 * PI, r = rr(1100, 2000), x = Math.cos(a) * r - 100, z = Math.sin(a) * r - 300; if (x < -1400) continue; if (rnd() < .5) B.box('tower', x, z, rnd() * 3, rr(24, 44), rr(16, 24), 0, rr(45, 120), pick(pastel)); else B.box('box', x, z, .25, rr(50, 130), rr(40, 90), 0, rr(10, 18), hex('#d8dad8'), 16, 16); }
  { // hills on the mainland side, Penang island across the strait
    const P = [], I = [], n = 220; for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, west = Math.max(0, -Math.cos(a)), r = west > .3 ? 4300 : 2700, h = (west > .3 ? 330 : 90) * (.35 + .65 * Math.abs(Math.sin(a * 3.1 + 1) * .5 + Math.sin(a * 7.3) * .3 + Math.sin(a * 17) * .14 + Math.sin(a * 41) * .05)) * (west > .3 ? Math.min(1, (west - .3) * 3) : 1) + 12; P.push(Math.cos(a) * r, -5, Math.sin(a) * r, Math.cos(a) * (r + 300), h, Math.sin(a) * (r + 300)); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x3c5230, roughness: 1, side: THREE.DoubleSide, flatShading: true })); m.frustumCulled = false; scene.add(m);
  }

  /* signs on landmark buildings: x,z on the wall, facing angle */
  const sign = (t, bg, fg, x, y, z, a, w, h, glow = .25) => { const tx = textTex(t, bg, fg, 1024, Math.round(1024 * h / w), Math.round(1024 * h / w * .74 / t.split('\n').length)); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .5), new THREE.MeshStandardMaterial({ map: tx, roughness: .5, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: glow })); m.position.set(x, y, z); m.rotation.y = a; m.castShadow = true; scene.add(m); return m; };
  const wallSign = (t, bg, fg, x0, z0, x1, z1, y, w, h) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = Math.atan2(x1 - x0, z1 - z0) + PI / 2; for (const s of [1, -1]) { const nx = Math.sin(a) * s, nz = Math.cos(a) * s; if (!solid(cx + nx * 6, cz + nz * 6)) { sign(t, bg, fg, cx + nx * .5, y, cz + nz * .5, s > 0 ? a : a + PI, w, h); return; } } };
  wallSign('IKEA', '#0b57a8', '#ffd500', 43, -24, 96, 7, 10, 24, 8); wallSign('IKEA', '#0b57a8', '#ffd500', -9, -55, 43, -24, 10, 24, 8); wallSign('IKEA', '#0b57a8', '#ffd500', -59, 27, -9, -55, 10, 28, 9); wallSign('IKEA', '#0b57a8', '#ffd500', 102, 11, 73, 58, 10, 24, 8);
  sign('COLUMBIA ASIA\nHOSPITAL', '#f5f5f0', '#1b6a94', -418, 25, -590, PI / 2, 24, 6);
  /* welcome wall beside the lake */
  { const q = [-150, -140]; const m = sign('ASPEN VISION CITY', '#ece4d4', '#1f4b3a', q[0], 2.4, q[1], PI / 2 + .2, 22, 3.6, .15); m.receiveShadow = true; }

  highStreet(scene, T, W, B); W.jet = waterJet(scene);
  const palms = [], trees = []; buildLandmarks({ B, scene, sign, trees, palms, T, W }); B.build(scene);

  /* circuit furniture */
  const bt = tex(canv(2048, 64, (g, w, h) => { const A = [['#f1ece0', '#c3281f', 'VERVEA'], ['#14365f', '#ffd400', 'TYRE KING'], ['#f4c20d', '#14110c', 'KOPI KAW'], ['#0d6b57', '#fff', 'BATU KAWAN'], ['#c3281f', '#fff', 'SAMBAL SURE'], ['#1c1c20', '#fff', 'TEH TARIK TURBO'], ['#f1ece0', '#14365f', 'AIR DURIAN'], ['#ff7a1a', '#1a1009', 'BANK TELUR']]; A.forEach(([b, f, t], i) => { g.fillStyle = b; g.fillRect(i * 256, 0, 256, 64); g.fillStyle = f; g.font = '42px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, i * 256 + 128, 34, 236); }); g.fillStyle = 'rgba(30,20,15,.25)'; g.fillRect(0, 56, w, 8); speckle(g, w, h, 2500, .2, ['#000', '#fff']); }));
  const bm = new THREE.MeshStandardMaterial({ map: bt, roughness: .55, side: THREE.DoubleSide }), cm = new THREE.MeshStandardMaterial({ color: 0xb9b2a5, roughness: .9, side: THREE.DoubleSide });
  for (const s of [-1, 1]) for (let q = 0; q < T.n; q += 66) {
    const A = { P: [], U: [], I: [] }, K = { P: [], U: [], I: [] }; for (let i = q; i <= Math.min(q + 66, T.n); i++) { const j = i % T.n, o = s * (T.w[j] + .35), o2 = s * (T.w[j] + .95), f = (v) => [T.x[j] - T.tz[j] * v, T.z[j] + T.tx[j] * v], [x, z] = f(o), [x2, z2] = f(o2), u = -s * i * T.ds / 32; const a = A.P.length / 3; A.P.push(x, .02, z, x, 1.02, z); A.U.push(u, 0, u, 1); const k = K.P.length / 3; K.P.push(x, 1.02, z, x2, 1.02, z2, x2, 0, z2); K.U.push(0, 0, 0, 0, 0, 0); if (i > q) { A.I.push(a - 2, a - 1, a, a - 1, a + 1, a); for (const e of [0, 1]) K.I.push(k - 3 + e, k - 2 + e, k + e, k - 2 + e, k + 1 + e, k + e); } }
    for (const [D, m] of [[A, bm], [K, cm]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(D.P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(D.U, 2)); g.setIndex(D.I); g.computeVertexNormals(); const e = new THREE.Mesh(g, m); e.castShadow = e.receiveShadow = true; W.race.add(e); }
  }
  const tyres = [], chR = [], chL = []; for (let i = 0; i < T.n; i++) { const k = T.k[i]; if (Math.abs(k) < .02) continue; const s = -Math.sign(k); for (const u of [0, .5]) { const q = T.at((i + u) * T.ds, s * (T.w[i] - .1)); tyres.push({ x: q.x, z: q.z, a: rnd() * 6, c: (i >> 1) % 2 ? '#d43a2c' : '#f2efe6' }); } if (i % 4 === 0) { const q = T.at(i * T.ds, s * (T.w[i] + 1.3)); (k > 0 ? chR : chL).push({ x: q.x, z: q.z, a: -q.h - k * 10 }); } }
  const ty = new THREE.TorusGeometry(.27, .13, 7, 12); ty.rotateX(PI / 2); scatter(W.race, mergeG([[ty, '#1b1b1b', M4(0, .13, 0)], [ty, '#ffffff', M4(0, .39, 0)], [ty, '#1b1b1b', M4(0, .65, 0)], [ty, '#ffffff', M4(0, .91, 0)]]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), tyres);
  const chev = d => tex(canv(256, 128, g => { g.fillStyle = '#ffcf1a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#141414'; for (const x of [30, 130]) { g.beginPath(); const X = v => d > 0 ? x + v : 256 - x - v; g.moveTo(X(0), 10); g.lineTo(X(44), 10); g.lineTo(X(94), 64); g.lineTo(X(44), 118); g.lineTo(X(0), 118); g.lineTo(X(50), 64); g.fill(); } }), true, false);
  const cg = new THREE.PlaneGeometry(2.6, 1.3); cg.translate(0, 1.9, 0); for (const [L, d] of [[chR, 1], [chL, -1]]) { const t = chev(d); scatter(W.race, cg, new THREE.MeshStandardMaterial({ map: t, roughness: .5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25, side: THREE.DoubleSide }), L); }

  const gantry = (s, tx, w, h, y, col, grp) => { const q = T.at(s), hw = q.w + 1.5, G = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ color: col, roughness: .4, metalness: .6 }), add = (g, x, yy, z) => { const m = new THREE.Mesh(g, pm); m.position.set(x, yy, z); m.castShadow = true; G.add(m); }; for (const e of [-1, 1]) for (const z of [-.35, .35]) add(cyl(.11, .11, y + h, 8), e * hw, (y + h) / 2, z); for (const yy of [y, y + h]) for (const z of [-.35, .35]) add(box(hw * 2, .13, .13), 0, yy, z); const m = new THREE.Mesh(box(w, h - .2, .3), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new THREE.MeshStandardMaterial({ map: tx, roughness: .5, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .22 }) : pm)); m.position.set(0, y + h / 2, .4); m.castShadow = true; G.add(m); G.position.set(q.x, 0, q.z); G.rotation.y = -q.h; grp.add(G); };
  gantry(2, textTex('BATU KAWAN GRAND KART', '#141216', '#ffd23a', 1024, 132, 104), 12.4, 1.8, 5.6, 0x1b1b1f, W.race);
  const road = (l1, l2, ar) => tex(canv(1024, 230, (g, w, h) => { g.fillStyle = '#0c6b45'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 7; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = '700 78px "Barlow Condensed",sans-serif'; g.fillText(l1, 170, 76, 820); g.font = '600 60px "Barlow Condensed",sans-serif'; g.fillStyle = '#ffe27a'; g.fillText(l2, 170, 160, 820); g.save(); g.translate(90, 116); g.rotate(ar); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -66); g.lineTo(44, -10); g.lineTo(15, -10); g.lineTo(15, 62); g.lineTo(-15, 62); g.lineTo(-15, -10); g.lineTo(-44, -10); g.fill(); g.restore(); }), true, false);
  for (const [x, z, a, b, r] of [[-85, -756, 'Vervea High Street', 'Jalan Vervea 9', -PI / 2], [-200, -396, 'Persiaran Cassia Barat 6', 'Vertu Resort · Viluxe', -PI / 2], [-716, -64, 'Persiaran Cassia Barat 8', 'Central Park · Vivo · Versa', -PI / 2], [-250, -46, 'Klippa · IKEA', 'Second Penang Bridge', 0], [184, -440, 'Aspen Sales Gallery', 'Persiaran Cassia Barat 3', 0]]) gantry(T.near(x, z).s, road(a, b, r), 11, 2.5, 5.8, 0x9aa0a4, scene);

  /* billboards, facing the oncoming karts */
  let ai = 0; for (const f of [.2, .27, .33, .42, .48, .66, .72, .8, .9]) { let q = null, sd = 0; for (const s of [1, -1]) { const c = T.at(f * T.len, s * 17); if (!q && !solid(c.x, c.z) && T.near(c.x, c.z).d > 12) q = c, sd = s; } if (!q) continue; const m = new THREE.Mesh(box(12, 5.2, .4), new THREE.MeshStandardMaterial({ map: adTex(ADS[ai++ % ADS.length]), roughness: .55 })); m.position.set(q.x, 9.4, q.z); m.rotation.y = -q.h - sd * .28; m.castShadow = true; const c = Math.cos(m.rotation.y), sn = Math.sin(m.rotation.y); for (const e of [-3.4, 3.4]) { const p = new THREE.Mesh(cyl(.2, .24, 7, 8), MAT.metal || (MAT.metal = new THREE.MeshStandardMaterial({ color: 0x5b5d5f, roughness: .5, metalness: .6 }))); p.position.set(q.x + c * e, 3.5, q.z - sn * e); p.castShadow = true; scene.add(p); } scene.add(m); }

  /* planting and street furniture */
  const lamps = [], occ = new Set(), put = (L, x, z, o, g = 5) => { const k = Math.round(x / g) + '|' + Math.round(z / g); if (occ.has(k) || view(x, z)) return; occ.add(k); L.push({ x, z, a: rnd() * 6.3, ...o }); };
  // keep the gallery forecourt and the sight line from the lake road to the jet open
  const view = (x, z) => (x > -46 && x < 78 && z > -790 && z < -684) || (x > -140 && x < -22 && z > -690 && z < -345 && (Math.round(z / 5) % 5 !== 0)) || (x > -640 && x < -430 && z > -400 && z < -330 && (Math.round(x / 5) % 4 !== 0)) || (x > -650 && x < -240 && z > -112 && z < 30 && T.near(x, z).l < 0 && (Math.round(x / 5) + Math.round(z / 5)) % 4 !== 0);
  for (let i = 0; i < T.n; i += 6) for (const s of [-1, 1]) for (const o of [3.6, 11]) { const q = T.at(i * T.ds, s * (T.w[i] + o)); if (free(q.x, q.z, 1.2) || (o < 4 && !solid(q.x, q.z) && T.near(q.x, q.z).d > T.w[i] + 2.6 && Math.abs(T.k[i]) < .03 && i % 12 === 0)) put(palms, q.x, q.z, { s: rr(.85, 1.35) }); }
  MAP.roads.forEach(([c, r]) => { if (c < 2 || c > 7) return; const p = pairs(r); let acc = 0; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L; for (; acc < L; acc += 15) for (const s of [-1, 1]) { const o = s * (MAP.w[c] / 2 + 3), x = a[0] + tx * acc - tz * o, z = a[1] + tz * acc + tx * o; if (free(x, z, 1.6)) put(rnd() < (c < 6 ? .6 : .3) ? palms : trees, x, z, { s: rr(.8, 1.3) }, 7); } acc -= L; } });
  MAP.water.forEach(w => pairs(w).forEach(([x, z]) => { for (let k = 0; k < 3; k++) { const a = x + rr(-26, 26), b = z + rr(-26, 26); if (free(a, b, 3)) put(rnd() < .3 ? palms : trees, a, b, { s: rr(.8, 1.7) }, 6); } }));
  for (let i = 0; i < 1500; i++) { const x = rr(-800, 520), z = rr(-900, 400); if (free(x, z, 4)) put(trees, x, z, { s: rr(.7, 1.6), y: -.2 }, 9); }
  const bark = MAT.bark = new THREE.MeshStandardMaterial({ color: 0x6f5f4e, roughness: .95 }), pg = palmGeos(), tg = treeGeos();
  scatter(scene, pg.tr, bark, palms); scatter(scene, pg.fr, leafMat(pg.ft), palms); scatter(scene, tg.tr, MAT.plain, trees); const tint = trees.map(t => ({ ...t, c: pick(['#ffffff', '#e6f0c0', '#fff2c0', '#cfe0b0', '#ffd98a']) })); scatter(scene, tg.lf, leafMat(tg.lt, 1), tint);
  for (let i = 4; i < T.n; i += 17) for (const s of [i % 2 ? 1 : -1]) { const q = T.at(i * T.ds, s * (T.w[i] + 1.9)); if (!solid(q.x, q.z)) lamps.push({ x: q.x, z: q.z, a: -q.h + (s > 0 ? PI : 0) }); }
  scatter(scene, mergeG([[cyl(.07, .12, 8.6, 8), '#5a5f62', M4(0, 4.3, 0)], [cyl(.05, .06, 2.4, 6), '#5a5f62', M4(1.1, 8.7, 0, 0, 0, -1.35)], [box(.9, .1, .3), '#e9e4d4', M4(2.4, 8.95, 0)], [cyl(.2, .24, .6, 8), '#3a3d3f', M4(0, .3, 0)]]), MAT.plain, lamps);

  /* parked cars, crowd, traffic */
  const cg2 = carGeo(), cmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .35 }), cc = ['#c9ccd0', '#f1f1ee', '#17181b', '#8f1d1a', '#1e3f73', '#d6a419', '#5b6268', '#2a5b4a', '#b85a20'], parked = [];
  for (let i = 0; i < T.n; i += 3) for (const s of [-1, 1]) { const q = T.at(i * T.ds, s * (T.w[i] + 2.6)); if (T.w[i] < 6 && T.w[i] > 5.4 && rnd() < .72 && !solid(q.x - q.tz * s * 1.2, q.z + q.tx * s * 1.2) && T.near(q.x, q.z).d > T.w[i] + 2.2) parked.push({ x: q.x, z: q.z, a: -q.h + (rnd() < .5 ? PI : 0), c: pick(cc) }); }
  MAP.pads.forEach(p => { const v = pairs(p), xs = v.map(q => q[0]), zs = v.map(q => q[1]), g = new Path2D(); if (Math.max(...xs) - Math.min(...xs) > 260) return; v.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); const ct = drawMask.c || (drawMask.c = document.createElement('canvas').getContext('2d')); for (let x = Math.min(...xs); x < Math.max(...xs); x += 2.9) for (let z = Math.min(...zs) + 3; z < Math.max(...zs); z += 11) if (rnd() < .6 && ct.isPointInPath(g, x, z) && free(x, z, 2)) parked.push({ x, z, a: rnd() < .5 ? 0 : PI, c: pick(cc) }); });
  scatter(scene, cg2, cmat, parked.slice(0, 520));
  const crowd = []; for (let i = 0; i < T.n; i++) { const s0 = i * T.ds / T.len, dense = s0 < .05 || s0 > .97 || (T.w[i] < 6) || Math.abs(T.k[i]) > .035; if (!dense) continue; for (const s of [-1, 1]) if (rnd() < .55) { const q = T.at(i * T.ds + rr(-1, 1), s * (T.w[i] + rr(1.5, 2.3))); if (!solid(q.x, q.z) && T.near(q.x, q.z).d > T.w[i] + 1.2) crowd.push({ x: q.x, z: q.z, a: -q.h + s * PI / 2 + rr(-.5, .5), s: rr(.9, 1.08), c: pick(['#e8443a', '#f4f0e6', '#2f7fd0', '#ffd23a', '#2c9c63', '#f08a24', '#7a4bb0', '#222831', '#ff8fb0', '#8fd0d8']) }); } }
  const pmz = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }); pmz.onBeforeCompile = s => { s.uniforms.uT = TIME; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;
#ifdef USE_INSTANCING
float ph=instanceMatrix[3].x*3.1+instanceMatrix[3].z*1.7;float hop=abs(sin(uT*(3.2+fract(ph)*1.6)+ph));transformed.y+=hop*.16*step(.35,fract(ph*.37));transformed.x+=sin(uT*5.+ph)*.09*step(1.5,position.y);
#endif`); }; scatter(W.race, personGeo(), pmz, crowd, true, 4);
  const lanes = [[[93, -784], [137, -677], [170, -575], [179, -528], [185, -498], [189, -479], [201, -425], [217, -353], [231, -298], [254, -201], [269, -131], [310, 63], [339, 201]], [[-594, -681], [-579, -695], [-440, -713], [-319, -728], [-215, -741], [-182, -745]], [[-222, -730], [-272, -724], [-315, -718], [-506, -692], [-606, -679], [-848, -644]], [[-272, -724], [-264, -691], [-243, -606], [-225, -530]], [[-668, 126], [-618, 338], [-572, 366], [-484, 345], [-278, 306], [-136, 290]], [[-817, 774], [-921, 303], [-956, 168], [-970, 110]], [[-1033, -73], [-935, 306], [-831, 777]], [[-660, 498], [-426, 441], [-126, 378], [163, 314], [376, 267], [670, 200]], [[742, 169], [428, 245], [301, 274], [-51, 351], [-304, 407], [-566, 463]]].map(p => { let L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, L, t: L[L.length - 1] }; });
  const tc = []; lanes.forEach(l => { for (let s = 0; s < l.t; s += rr(45, 90)) tc.push({ l, s, v: rr(11, 16), x: 0, z: 0 }); }); const tm = new THREE.InstancedMesh(cg2, cmat, tc.length); tm.castShadow = true; tm.frustumCulled = false; tc.forEach((_, i) => tm.setColorAt(i, new THREE.Color(pick(cc)).convertSRGBToLinear())); scene.add(tm); W.traffic = tc; const o = new THREE.Object3D();
  W.moveTraffic = dt => { tc.forEach((c, i) => { c.s = (c.s + c.v * dt) % c.l.t; let k = 1; while (k < c.l.L.length - 1 && c.l.L[k] < c.s) k++; const a = c.l.p[k - 1], b = c.l.p[k], u = (c.s - c.l.L[k - 1]) / (c.l.L[k] - c.l.L[k - 1]); c.x = lerp(a[0], b[0], u); c.z = lerp(a[1], b[1], u); o.position.set(c.x, 0, c.z); o.rotation.y = -Math.atan2(b[0] - a[0], -(b[1] - a[1])); const e = Math.min(c.s, c.l.t - c.s) / 6; o.scale.setScalar(clamp(e, .01, 1)); o.updateMatrix(); tm.setMatrixAt(i, o.matrix); }); tm.instanceMatrix.needsUpdate = true; }; W.moveTraffic(0);
  W.trunk = new Map(); for (const t of palms.concat(trees)) { if (t.up) continue; const k = Math.floor(t.x / 8) + '|' + Math.floor(t.z / 8); W.trunk.has(k) ? W.trunk.get(k).push(t) : W.trunk.set(k, [t]); }
  W.counts = { palms: palms.length, trees: trees.length, parked: parked.length, crowd: crowd.length }; return W;
}
