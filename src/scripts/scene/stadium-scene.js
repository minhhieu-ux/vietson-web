// Section 6 WebGL scene (Three.js): a long-span stadium steel frame erects itself as the section is scrolled.
//
//   footings → columns rise → floor grid and perimeter ring beams drop in → facade girts → the roof's arched ribs
//   drop in one after another along the length, purlins and bracing following, the arched tower at the left end and
//   the ribs closing the rounded ends → the last arch (the far end) seats and glows green, then fades back to steel.
//   Meanwhile the camera swings from low and close at the left end to the 3/4 overview of the finished frame: the
//   angle of the photo of the finished building (STADIUM.photo), which then fades in over the frame (steel → the real
//   building).
//
// Same look as the hero (config.js: sky, steel, joint colours, the upgraded look: soft image-based light, matte steel,
// a faint ground grid fading into the fog). All geometry generated in code, every member an instance of one of a few
// InstancedMeshes; the build is only instance matrices, rewritten when the scroll moves. Tunables: ./stadium-config.js.
// Own canvas (#scene6, fixed, HeroScene.astro): shown while section 6 (or section 5's see-through step above it) is on
// screen, rendering only then and only when something moved.
import * as THREE from 'three';
import { gsap, ScrollTrigger } from '../gsap-setup.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SCENE } from './config.js';
import { STADIUM as ST } from './stadium-config.js';

const MAX_PIXELS = 3840 * 2160;
const pixelRatio = () => Math.min(devicePixelRatio, 1.5, Math.sqrt(MAX_PIXELS / Math.max(1, innerWidth * innerHeight))); // as the hero's
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (x) => x * x * (3 - 2 * x);

/**
 * @param {{ canvas: HTMLCanvasElement, section: HTMLElement, shade?: HTMLElement | null, photo?: HTMLImageElement | null, onProgress?: (p: number) => void }} els
 *   section: .s6-scene (its scroll drives the build); shade: the black layer over the canvas (shown with it);
 *   photo: the finished building, over the canvas, faded in at the end (its box and the last pose's field of view kept
 *   in step here, so the frame and the photo line up on any screen);
 *   onProgress: the speed-limited progress, every frame it moves (section6.js: the figures follow the same)
 */
