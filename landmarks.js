// The named places of Aspen Vision City, modelled on their real footprints: sales gallery, Vervea, Vertu, Viluxe, Vivo, Versa, Klippa, water jet.
const JET = [-378, -176];

function landmarkMaterials() {
  const G = (g, x, y, w, h, a = '#7f9cab', b = '#1f2d37') => glassGrad(g, x, y, w, h, a, b);
  // 16 m by four floors: balcony stack, navy and grey panels between white ledges
  MAT.vertu = facade(1024, 1024, '#c9c8c6', (R, g, w, h) => {
    for (let r = 0; r < 4; r++) {
      const y = r * 256; R(0, y, w, 256, '#8f8d8c');
      R(0, y + 14, 420, 226, '#2c3040', .7); for (const x of [16, 222]) { R(x, y + 40, 180, 170, G(g, x, y, 180, 170), .07, .8); for (const k of [60, 120]) R(x + k, y + 40, 5, 170, '#20242c', .5); if (rnd() < .3) { g.fillStyle = 'rgba(255,214,150,.5)'; g.fillRect(x + 4, y + 44, 54, 164); } }
      R(204, y, 16, 256, '#a9a7a5'); g.fillStyle = 'rgba(10,12,20,.4)'; g.fillRect(0, y + 14, 420, 26);
      const alt = r % 2; [[436, 120], [566, 96], [672, 120], [802, 96], [908, 100]].forEach(([x, q], i) => { if ((i + alt) % 2) R(x, y + 20, q, 214, i % 3 ? '#2f3444' : '#9b9896', .75); else { R(x, y + 20, q, 214, '#a5a2a0'); R(x + 8, y + 40, q - 16, 170, G(g, x, y, q, 170), .07, .8); R(x + q / 2 - 3, y + 40, 6, 170, '#1d2129'); R(x + 8, y + 96, q - 16, 5, '#1d2129'); } });
      R(420, y, 604, 18, '#f7f6f2'); R(420, y, 14, 256, '#f7f6f2'); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(434, y + 18, 590, 9);
      R(0, y + 224, 420, 26, '#c4c0ba'); for (let x = 2; x < 420; x += 9) R(x, y + 150, 3, 76, '#d9d6cf', .5, .3); R(0, y + 146, 420, 6, '#e6e3dc', .5);
    }
  });
  MAT.blank = facade(512, 512, '#f1efea', (R, g, w, h) => {
    for (let r = 0; r < 4; r++) { const y = r * 128; R(0, y, w, 2, '#d5d2cb'); R(206, y, 58, 128, '#2b3040', .5); R(270, y, 34, 128, '#b9b6b0'); R(270, y + 26, 34, 70, '#3c414e', .4); R(206, y + 100, 58, 7, '#555b68'); R(392, y, 20, 128, '#33384a', .5); R(392, y + 88, 20, 14, '#e8e6e0'); }
  });
  MAT.deck = facade(512, 512, '#f0eee8', (R, g, w, h) => { // screened car-park podium
    for (let r = 0; r < 4; r++) { const y = r * 128; R(0, y + 34, w, 78, '#3b3a3c', .9); g.fillStyle = 'rgba(255,196,110,.24)'; g.fillRect(0, y + 40, w, 26); for (let i = 0; i < 16; i++) { const q = rnd(); if (q < .62) R(i * 32 + 2, y + 30, 26, 86, q < .22 ? '#8b8a8c' : q < .4 ? '#343948' : '#f4f2ec', .8); } R(0, y + 112, w, 16, '#fbfaf6'); }
  });
  MAT.vivo = facade(1024, 1024, '#f3f3f1', (R, g, w, h) => {
    for (let r = 0; r < 4; r++) { const y = r * 256; for (let i = 0; i < 8; i++) { const x = i * 128, d = (i === 0 || i === 7 || (i === 1 && r % 2)) && (r + i) % 2 === 0; if (d) R(x + 4, y + 8, 112, 240, '#4b443f', .7); R(x + 30, y + 66, 66, 112, G(g, x, y, 66, 112, '#5f7987', '#17222a'), .07, .8); R(x + 61, y + 66, 4, 112, '#f5f5f2'); if (i === 3 || i === 5) { R(x + 6, y + 150, 116, 74, '#dcdad5'); for (let k = 8; k < 116; k += 8) R(x + 6 + k, y + 154, 2, 60, '#8e8b86'); } if (rnd() < .14) { g.fillStyle = 'rgba(255,216,150,.7)'; g.fillRect(x + 32, y + 68, 28, 108); } } R(0, y + 246, w, 10, '#dddcd8'); }
    R(500, 0, 26, h, '#39424c', .4, .3); R(252, 0, 8, h, '#c9c8c4'); R(764, 0, 8, h, '#c9c8c4');
  });
  MAT.wave = facade(2048, 512, '#5a5552', (R, g, w, h) => { // one podium face: white slats above a swooping dark mesh
    for (let y = 0; y < h; y += 46) R(0, y + 20, w, 26, '#6e6864', .7); for (let x = 0; x < w; x += 5) { g.fillStyle = 'rgba(25,20,18,.34)'; g.fillRect(x, 0, 2.4, h); } for (let x = 0; x < w; x += 128) R(x, 0, 6, h, '#2c2826', .6);
    const crv = x => 200 + 150 * Math.cos(x / w * PI * 1.35 + 2.6), crv2 = x => 500 - 110 * Math.pow(clamp((x / w - .35) / .5, 0, 1), 1.4);
    const top = () => { g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 16) g.lineTo(x, crv(x)); g.lineTo(w, 0); g.closePath(); };
    g.save(); top(); g.clip(); g.fillStyle = '#4d4743'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 46) { g.fillStyle = '#b8a288'; g.fillRect(0, y, w, 14); } for (let x = 0; x < w; x += 18) { g.fillStyle = '#f6f4ef'; g.fillRect(x, 0, 11, h); } g.restore(); g.strokeStyle = '#292523'; g.lineWidth = 9; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, crv(x)); g.stroke();
    g.save(); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, crv2(x)); g.lineTo(w, h); g.closePath(); g.clip(); g.fillStyle = '#4a4643'; g.fillRect(0, 0, w, h); for (let y = 390; y < h; y += 44) { g.fillStyle = '#f7f5f0'; g.fillRect(0, y, w, 27); } g.restore();
  });
  MAT.versa = facade(1024, 1024, '#8d98a3', (R, g, w, h) => {
    for (let r = 0; r < 4; r++) { const y = r * 256; for (let i = 0; i < 8; i++) { const x = i * 128; if (i === 3 || i === 7) { R(x, y, 128, 256, '#3a424e', .5); R(x + 10, y + 34, 108, 150, G(g, x, y, 108, 150, '#7f98a8', '#1b2730'), .06, .85); R(x + 6, y + 150, 116, 66, 'rgba(178,206,214,.8)', .1, .6); R(x + 6, y + 148, 116, 5, '#f2f3f2'); } else { R(x + 14, y + 60, 100, 108, G(g, x, y, 100, 108, '#8197a6', '#202b35'), .07, .8); if (rnd() < .4) { g.fillStyle = 'rgba(255,208,138,.6)'; g.fillRect(x + 16, y + 62, 46, 104); } R(x + 62, y + 60, 5, 108, '#dfe3e5'); R(x + 8, y + 176, 112, 38, '#a4aeb7'); } } R(0, y + 240, w, 16, '#c3cbd1'); }
    for (const x of [0, 380, 512, 892]) R(x, 0, 16, h, '#edf0f1');
  });
  MAT.slat = facade(512, 512, '#8e9aa6', (R, g, w, h) => { for (let x = 0; x < w; x += 16) { R(x, 0, 7, h, '#aab4bd', .6); R(x + 7, 0, 3, h, '#6a7480', .8); } for (let r = 0; r < 4; r++) R(226, r * 128 + 40, 44, 44, '#ffdca0', .4); });
  MAT.green = facade(1024, 512, '#f1f0ea', (R, g, w, h) => { // podium: planted fins alternate with white slabs
    for (let r = 0; r < 4; r++) { const y = r * 128; R(0, y + 30, w, 78, '#33302e', .9); g.fillStyle = 'rgba(255,198,110,.34)'; g.fillRect(0, y + 34, w, 34); } for (const x of [0, 512]) { for (let k = 0; k < 280; k += 10) R(x + k, 0, 5.5, h, pick(['#5d8a3a', '#7aa04a', '#4a7332', '#8db35e']), .8); R(x + 288, 0, 14, h, '#f8f7f2'); R(x + 494, 0, 14, h, '#f8f7f2'); }
  });
  MAT.verv = facade(1024, 512, '#f7f6f3', (R, g, w, h) => { // 13.2 m bay, three upper floors
    R(70, 16, 300, 474, '#32353a', .5); for (let r = 0; r < 3; r++) { const y = 20 + r * 158; R(80, y, 280, 116, G(g, 80, y, 280, 116, '#8fb0bf', '#24333c'), .05, .85); for (const k of [70, 140, 210]) R(80 + k, y, 5, 116, '#24272b', .4); R(80, y + 40, 280, 4, '#24272b', .4); if (rnd() < .5) { g.fillStyle = 'rgba(255,214,150,.4)'; g.fillRect(82, y + 60, 66, 54); } R(76, y + 120, 288, 30, '#5b5f63', .6); }
    for (let r = 0; r < 3; r++) { const y = 34 + r * 158; R(450, y, 110, 96, G(g, 450, y, 110, 96, '#86a4b2', '#22303a'), .05, .85); R(503, y, 4, 96, '#f7f6f3'); R(620, y, 74, 96, G(g, 620, y, 74, 96, '#86a4b2', '#22303a'), .05, .85); }
    R(740, 0, 74, h, '#26282c', .55); for (let x = 744; x < 812; x += 10) R(x, 0, 3, h, '#3b3e44', .5); R(850, 30, 140, 440, '#33363b', .5); for (let r = 0; r < 3; r++) R(858, 40 + r * 146, 124, 118, G(g, 858, r * 146, 124, 118, '#8fb0bf', '#24333c'), .05, .85); R(0, 0, w, 9, '#d9d7d1');
  });
  MAT.vtec = facade(1024, 512, '#33363b', (R, g, w, h) => { for (let r = 0; r < 4; r++) { const y = r * 128; R(0, y + 22, w, 78, G(g, 0, y, w * .4, 78, '#7f9aa8', '#1b262e'), .06, .85); g.fillStyle = 'rgba(255,205,130,.3)'; for (let i = 0; i < 9; i++) if (rnd() < .6) g.fillRect(i * 114, y + 26, 90, 22); } for (let x = 0; x < w; x += 128) { R(x, 0, 34, h, '#e9e8e4'); R(x + 34, 0, 8, h, '#1b1d20'); R(x + 80, 0, 5, h, '#26292d'); } });
  MAT.glas = facade(512, 512, '#22272b', (R, g, w, h) => { for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) R(x + 5, y + 5, 118, 118, G(g, x, y, 118, 118, '#90aebb', '#22313a'), .04, .9); g.fillStyle = 'rgba(255,206,132,.22)'; g.fillRect(0, h * .55, w, h * .2); });
  MAT.blak = facade(512, 512, '#26292c', (R, g, w, h) => { for (let y = 0; y < h; y += 128) R(0, y, w, 4, '#101214', .5); for (const x of [0, 256]) R(x, 0, 3, h, '#101214', .5); });
  MAT.copr = facade(512, 256, '#b5683c', (R, g, w, h) => { for (let x = 0; x < w; x += 128) { R(x, 0, 126, h, pick(['#b5683c', '#bd7044', '#ad6238']), .42, .35); R(x + 125, 0, 3, h, '#6e3b20'); } });
  MAT.grow = facade(512, 512, '#22262a', (R, g, w, h) => { for (let y = 0; y < h; y += 32) { R(0, y, w, 20, '#4c5a34', .95); for (let i = 0; i < 90; i++) { g.fillStyle = pick(['#6a8a3c', '#3d5426', '#87a24f', '#566d30']); g.fillRect(rnd() * w, y + rnd() * 16, 8, 6); } R(0, y + 21, w, 5, '#15181a', .5); } for (let x = 0; x < w; x += 128) R(x, 0, 8, h, '#15181a', .5); });
  MAT.fold = facade(512, 512, '#8d9296', (R, g, w, h) => { for (let x = 0; x < w; x += 64) { R(x, 0, 30, h, '#b4b9bb', .45, .4); R(x + 30, 0, 34, h, '#7a8085', .5, .4); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 30, 0); g.lineTo(x, h); g.fill(); } });
  MAT.tile = facade(512, 512, '#a8512f', (R, g, w, h) => { for (let y = 0; y < h; y += 32) { for (let x = 0; x < w; x += 32) { R(x, y, 31, 29, pick(['#b35a35', '#a04a2b', '#bd653e', '#96452a']), .8); g.fillStyle = 'rgba(255,220,190,.16)'; g.fillRect(x + 4, y, 8, 29); } R(0, y + 28, w, 4, '#5e2a18'); } });
  for (const k of ['vertu', 'blank', 'deck', 'vivo', 'wave', 'versa', 'green', 'verv', 'vtec']) MAT[k].color.setScalar(.46); MAT.fold.color.setScalar(.6); // hold white walls under the low sun
  // Viluxe terrace: one house is 7 m wide; lower storey sits behind the porch
  MAT.vila = facade(512, 512, '#f4f1ea', (R, g, w, h) => {
    R(20, 40, 300, 170, '#d8d3c8'); R(36, 50, 268, 150, G(g, 36, 50, 268, 150, '#8aa2ae', '#26333b'), .06, .8); for (const k of [88, 180]) R(36 + k, 50, 6, 150, '#e8e6e0'); g.fillStyle = 'rgba(255,214,150,.45)'; g.fillRect(40, 54, 80, 142); for (let x = 20; x < 320; x += 12) R(x, 150, 4, 68, '#fbfaf6'); R(16, 144, 308, 8, '#fbfaf6');
    R(350, 16, 130, 214, '#4a4d52', .6); for (let x = 352; x < 480; x += 13) R(x, 16, 6, 214, '#6b6f75', .5, .3);
    R(0, 238, w, 30, '#fffdf8'); R(0, 268, w, 244, '#c9c3b7'); R(30, 296, 210, 216, '#5b4a3c', .6); g.fillStyle = 'rgba(255,206,130,.5)'; g.fillRect(40, 306, 90, 200); R(290, 296, 170, 130, G(g, 290, 296, 170, 130, '#8aa2ae', '#26333b'), .06, .8); R(0, 0, 10, h, '#fffdf8'); R(502, 0, 10, h, '#fffdf8');
  }); MAT.vila.color.setScalar(.46);
}

/* ---------- oriented blocks ---------- */
// quad corners as seen from outside: bottom left, bottom right, top right, top left
Batch.prototype.quad = function (mat, A, B, C, D, u0, u1, v0, v1, c = [1, 1, 1], v2 = v1) {
  const b = this.g(mat, A[0], A[2]), n = new V3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).cross(new V3(D[0] - A[0], D[1] - A[1], D[2] - A[2])).normalize().toArray();
  this.tri(b, A, B, C, n, [u0, v0], [u1, v0], [u1, v2], c); this.tri(b, A, C, D, n, [u0, v0], [u1, v2], [u0, v1], c);
};
// local frame: u along the front, v a quarter turn from it
function basis(ox, oz, ux, uz) { const l = Math.hypot(ux, uz); ux /= l; uz /= l; const P = (u, v, y) => [ox + ux * u - uz * v, y, oz + uz * u + ux * v]; return { P, ux, uz, a: Math.atan2(uz, ux) }; }
// box in a frame; top may slope along u. m = [long side, end side, roof]
function block(B, F, u0, u1, v0, v1, y0, top, m, { c = [1, 1, 1], ce = c, su = 16, sv = 12.8, se = 20, one = 0, rc = [.86, .85, .82] } = {}) {
  const T = typeof top === 'function' ? top : () => top, a = T(u0), b = T(u1), P = F.P, q = y => one ? (y - y0) / (Math.max(a, b) - y0) : y / sv, L = u => one ? (u - u0) / (u1 - u0) : u / su, E = v => one ? (v - v0) / (v1 - v0) : (v - v0) / se;
  B.quad(m[0], P(u1, v0, y0), P(u0, v0, y0), P(u0, v0, a), P(u1, v0, b), 1 - L(u1) % 1000, 1 - L(u0), q(y0), q(b), c, q(a));
  B.quad(m[0], P(u0, v1, y0), P(u1, v1, y0), P(u1, v1, b), P(u0, v1, a), L(u0), L(u1), q(y0), q(a), c, q(b));
  B.quad(m[1], P(u0, v0, y0), P(u0, v1, y0), P(u0, v1, a), P(u0, v0, a), E(v0), E(v1), q(y0), q(a), ce); B.quad(m[1], P(u1, v1, y0), P(u1, v0, y0), P(u1, v0, b), P(u1, v1, b), E(v0), E(v1), q(y0), q(b), ce);
  if (m[2]) B.quad(m[2], P(u0, v1, a), P(u1, v1, b), P(u1, v0, b), P(u0, v0, a), u0 / 10, u1 / 10, v1 / 10, v0 / 10, rc);
}