export function initStadiumScene({ canvas, section, shade = null, photo = null, onProgress = null }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = SCENE.colors, LK = SCENE.look, LT = SCENE.light;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch (err) { console.warn('[stadium-scene] WebGL unavailable.', err); canvas.style.display = 'none'; return null; }
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // updated only when members move
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.sky);
  scene.fog = new THREE.Fog(C.sky, ST.fog.near, ST.fog.far);
  const camera = new THREE.PerspectiveCamera(ST.camera.fov, 1, 1, 900);

  // ---------- light: the hero's upgraded look ----------
  const hemi = new THREE.HemisphereLight(LT.hemiSky, LT.hemiGround, LK.enabled ? LK.hemiIntensity : LT.hemiIntensity); scene.add(hemi);
  const sun = new THREE.DirectionalLight(LT.sun, LK.enabled ? LK.sunIntensity : LT.sunIntensity);
  sun.position.set(-90, 150, -100); sun.target.position.set(6, 0, 0); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(LT.shadowMapSize, LT.shadowMapSize);
  Object.assign(sun.shadow.camera, { left: -105, right: 105, top: 105, bottom: -105, near: 10, far: 420 }); sun.shadow.bias = LT.shadowBias;
  if (LK.enabled) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }
  const env = LK.enabled ? LK.environmentIntensity : 0;
  const matOf = (color, m) => { const x = new THREE.MeshStandardMaterial({ color, ...m }); x.envMapIntensity = env; return x; };
  const steelLook = LK.enabled ? LK.steel : SCENE.materials.steel;
  const steel = matOf(C.steel, steelLook);
  const joint = matOf(C.joint, steelLook);   // bracing, girts: the hero's lighter joint colour
  const concrete = matOf(C.plinth, LK.enabled ? LK.plinth : SCENE.materials.plinth);
  const lastM = steel.clone();
  const STEEL = new THREE.Color(C.steel), ACC = new THREE.Color(C.lastBeamAccent);

  if (LK.enabled && LK.grid.enabled) { // faint ground grid, as the hero's
    const G = LK.grid, grid = new THREE.GridHelper(G.size, G.divisions, G.color, G.color);
    grid.material.transparent = true; grid.material.opacity = G.opacity; grid.material.depthWrite = false;
    grid.position.y = -0.02; scene.add(grid);
  }

  // ---------- geometry: I-sections (unit length along z), unit boxes ----------
  function iShape(h, b, tw, tf) {
    const s = new THREE.Shape(), x = b / 2, y = h / 2, w = tw / 2;
    s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, -y + tf); s.lineTo(w, -y + tf); s.lineTo(w, y - tf); s.lineTo(x, y - tf);
    s.lineTo(x, y); s.lineTo(-x, y); s.lineTo(-x, y - tf); s.lineTo(-w, y - tf); s.lineTo(-w, -y + tf); s.lineTo(-x, -y + tf); s.closePath(); return s;
  }
  const iUnit = (h, b, tw, tf) => { const g = new THREE.ExtrudeGeometry(iShape(h, b, tw, tf), { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; };
  const colG = iUnit(1.2, 0.8, 0.08, 0.12); colG.rotateX(-Math.PI / 2); colG.translate(0, 0.5, 0); // 0 → 1 up
  const ribG = iUnit(1.1, 0.55, 0.07, 0.1);    // arches, hips, tower
  const ringG = iUnit(1.0, 0.55, 0.07, 0.1);   // ring + floor beams
  const edgeG = iUnit(1.5, 0.9, 0.09, 0.14);   // the top edge ring
  const purG = iUnit(0.5, 0.3, 0.05, 0.06);    // purlins
  const boxG = new THREE.BoxGeometry(1, 1, 1);
  const padG = new THREE.BoxGeometry(1, 1, 1); padG.translate(0, 0.5, 0);

  // ---------- members: each group one InstancedMesh; an item = rest matrix + build time + how it comes in ----------
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const groups = [];
  const group = (geom, mat, { shadow = true } = {}) => { const g = { geom, mat, items: [], shadow }; groups.push(g); return g; };
  const gPad = group(padG, concrete), gCol = group(colG, steel), gRing = group(ringG, steel), gEdge = group(edgeG, steel);
  const gRib = group(ribG, steel), gPur = group(purG, steel), gRod = group(boxG, joint, { shadow: false }), gLast = group(ribG, lastM);
  const _o = new THREE.Object3D();
  // a member between A and B (geometry along z, cross-section scaled by t for boxes)
  function span(g, A, B, t0, t = 1) {
    _o.position.copy(A).add(B).multiplyScalar(0.5); _o.up.set(0, 1, 0);
    if (Math.abs(B.x - A.x) < 1e-6 && Math.abs(B.z - A.z) < 1e-6) _o.up.set(1, 0, 0);
    _o.lookAt(B); _o.scale.set(t, t, A.distanceTo(B)); _o.updateMatrix();
    g.items.push({ m: _o.matrix.clone(), t0, how: 'drop' });
  }
  function pad(p, rotY, t0) {
    _o.position.copy(p); _o.rotation.set(0, rotY, 0); _o.scale.set(ST.pad.size, ST.pad.height, ST.pad.size); _o.updateMatrix();
    gPad.items.push({ m: _o.matrix.clone(), t0, how: 'pop' });
  }
  function column(p, h, rotY, t0) { // a column on its footing (the footing a beat earlier)
    _o.position.copy(p); _o.rotation.set(0, rotY, 0); _o.scale.set(1, h, 1); _o.up.set(0, 1, 0); _o.updateMatrix();
    gCol.items.push({ m: _o.matrix.clone(), t0, how: 'grow' });
    pad(p, rotY, t0 - 0.03);
  }

  // plan: a D: the left end straight (rounded corners), the right end a half circle; the perimeter resampled at an
  // even column spacing. +z is the front (the vault comes down to it), −z the back (the stand)
  const P = ST.plan, LV = ST.levels, TOP = LV.top, b = P.halfWidth, xL = P.left, xr = xL + P.length - b, rc = P.corner;
  const raw = [];
  const line = (x0, z0, x1, z1) => { for (let i = 0; i < 200; i++) raw.push([x0 + (x1 - x0) * i / 200, z0 + (z1 - z0) * i / 200]); };
  const arc = (cx, cz, r, f0, f1) => { for (let i = 0; i < 200; i++) { const f = f0 + (f1 - f0) * i / 200; raw.push([cx + r * Math.cos(f), cz + r * Math.sin(f)]); } };
  const HP = Math.PI / 2;
  line(xL + rc, -b, xr, -b); arc(xr, 0, b, -HP, HP); line(xr, b, xL + rc, b);
  arc(xL + rc, b - rc, rc, HP, 2 * HP); line(xL, b - rc, xL, -b + rc); arc(xL + rc, -b + rc, rc, 2 * HP, 3 * HP); raw.push(raw[0]);
  const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const NP = Math.round(cum[cum.length - 1] / P.columnSpacing), per = [];
  for (let k = 0, j = 1; k < NP; k++) {
    const d = (k / NP) * cum[cum.length - 1]; while (cum[j] < d) j++;
    const f = (d - cum[j - 1]) / (cum[j] - cum[j - 1]);
    const x = raw[j - 1][0] + (raw[j][0] - raw[j - 1][0]) * f, z = raw[j - 1][1] + (raw[j][1] - raw[j - 1][1]) * f;
    const tx = raw[j][0] - raw[j - 1][0], tz = raw[j][1] - raw[j - 1][1], tl = Math.hypot(tx, tz) || 1;
    per.push({ x, z, ang: Math.atan2(tx, tz), nx: tz / tl, nz: -tx / tl }); // n: a normal, made outward below
  }
  // make the normals point outward whatever the loop's direction
  if (per[0].nz > 0) per.forEach((p) => { p.nx = -p.nx; p.nz = -p.nz; });
  // build time along the length (left → right) inside a group's window
  const xMin = xL - 10, xMax = xL + P.length;
  const at = (win, x, jitter = 0) => win[0] + (win[1] - win[0]) * clamp((x - xMin) / (xMax - xMin)) + jitter;
  const W = ST.build;

  // perimeter: tall columns (open at the ground, as pilotis) to the edge ring; ring beams at each floor, the heavy
  // edge ring on top; facade girts between the floors and a mullion in every bay above the first floor
  per.forEach((p, i) => {
    column(V(p.x, 0, p.z), TOP, p.ang, at(W.columns, p.x));
    const q = per[(i + 1) % NP], mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2;
    LV.floors.forEach((y, k) => span(gRing, V(p.x, y, p.z), V(q.x, y, q.z), at(k ? W.rings : W.floor, mx, k * 0.01)));
    span(gEdge, V(p.x, TOP, p.z), V(q.x, TOP, q.z), at(W.rings, mx, 0.03));
    for (let k = 0; k < LV.floors.length; k++) {
      const y = ((LV.floors[k] + (LV.floors[k + 1] ?? TOP)) / 2);
      span(gRod, V(p.x, y, p.z), V(q.x, y, q.z), at(W.facade, mx), 0.2);
    }
    span(gRod, V(mx, LV.floors[0] + 0.5, mz), V(mx, TOP - 0.8, mz), at(W.facade, mx, 0.01), 0.22);
  });

  // interior floor: a column grid inside the plan carrying a beam grid at the first floor
  const IN = ST.interior, bi = b - IN.inset;
  const inside = (x, z) => x > xL + IN.inset && Math.abs(z) < bi && (x <= xr || (x - xr) ** 2 + z ** 2 < bi * bi);
  for (let x = xL + IN.inset; x <= xr + bi; x += IN.step) for (let z = -Math.floor(bi / IN.step) * IN.step; z <= bi; z += IN.step) {
    if (!inside(x, z)) continue;
    column(V(x, 0, z), LV.floors[0], 0, at(W.columns, x, 0.01));
    if (inside(x + IN.step, z)) span(gRing, V(x, LV.floors[0], z), V(x + IN.step, LV.floors[0], z), at(W.floor, x + IN.step / 2));
    if (inside(x, z + IN.step)) span(gRing, V(x, LV.floors[0], z), V(x, LV.floors[0], z + IN.step), at(W.floor, x, 0.005));
  }

  // the stand: a horseshoe roof along the back and round the right end, wide at the back, narrowing to the front.
  // Its outer edge rises toward the back (the back wall, trussed), its inner edge a little over the edge ring;
  // rafters from inner to outer edge, a purlin halfway, the outer and inner edge beams; under the back's raised
  // edge, truss posts and diagonals down to the edge ring
  const SD = ST.stand;
  const standW = (p) => { // its width at this perimeter point (0: none): back → the right end → the front strip
    if (p.x < SD.from) return 0;
    if (p.x <= xr) return p.z < 0 ? SD.width : SD.front;
    const f = Math.atan2(p.z, p.x - xr);                           // −90° back … +90° front
    return f < 0 ? SD.end + (SD.width - SD.end) * smooth(clamp(-f / HP)) : SD.front + (SD.end - SD.front) * smooth(clamp(1 - f / HP));
  };
  const standRise = (p) => { const f = p.x <= xr ? -HP : Math.atan2(p.z, p.x - xr); return SD.rise * smooth(clamp((HP - f) / (2 * HP))); };
  const sp = per.map((p) => {
    const w = standW(p); if (!w) return null;
    return { o: V(p.x, TOP + standRise(p), p.z), i: V(p.x - p.nx * w, TOP + SD.innerY, p.z - p.nz * w), e: V(p.x, TOP, p.z), w, x: p.x };
  });
  // build order along the stand: back left → round the right end
  const standT = (k) => W.stand[0] + (W.stand[1] - W.stand[0]) * (k / NP);
  let sk = 0;
  sp.forEach((s1, i) => {
    if (!s1) return;
    const t0 = standT(sk++);
    span(gRib, s1.i, s1.o, t0);
    if (s1.o.y - s1.e.y > 1.5) { span(gPur, s1.e, s1.o, t0 + 0.004); }
    const s2 = sp[(i + 1) % NP]; if (!s2) return;
    span(gEdge, s1.o, s2.o, t0 + 0.008); span(gRing, s1.i, s2.i, t0 + 0.008);
    span(gPur, s1.i.clone().lerp(s1.o, 0.5), s2.i.clone().lerp(s2.o, 0.5), t0 + 0.01);
    if (s1.o.y - s1.e.y > 3) span(gRod, s1.e, s2.o, t0 + 0.012, 0.18); // the back wall's truss diagonals
  });

  // the vault: arches across the width, from the front edge (just inside the edge ring) up to a crown nearer the
  // back and down onto the stand's inner edge; purlins between neighbouring arches, X bracing in alternate bays.
  // The last arch (at the start of the right end) its own green mesh
  const R = ST.vault, S = R.segments, arches = [];
  const zF = b - SD.front - R.front, zB = -b + SD.width, c = R.crownAt;
  const shape = (u) => (u < c ? 1 - ((c - u) / c) ** 2 : 1 - ((u - c) / (1 - c)) ** 2);
  for (let x = R.from; x <= xr + 1e-6; x += R.step) {
    arches.push({ x, nodes: Array.from({ length: S + 1 }, (_, j) => { const u = j / S; return V(x, TOP + SD.innerY * u + (R.crown - TOP) * shape(u), zF + (zB - zF) * u); }) });
  }
  const lastI = arches.length - 1, archT = (i) => (i === lastI ? W.green[0] - W.dur : W.arches[0] + (W.arches[1] - W.arches[0]) * (i / (lastI - 1)));
  arches.forEach((A, i) => {
    for (let j = 0; j < S; j++) span(i === lastI ? gLast : gRib, A.nodes[j], A.nodes[j + 1], archT(i));
    if (!i) return;
    const Pa = arches[i - 1], tp = archT(i) + 0.012;
    for (let j = 1; j < S; j++) span(gPur, Pa.nodes[j], A.nodes[j], tp);
    if (i % 2) for (const j of [1, Math.round(S * c) - 1, S - 2]) {
      span(gRod, Pa.nodes[j], A.nodes[j + 1], tp + 0.006, 0.16); span(gRod, Pa.nodes[j + 1], A.nodes[j], tp + 0.006, 0.16);
    }
  });
  // the right end: ribs from the last arch's crown fanning down to the stand's inner edge round the half circle
  {
    const A = arches[lastI], top = A.nodes[Math.round(S * c)];
    sp.forEach((s1, i) => {
      if (!s1 || per[i].x <= xr + 1) return;
      const end = s1.i, pts = Array.from({ length: 7 }, (_, k) => { const u = k / 6; return V(top.x + (end.x - top.x) * u, end.y + (top.y - end.y) * (1 - u * u), top.z + (end.z - top.z) * u); });
      for (let k = 0; k < 6; k++) span(gRib, pts[k], pts[k + 1], W.green[0] + 0.01); // once the last arch has seated
    });
  }

  // the terraces round the left end: a half ring of columns carrying a beam at each terrace level, tied back to the
  // left end's columns
  {
    const TR = ST.terrace, cx = xL + TR.dx, n2 = Math.round((Math.PI * TR.radius) / P.columnSpacing);
    const pts = Array.from({ length: n2 + 1 }, (_, k) => { const f = HP + (Math.PI * k) / n2; return V(cx + TR.radius * Math.cos(f), 0, TR.radius * Math.sin(f)); });
    pts.forEach((p, k) => {
      column(p, TR.levels[TR.levels.length - 1], Math.PI * k / n2, at(W.columns, p.x));
      const q = pts[k + 1];
      TR.levels.forEach((y, l) => {
        if (q) span(gRing, V(p.x, y, p.z), V(q.x, y, q.z), at(l ? W.rings : W.floor, p.x, 0.01 * k / n2));
        if (k % 2 === 0) span(gPur, V(p.x, y, p.z), V(Math.max(p.x, xL), y, p.z * 0.6), at(W.floor, p.x, 0.02));
      });
    });
  }

  // the towers at the left end: pointed (gothic) arches standing in the z-y plane, each a few deep along x, tied by
  // bars at every node, crossed in alternate panels, rungs across, short outriggers toward the vault
  const gothic = (x, zc, s, h, n2) => { // 2·n2 + 1 nodes, foot to foot: two circular arcs meeting at the apex
    const Rg = (h * h + s * s) / (2 * s), fa = Math.acos((Rg - s) / Rg), pts = [];
    for (let j = 0; j <= n2; j++) { const f = (fa * j) / n2; pts.push(V(x, Rg * Math.sin(f), zc + s - Rg + Rg * Math.cos(f))); }
    return pts.concat(pts.slice(0, -1).reverse().map((q) => V(x, q.y, 2 * zc - q.z)));
  };
  ST.towers.forEach((T, ti) => {
    const layers = Array.from({ length: T.layers }, (_, l) => gothic(T.x - (T.depth * l) / (T.layers - 1), T.zc, T.span, T.height, T.nodes));
    layers.forEach((nodes, l) => {
      const t0 = W.towers[0] + (W.towers[1] - W.towers[0]) * ((ti * T.layers + l) / (ST.towers.length * T.layers));
      for (let j = 0; j < nodes.length - 1; j++) span(gRib, nodes[j], nodes[j + 1], t0);
      pad(V(nodes[0].x, 0, nodes[0].z), 0, at(W.pads, nodes[0].x)); pad(V(nodes[nodes.length - 1].x, 0, nodes[nodes.length - 1].z), 0, at(W.pads, nodes[0].x));
      for (let j = 2; j < T.nodes; j += 2) span(gPur, nodes[j], nodes[nodes.length - 1 - j], t0 + 0.01); // rungs
      if (!l) { for (let j = 1; j < nodes.length - 1; j++) span(gRod, nodes[j], nodes[j].clone().add(V(4, 0, 0)), t0 + 0.02, 0.14); return; } // outriggers
      const Pl = layers[l - 1];
      for (let j = 1; j < nodes.length - 1; j++) {
        span(gPur, Pl[j], nodes[j], t0 + 0.012);
        if (j % 2) span(gRod, Pl[j], nodes[j + 1], t0 + 0.018, 0.14);
      }
    });
  });

  // instanced meshes
  for (const g of groups) {
    const im = new THREE.InstancedMesh(g.geom, g.mat, g.items.length);
    im.castShadow = g.shadow; im.receiveShadow = true; im.frustumCulled = false;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    g.im = im; scene.add(im);
  }

  // ---------- the build at progress p ----------
  const _m = new THREE.Matrix4(), _s = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  let builtAt = -1;
  function build(p) {
    if (Math.abs(p - builtAt) < 1e-5) return false;
    builtAt = p;
    for (const g of groups) {
      g.items.forEach((it, i) => {
        const k = clamp((p - it.t0) / W.dur);
        if (k <= 0) { g.im.setMatrixAt(i, ZERO); return; }
        if (k >= 1) { g.im.setMatrixAt(i, it.m); return; }
        const e = 1 - (1 - k) ** 3; // power3.out
        if (it.how === 'drop') _m.makeTranslation(0, W.drop * (1 - e), 0).multiply(it.m);
        else if (it.how === 'grow') _m.copy(it.m).multiply(_s.makeScale(1, e, 1));
        else _m.copy(it.m).multiply(_s.makeScale(e, e, e));
        g.im.setMatrixAt(i, _m);
      });
      g.im.instanceMatrix.needsUpdate = true;
    }
    // the last arch: green as it seats, back to steel after
    const [gs, fs, fe] = W.green, gk = p < gs - W.dur ? 0 : p < gs ? smooth(clamp((p - (gs - W.dur)) / W.dur)) : 1 - smooth(clamp((p - fs) / (fe - fs)));
    lastM.color.copy(STEEL).lerp(ACC, gk);
    lastM.emissive.copy(ACC).multiplyScalar(SCENE.materials.lastBeamGlow * gk);
    renderer.shadowMap.needsUpdate = true;
    return true;
  }

  // ---------- camera ----------
  const CM = ST.camera, tgt = V();
  const view = { r: 0, fov: CM.fov, photoFov: CM.fov }; // r: px given to the rail on the right (the composition centres
  // in the main viewport); fov: the shots' own; photoFov: the photo pose's, so that the frame matches the photo as
  // object-fit: cover lays it out in the main viewport (its height ≥ the screen's)
  const PH = ST.photo, PHA = PH.width / PH.height;
  const railW = () => document.getElementById('rail')?.offsetWidth || 0;
  function resize() {
    renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight, false);
    view.r = railW();
    const w = innerWidth, h = innerHeight, vw = Math.max(1, w - view.r);
    camera.aspect = vw / h; view.fov = w < CM.mobileBreakpoint ? CM.fovMobile : CM.fov;
    const imgH = Math.max(h, vw / PHA), d2r = Math.PI / 180;
    view.photoFov = 2 * Math.atan(Math.tan((PH.fov / 2) * d2r) * (h / imgH)) / d2r;
    if (photo) photo.style.width = `${vw}px`;
    if (view.r > 0) camera.setViewOffset(vw, h, 0, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix(); dirty = true;
  }
  const fit = () => CM.fitRadius * Math.max(1, Math.pow((16 / 9) / camera.aspect, 0.85));
  let mx = 0, my = 0, ox = 0, oy = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  const _c = new THREE.Vector3();
  // the camera at p: shot i over its stretch (from → to), gliding into shot i + 1 over the stretch's last `blend`
  const SH = CM.shots, NS = SH.length, _ta = new THREE.Vector3(), _tb = new THREE.Vector3();
  const mixPose = (A, B, k) => ({ az: A.az + (B.az - A.az) * k, el: A.el + (B.el - A.el) * k, r: A.r + (B.r - A.r) * k,
    t: _ta.set(...A.target).lerp(_tb.set(...B.target), k).clone(), ph: (A.photo ? 1 - k : 0) + (B.photo ? k : 0) });
  function poseAt(p) {
    const x = clamp(p) * NS, i = Math.min(NS - 1, Math.floor(x)), u = x - i, S0 = SH[i], next = SH[i + 1];
    if (!next) { const h0 = S0.hold || 0; return mixPose(S0.from, S0.to, smooth(clamp((u - h0) / ((S0.arrive || 1) - h0)))); } // the last: holds, then out
    const hold = 1 - CM.blend;
    if (u < hold) return mixPose(S0.from, S0.to, u / hold);              // the slow drift: linear, steady with the scroll
    return mixPose(S0.to, next.from, smooth((u - hold) / CM.blend));    // the glide to the next shot
  }
  function place(p) {
    const P = poseAt(p), d2r = Math.PI / 180, free = 1 - P.ph; // at the photo pose: the photo's framing, no cursor sway
    const fov = view.fov + (view.photoFov - view.fov) * P.ph;
    if (Math.abs(camera.fov - fov) > 1e-4) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const az = (P.az + ox * CM.orbitDeg * free) * d2r, el = P.el * d2r, r = P.r * CM.fitRadius * (fit() / CM.fitRadius) ** free;
    tgt.copy(P.t);
    _c.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)).multiplyScalar(r).add(tgt);
    _c.y += -oy * CM.lift * free;
    camera.position.copy(_c); camera.lookAt(tgt);
  }

  // ---------- scroll + render ----------
  const H = () => Math.round(innerHeight * ST.height);
  const size = () => { section.style.height = `${H()}px`; };
  size(); ScrollTrigger.addEventListener('refreshInit', size);
  const stepPx = () => 111 * Math.max(1, innerWidth / 1920); // section 5's see-through step (--step-h) above it
  let on = false, dirty = true, pT = reduce ? 1 : 0, pS = pT;
  ScrollTrigger.create({ // shown from when section 5's step comes on screen
    trigger: section, start: () => `top bottom+=${stepPx()}`, end: 'bottom top', invalidateOnRefresh: true, refreshPriority: -1,
    onToggle: (self) => {
      on = self.isActive; canvas.style.visibility = on ? 'visible' : 'hidden';
      for (const el of [shade, photo]) if (el) el.style.visibility = canvas.style.visibility;
      dirty = true;
    },
  });
  if (!reduce) ScrollTrigger.create({ // the build: from the section's top at the screen's top to its end
    trigger: section, start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true, refreshPriority: -1,
    onUpdate: (self) => { pT = self.progress; }, onRefresh: (self) => { pT = self.progress; },
  });
  addEventListener('resize', resize); resize();
  canvas.style.visibility = 'hidden';
  if (shade) { shade.style.visibility = 'hidden'; shade.style.background = `rgba(0, 0, 0, ${ST.shade})`; }
  if (photo) photo.style.visibility = 'hidden';
  let photoOp = -1;
  const showPhoto = (p) => { // the photo over the frame: in over PH.fade
    const o = smooth(clamp((p - PH.fade[0]) / (PH.fade[1] - PH.fade[0])));
    if (!photo || Math.abs(o - photoOp) < 1e-4) return;
    photoOp = o; photo.style.opacity = o.toFixed(4);
    if (shade) shade.style.background = `rgba(0, 0, 0, ${(ST.shade + (PH.shade - ST.shade) * o).toFixed(4)})`;
  };

  let last = performance.now();
  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!on) return;
    const f = (a0) => 1 - Math.pow(1 - a0, dt * 60);
    const pPrev = pS;
    if (reduce) pS = pT;
    else { // eased after the scroll, but never faster than maxRate (a fast scroll still plays every step)
      const step = (pT - pS) * f(ST.followSmoothing), cap = ST.maxRate * dt;
      pS += Math.max(-cap, Math.min(cap, step));
    }
    if (Math.abs(pT - pS) < 1e-5) pS = pT;
    if (!reduce && (pS !== pPrev || dirty)) onProgress?.(pS); // reduced motion: the figures follow the scroll themselves
    const nox = ox + (mx - ox) * f(CM.smoothing), noy = oy + (my - oy) * f(CM.smoothing);
    const moved = Math.abs(nox - ox) + Math.abs(noy - oy) > 1e-5; ox = nox; oy = noy;
    showPhoto(pS);
    const changed = build(pS);
    if (!changed && !moved && !dirty) return;
    dirty = false;
    place(pS);
    renderer.render(scene, camera);
  });
  if (import.meta.env.DEV) window.__s6 = { scene, camera, groups, renderer, st: () => ({ on, pT, pS, builtAt }) }; // probes
  return { build, canvas };
}