function buildLandmarks({ B, scene, sign, trees, palms, T, W }) {
  const w = hex('#b0aca3'), dk = hex('#24272b'), navy = hex('#2a3044'), one = [1, 1, 1], pl = ['plain', 'plain', 'plain'];
  const face = (F, u, v, y, t, bg, fg, sw, sh, side, glow = .35) => { // side: 0 = v min, 1 = u max, 2 = v max, 3 = u min
    const n = [[F.uz, -F.ux], [F.ux, F.uz], [-F.uz, F.ux], [-F.ux, -F.uz]][side], p = F.P(u, v, y); return sign(t, bg, fg, p[0] + n[0] * .3, y, p[2] + n[1] * .3, Math.atan2(n[0], n[1]), sw, sh, glow);
  };
  // slab with a round opening, tilted along u: Vertu's sky frames
  const skyFrame = (F, u0, u1, v0, v1, top, r) => {
    const s = new THREE.Shape(); s.moveTo(u0, v0); s.lineTo(u1, v0); s.lineTo(u1, v1); s.lineTo(u0, v1); s.closePath(); const h = new THREE.Path(); h.absarc((u0 + u1) / 2, (v0 + v1) / 2, r, 0, PI * 2, true); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false, curveSegments: 28 }), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), q = F.P(u, p.getY(i), top(u) + p.getZ(i) - 1); p.setXYZ(i, ...q); } g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x232838, roughness: .5, metalness: .3, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; scene.add(m);
  };
  const garden = (F, u0, u1, v0, v1, y, n) => { for (let i = 0; i < n; i++) { const p = F.P(rr(u0, u1), rr(v0, v1), y); (rnd() < .35 ? palms : trees).push({ x: p[0], z: p[2], y: y - .2, a: rnd() * 6, s: rr(.7, 1.15), up: 1 }); } };

  /* ---- Vertu Resort: two rows of towers on a parking podium, tied together by sloping sky frames ---- */
  { const F = basis(-461.6, -506.2, 196.5, -47.8), pod = 27, north = u => u < 146 ? lerp(134, 105, u / 146) : 105, south = u => lerp(94, 105, clamp((u - 56) / 146, 0, 1));
    block(B, F, 0, 202, 0, 41, 0, pod, ['deck', 'deck', 'roof'], { su: 16, sv: 12.8, se: 16 }); block(B, F, 51, 202, 41, 75, 0, pod, ['deck', 'deck', 'roof'], { se: 16 });
    const tower = (u0, u1, v0, v1, top) => {
      block(B, F, u0, u1, v0, v1, pod - .5, top, ['vertu', 'blank', 'roof'], { c: one }); // balconies stand proud of the wall
      for (let u = u0 + 1.2; u < u1 - 7; u += 16) for (const [a, b] of [[v0 - 1.5, v0], [v1, v1 + 1.5]]) { const h = Math.min(top(u), top(u + 6.5)) - 6; block(B, F, u, u + 6.5, a, b, pod + 1, h, ['vertu', 'plain', 'plain'], { ce: w }); }
      for (const u of [u0, u1]) block(B, F, u - .5, u + .5, v0 - 1.9, v1 + 1.9, pod - 2, top(u) + .5, pl, { c: w });
    };
    tower(4, 58, 1, 21, north); tower(74, 128, 1, 21, north); tower(144, 200, 1, 21, north); tower(58, 116, 54, 74, south); tower(138, 200, 54, 74, south);
    block(B, F, 180, 200, 21, 27, pod - .5, 104, ['vertu', 'blank', 0]); block(B, F, 180, 200, 48, 54, pod - .5, 104, ['vertu', 'blank', 0]);
    for (const [a, b] of [[2, 58], [74, 128], [144, 201]]) { for (let u = a; u < b; u += 8) block(B, F, u, Math.min(b, u + 8), -.6, 22.6, north(u) + .2, x => north(x) + 1.8, pl, { c: navy, rc: navy }); }
    for (const [a, b] of [[56, 116], [138, 201]]) for (let u = a; u < b; u += 8) block(B, F, u, Math.min(b, u + 8), 52.4, 75.6, south(u) + .2, x => south(x) + 1.8, pl, { c: navy, rc: navy });
    skyFrame(F, 57, 75, -.6, 22.6, north, 6.4); skyFrame(F, 127, 145, -.6, 22.6, north, 6.4); skyFrame(F, 115, 139, 52.4, 75.6, south, 7.4); skyFrame(F, 179, 201, 22, 53, u => 105, 8);
    block(B, F, 70, 172, 32, 44, pod - .4, pod + .3, pl, { c: hex('#1f9fb0'), rc: hex('#22b4c4') }); garden(F, 62, 176, 24, 30, pod, 16); garden(F, 62, 176, 46, 51, pod, 14);
    face(F, 170, -1.8, 100, 'VERTU', '#f1efea', '#2a3044', 20, 6, 0); face(F, 169, 76, 18, 'VERTU RESORT', '#2a2622', '#f0d9a8', 28, 4, 2); face(F, 202, 38, 19, 'VERTU RESORT', '#2a2622', '#f0d9a8', 24, 3.6, 1);
  }

  /* ---- Vivo: three 46-storey towers on the wave podium ---- */
  { const F = basis(-900.1, 304, 118.1, -29.6), pod = 29, F2 = f => f;
    block(B, F, 0, 121, 0, 103, 0, pod, ['wave', 'wave', 'roof'], { one: 1 });
    const tower = (u0, u1, v0, v1, H, rise) => {
      block(B, F, u0, u1, v0, v1, 0, H, ['vivo', 'vivo', 'roof'], { su: 12, se: 12 });
      const lu = u1 - u0 > v1 - v0, um = (u0 + u1) / 2, vm = (v0 + v1) / 2; // lift core and side wings
      if (lu) { block(B, F, u0 - 7, u0, v0 + 4, v1 - 4, 0, H - 5, ['vivo', 'vivo', 'roof'], { su: 12, se: 12 }); block(B, F, um - 7, um + 7, v0 - 1.6, v1 + 1.6, 0, H + 2, ['vivo', 'blank', 'roof'], { su: 12 }); } else { block(B, F, u0 + 4, u1 - 4, v1, v1 + 7, 0, H - 5, ['vivo', 'vivo', 'roof'], { su: 12, se: 12 }); block(B, F, u0 - 1.6, u1 + 1.6, vm - 7, vm + 7, 0, H + 2, ['blank', 'vivo', 'roof'], { se: 12 }); }
      const n = 22, crown = t => H + 4 + rise * t * t * (3 - 2 * t); for (let i = 0; i <= n; i++) { const t = i / n; for (const e of [0, 1]) { const u = lu ? lerp(u0, u1, t) : e ? u1 : u0, v = lu ? (e ? v1 : v0) : lerp(v0, v1, t); block(B, F, u - .35, u + .35, v - .35, v + .35, H - 1, crown(t), pl, { c: w }); if (i < n) { const t2 = (i + 1) / n, P = F.P, q = lu ? [lerp(u0, u1, t2), v] : [u, lerp(v0, v1, t2)]; for (const s of [0, 1]) { const A = P(u, v, crown(t) - 1.4), D = P(u, v, crown(t)), b = P(q[0], q[1], crown(t2) - 1.4), c = P(q[0], q[1], crown(t2)); s ? B.quad('plain', A, b, c, D, 0, 1, 0, 1, w) : B.quad('plain', b, A, D, c, 0, 1, 0, 1, w); } } } }
      return crown(1);
    };
    tower(6, 48, 4, 23, 139, 12); tower(64, 108, 4, 23, 143, 13); const h = tower(92, 111, 46, 90, 147, 13);
    garden(F, 6, 84, 32, 96, pod, 44); face(F, 111.4, 82, h - 9, 'VIVO', '#f3f3f1', '#3b4148', 17, 6, 1, .2); face(F, 24, 3.6, 139, 'VIVO', '#f3f3f1', '#3b4148', 17, 6, 0, .2); face(F, 121, 78, 20, 'VIVO', '#4a4542', '#f6f4ef', 15, 5, 1); face(F, 98, 0, 21, 'VIVO', '#4a4542', '#f6f4ef', 15, 5, 0);
  }

  /* ---- Versa: twin 37-storey towers over a planted podium ---- */
  { const F = basis(-765.7, 261.2, 99, -26.1), pod = 20;
    block(B, F, 0, 102, 0, 131, 3.5, pod, ['green', 'green', 'roof'], { su: 22, se: 22 }); block(B, F, 3, 99, 3, 128, 0, 4, ['glas', 'glas', 0], { su: 14, sv: 14, se: 14 });
    for (const [u0, u1, v0, v1] of [[5, 27, 8, 66], [74, 96, 58, 118]]) {
      const H = 124; block(B, F, u0, u1, v0, v1, pod - .5, H, ['slat', 'versa', 'roof'], { su: 22, se: 16 }); for (const v of [v0 + 14, (v0 + v1) / 2, v1 - 14]) block(B, F, u0 - 1.3, u1 + 1.3, v - 1.4, v + 1.4, pod - .5, H + 6, pl, { c: hex('#b4babf') });
      for (let v = v0; v <= v1 + .1; v += (v1 - v0) / 10) for (const u of [u0, u1]) block(B, F, u - .4, u + .4, v - .4, v + .4, H - .5, H + 7, pl, { c: hex('#3d4754') });
      for (const u of [u0, u1]) block(B, F, u - .5, u + .5, v0 - .5, v1 + .5, H + 6.4, H + 7.4, pl, { c: hex('#3d4754') }); for (const v of [v0, v1]) block(B, F, u0, u1, v - .5, v + .5, H + 6.4, H + 7.4, pl, { c: hex('#3d4754') }); block(B, F, u0 + 3, u1 - 3, v0 + 3, v1 - 3, H - .4, H + 5, ['glas', 'glas', 'roof'], { su: 10, sv: 10, se: 10 });
      face(F, u1 + .7, v0 + 11, H + 3.6, 'VERSA', '#3d4754', '#ffffff', 15, 5, 1, .8); face(F, u0 + 11, v0 - .7, H + 3.6, 'VERSA', '#3d4754', '#ffffff', 15, 5, 0, .8);
    }
    garden(F, 32, 70, 10, 120, pod, 40); block(B, F, 40, 62, 44, 72, pod - .4, pod + .2, pl, { c: hex('#b5523a'), rc: hex('#b5523a') });
  }

  /* ---- Viluxe: gabled terrace houses with porches ---- */
  MAP.bld.forEach(([k, h, , f]) => {
    if (k !== 'vilx') return; const p = pairs(f), d = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]), e = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), long = d > e, a = long ? p[1] : p[0], b = long ? p[2] : p[1], q = long ? p[0] : p[3];
    let F = basis(a[0], a[1], b[0] - a[0], b[1] - a[1]); const L = Math.max(d, e), D = Math.min(d, e), t = F.P(0, D, 0); if (Math.hypot(t[0] - q[0], t[2] - q[1]) > 2) F = basis(b[0], b[1], a[0] - b[0], a[1] - b[1]); // houses lie on the v side of the front
    const n = Math.max(1, Math.round(L / 7)), W7 = L / n, st = h > 8 ? 2 : 1, H = 6.6 + (st - 1) * 3.2, wt = hex('#b4afa4'); block(B, F, 0, L, 0, D, 0, H, ['vila', 'vila', 0], { su: W7, sv: H, se: D / 2, c: one, ce: one });
    for (let i = 0; i < n; i++) {
      const u0 = i * W7, u1 = u0 + W7, m = (u0 + u1) / 2, g = 2.5, P = F.P, o = .7, gh = H - .1; // ridge runs front to back
      B.quad('tile', P(u0, D + o, gh - .1), P(u0, -o, gh - .1), P(m, -o, gh + g), P(m, D + o, gh + g), 0, D / 4, 0, 1, one); B.quad('tile', P(u1, -o, gh - .1), P(u1, D + o, gh - .1), P(m, D + o, gh + g), P(m, -o, gh + g), 0, D / 4, 0, 1, one);
      for (const [v, A, C] of [[-.35, u1, u0], [D + .35, u0, u1]]) { const b3 = B.g('plain', ...F.P(A, v, 0).filter((_, j) => j !== 1)), nn = v < 0 ? [F.uz, 0, -F.ux] : [-F.uz, 0, F.ux]; B.tri(b3, P(A, v, gh - .1), P(C, v, gh - .1), P(m, v, gh + g - .15), nn, [0, 0], [1, 0], [.5, 1], wt); }
      block(B, F, u0 + .1, u1 - .1, -4.6, 0, 2.9, 3.5, pl, { c: wt }); block(B, F, u0, u0 + .45, -4.6, -4.1, 0, 3, pl, { c: wt }); block(B, F, u0 + .1, u0 + .4, -1.1, 0, 3.4, H, pl, { c: wt }); // porch, party wall
      block(B, F, u0 + .5, u0 + 4.2, -6.3, -6.2, .15, 1.35, pl, { c: hex('#e8e6df') }); block(B, F, u0 + 4.2, u1, -6.4, -6.1, 0, 1.5, pl, { c: wt });
    }
  });

  /* ---- Vervea: white shop-office blocks with tall dark fins ---- */
  MAP.bld.forEach(([k, h, , f]) => {
    if (k !== 'verv') return; const u = ccw(pairs(f)); let L = Math.floor(rnd() * 16) * 6;
    for (let i = 0; i < u.length; i++) {
      const a = u[i], b = u[(i + 1) % u.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); B.wall('front', a[0], a[1], b[0], b[1], 0, 4.4, L / 96, (L + d) / 96, 0, 1, one); B.wall('verv', a[0], a[1], b[0], b[1], 4.4, h, L / 13.2, (L + d) / 13.2, 0, (h - 4.4) / 9.2, one); L += d; if (d < 5) continue;
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, tx = (b[0] - a[0]) / d, tz = (b[1] - a[1]) / d, nx = tz, nz = -tx; if (solid(mx + nx * 3.4, mz + nz * 3.4)) continue; const an = Math.atan2(tz, tx), m = Math.max(1, Math.round(d / 6.6));
      for (let j = 0; j < m; j++) { const s = (j + .5) * d / m, x = a[0] + tx * s, z = a[1] + tz * s; B.box('plain', x + nx * .2 - tx * d / m * .46, z + nz * .2 - tz * d / m * .46, an, .8, 1.1, 0, 4.4, w); if (j % 2 === 0 || m === 1) { B.box('plain', x + nx * .3 + tx * d / m * .3, z + nz * .3 + tz * d / m * .3, an, 1.1, 1.5, 4, h + 1.3, dk); } B.box('plain', x + nx * .5, z + nz * .5, an, d / m, 1.6, 4.1, 4.5, w); }
      B.box('plain', mx - nx * .2, mz - nz * .2, an, d, .5, h - .6, h + .5, w);
    }
    B.flat('roof', u, h - .5, 10, [.95, .95, .95]);
  });
  { // Vervea Trade & Exhibition Centre
    const F = basis(-41.9, -560.2, 49.6, -12.3), U = 51, V = 73; block(B, F, 0, U, 0, V, 0, 31, ['vtec', 'vtec', 'roof'], { su: 14, sv: 14.4, se: 14 }); block(B, F, 1.5, U - 1.5, 1.5, V - 1.5, 31, 35, ['glas', 'glas', 0], { su: 14, sv: 14, se: 14 }); block(B, F, -1.5, U + 1.5, -1.5, V + 1.5, 35, 39, ['blak', 'blak', 'roof'], { su: 18, sv: 14, se: 18, rc: [.98, .98, .97] }); block(B, F, -1.7, U + 1.7, -1.7, V + 1.7, 34.7, 35.2, pl, { c: [2.2, 1.9, 1.5] });
    for (const u of [0, U]) for (const v of [0, V]) block(B, F, u - 2.4, u + 2.4, v - 2.4, v + 2.4, 0, 35, ['blak', 'blak', 0]);
    face(F, 14, -1.5, 37, 'VTEC', '#26292c', '#ffffff', 13, 3.6, 0, .9); face(F, -1.5, 60, 37, 'VTEC', '#26292c', '#ffffff', 13, 3.6, 3, .9); face(F, U + 1.5, 14, 37, 'VTEC', '#26292c', '#ffffff', 13, 3.6, 1, .9); face(F, 38, V + 1.5, 37, 'VTEC', '#26292c', '#ffffff', 13, 3.6, 2, .9); face(F, -1.5, 30, 37, 'VERVEA TRADE & EXHIBITION CENTRE', '#26292c', '#e8e6e0', 30, 2, 3, .5);
    face(F, 0, 22, 18, 'VERVEA\nHIGH STREET', '#7a2348', '#ffe3ee', 12, 15, 3, .5); const rs = new THREE.Mesh(new THREE.PlaneGeometry(56, 15), new THREE.MeshStandardMaterial({ map: textTex('VERVEA', '#eeeeea', '#2b2e33', 1024, 274, 220), roughness: .9 })), c = F.P(U / 2, V / 2, 38.7); rs.rotation.set(-PI / 2, 0, -F.a - PI / 2 + PI, 'YXZ'); rs.position.set(...c); scene.add(rs);
  }

  /* ---- Aspen sales gallery: copper-framed pavilion and black cube ---- */
  { const F = basis(18.6, -735, 24.1, -7.3), U = 25.2, V = 24.8, C = 11, cu = ['copr', 'copr', 'copr'], q = { su: 8, sv: 12, se: 8 };
    block(B, F, 1.4, U - 1.2, 2.4, V, 0, C - .6, ['glas', 'glas', 0], { su: 9, sv: 9, se: 9 }); block(B, F, -1.6, U + 1.6, -1.4, V + .5, C - 1.7, C, ['copr', 'copr', 'roof'], q);
    for (const u of [-1.6, U - .2]) block(B, F, u, u + 1.8, -1.4, 3, 0, C - 1.6, cu, q); block(B, F, U - .2, U + 1.6, V - 2.4, V + .5, 0, C - 1.6, cu, q); // piers
    block(B, F, .4, 7.4, 1.8, 2.5, 0, C - 1.7, ['fold', 'fold', 0], { su: 3, sv: 12, c: hex('#5b6166') }); block(B, F, 17, 24.8, .6, 1.6, .4, C - 1.8, ['grow', 'grow', 0], { su: 6, sv: 6 }); for (const u of [7.6, 16.6]) block(B, F, u, u + .5, .8, 2.6, 0, C - 1.7, pl, { c: dk });
    block(B, F, 7, 19.6, -7.6, 2, 4.4, 5, pl, { c: dk, rc: dk }); for (const u of [7.6, 18.8]) block(B, F, u, u + .4, -7.2, -6.8, 0, 4.4, pl, { c: dk }); // drop-off canopy
    face(F, 4, 1.5, 6.6, 'AG', '#5b6166', '#17a34a', 5.8, 3.4, 0, .7); face(F, 4, 1.5, 4.2, 'ASPEN GROUP', '#5b6166', '#7be39b', 5.8, 1, 0, .7); face(F, 12.6, -1.6, C - .85, 'ASPEN VISION CITY SALES GALLERY', '#b5683c', '#fff6e8', 19, 1.2, 0, .6); face(F, U + 1.6, 12, C - .85, 'ASPEN SALES GALLERY', '#b5683c', '#fff6e8', 14, 1.1, 1, .6);
    const K = basis(19.7, -703.9, 30.5, -8.5), H = 15.5; block(B, K, 0, 31.6, 0, 13.9, 6.4, H, ['blak', 'blak', 'roof'], { su: 8, sv: 6, se: 8 }); block(B, K, .5, 31.1, .5, 13.4, 0, 6.5, ['glas', 'glas', 0], { su: 7, sv: 13, se: 7 }); for (let u = 0; u <= 31; u += 3.8) block(B, K, u, u + 1.3, .1, 13.8, 0, 6.5, ['blak', 'blak', 0], { su: 8, sv: 6 });
    face(K, 31.6, 7, 11.6, 'AG', '#26292c', '#2fc46b', 7.6, 4.4, 1, .8); face(K, 26, 0, 13.2, 'AG', '#26292c', '#2fc46b', 6, 3.6, 0, .8); face(K, 0, 7, 11.6, 'AG', '#26292c', '#2fc46b', 7.6, 4.4, 3, .8);
    sign('ASPEN VISION CITY', '#2f5a34', '#f7f3e8', -26, 1.5, -757, Math.atan2(-.26, -.96), 26, 2.6, .3);
    const flagG = new THREE.PlaneGeometry(1.1, 4.6), flagM = new THREE.MeshStandardMaterial({ map: textTex('ASPEN', '#17803d', '#ffffff', 64, 256, 26), roughness: .7 });
    for (const [x, z] of [[11, -760], [28, -765.5], [46, -770]]) for (const o of [0, 1.2, 2.4]) { for (const s of [0, PI]) { const p = new THREE.Mesh(flagG, flagM); p.position.set(x + o * 2.2, 4.4, z - o * .6); p.rotation.y = .3 + s; p.castShadow = true; scene.add(p); } B.box('plain', x + o * 2.2 - .6, z - o * .6 + .15, 0, .1, .1, 0, 7, hex('#cfd3d4')); }
  }

  /* ---- Klippa: folded metal hall with the big K, white stair block, covered walk to IKEA ---- */
  { const F = basis(-110, 16.1, 49.9, 14.7), U = 52, V = 78, lime = hex('#a8dc1e'), teal = hex('#0b8f8c');
    block(B, F, 2, U, 3, V, 0, 6.2, ['glas', 'glas', 0], { su: 12, sv: 12, se: 12 }); block(B, F, 0, 34, 0, V, 6, 19, ['fold', 'fold', 'roof'], { su: 16, sv: 26, se: 16 }); block(B, F, 34, U, -2, V, 5, 21, pl, { c: hex('#b9bbbb'), rc: w }); for (let u = 1; u < U; u += 8.3) block(B, F, u, u + .9, .4, 1.3, 0, 6.2, pl, { c: w }); for (let v = 8; v < V; v += 9) block(B, F, .3, 1.2, v, v + .9, 0, 6.2, pl, { c: w });
    const kx = (bg) => tex(canv(1024, 512, (g, W0, H0) => { g.fillStyle = bg ? '#0c8f8d' : '#eef1f0'; g.fillRect(0, 0, W0, H0); const K = (x, y, s, c) => { g.fillStyle = c; g.fillRect(x, y, s * .3, s); g.beginPath(); g.moveTo(x + s * .36, y + s * .44); g.lineTo(x + s * .72, y); g.lineTo(x + s * 1.05, y); g.lineTo(x + s * .36, y + s * .82); g.fill(); g.beginPath(); g.moveTo(x + s * .56, y + s * .52); g.lineTo(x + s * .74, y + s * .32); g.lineTo(x + s * 1.1, y + s); g.lineTo(x + s * .8, y + s); g.fill(); }; if (bg) { K(-40, -30, 580, '#a8dc1e'); K(560, -30, 580, '#d5ee2f'); K(610, 60, 150, '#0b5f66'); g.fillStyle = '#0b5f66'; g.font = '700 74px "Barlow Condensed",sans-serif'; g.fillText('KLIPPA', 590, 300); } else { K(330, 40, 300, '#17b03a'); g.fillStyle = '#2446d8'; g.textAlign = 'center'; g.font = '110px ' + FONT; g.fillText('KLIPPA', 512, 480); } }), true, false);
    const pan = (u, v, y, sw, sh, side, bg) => { const m = face(F, u, v, y, ' ', '#fff', '#fff', sw, sh, side, .4), t = kx(bg); m.material.map = m.material.emissiveMap = t; m.material.color.setScalar(.5); m.material.emissiveIntensity = .22; m.material.needsUpdate = true; }; pan(17, -.1, 12.6, 25, 12, 0, 1); pan(43, -2, 13, 15.5, 10, 0, 0); pan(0, 20, 12.6, 25, 12, 3, 1); pan(17, V, 12.6, 25, 12, 2, 1);
    for (let i = 0; i < 4; i++) { const u = 2 + i * 9, P = F.P; for (const s of [0, 1]) { const A = P(u + s * 4.5, -10, s ? 6.2 : 4.4), b = P(u + s * 4.5 + 4.5, -10, s ? 4.4 : 6.2), c = P(u + s * 4.5 + 4.5, -2, s ? 4.4 : 6.2), D = P(u + s * 4.5, -2, s ? 6.2 : 4.4); B.quad('plain', D, c, b, A, 0, 1, 0, 1, hex('#c5302c')); B.quad('plain', A, b, c, D, 0, 1, 0, 1, w); } block(B, F, u + 8.7, u + 9.1, -9.6, -9.2, 0, 4.4, pl, { c: w }); }
    const wk = [[-18.9, -61.8], [-12.1, -57.6], [-37.4, -16.9], [-46.4, -2.2], [-53.9, 3.3], [-58.2, 8.6], [-69.6, 11.7], [-85.9, 17.1], [-91.4, -4.3], [-88.7, -4.9], [-83.2, 3.6], [-72, 7.4], [-61.7, 4.3], [-53.6, -6.5], [-46.4, -22.3]]; B.prism('plain', wk, 4, 4.4, w, 8, 8, 'plain', w); for (let i = 0; i < 12; i++) { const t = i / 11, x = lerp(-15, -56, t), z = lerp(-59, 3, t); B.box('plain', x, z, .5, .5, .5, 0, 4, hex('#9da2a4')); }
    // IKEA: shopfront glass, flags and the tall road sign
    const I = basis(-59, 27, 50, -82), J2 = basis(-9, -55, 52, 31); for (const [f, L] of [[I, 96], [J2, 60]]) { block(B, f, 20, L - 8, -.5, 1, 1, 6.4, ['glas', 'plain', 0], { su: 14, sv: 11 }); block(B, f, 12, L - 30, -.4, 1, 11.6, 13.2, ['glas', 'plain', 0], { su: 14, sv: 6 }); block(B, f, 14, L - 4, -5, .5, 6.6, 7, pl, { c: hex('#d9dcdd') }); for (let u = 16; u < L - 5; u += 9) block(B, f, u, u + .4, -4.6, -4.2, 0, 6.6, pl, { c: hex('#d9dcdd') }); }
    ['#0b57a8', '#ffd500', '#c5302c', '#0b57a8', '#ffd500', '#c5302c'].forEach((c, i) => { const p = J2.P(6 + i * 5, -13, 0); B.box('plain', p[0], p[2], 0, .16, .16, 0, 10, hex('#d9dcdd')); B.box('plain', p[0] + .75, p[2], 0, 1.4, .06, 4.6, 9.6, hex(c)); });
    B.box('plain', 172, -152, .25, 1.6, 1.6, 0, 30, hex('#c9cdcf')); for (const a of [.25, .25 + PI / 2]) for (const s of [0, PI]) sign('IKEA', '#0b57a8', '#ffd500', 172 + Math.sin(a + s) * 5.2, 32, -152 + Math.cos(a + s) * 5.2, a + s, 10.6, 5, .8);
  }
}

/* ---------- the Vervea high street canopy: arched steel ribs and pale panels, lit from below ---------- */
function highStreet(scene, T, W, B) {
  const C = [[-39.5, -362], [-67, -474], [-87, -558], [-109, -647]], L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const TL = L[L.length - 1], at = s => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / (L[i] - L[i - 1]), dx = C[i][0] - C[i - 1][0], dz = C[i][1] - C[i - 1][1], l = Math.hypot(dx, dz); return [lerp(C[i - 1][0], C[i][0], u), lerp(C[i - 1][1], C[i][1], u), dx / l, dz / l]; };
  const HW = 19, yy = (e, s) => 21 - e * e * 5.4 + Math.sin(s * .075) * 1.1, rail = [], pil = [], stay = [], LED = [];
  const tube = (a, b, r, c) => { const d = new V3(...b).sub(new V3(...a)), g = new THREE.CylinderGeometry(r, r, d.length(), 5, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); rail.push([g, c]); };
  for (const [s0, s1] of [[8, 104], [128, 206], [212, TL - 2]]) {
    const N = Math.round((s1 - s0) / 2), X = 12, P = [], U = [], I = [], p3 = (s, e, dy = 0) => { const [x, z, tx, tz] = at(s), o = e * HW; return [x - tz * o, yy(e, s) + dy, z + tx * o]; };
    for (let i = 0; i <= N; i++) { const s = lerp(s0, s1, i / N); for (let j = 0; j <= X; j++) { P.push(...p3(s, j / X * 2 - 1)); U.push(j / X, s); if (i && j) { const k = i * (X + 1) + j; I.push(k - X - 2, k - X - 1, k - 1, k - X - 1, k, k - 1); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { t: TIME }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t;void main(){float r=smoothstep(.40,.47,abs(fract(u.y/1.5)-.5));float c=smoothstep(.45,.48,abs(fract(u.x*6.)-.5));float w=sin(u.y*.06-t*.9)*.5+.5;vec3 led=mix(vec3(1.,.36,.62),vec3(.35,.75,1.),w);vec3 p=mix(vec3(.50,.60,.70),vec3(.80,.70,.56),u.x);p=mix(p,p*led*1.3,.5);float a=mix(.62,.86,r);gl_FragColor=vec4(mix(p,vec3(.30,.31,.33),c*.8),max(a,c*.85));}` })); m.renderOrder = 3; m.castShadow = true; scene.add(m);
    for (let s = s0; s <= s1 + .1; s += (s1 - s0) / Math.round((s1 - s0) / 8)) for (let j = 0; j < 10; j++) { const a = j / 5 - 1, b = (j + 1) / 5 - 1; tube(p3(s, a, -.1), p3(s, b, -.1), .12, '#e9e8e4'); tube(p3(s, a, -1.3), p3(s, b, -1.3), .08, '#e9e8e4'); tube(p3(s, a, -.1), p3(s, b, -1.3), .05, '#cfcfcb'); }
    for (const e of [-1, -.4, .4, 1]) for (let s = s0; s < s1 - 1; s += 8) tube(p3(s, e, -.15), p3(Math.min(s1, s + 8), e, -.15), .1, '#dcdbd6');
    for (let s = s0 + 1; s <= s1; s += 16) for (const e of [-.66, .66]) { const t = p3(s, e), n = T.near(t[0], t[2]); if (solid(t[0], t[2]) || Math.abs(n.l) < T.w[n.i] + 1.2) continue; tube([t[0], 0, t[2]], [t[0], t[1] - 1.2, t[2]], .24, '#f1f0ec'); tube([t[0], 0, t[2]], [t[0], 1.1, t[2]], .5, '#3a3c40'); for (const d of [-.25, .25]) tube([t[0], t[1] - 5, t[2]], p3(s, e + d, -.9), .09, '#e9e8e4'); }
  }
  const mesh = new THREE.Mesh(mergeG(rail), MAT.plain); mesh.castShadow = true; scene.add(mesh);
  [['#ff6fa3', .16], ['#7fc4ff', .5], ['#ffc27a', .84]].forEach(([c, i]) => { const [x, z] = at(TL * i), l = new THREE.PointLight(new THREE.Color(c), .45, 64, 1.2); l.position.set(x, 12, z); scene.add(l); });
  // flat entrance portal at the north gate
  { const q = T.near(-122, -690), p = T.at(q.i * T.ds), F = basis(p.x, p.z, -p.tz, p.tx); for (const e of [-1, 1]) for (const v of [-1.6, 1.6]) block(B, F, e * (p.w + 2) - .25, e * (p.w + 2) + .25, v - .25, v + .25, 0, 6.4, ['plain', 'plain', 0], { c: hex('#33363b') }); block(B, F, -p.w - 5, p.w + 5, -3.4, 3.4, 6.2, 6.9, ['plain', 'plain', 'plain'], { c: hex('#d8d7d2') }); const t = textTex('VERVEA HIGH STREET', '#2b2e33', '#ffffff', 1024, 120, 92), m = new THREE.Mesh(box(13, 1.5, .3), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .6 })); m.position.set(p.x - p.tx * 3.6, 7.5, p.z - p.tz * 3.6); m.rotation.y = -p.h; scene.add(m); }
}

/* ---------- Central Park water jet: 52 m, the tallest in Malaysia when it opened ---------- */
function waterJet(scene) {
  const G = 9.8, un = { t: TIME, hp: { value: 800 } }, jets = [[JET[0], JET[1], 52, 1]]; for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; jets.push([JET[0] + Math.cos(a) * 9, JET[1] + Math.sin(a) * 9, 6.5, .3]); }
  const P = [], D = [], E = []; jets.forEach(([x, z, h, s], j) => { for (let i = 0; i < (j ? 60 : 2600); i++) { P.push(x, 0, z); D.push(rnd(), rnd() * PI * 2, Math.sqrt(rnd()), h * (.62 + .38 * Math.pow(rnd(), .4))); E.push(s); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('d', new THREE.Float32BufferAttribute(D, 4)); g.setAttribute('e', new THREE.Float32BufferAttribute(E, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: un, vertexShader: `attribute vec4 d;attribute float e;uniform float t,hp;varying float a;void main(){float v=sqrt(${2 * G}*d.w),T=v*${(2 / G).toFixed(4)},q=fract(t/T+d.x)*T,k=q/T;float f=max(0.,k-.42);vec3 p=position;float r=(.25+1.9*k+6.*f*f)*d.z*mix(.35,1.,e);p.x+=cos(d.y)*r+f*f*16.*e;p.z+=sin(d.y)*r+f*f*6.*e;p.y+=v*q-${G / 2}*q*q+.1;a=mix(.42,.10,smoothstep(.0,.75,k))*smoothstep(0.,.02,k);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((.7+2.6*k)*mix(.5,1.,e)*hp/-mv.z,1.,150.);}`, fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.45,1.36,1.26,a*(1.-smoothstep(.1,1.,r)));}' })); m.frustumCulled = false; m.renderOrder = 6; scene.add(m);
  // solid core and drifting veil, turned to face the camera
  const cg = new THREE.PlaneGeometry(1, 1); cg.translate(0, .5, 0); const c = new THREE.Mesh(cg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: TIME, o: { value: new V3(JET[0], .1, JET[1]) } }, vertexShader: 'varying vec2 u;uniform vec3 o;void main(){u=vec2(position.x*2.,position.y);vec3 d=cameraPosition-o;d.y=0.;d=normalize(d);vec3 r=vec3(d.z,0.,-d.x);gl_Position=projectionMatrix*viewMatrix*vec4(o+r*position.x*30.+vec3(0.,position.y*56.,0.),1.);}', fragmentShader: `varying vec2 u;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float x=u.x*15.,y=u.y*56.;float w=.9+y*.045+smoothstep(26.,52.,y)*1.8,tip=1.-smoothstep(44.,54.,y+n(vec2(t*3.,x))*5.);float s=.62+.55*n(vec2(x*2.2,y*.5-t*14.))*n(vec2(x*.8+4.,y*.22-t*9.))*1.6;float core=(1.-smoothstep(w*.35,w,abs(x)))*tip*s;float vx=x-(52.-y)*.10;float vl=(1.-smoothstep(0.,2.+(52.-y)*.10,abs(vx)))*smoothstep(0.,6.,y)*(1.-smoothstep(38.,51.,y))*(.35+.65*n(vec2(x*.7,y*.18+t*2.4)))*.30;float a=clamp(core*1.25+vl*1.5,0.,.97);gl_FragColor=vec4(mix(vec3(.72,.84,.95),vec3(2.1,1.98,1.8),clamp(core*1.2,0.,1.)),a);}` })); c.frustumCulled = false; c.renderOrder = 5; scene.add(c);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: TIME }, vertexShader: 'varying vec2 u;void main(){u=(uv-.5)*60.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;void main(){float r=length(u);float k=sin(r*2.1-t*5.)*.5+.5;float a=(1.-smoothstep(1.,9.,r))*.75+k*.22*(1.-smoothstep(6.,29.,r));gl_FragColor=vec4(1.2,1.2,1.15,a);}' })); f.rotation.x = -PI / 2; f.position.set(JET[0], .05, JET[1]); f.renderOrder = -24; scene.add(f);
  return un;
}
