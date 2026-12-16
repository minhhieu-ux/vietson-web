// Hero WebGL scene (Three.js) — "topping out": a tower crane sets the last steel beam that completes the frame.
//
// Timeline
//   preloader (INTRO s): columns rise, girders drop in level by level, camera eases from overview to the hero view;
//                        scrolling is locked meanwhile.
//   scroll 0 → 55% of .track : crane swings to the building and seats the last girder (turns green #59B956).
//   57 → 77%  : hook lets go, green fades back to steel, crane swings home (60 → 80%).
//   58 → 83%  : camera moves evenly to a frontal elevation that fits the screen; crane fades out.
//   section 2 : the building moves up and shrinks while section 2 rises; home.js hides the canvas once the steps cover it.
//   section 4 : the canvas is the background again and the preloader replays, driven by the scroll instead of the
//               clock (setReplay(t), section4.js): empty site → frame assembled → crane sets the girder and swings
//               back to rest with the last beam on the hook (= the hero at rest).
//
// Look: single sky colour #02172A, steel #4f7298 under a soft key light, building on a plinth. Background, not focus.
//
// All tunable values (colours, sizes, timings, scroll marks, camera) live in ./config.js.
// The scroll marks above are config.scroll defaults. Full walkthrough: docs/hero-3d.md.
// Returns { capture, stills } for the asset export panel (open the page with ?export), setReplay for section 4
// and REPLAY_END (virtual preloader time at which the crane is back at rest).
import * as THREE from 'three';
import { gsap, ScrollTrigger, lockScroll, prefersReducedMotion } from '../gsap-setup.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SCENE } from './config.js';

const { colors: C, light: L, materials: MT, building: B, crane: K, intro: IN, scroll: S, camera: CAM, mouse: MS } = SCENE;
const LK_ = SCENE.look; // look upgrade settings (see config.look)

/**
 * @param {{ canvas: HTMLCanvasElement, track: HTMLElement, section2: HTMLElement, outro?: HTMLElement | null }} els
 *   outro: section 6, where the scene shows again (SCENE.outro)
 */
// perf: the canvas renders at the screen's own pixel density (sharp on retina, also when the page is zoomed: the CSS
// viewport shrinks as the density grows, so the physical pixels stay the same), up to a pixel budget (a 4K screen);
// past it the density drops so the canvas holds MAX_PIXELS. Re-read on every resize (zoom changes devicePixelRatio)
const MAX_PIXELS = 3840 * 2160;
// DPR at most 1.5 (retina at 2 costs 1.8× the pixels for little visible gain on a moving scene: smoothness first)
const pixelRatio = () => Math.min(devicePixelRatio, 1.5, Math.sqrt(MAX_PIXELS / Math.max(1, innerWidth * innerHeight)));

export function initHeroScene({ canvas, track, section2, outro: outroEl = null }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  // ?export: keep the drawing buffer so frames can be saved as PNG (asset export panel)
  const exportMode = __VS_EXPORT__ && new URLSearchParams(location.search).has('export'); // never in production
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: exportMode }); }
  catch (err) { console.warn('[hero-scene] WebGL unavailable, showing the static background instead.', err); canvas.style.display = 'none'; window.__vsContentIn = true; document.dispatchEvent(new Event('vs:content-in')); return; }
  renderer.setPixelRatio(pixelRatio());
  // no "Save image as…" / drag-out of the canvas
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('dragstart', (e) => e.preventDefault());
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // perf: sun + building are static; frame() asks for an update only when the crane/beam moves

  const scene = new THREE.Scene();
  const HORIZON = new THREE.Color(C.sky);
  scene.background = (() => { const c = document.createElement('canvas'); c.width = 2; c.height = 512; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, C.sky); gr.addColorStop(1, C.sky);
    g.fillStyle = gr; g.fillRect(0, 0, 2, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  scene.fog = new THREE.Fog(HORIZON, SCENE.fog.near, SCENE.fog.far);
  const camera = new THREE.PerspectiveCamera(CAM.fov, 1, 1, 600);

  // ---------- light ----------
  const hemi = new THREE.HemisphereLight(L.hemiSky, L.hemiGround, L.hemiIntensity); scene.add(hemi);
  const sun = new THREE.DirectionalLight(L.sun, L.sunIntensity); // soft key light + member-on-member shadows, as in the reference
  sun.position.set(...L.sunPosition); sun.target.position.set(...L.sunTarget); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(L.shadowMapSize, L.shadowMapSize);
  Object.assign(sun.shadow.camera, { left: -L.shadowExtent, right: L.shadowExtent, top: L.shadowExtent, bottom: -L.shadowExtent, near: 10, far: 360 }); sun.shadow.bias = L.shadowBias;

  // ---------- look upgrade: image-based light, ground grid, vignette ----------
  if (LK_.enabled) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }
  const vignette = document.getElementById('scene-vignette');
  if (vignette) vignette.hidden = !(LK_.enabled && LK_.vignette);

  // ---------- materials ----------

  const steel = new THREE.MeshStandardMaterial({ color: C.steel, ...MT.steel });
  const craneM = new THREE.MeshStandardMaterial({ color: C.crane, ...MT.crane });
  const dark = new THREE.MeshStandardMaterial({ color: C.craneDark, ...MT.craneDark });
  const concrete = new THREE.MeshStandardMaterial({ color: C.craneConcrete, ...MT.craneConcrete });
  const lastM = steel.clone();
  // joints (plates, bolts, nuts): their own lighter colour, as galvanised / painted parts read apart from the frame
  const boltM = new THREE.MeshStandardMaterial({ color: C.joint, ...MT.steel });
  const lastBoltM = boltM.clone(); // the last girder's joints: green with it while it seats
  for (const m of [craneM, dark, concrete]) m.transparent = true;
  const ACC = new THREE.Color(C.lastBeamAccent), STEEL = new THREE.Color(C.steel), JOINT = new THREE.Color(C.joint);

  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  function mesh(geom, mat, parent) { const m = new THREE.Mesh(geom, mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
  function iShape(h, b, tw, tf) {
    const s = new THREE.Shape(); const x = b / 2, y = h / 2, w = tw / 2;
    s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, -y + tf); s.lineTo(w, -y + tf); s.lineTo(w, y - tf); s.lineTo(x, y - tf);
    s.lineTo(x, y); s.lineTo(-x, y); s.lineTo(-x, y - tf); s.lineTo(-w, y - tf); s.lineTo(-w, -y + tf); s.lineTo(-x, -y + tf); s.closePath(); return s;
  }
  function iAlongZ(L, h, b, tw, tf) { const g = new THREE.ExtrudeGeometry(iShape(h, b, tw, tf), { depth: L, bevelEnabled: false }); g.translate(0, 0, -L / 2); return g; }

  // instanced members: a unit box stretched between two points
  const unit = new THREE.BoxGeometry(1, 1, 1);
  function lattice(list, mat, parent) {
    const im = new THREE.InstancedMesh(unit, mat, list.length); im.castShadow = im.receiveShadow = true;
    const o = new THREE.Object3D();
    list.forEach(([A, B, t], i) => { o.position.copy(A).add(B).multiplyScalar(.5); o.up.set(0, 1, 0); if (Math.abs(B.x - A.x) < 1e-6 && Math.abs(B.z - A.z) < 1e-6) o.up.set(1, 0, 0); o.lookAt(B); o.scale.set(t, t, A.distanceTo(B)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    parent.add(im); return im;
  }

  // ---------- 3-storey shopping-centre frame, just erected: columns + main girders, one last girder missing ----------
  const CX = B.originX, LV = B.storeyHeight, NL = B.girderLevel, CH = LV * NL, SP = B.baySpan, BH = B.girderDepth, COL = B.columnWidth;
  const XS = [CX, CX + SP, CX + 2 * SP, CX + 3 * SP], ZS = B.columnLinesZ;
  const LK = B.lastGirderBay; // the missing roof girder sits on the near face between ZS[LK] and ZS[LK+1]
  const colG = iAlongZ(1, 1.4, .9, .08, .12); colG.rotateX(-Math.PI / 2); colG.translate(0, .5, 0);
  const bzG = iAlongZ(SP - COL, BH, .62, .07, .1);
  const bxG = iAlongZ(SP - COL, BH, .62, .07, .1); bxG.rotateY(Math.PI / 2);
  // stepped massing across the 5 bays: 3 · 4 · 5 · 4 · 3 storeys
  const FL = B.bayStoreys, HMAX = Math.max(...FL) * LV;
  const lineH = i => Math.max(FL[i - 1] || 0, FL[i] || 0); // storeys carried by grid line i
  const cols = [], bz = [], bx = [];
  for (const x of XS) ZS.forEach((z, i) => cols.push([V(x, 0, z), lineH(i)]));
  for (let k = 0; k < FL.length; k++) for (let l = 1; l <= FL[k]; l++) for (const x of XS) {
    if (l === NL && x === CX && k === LK) continue; // the missing last girder (bay 4 roof, near face)
    if (l === NL && x === CX && k === LK - 1) continue; // the near-last girder, set by the crane during the preloader
    bz.push(V(x, l * LV - BH / 2, (ZS[k] + ZS[k + 1]) / 2));
  }
  ZS.forEach((z, i) => { for (let l = 1; l <= lineH(i); l++) {
    const edge = i === 0 || i === ZS.length - 1, roof = l === FL[i - 1] || l === FL[i];
    if (!edge && !roof) continue;
    for (let k = 0; k < XS.length - 1; k++) bx.push(V((XS[k] + XS[k + 1]) / 2, l * LV - BH / 2, z));
  } });
  function placeAll(geom, list) { const im = new THREE.InstancedMesh(geom, steel, list.length); im.castShadow = im.receiveShadow = true; const m = new THREE.Matrix4(); list.forEach((p, i) => im.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z))); scene.add(im); return im; }
  // plinth: one solid base slab under the whole footprint (no ground plane, sky only)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3 * SP + B.plinth.margin, B.plinth.height, 5 * SP + B.plinth.margin), new THREE.MeshStandardMaterial({ color: C.plinth, ...MT.plinth }));
  plinth.position.set(CX + 1.5 * SP, -B.plinth.height / 2, (ZS[0] + ZS[ZS.length - 1]) / 2); plinth.receiveShadow = true; scene.add(plinth);
  let grid = null;
  if (LK_.enabled && LK_.grid.enabled) { // faint ground grid; fog fades it into the sky with distance
    const G = LK_.grid; grid = new THREE.GridHelper(G.size, G.divisions, G.color, G.color);
    grid.material.transparent = true; grid.material.opacity = G.opacity; grid.material.depthWrite = false;
    grid.position.set(plinth.position.x, -B.plinth.height, plinth.position.z); scene.add(grid);
  }
  // ---------- grid streaks (config.look.grid.streaks): now and then a short light runs along a grid line, turning
  // 90° at a crossing (a signal on a drawing / a circuit board); head bright, tail fading. Only with the grid
  // showing, as bright as it is (it fades with the fog), from the moment the preloader's camera reaches the hero view. A new one starts
  // every `every` s, several running at once (up to `max`): each a thin line of N points (vertex alpha), no shadows;
  // while any runs the scene is redrawn without the shadow map (camSig).
  const GS = grid && LK_.grid.streaks?.enabled ? LK_.grid.streaks : null;
  let streakNext = -1;
  const ST_N = 24;
  const stLines = GS ? Array.from({ length: GS.max }, () => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ST_N * 3), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(ST_N * 4), 4)); // rgba: the tail fades out
    const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
    l.frustumCulled = false; l.visible = false; l.renderOrder = 1; l.userData.st = null; scene.add(l); return l;
  }) : [];
  const stCol = GS ? new THREE.Color(GS.color) : null, _sv = new THREE.Vector3(), stRay = new THREE.Raycaster();
  // seen from the camera: in the frame and not behind the building or the crane (a ray, only when one is picked)
  const stIn = (pt) => { _sv.copy(pt).project(camera); return Math.abs(_sv.x) < .9 && Math.abs(_sv.y) < .9 && _sv.z < 1; }; // in the frame
  const stSeen = (pt) => {
    if (!stIn(pt)) return false;
    const d = camera.position.distanceTo(pt);
    stRay.set(camera.position, _sv.copy(pt).sub(camera.position).normalize()); stRay.far = d - .3;
    return !stRay.intersectObjects(scene.children.filter((o) => o !== grid && !stLines.includes(o) && o.visible && (o.isMesh || o.isGroup)), true).length;
  };
  function streakSpawn(tt) {
    const CELL = LK_.grid.size / LK_.grid.divisions, gx = grid.position.x, gz = grid.position.z, gy = grid.position.y + .02;
    const px = plinth.geometry.parameters.width / 2 + 2, pz = plinth.geometry.parameters.depth / 2 + 2;
    const snap = (v, o) => o + Math.round((v - o) / CELL) * CELL, rnd = (a, b) => a + Math.random() * (b - a);
    camera.updateMatrixWorld();
    for (let a = 0; a < 16; a++) { // a crossing near the building, off the plinth, in view (the start: a ray)
      const x = snap(gx + rnd(-GS.reach, GS.reach), gx), z = snap(gz + rnd(-GS.reach, GS.reach), gz);
      if (Math.abs(x - gx) < px && Math.abs(z - gz) < pz) continue;
      if (!stSeen(V(x, gy, z))) continue;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      let d = dirs[Math.floor(Math.random() * 4)];
      const pts = [V(x, gy, z)], turns = Math.round(rnd(GS.turns[0], GS.turns[1]));
      // straight runs with a 90° turn at the crossing each one reaches; each run's end in the frame (a few tries; a run
      // passing behind the building is simply hidden by it)
      for (let k = 0; k <= turns; k++) {
        const e = pts[pts.length - 1];
        for (let tr = 0; tr < 8; tr++) {
          const dd = k === 0 ? d : (Math.random() < .5 ? [d[1], d[0]] : [-d[1], -d[0]]), n = Math.round(rnd(GS.cells[0], GS.cells[1]));
          const q = V(e.x + dd[0] * n * CELL, gy, e.z + dd[1] * n * CELL);
          if (stIn(q)) { pts.push(q); d = dd; break; }
          if (k === 0) d = dirs[Math.floor(Math.random() * 4)];
        }
        if (pts.length === k + 1) break; // no way on: end here
      }
      if (pts.length < 3) continue; // at least one turn
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
      return { pts, cum, len: cum[cum.length - 1], t0: tt, tail: GS.tail * CELL };
    }
    return null;
  }
  const stAt = (st, dist, out) => { // the point at this distance along the path
    let i = 1; while (i < st.cum.length - 1 && st.cum[i] < dist) i++;
    return out.copy(st.pts[i - 1]).lerp(st.pts[i], clamp((dist - st.cum[i - 1]) / (st.cum[i] - st.cum[i - 1])));
  };
  // per frame: on = the scene may start one now; returns the streaks' progress (for the redraw check), -1 when none
  let streakBusy = false; // set per frame by the loop: the scroll / story is moving
  function streakStep(tt, on) {
    if (!GS) return -1;
    const k = grid.visible ? grid.material.opacity / LK_.grid.opacity : 0; // as bright as the grid is
    if (!on || k < .05) streakNext = -1;
    else {
      if (streakNext < 0) streakNext = tt + GS.every[0] * Math.random(); // the first one soon
      const free = stLines.find((l) => !l.userData.st);
      if (tt >= streakNext && free && !streakBusy) { // never while the scroll moves (the spawn raycasts the building)
        free.userData.st = streakSpawn(tt);
        streakNext = free.userData.st ? tt + GS.every[0] + Math.random() * (GS.every[1] - GS.every[0]) : tt + .2;
      }
    }
    let sig = -1;
    for (const l of stLines) if (l.userData.st) { const h = streakDraw(l, tt, k); if (h >= 0) sig = (sig < 0 ? 0 : sig) + h; }
    return sig;
  }
  function streakDraw(stLine, tt, k) {
    const st = stLine.userData.st, head = (tt - st.t0) * GS.speed;
    if (head - st.tail >= st.len || k < .02) { stLine.userData.st = null; stLine.visible = false; return -1; }
    const a = Math.max(0, head - st.tail), b = Math.min(head, st.len);
    const pos = stLine.geometry.attributes.position, col = stLine.geometry.attributes.color;
    // the corners inside [a, b] are sampled exactly, so a turn stays square
    const ds = []; for (let i = 0; i < ST_N; i++) ds.push(a + (b - a) * i / (ST_N - 1));
    for (let c = 1; c < st.cum.length - 1; c++) if (st.cum[c] > a && st.cum[c] < b) {
      let j = 1; for (let i = 2; i < ST_N - 1; i++) if (Math.abs(ds[i] - st.cum[c]) < Math.abs(ds[j] - st.cum[c])) j = i;
      ds[j] = st.cum[c];
    }
    for (let i = 0; i < ST_N; i++) {
      stAt(st, ds[i], _sv); pos.setXYZ(i, _sv.x, _sv.y, _sv.z);
      const f = clamp(1 - (head - ds[i]) / st.tail); // 1 at the head → 0 at the tail's end
      col.setXYZW(i, stCol.r, stCol.g, stCol.b, GS.opacity * k * f * f);
    }
    pos.needsUpdate = col.needsUpdate = true; stLine.visible = true;
    return head;
  }

  // ---------- look blend: 0 = original look (hero at rest), 1 = upgraded look (config.look) ----------
  // The page opens on the original look; scrolling eases in the softer, brighter look (config.look.blend).
  const lookFrom = { hemi: L.hemiIntensity, sun: L.sunIntensity, env: 0, steel: MT.steel, crane: MT.crane, plinth: MT.plinth };
  const lookTo = { hemi: LK_.hemiIntensity, sun: LK_.sunIntensity, env: LK_.environmentIntensity, steel: LK_.steel, crane: LK_.crane, plinth: LK_.plinth };
  let lookMix = -1;
  function applyLook(m) {
    if (Math.abs(m - lookMix) < 1e-4) return;
    lookMix = m;
    const mix = (a, b) => a + (b - a) * m;
    hemi.intensity = mix(lookFrom.hemi, lookTo.hemi);
    sun.intensity = mix(lookFrom.sun, lookTo.sun);
    const env = mix(lookFrom.env, lookTo.env);
    for (const [mat, key] of [[steel, 'steel'], [lastM, 'steel'], [boltM, 'steel'], [lastBoltM, 'steel'], [yardM, 'steel'], [yardJ, 'steel'], [craneM, 'crane'], [plinth.material, 'plinth']]) {
      mat.metalness = mix(lookFrom[key].metalness, lookTo[key].metalness);
      mat.roughness = mix(lookFrom[key].roughness, lookTo[key].roughness);
    }
    for (const mat of [steel, lastM, boltM, lastBoltM, yardM, yardJ, craneM, dark, concrete, plinth.material]) mat.envMapIntensity = env;
  }
  const lookAt = (sp) => !LK_.enabled ? 0 : LK_.blend ? clamp((sp - LK_.blend.start) / (LK_.blend.end - LK_.blend.start)) : 1; // linear = even pace
  const imCol = new THREE.InstancedMesh(colG, steel, cols.length); imCol.castShadow = imCol.receiveShadow = true; scene.add(imCol);
  const _cm = new THREE.Matrix4(), _cs = new THREE.Matrix4();
  cols.forEach(([p, n], i) => imCol.setMatrixAt(i, _cm.makeTranslation(p.x, 0, p.z).multiply(_cs.makeScale(1, n * LV, 1))));
  const imBz = placeAll(bzG, bz), imBx = placeAll(bxG, bx);
  // girders are open I-sections: a cable that hangs through one (the hoist cables sit ±.25 off the web, near the flange edge) (the hoist rope lowering the near-last girder under
  // the girder above it) would show between its flanges. A depth-only core (no colour, no shadow) fills each girder's
  // middle, a touch wider than the flanges (.66; ends left out: plates and bolts), drawn after the steel (renderOrder 1) so it hides nothing of the girder
  // itself, only what comes after: the crane's cables, hook and slings (transparent pass). Shares the girders'
  // instance matrices, so it follows them through the preloader, the idle seats and the reset.
  const occM = new THREE.MeshBasicMaterial({ colorWrite: false });
  for (const [im, g] of [[imBz, new THREE.BoxGeometry(.66, BH - .22, SP - COL - 1.6)], [imBx, new THREE.BoxGeometry(SP - COL - 1.6, BH - .22, .66)]]) {
    const o = new THREE.InstancedMesh(g, occM, im.count); o.instanceMatrix = im.instanceMatrix; o.renderOrder = 1; o.frustumCulled = false; scene.add(o);
  }
  // ---------- joints (Tekla-style detail): plates and bolts at every connection ----------
  // Girders along z (bz) bolt to the column flanges with a flush end plate (2 × 3 bolts); girders along x (bx) frame
  // into the column web with a fin plate (3 bolts, head and nut). Columns stand on a base plate with 4 anchor nuts,
  // carry a pair of stiffeners at each girder level and a cap plate on top. All instanced (one unit box for the plates,
  // one 6-sided cylinder for the bolts), no cast shadows; they move with their member in the preloader.
  const CON = B.connections.enabled, GL = SP - COL, TW = .07, BD = B.connections.boltSize, BLEN = .07;
  const boltG = new THREE.CylinderGeometry(.5, .5, 1, 6);
  const _o = new THREE.Object3D();
  const mk = (x, y, z, sx, sy, sz, rx = 0) => { _o.position.set(x, y, z); _o.rotation.set(rx, 0, 0); _o.scale.set(sx, sy, sz); _o.updateMatrix(); return _o.matrix.clone(); };
  const boltZ = (x, y, z) => mk(x, y, z, BD, BLEN, BD, Math.PI / 2); // bolt axis along z
  // girder end at z = e · GL/2 (girder-local): end plate against the column flange, bolt heads on the girder side
  function endPlate(e) {
    const P = [mk(0, 0, e * (GL / 2 - .025), .74, BH, .05)], Bo = [];
    for (const x of [-.2, .2]) for (const y of [-1, 0, 1]) Bo.push(boltZ(x, y * BH / 3, e * (GL / 2 - .05 - BLEN / 2)));
    return [P, Bo];
  }
  // girder end at x = e · GL/2: fin plate from the column web, beside the girder web; bolts through both
  function finPlate(e) {
    const P = [mk(e * (GL / 2 + .18), 0, TW / 2 + .02, .96, BH - .5, .04)], Bo = [], x = e * (GL / 2 - .15);
    for (const y of [-.3, 0, .3]) Bo.push(boltZ(x, y, TW / 2 + .04 + BLEN / 2), boltZ(x, y, -TW / 2 - BLEN / 2));
    return [P, Bo];
  }
  const PL = [], BO = [], ATT = [[], [], []]; // ATT[group][member] = [[0 plate | 1 bolt, index]]
  const att = (g, i, list, m, y = 0, top = false) => (ATT[g][i] ||= []).push([list === PL ? 0 : 1, list.push({ m, y, top }) - 1]);
  if (CON) {
    cols.forEach(([, n], i) => {
      att(0, i, PL, mk(0, .04, 0, 1.4, .08, 1.9)); // base plate
      for (const x of [-.5, .5]) for (const z of [-.8, .8]) att(0, i, BO, mk(x, .13, z, .16, .1, .16)); // anchor nuts
      for (let l = 1; l <= n; l++) for (const y of [l * LV - .1, l * LV - BH + .1]) att(0, i, PL, mk(0, y, 0, .82, .03, 1.16), y); // stiffeners
      att(0, i, PL, mk(0, .025, 0, 1, .05, 1.5), 0, true); // cap plate, rides on the column top
    });
    bz.forEach((_, i) => { for (const e of [-1, 1]) { const [P, Bo] = endPlate(e); P.forEach(m => att(1, i, PL, m)); Bo.forEach(m => att(1, i, BO, m)); } });
    bx.forEach((_, i) => { for (const e of [-1, 1]) { const [P, Bo] = finPlate(e); P.forEach(m => att(2, i, PL, m)); Bo.forEach(m => att(2, i, BO, m)); } });
  }
  const imPl = new THREE.InstancedMesh(unit, boltM, Math.max(1, PL.length)), imBo = new THREE.InstancedMesh(boltG, boltM, Math.max(1, BO.length));
  imPl.count = PL.length; imBo.count = BO.length;
  for (const im of [imPl, imBo]) { im.receiveShadow = true; im.castShadow = false; scene.add(im); }
  const CIM = [imPl, imBo], CL = [PL, BO], _j = new THREE.Matrix4(), _h = new THREE.Matrix4(), NONE = new THREE.Matrix4().makeScale(0, 0, 0);
  // a member's joints follow it: M = the member's matrix (girders), or its foot (columns, hNow = its risen height)
  function placeJoints(g, i, M, hNow) {
    for (const [w, j] of ATT[g][i] || []) {
      const a = CL[w][j];
      if (hNow === undefined) _j.multiplyMatrices(M, a.m);
      else if (hNow <= 0 || hNow < a.y) _j.copy(NONE);
      else if (a.top) _j.multiplyMatrices(M, _h.makeTranslation(0, hNow, 0)).multiply(a.m);
      else _j.multiplyMatrices(M, a.m);
      CIM[w].setMatrixAt(j, _j);
    }
  }
  // the near-last and the last girder carry their own end plates and bolts (children: they ride on the hook)
  function beamJoints(parent, pm, bm) {
    const P = [], Bo = []; for (const e of [-1, 1]) { const [p, b] = endPlate(e); P.push(...p); Bo.push(...b); }
    const ip = new THREE.InstancedMesh(unit, pm, P.length), ib = new THREE.InstancedMesh(boltG, bm, Bo.length);
    P.forEach((m, i) => ip.setMatrixAt(i, m)); Bo.forEach((m, i) => ib.setMatrixAt(i, m));
    ip.receiveShadow = ib.receiveShadow = true; parent.add(ip, ib); return { im: ib, list: Bo };
  }

  // ---------- preloader: the frame assembles itself (columns rise, then girders drop in level by level) ----------
  const GROUPS = [[imCol, cols.map(c => c[0]), 'rise'], [imBz, bz, 'drop'], [imBx, bx, 'drop']];
  const D = []; // per instance: delay (s)
  GROUPS.forEach(([im, list, kind], g) => D[g] = list.map((p, i) => kind === 'rise' ? .15 + (p.x - CX) / 45 * .5 + (30 - p.z) / 75 * .5 + Math.random() * .1 : 1.1 + Math.floor(p.y / LV) * .55 + (30 - p.z) / 75 * .35 + Math.random() * .12));
  // no preloader with reduced motion, or when BaseLayout's head script says this arrival skips it (page curtain instead)
  const INTRO = reduce || window.__vsPreload === false ? 0 : IN.duration, DUR = IN.memberDuration;
  const _m = new THREE.Matrix4(), _s = new THREE.Matrix4();
  function introUpdate(t) {
    GROUPS.forEach(([im, list, kind], g) => { list.forEach((p, i) => { const k = clamp((t - D[g][i]) / DUR), e = 1 - (1 - k) ** 3;
      if (kind === 'rise') { _m.makeTranslation(p.x, p.y, p.z); if (CON) placeJoints(g, i, _m, k > 0 ? e * cols[i][1] * LV : 0); _m.multiply(_s.makeScale(1, Math.max(e, .0001) * cols[i][1] * LV, 1)); }
      else { _m.makeTranslation(p.x, p.y + (1 - e) * 14, p.z).multiply(_s.makeScale(k > 0 ? 1 : .0001, k > 0 ? 1 : .0001, k > 0 ? 1 : .0001)); if (CON) placeJoints(g, i, _m); }
      im.setMatrixAt(i, _m); }); im.instanceMatrix.needsUpdate = true; });
    imPl.instanceMatrix.needsUpdate = imBo.instanceMatrix.needsUpdate = true;
    for (const sl of SLOTS) if (!sl.filled) setSlot(sl, false); // the idle crane's seats stay empty until it sets them
  }
  const GZ = (ZS[LK] + ZS[LK + 1]) / 2; // target girder centre z

  // ---------- tower crane (solid lattice) ----------
  const MAST = K.mastHeight, JIB = K.jibLength, CJIB = K.counterJibLength, [CXc, CZc] = K.position, W = 1.1, T = .2, t = .1; // crane stands to the right of the building
  const mastL = [];
  for (const [x, z] of [[-W, -W], [W, -W], [W, W], [-W, W]]) mastL.push([V(x, 0, z), V(x, MAST, z), T]);
  for (let y = 0, k = 0; y < MAST - .1; y += 2.5, k++) {
    const y2 = y + 2.5, c = [[-W, -W], [W, -W], [W, W], [-W, W]];
    for (let f = 0; f < 4; f++) { const [ax, az] = c[f], [bx2, bz2] = c[(f + 1) % 4];
      mastL.push([V(ax, y2, az), V(bx2, y2, bz2), t]);
      mastL.push(k % 2 ? [V(ax, y, az), V(bx2, y2, bz2), t] : [V(bx2, y, bz2), V(ax, y2, az), t]); }
  }
  const base = new THREE.Group(); base.position.set(CXc, 0, CZc); scene.add(base);
  lattice(mastL, craneM, base);
  mesh(new THREE.BoxGeometry(6, 1, 6), concrete, base).position.y = .5;

  const slew = new THREE.Group(); slew.position.set(CXc, MAST, CZc); scene.add(slew);
  mesh(new THREE.BoxGeometry(2.8, 1.2, 2.8), craneM, slew).position.y = .6;
  mesh(new THREE.BoxGeometry(2.2, 2.1, 2), dark, slew).position.set(2, 2.2, 2.2);
  // jib: triangular lattice, bottom chords at z=±.8, top chord at y=1.7
  // whole 2 m panels: the chords end at the last panel's nodes (no overhang), JE = the tip
  const J0 = 1.4, jL = [], H1 = 1.7, Z1 = .8, yb = 1.2, JE = J0 + 2 * Math.floor((JIB - J0) / 2);
  jL.push([V(J0, yb, -Z1), V(JE, yb, -Z1), T], [V(J0, yb, Z1), V(JE, yb, Z1), T], [V(J0 + 1, yb + H1, 0), V(JE - 1, yb + H1, 0), T]);
  jL.push([V(JE, yb, -Z1), V(JE, yb, Z1), t]); // closing cross member at the tip
  for (let x = J0; x < JE - .01; x += 2) {
    for (const zz of [-Z1, Z1]) { jL.push([V(x, yb, zz), V(x + 1, yb + H1, 0), t], [V(x + 1, yb + H1, 0), V(x + 2, yb, zz), t]); }
    jL.push([V(x, yb, -Z1), V(x, yb, Z1), t]);
  }
  // counter-jib: two chords + cross members
  for (const zz of [-Z1, Z1]) jL.push([V(-J0, yb + .3, zz), V(-CJIB, yb + .3, zz), T]);
  for (let x = -J0; x > -CJIB; x -= 2) jL.push([V(x, yb + .3, -Z1), V(x, yb + .3, Z1), t]);
  // tower head (A-frame) and pendant ties
  const apex = V(0, 9.5, 0);
  for (const [x, z] of [[-W, -W], [W, -W], [W, W], [-W, W]]) jL.push([V(x, 1.2, z), apex, T]);
  jL.push([apex, V(JIB * .6, yb + H1, 0), .07], [apex, V(JE - 1, yb + H1, 0), .07], [apex, V(-CJIB + 1, yb + .3, -Z1), .07], [apex, V(-CJIB + 1, yb + .3, Z1), .07]);
  lattice(jL, craneM, slew);
  const cw = mesh(new THREE.BoxGeometry(3.4, 3.2, 2.4), concrete, slew); cw.position.set(-CJIB + 2, 0, 0);

  // trolley, hook block, hoist + slings
  const trolley = mesh(new THREE.BoxGeometry(1.8, .6, 2), dark, slew);
  const hook = mesh(new THREE.BoxGeometry(1, 1.3, .9), dark, scene);

  // work lights under the jib (config crane.lights; the hero's switch, home.js → 'vs:crane-lights'). Each lamp: a dark
  // housing, a lens that lights up, a halo (sprite) and a faint beam (open cone, brightest at the lamp) down to the
  // ground; two of them carry a real spot light (no shadows) so the girders and the yard catch the light. The spot
  // lights are always in the scene (intensity 0 when off), so switching never recompiles the materials
  const LT = K.lights || {}, LT_C = new THREE.Color(LT.color || '#ffd99a');
  const radialTex = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, a]) => gr.addColorStop(o, `rgba(255,255,255,${a})`));
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
  const beamTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(.12, '#999'); gr.addColorStop(.35, '#3a3a3a'); gr.addColorStop(.65, '#0d0d0d'); gr.addColorStop(.85, '#000'); // bright at the lamp, gone before the ground
    g.fillStyle = gr; g.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c); })();
  const glowM = new THREE.SpriteMaterial({ map: radialTex([[0, 1], [.15, .6], [.4, .08], [1, 0]]), color: LT_C, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 });
  const lensM = new THREE.MeshBasicMaterial({ color: C.craneDark, transparent: true });
  const LAMP_OFF = new THREE.Color(C.craneDark);
  const BEAM_H = MAST + 2.9 - .4;
  const beamG = new THREE.CylinderGeometry(.25, 4.2, BEAM_H, 24, 1, true); beamG.translate(0, -BEAM_H / 2, 0);
  const beamM = new THREE.MeshBasicMaterial({ color: LT_C, alphaMap: beamTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0 });
  const lamps = (LT.at || []).map((f, i) => {
    const g = new THREE.Group(); g.position.set(2.4 + f * (JIB - 4.4), 1.2 + 1.7 - .12, 0); slew.add(g); // under the top chord (yb + H1), as on a real jib: the bottom chords are the trolley's rails; it passes well below
    const hous = mesh(new THREE.BoxGeometry(.6, .3, .5), dark, g); hous.position.y = -.15; hous.castShadow = hous.receiveShadow = false;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.2, 12), lensM); lens.rotation.x = Math.PI / 2; lens.position.y = -.31; g.add(lens);
    const halo = new THREE.Sprite(glowM); halo.position.y = -.35; halo.scale.setScalar(LT.glow ?? 3.2); g.add(halo);
    const cone = new THREE.Mesh(beamG, beamM); cone.position.y = -.32; cone.renderOrder = 2; g.add(cone);
    lens.raycast = halo.raycast = cone.raycast = () => {}; // light only: never in the way of a ray (the streaks' sight check)
    let spot = null;
    if (i % 2 === 1) { // lamps 2 and 4
      spot = new THREE.SpotLight(LT_C, 0, 60, .5, .8, 1.2); spot.position.y = -.35; spot.target.position.set(0, -MAST, 0);
      g.add(spot, spot.target);
    }
    return { g, halo, cone, spot };
  });
  // a small lamp on the tower head's apex (9.5 above the slew ring): a soft halo only, no beam, with the same switch
  { const g = new THREE.Group(); g.position.set(0, 9.5 + .12, 0); slew.add(g);
    const hous = mesh(new THREE.BoxGeometry(.3, .24, .3), dark, g); hous.castShadow = hous.receiveShadow = false;
    const halo = new THREE.Sprite(glowM); halo.position.y = .3; halo.scale.setScalar(LT.glow ?? 1.3); halo.raycast = () => {}; g.add(halo);
    lamps.push({ g, halo, cone: halo, spot: null }); }
  const lampSpots = lamps.map((l) => l.spot).filter(Boolean);
  // on / off: both ease from wherever the level is (no flicker)
  const lightSt = { on: false, t0: -1, v: 0, v0: 0 };
  function lampLevel(tt) {
    if (lightSt.t0 < 0) lightSt.t0 = tt;
    const d = tt - lightSt.t0;
    const k = reduce ? 1 : smooth(clamp(d / (lightSt.on ? .5 : .35)));
    return lightSt.on ? lightSt.v0 + (1 - lightSt.v0) * k : lightSt.v0 * (1 - k);
  }
  function setLights(on) {
    on = !!on; if (on === lightSt.on) return;
    lightSt.on = on; lightSt.t0 = -1; lightSt.v0 = lightSt.v;
  }
  document.addEventListener('vs:crane-lights', (e) => setLights(e.detail?.on));
  // cables as thin solid rods so they read at any resolution
  const cableMat = new THREE.MeshBasicMaterial({ color: C.cable, fog: true, transparent: true });
  const rodG = new THREE.CylinderGeometry(1, 1, 1, 6); rodG.translate(0, .5, 0);
  const rods = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(rodG, cableMat); scene.add(m); return m; });
  const _up = V(0, 1, 0), _d = V();
  // a small dark block at each sling's end (rods 2, 3; as the hook block): the joint from the sling down to the girder,
  // its bottom at the sling's end (where it holds the girder); the sling stops at its top (HOOK_H above the end), so no
  // cable runs through it. Placed after the slings are drawn. (Was a J hook: the user wants only the block.)
  const HOOK_S = 1.15, HOOK_H = .36 * HOOK_S;
  const hookB = new THREE.BoxGeometry(.2, .36, .2); hookB.translate(0, .18, 0);
  const slingHooks = [0, 1].map(() => { const g = new THREE.Group(); mesh(hookB, dark, g); g.scale.setScalar(HOOK_S); g.rotation.y = K.restAngle; scene.add(g); return g; });
  const _hA = V(), _hB = V();
  // on the girder (hookAtt 1) the block sits half sunk below the top flange (hidden by it: half of it shows);
  // as it lets go it comes up to sit on its end point (0)
  const HOOK_SINK = HOOK_H * .5, hookAtt = [0, 0];
  function rod(m, A, B, r) { _d.subVectors(B, A); const L = _d.length(); m.position.copy(A); m.scale.set(r, L, r); m.quaternion.setFromUnitVectors(_up, _d.normalize()); }
  const P = () => V(); const pa = [P(), P(), P(), P(), P(), P(), P(), P()];
  // slings once the hook lets go: they stay on the hook and fall free, swinging from where they held the girder to
  // hanging straight down under the hook (k: 0 → 1, a slight overshoot, as a rope settling); A = the attach point,
  // the sling keeps its length (SL) once it hangs
  const easeOutBack = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
  const _hang = V();
  // floor: the girder's top while the hook is still low over it (a slack sling lies on it, never through it)
  function looseSling(m, A, hx, hy, hz, th, side, k, out, floor = -Infinity) {
    const SL = Math.hypot(BL * .3, 1.95); // hook bottom to the girder's top, at the attach points
    _hang.set(hx + Math.cos(th) * .12 * side, hy - SL, hz - Math.sin(th) * .12 * side);
    out.copy(A).lerp(_hang, k); out.y = Math.max(out.y, floor);
    hookAtt[side > 0 ? 0 : 1] = 1 - clamp(k * 4); // its hook lets go of the girder early in the fall
    rod(m, out, pa[7].set(hx, hy, hz), .04);
  }

  // the last beam
  const BL = SP - COL;
  const beam = mesh(iAlongZ(BL, BH, .62, .07, .1), lastM, scene);
  // the near-last girder: carried in by the crane during the preloader, then part of the frame
  const NEAR = V(CX, NL * LV - BH / 2, (ZS[LK - 1] + ZS[LK]) / 2);
  const nearBeam = mesh(iAlongZ(BL, BH, .62, .07, .1), steel, scene);
  nearBeam.position.copy(NEAR);
  const lastJ = CON ? beamJoints(beam, lastBoltM, lastBoltM) : null; // its bolts go in once it is seated (seatBolts), green with it
  if (CON) beamJoints(nearBeam, boltM, boltM);

  // ---------- motion keyed to scroll ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  const smooth = x => x * x * (3 - 2 * x); // gentle in/out (peak speed 1.5× the mean, ease's is 3×): for the hand-over, so the
  // crane moves at an even pace with the scroll instead of standing still and then whipping round
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeSine = x => (1 - Math.cos(Math.PI * x)) / 2;
  const REST = CH - BH / 2;
  const DX = CX - CXc, DZ = GZ - CZc, RF = Math.hypot(DX, DZ), THF = Math.atan2(-DZ, DX);
  const TH0 = K.restAngle, R0 = K.restRadius; // rest: jib square to the hero camera (ang 195°): cos(TH0 + ang) = 0, counterweight on screen-left
  // Story phases that can be exported as stills: sp = scroll progress, iv = intro camera (0 overview → 1 hero view)
  const STILLS = {
    overview: { sp: 0, iv: 0 },              // wide view at the start of the preloader
    hero: { sp: 0, iv: 1 },                  // hero view, crane at rest with the beam
    swing: { sp: S.assemblyEnd * 0.5, iv: 1 }, // crane carrying the beam to the building
    seated: { sp: S.assemblyEnd, iv: 1 },    // last beam seated, green
    release: { sp: S.craneReturnStart + S.craneReturnLength * 0.5, iv: 1 }, // hook let go, crane returning
    frontal: { sp: 1, iv: 1 },               // frontal elevation, crane gone
  };
  // the story's girder starts on the ground under the resting hook (config.crane.hoist): once the preloader is over the
  // hook goes down to it and hoists it to the ready height (where the scroll story starts) on its own; a scroll
  // meanwhile speeds it up with the wheel (hoistQ in the loop). Lying across the jib, clear of the mast
  const HO = K.hoist || null, BEAM_GROUND = -B.plinth.height + BH / 2 + .02;
  const YAW0 = TH0 + (HO ? HO.yaw ?? 0 : 0); // its heading on the ground / at rest
  function pose(sp) {
    const s = clamp(sp / S.assemblyEnd);
    const a = ease(clamp(s / .5)), b = ease(clamp((s - .5) / .38)), c = ease(clamp((s - .88) / .12));
    const ret = ease(clamp((sp - S.craneReturnStart) / S.craneReturnLength)); // after seating: crane swings back home
    const th = lerp(lerp(TH0, THF, a), TH0, ret);
    return { th, r: lerp(lerp(R0, RF, a), R0, ret), y: lerp(lerp(CH + 2.5, CH + 3, a), REST + 1, b) - 1 * c, seat: c, yaw: lerp(lerp(YAW0, THF, a), 0, b), ret };
  }
  // ---------- preloader crane: sets the near-last girder, then swings back to rest (config.intro.crane) ----------
  const IC = IN.crane;
  const REST_HOOK = CH + 2.5 + BH / 2 + 2.6; // hook height of the scroll pose at sp = 0
  const INTRO_END = INTRO ? Math.max(INTRO, IC.returnEnd) : 0;
  // a girder's seat as the crane sees it: T = its centre, yaw = its heading, th / r = slew angle and trolley radius
  const target = (T, yaw) => ({ T, yaw, th: Math.atan2(-(T.z - CZc), T.x - CXc), r: Math.hypot(T.x - CXc, T.z - CZc) });
  // one lift (times tm, as config.intro.crane): from rest, swing to the seat carrying the girder (from height y0),
  // lower it in, let go, swing back to rest with the hook going up
  // start: where the crane is when a fresh lift begins off its rest pose (stopped mid-story, or V there): the way out to
  // the seat starts from there, straight, instead of from rest (it would swing back home first). A girder held low
  // goes up to the travel height (y0) first, then across
  function craneJob(it, J, tm, y0, hookEnd = REST_HOOK, start = null) {
    const S0 = start || { th: TH0, r: R0, y: y0, yaw: YAW0 }, low = !!start && S0.y < y0 - .3, UP = low ? .6 : 0;
    const swing = ease(clamp((it - tm.carryStart - UP * .6) / (tm.swingEnd - tm.carryStart - UP * .6)));
    const lift = low ? smooth(clamp(it / UP)) : swing;
    const lower = ease(clamp((it - tm.swingEnd) / (tm.seatAt - tm.swingEnd)));
    const back = ease(clamp((it - tm.releaseEnd) / ((tm.downAt ?? tm.returnEnd) - tm.releaseEnd)));
    const carrying = it < tm.seatAt;
    const th = it < tm.releaseEnd ? lerp(S0.th, J.th, swing) : lerp(J.th, TH0, back);
    const r = it < tm.releaseEnd ? lerp(S0.r, J.r, swing) : lerp(J.r, R0, back);
    const y = lerp(lerp(S0.y, y0, lift), J.T.y, lower);
    const seatHook = J.T.y + BH / 2 + 2.6;
    // let go → the hook goes up (to the rest height) and the crane swings home; with tm.downAt (the idle lifts) it only
    // comes down to hookEnd (the yard) once the crane is back at rest, clear of the building
    const hookY = carrying ? y + BH / 2 + 2.6
      : tm.downAt === undefined ? lerp(seatHook, hookEnd, ease(clamp((it - tm.seatAt) / (tm.returnEnd - tm.seatAt))))
      : it < tm.downAt ? lerp(seatHook, REST_HOOK, ease(clamp((it - tm.seatAt) / (tm.releaseEnd + .6 - tm.seatAt))))
      : lerp(REST_HOOK, hookEnd, ease(clamp((it - tm.downAt) / ((tm.returnEnd - tm.downAt) || 1))));
    return { th, r, y, yaw: lerp(S0.yaw, J.yaw, swing), carrying, hookY };
  }
  const NEAR_J = target(NEAR, 0);
  // the preloader's girder starts on the ground too (config.crane.hoist): hoisted from IC.hoistStart, at the travel
  // height as the swing begins (carryStart)
  const introCrane = (it) => {
    const c = craneJob(it, NEAR_J, IC, CH + 3);
    if (HO && IC.hoistStart !== undefined && it < IC.carryStart) {
      c.y = lerp(BEAM_GROUND, c.y, ease(clamp((it - IC.hoistStart) / (IC.carryStart - IC.hoistStart))));
      c.hookY = c.y + BH / 2 + 2.6;
    }
    return c;
  };

  // ---------- idle crane (config.idle) ----------
  // At the top of the hero, after a while without scrolling (or on V / Enter, or the hint button, home.js), the crane
  // sets one of four girders at the back of the frame (empty at first, mostly hidden from the hero camera), in order,
  // then stops. Once all four are in, a click on the hero ("Reset" label, home.js) takes them out (they lift off and
  // vanish, the preloader's drop in reverse) and the crane starts over RESTART s later.
  // The crane's intention only changes when the visitor scrolls:
  // - scrolled while carrying: hand-over. The girder on the hook becomes the scroll story's last one; the crane holds
  //   its pose and merges into the story's way to the last seat as the scroll goes on (idle.handOver of the story, done
  //   well before the seat); back on top it eases home. Its idle seat is still owed:
  //   · V while the crane is still nearer its own plan than the story's (hand weight > .5): it carries on to that seat;
  //   · no scrolling for idle.delay s while still owed (before the story lowers the girder): the same.
  //   Further on the story's way, V does nothing (the girder is the story's now).
  // - scrolled once it has let go: it finishes its way home, then merges into the story as the scroll goes on.
  // The wait between lifts is not idle either: the girders come from a yard (a stack on the ground under the hook at
  // rest, TOTAL + 1 of them: one per seat and the story's last). On its way home the crane lowers its hook onto the
  // stack and hoists the top girder up to the rest height over idle.hoist s (fetch); the next lift starts once it is up.
  // After the preloader the hook first comes down to the stack (idle.lower s). Scrolled while hoisting: hand-over with
  // the girder at that height; back on top before the story took it, the hoist carries on from there.
  // Events for the hint (home.js): 'vs:beam-set' { count, total }, 'vs:crane-ui' { hint, v, reset }, 'vs:beam-queued'.
  const ID = SCENE.idle || { enabled: false };
  const SLOTS = (ID.enabled ? ID.slots : []).map(([zi, k, l]) => {
    const T = V((XS[k] + XS[k + 1]) / 2, l * LV - BH / 2, ZS[zi]);
    const i = bx.findIndex((q) => q.distanceTo(T) < 1e-6);
    return i < 0 ? null : { i, filled: reduce, ...target(T, -Math.PI / 2) }; // girders along x (-π/2: the shorter turn from the rest heading)
  }).filter(Boolean);
  const idleBeam = mesh(iAlongZ(BL, BH, .62, .07, .1), steel, scene); idleBeam.visible = false;
  if (CON && SLOTS.length) beamJoints(idleBeam, boltM, boltM);
  const _t = new THREE.Matrix4();
  function setSlot(sl, on, lift = 0) { // the seat's girder (and its joints) in the frame (lifted by `lift`) or not
    const M = on ? _t.makeTranslation(sl.T.x, sl.T.y + lift, sl.T.z) : NONE;
    imBx.setMatrixAt(sl.i, M); imBx.instanceMatrix.needsUpdate = true;
    if (CON) { placeJoints(2, sl.i, M); imPl.instanceMatrix.needsUpdate = imBo.instanceMatrix.needsUpdate = true; }
  }
  const TOTAL = SLOTS.length, Y0 = CH + 2.5; // Y0: the girder's height on the hook at rest
  // the yard: girders lying across the hook's rest spot (heading TH0, as they hang), on timber, one on another
  const YARD = TOTAL && !reduce ? TOTAL + 1 : 0, GROUND = -B.plinth.height;
  const YX = CXc + R0 * Math.cos(TH0), YZ = CZc - R0 * Math.sin(TH0);
  const yardY = (n) => GROUND + .14 + BH / 2 + n * (BH + .1); // the n-th girder from the bottom
  const hookOver = (n) => yardY(n) + BH / 2 + 2.6;          // hook height that holds the n-th girder
  const yardM = steel.clone(), yardJ = boltM.clone(); yardM.transparent = yardJ.transparent = true; // fade out with the crane
  const yard = Array.from({ length: YARD }, (_, n) => {
    const m = mesh(iAlongZ(BL, BH, .62, .07, .1), yardM, scene); m.position.set(YX, yardY(n), YZ); m.rotation.y = TH0;
    if (CON) beamJoints(m, yardJ, yardJ); return m;
  });
  let loaded = !YARD; // a girder on the hook (the story's, one being hoisted or carried)
  // the ground hoist (config.crane.hoist): 0 → 1 the hook going down to the girder, 1 → 2 the girder going up to the
  // ready height; 2 = done (no hoist: done from the start). Driven by time after the preloader, + the scroll
  let hoistQ = HO && !reduce ? 0 : 2, hoistSp = 0;
  const yardN = () => YARD - setCount() - (loaded || (job && !job.seated) ? 1 : 0); // girders left on the stack
  const HAND = .8, RESUME = .9, BACK = 2.2; // s: easing home after a hand-over (back on top); easing back onto the idle path; back to the story's pose after a lift off the top
  const SP_COMMIT = S.assemblyEnd * .8; // past this the story is lowering its girder: no more going back to an idle seat
  let job = null;   // { slot, u, seated, s0 (scroll at start), from / f0 (easing onto the path from that pose) }
  let hand = null;  // { th, r, y, yaw (the crane's pose then), sp0 / spEnd (scroll merge), w0 / t0 (time merge), w }
  let owed = null;  // { slot, u }: the girder on the hook still belongs to this seat (after a hand-over)
  let fetch = null; // { t0, lower, hFrom (empty hook coming down) | attached, y0, k (hoist 0 → 1), s0 }
  let shown = { th: TH0, r: R0, y: Y0, yaw: TH0 }; // the crane's pose last frame (frame())
  let queued = 0, wantResume = false, lastMove = -1, scrollSeen = -1, lastI = -1, resetAt = -1, startAt = -1, uiSig = '';
  const setCount = () => SLOTS.filter((sl) => sl.filled).length;
  const emit = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));
  const idleOk = () => TOTAL > 0 && !reduce && introDone && !craneIntro && replay === null && !outro.on && !document.body.classList.contains('menu-open');
  const atTop = () => sp < ID.topProgress && scrollP() < ID.topProgress;
  // where the idle lifts may run: anywhere in the 3D story while the crane still holds the story's girder (before it
  // starts lowering it into the last seat); off the top the crane leaves the story's pose for the lift and comes back
  // to it afterwards (by time, BACK s)
  const inZone = () => sp < SP_COMMIT && scrollP() < SP_COMMIT;
  const canResume = () => !!owed && !!hand && hand.w > .5 && !job && sp < SP_COMMIT;
  const room = () => TOTAL - setCount() - (job && !job.seated ? 1 : 0) - queued; // seats not yet spoken for
  // the hero cursor's ring (home.js): how far the next girder is on its way, 0 → 1, one quarter of the ring per girder.
  // From the start of its turn (the last seat, the end of the preloader or of a reset), time-based up to 3/4 while
  // the crane gets ready (estimated: the way home plus the wait), then the lift itself to its seat
  let cycleT0 = -1;
  const PRE = ID.times ? ID.times.returnEnd - ID.times.seatAt + ID.delay : 8;
  const preFrac = () => (cycleT0 < 0 ? 0 : Math.min(.75, .75 * (lastI - cycleT0) / PRE));
  function ringState() {
    const n = setCount(), f = job && !job.seated ? job.r0 + (1 - job.r0) * clamp(job.u / ID.times.seatAt) : n < TOTAL ? preFrac() : 0;
    return { n, total: TOTAL, f, top: idleOk() && resetAt === -1 && (atTop() || (inZone() && !!(job || fetch))), full: n === TOTAL };
  }
  function startJob(sl, tt, u = 0, from = null) {
    setSlot(sl, false); beam.visible = false; idleBeam.visible = true; // the hook's girder is the one going in
    // a fresh lift from somewhere off rest starts its way out from there (craneJob start); one resumed part-way eases
    // back onto its path (from)
    const fresh = u === 0 && !!from;
    job = { slot: sl, u, seated: false, s0: scrollP(), from: fresh ? null : from, start: fresh ? { ...from } : null, f0: tt, r0: preFrac() };
    hand = null; owed = null;
  }
  function handOver(tt, pose, dur = 0) { // the crane keeps `pose`; the story takes over as the scroll goes on (dur: by time)
    const spEnd = Math.min(spC + ID.handOver, SP_COMMIT);
    hand = { ...pose, sp0: spC, spEnd, t0: tt, w0: dur || spEnd - sp < .05 ? 1 : -1, w: 1, dur: dur || HAND }; // too near the seat: by time
  }
  function handWeight(tt, spv) { // 1 = the crane's own pose, 0 = the story's
    if (hand.w0 < 0 && atTop() && tt - hand.t0 > .5) { // back on top
      if (YARD && !owed && hand.y < Y0 - .5) { // its girder was still on the way up: the hoist carries on from there
        fetch = { attached: true, y0: shown.y, k: 0, s0: scrollP(), t0: tt }; hand = null; return 0;
      }
      hand.w0 = hand.w; hand.t0 = tt; hand.dur = HAND; // ease home
    }
    hand.w = hand.w0 < 0 ? 1 - clamp((spv - hand.sp0) / (hand.spEnd - hand.sp0)) : hand.w0 * (1 - smooth(clamp((tt - hand.t0) / hand.dur))); // by scroll: linear (the pieces below ease)
    if (hand.w <= 0) { hand = null; return 0; }
    return hand.w;
  }
  function seatIdle() {
    job.seated = true; idleBeam.visible = false; job.slot.filled = true; setSlot(job.slot, true); loaded = false; // the hook is empty now
    cycleT0 = lastI; // the next girder's turn starts
    emit('vs:beam-set', { count: setCount(), total: TOTAL });
  }
  function endIdle(tt) { // the crane is back at rest, its hook on the stack: it picks up the next girder (fetch)
    if (!job.seated) seatIdle();
    job = null; idleBeam.visible = false; lastMove = tt;
    if (setCount() === TOTAL) queued = 0;
    if (YARD) fetch = { t0: tt, lower: 0, hFrom: hookOver(Math.max(0, yardN() - 1)), s0: scrollP() };
    else { beam.visible = true; loaded = true; if (!atTop()) handOver(tt, { th: TH0, r: R0, y: Y0, yaw: TH0 }); }
  }
  // fetch, per frame: the empty hook comes down (uninterruptible), takes the top girder, hoists it (scroll: hand-over)
  function fetchStep(tt, dt, sNow) {
    const f = fetch;
    if (!f.attached) {
      if (tt - f.t0 < f.lower) return;
      const n = yardN() - 1; // the top girder becomes the hook's
      f.attached = true; loaded = true; f.y0 = yardY(Math.max(0, n)); f.k = 0; f.s0 = sNow;
      beam.visible = true;
      if (Math.abs(sNow - f.s0) > ID.topProgress) { handOver(tt, { th: TH0, r: R0, y: f.y0, yaw: TH0 }); fetch = null; } // scrolled meanwhile
      return;
    }
    if (Math.abs(sNow - f.s0) > ID.topProgress) { handOver(tt, { ...shown }); fetch = null; return; } // scrolled while hoisting
    f.k += dt / (ID.hoist * (Y0 - f.y0) / (Y0 - yardY(0))) * (queued ? 3 : 1); // quicker when V is waiting
    if (f.k >= 1) { fetch = null; if (!atTop()) handOver(tt, { ...shown }, BACK); } // off the top: back to the story's pose
  }
  // the pose while fetching (frame(), the story branch): at rest, the hook coming down / the girder going up
  function fetchPose(p, tt) {
    p.th = TH0; p.r = R0; p.yaw = TH0;
    if (!fetch.attached) { p.empty = true; p.hookY = lerp(fetch.hFrom, hookOver(Math.max(0, yardN() - 1)), ease(clamp((tt - fetch.t0) / Math.max(fetch.lower, 1e-3)))); }
    else p.y = lerp(fetch.y0, Y0, ease(clamp(fetch.k)));
  }
  // the stack: as many girders as are left, faded with the crane. A reset gives it its girders back quietly (off
  // screen, no show): the crane already holds the one it sets first
  function placeYard(show) {
    yardM.opacity = yardJ.opacity = show;
    const n = yardN();
    yard.forEach((m, i) => { m.visible = i < n && show > .02; });
  }
  // after the preloader: the hook comes down to the stack for the first girder
  function startFetchAfterIntro(tt) { cycleT0 = tt; loaded = false; beam.visible = false; fetch = { t0: tt, lower: ID.lower, hFrom: REST_HOOK, s0: scrollP() }; }
  // the reset: the four lift off one after another and vanish; the crane sets off again RESTART s after the last
  const LIFT = .6, LIFT_GAP = .12, RESTART = ID.restartDelay;
  function resetStep(tt) {
    const t = tt - resetAt;
    SLOTS.forEach((sl, j) => { const k = clamp((t - j * LIFT_GAP) / LIFT); k >= 1 ? setSlot(sl, false) : setSlot(sl, true, k ** 3 * 14); });
    if (t >= LIFT + (TOTAL - 1) * LIFT_GAP) { SLOTS.forEach((sl) => { sl.filled = false; }); resetAt = -1; startAt = tt + RESTART; cycleT0 = tt; }
  }
  const resetBeams = () => {
    if (job || fetch || resetAt !== -1 || setCount() < TOTAL || !idleOk() || !atTop()) return;
    resetAt = -2; // set on the next frame (its clock)
    emit('vs:beam-set', { count: 0, total: TOTAL });
  };
  // the hint's state (home.js): shown on top or while V can still send the girder to its seat; V usable; Reset offered
  function ui(ok) {
    const top = ok && atTop(), busy = resetAt !== -1;
    const v = ok && !busy && ((inZone() && room() > 0) || canResume());
    const reset = top && !busy && !job && !fetch && setCount() === TOTAL;
    const sig = `${top || v}|${v}|${reset}`;
    if (sig !== uiSig) { uiSig = sig; emit('vs:crane-ui', { hint: top || v, v, reset }); }
  }
  // per frame: the state machine above. abort (section 6 replay): finish at once
  function idleStep(tt, dt, abort) {
    const ok = idleOk(), sNow = scrollP();
    if (lastMove < 0 || Math.abs(sNow - scrollSeen) > 1e-6 || !ok) { scrollSeen = sNow; lastMove = tt; }
    if (abort) { // the replay takes the crane: frame and hook as the story wants them
      if (job) endIdle(tt);
      hand = null; owed = null; fetch = null; queued = 0; wantResume = false;
      if (!loaded) { loaded = true; beam.visible = true; }
      ui(false); return null;
    }
    if (resetAt === -2) resetAt = tt;
    if (resetAt >= 0) { resetStep(tt); ui(ok); return null; }
    const top = ok && atTop();
    if (owed && (sp >= SP_COMMIT || (top && !hand))) owed = null; // the story has it now / home again (the plain idle takes over)
    if (startAt >= 0 && tt >= startAt) { startAt = -1; if (top) queued = Math.max(queued, 1); } // after a reset
    if (fetch) fetchStep(tt, dt, sNow);
    if (!job && ok && !fetch && loaded) {
      const resume = owed && (wantResume ? canResume() : tt - lastMove > ID.delay);
      if (resume) startJob(owed.slot, tt, owed.u, { ...shown }); // back to the seat it was going to
      else if (ok && inZone()) { // on top, or anywhere the crane still holds the story's girder: from the pose it has
        const next = SLOTS.find((sl) => !sl.filled);
        if (next && (queued > 0 || tt - lastMove > ID.delay)) { queued = Math.max(0, queued - 1); startJob(next, tt, 0, atTop() && !hand ? null : { ...shown }); }
      }
    }
    wantResume = false;
    if (job && !job.seated && Math.abs(sNow - job.s0) > ID.topProgress) { // scrolled while carrying: hand-over
      owed = { slot: job.slot, u: job.u }; handOver(tt, { ...shown });
      job = null; idleBeam.visible = false; beam.visible = true; queued = 0; lastMove = tt;
    }
    if (job) {
      // scrolled once it has let go: home quicker (the story's girder waits for it, spC)
      job.u += dt * (job.seated && Math.abs(sNow - job.s0) > ID.topProgress ? 2.5 : 1);
      if (!job.seated && job.u >= ID.times.seatAt) seatIdle();
      if (job.u >= ID.times.returnEnd) endIdle(tt);
    }
    ui(ok);
    return job;
  }
  // V / Enter (Enter only with nothing focused, so it never steals a link's or a button's Enter), or the hint button;
  // never more lifts than empty seats
  const requestBeam = () => {
    if (!idleOk() || resetAt !== -1) return;
    if (canResume()) wantResume = true;
    else if (inZone() && room() > 0) queued = Math.min(queued + 1, ID.maxQueue);
    else return;
    emit('vs:beam-queued');
  };
  if (TOTAL && !reduce) {
    addEventListener('keydown', (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const isV = e.key === 'v' || e.key === 'V', isEnter = e.key === 'Enter';
      if (!isV && !isEnter) return;
      const a = document.activeElement, typing = a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
      if (typing || (isEnter && a && a !== document.body)) return;
      requestBeam();
    });
    document.addEventListener('vs:beam-request', requestBeam);
    document.addEventListener('vs:beam-reset', resetBeams);
  }
  // the last girder's bolts go in one after another once it sits on its seats (config.scroll.boltsStart / boltsLength)
  let boltsShown = -1;
  function seatBolts(sp) {
    if (!lastJ) return 0;
    const b = clamp((sp - S.boltsStart) / S.boltsLength), n = lastJ.list.length;
    if (Math.abs(b - boltsShown) < 1e-4) return b;
    boltsShown = b;
    lastJ.list.forEach((m, j) => { const k = clamp((b - j / n * .6) / .4), s = k > 0 ? easeOutBack(k) : 0; lastJ.im.setMatrixAt(j, _j.copy(m).multiply(_h.makeScale(s, s, s))); });
    lastJ.im.instanceMatrix.needsUpdate = true; return b;
  }
  introUpdate(99); // joints in place on the complete frame (the preloader's first frame starts it again from empty)
  let craneIntro = INTRO > 0; // true while the preloader crane is running
  // section 6: virtual preloader time set by the scroll (null = the scroll story)
  let replay = null, replayShown = null;
  const REPLAY_END = IC.returnEnd;
  function setReplay(t) { replay = t === null ? null : clamp(t, 0, REPLAY_END); }
  let contentIn = false;
  if (craneIntro) beam.visible = false; // the last girder appears on the hook once the crane is back at rest (off screen)

  const cv = canvas;
  const away = { p: 0 }; // 0 → 1 while section 2 rises: the camera backs off (SCENE.section2.shrink)
  if (INTRO) lockScroll(true);
  let t0 = -1, introDone = !INTRO;
  const st = ScrollTrigger.create({ trigger: track, start: 'top top', end: 'bottom bottom' });
  const mm = gsap.matchMedia();
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', still: '(prefers-reduced-motion: reduce)' }, ctx => {
    const S2 = SCENE.section2, scrub = ctx.conditions.motion ? S2.scrub : true;
    // while the steps of section 2 rise over the scene the building moves up (canvas) and shrinks (camera, away.p)
    gsap.timeline({ scrollTrigger: { trigger: section2, start: 'top bottom', end: S2.end, scrub } })
      .fromTo(cv, { yPercent: 0 }, { yPercent: ctx.conditions.motion ? S2.pushUpPercent : 0, ease: S2.ease || 'none' }, 0)
      .fromTo(away, { p: 0 }, { p: ctx.conditions.motion ? 1 : 0, ease: S2.ease || 'none' }, 0);
    // hiding the canvas is left to home.js: it hides it only once every column of section 2 covers the screen
    if (!ctx.conditions.motion) gsap.fromTo(cv, { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: section2, start: S2.fadeStart, end: S2.end, scrub: true } });
  });
  const scrollP = () => st.progress;
  // ---------- section 6: the whole 3D journey again, behind it ----------
  // While section 6 is on screen the canvas is shown (home.js hid it under section 2) and put back where section 2's
  // parallax moved it from. Its scroll (from its top at the screen's top to the end of the page) plays the journey
  // again from the very start, on its own clock (the hero and the preloader are not touched): the preloader (frame
  // rising, the crane setting the near girder), then the scroll story (the last girder carried in, seated, green, the
  // crane leaving, the camera pulling back to the frontal view), at one steady pace = the hero's (outroLen). Leaving
  // it, the canvas hides again.
  const outro = { on: false, d: 0, ds: 0 }; // d: px scrolled into the journey, ds: followed (smoothed)
  let outroPrev = { visibility: '', opacity: '' };
  const showOutro = (on) => {
    if (on === outro.on) return;
    outro.on = on;
    if (on) { // shown whatever section 2 left (hidden; faded with reduced motion), restored on the way out
      outroPrev = { visibility: cv.style.visibility, opacity: cv.style.opacity };
      cv.style.visibility = ''; cv.style.opacity = '1';
    } else { cv.style.visibility = outroPrev.visibility; cv.style.opacity = outroPrev.opacity; }
    gsap.set(cv, { y: on ? -(reduce ? 0 : SCENE.section2.pushUpPercent) / 100 * cv.offsetHeight : 0 }); // undoes section 2's yPercent
    needFirst = true;
  };
  const stepPx = () => 111 * Math.max(1, innerWidth / 1920); // section 5's see-through step (--step-h)
  const outroD = (self) => Math.max(0, self.scroll() - (self.start + stepPx() + innerHeight));
  // the journey's scroll lengths, at the hero's pace: the story (sp 0 → 1) over as much scroll as the hero's track;
  // the preloader so that its crane moves as fast per px as the hero's crane does (carry → seat: the preloader's
  // seatAt − carryStart seconds against the hero's 0 → assemblyEnd), × SCENE.outro.replaySpeed
  const outroLen = () => {
    const story = Math.max(1, track.offsetHeight - innerHeight);
    const pxPerSec = (S.assemblyEnd * story) / (IC.seatAt - IC.carryStart) * (SCENE.outro.replaySpeed || 1);
    return { story, replay: REPLAY_END * pxPerSec };
  };
  // the section is as tall as the journey (+ a screen): set before every ScrollTrigger refresh (resize too)
  const outroScene = outroEl; // .s6-scene (home.js)
  const sizeOutro = () => { if (outroScene) { const L = outroLen(); outroScene.style.height = `${Math.round(innerHeight + L.replay + L.story)}px`; } };
  if (outroScene) { sizeOutro(); ScrollTrigger.addEventListener('refreshInit', sizeOutro); }
  const watchOutro = () => outroEl && ScrollTrigger.create({
      // from when section 5's see-through step (111 above this section, Section5.astro) comes on screen: the scene
      // shows through it. After section 5's pin (refreshPriority)
      trigger: outroEl, start: () => `top bottom+=${stepPx()}`, end: 'bottom top', invalidateOnRefresh: true, refreshPriority: -1,
      onToggle: (self) => showOutro(self.isActive),
      // d: px from when section 5 has gone (this section's top at the screen's top; until then the step shows the
      // journey's first frame); the trigger itself runs on to 'bottom top' (never reached) so it stays active, and
      // the canvas shown, at the very end of the page
      onUpdate: (self) => { outro.d = outroD(self); },
      onRefresh: (self) => { outro.d = outroD(self); },
    }); // created at the end of init (watchOutro()), once the render state it touches exists
  // frontal view: the camera distance at which the plinth's width (along z, square to the camera) is F.fitWidth of
  // the view's width, measured at the plinth's near face (the widest on screen); the view is all but level
  const PW = 5 * SP + B.plinth.margin, NEAR_X = CX + 1.5 * SP - (3 * SP + B.plinth.margin) / 2;
  const frontalRadius = (F) => PW / (F.fitWidth * 2 * Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + (CX + F.targetX - NEAR_X);

  let mx = 0, my = 0, smx = 0, smy = 0, sp = scrollP();
  // the crane's own story progress: the crane and the last girder follow it, the camera follows sp. It holds while the
  // crane has no girder of the story's on its hook (an idle lift on its way home, the hook going down to the yard or
  // hoisting), and never runs faster than CRANE_RATE: scrolled while the crane is busy, it first goes back for the
  // girder, then carries it in and seats it, catching up with the scroll, never skipping the carry (the girder never
  // turns up in its seat without the crane having brought it)
  let spC = sp, vC = 0; // vC: its speed (progress / s), eased so it never starts or stops dead
  const CRANE_RATE = 0.6; // story progress per second at most (0 → assemblyEnd in ≈ 0.9 s; was 0.3, user: nearer the deployed pace)
  // the girder on the rope answers the cursor on its own (config.crane.sway.cursor): the camera's orbit (cursor) reads
  // as the crane moving, rigid; the girder on its slings lags behind and swings back and forth, a damped pendulum.
  // po = its offset (world x / z), pv = its speed, oPrev = last frame's orbit (deg)
  const po = { x: 0, z: 0 }, pv = { x: 0, z: 0 }; let oPrev = null;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  // main viewport = the screen less the right rail. The canvas stays full screen (no buffer resize while it moves);
  // the camera frames the view for the area left of the rail (aspect of that area, view offset spilling the extra
  // width under the rail), so the composition shifts over as the rail comes in (site.js 'vs:rail-in').
  const view = { r: 0 }; // px of the right edge given to the rail
  const railW = () => document.getElementById('rail')?.offsetWidth || 0;
  function applyView() {
    const w = innerWidth, h = innerHeight, vw = Math.max(1, w - view.r);
    camera.aspect = vw / h; camera.fov = w < CAM.mobileBreakpoint ? CAM.fovMobile : CAM.fov;
    if (view.r > 0) camera.setViewOffset(vw, h, 0, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  function resize() { renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight, false); if (railIn) view.r = railW(); applyView(); }
  let railIn = false;
  const onRailIn = (e) => {
    if (railIn) return; railIn = true;
    const d = e?.detail?.duration ?? 0;
    if (!d || prefersReducedMotion()) { view.r = railW(); applyView(); return; }
    gsap.to(view, { r: railW(), duration: d, ease: 'power3.inOut', onUpdate: applyView });
  };
  if (window.__vsRailIn) onRailIn(); else document.addEventListener('vs:rail-in', onRailIn, { once: true });
  addEventListener('resize', resize); resize();

  const tgt = V();
  // capture override (asset export): fixes scroll progress / intro camera and options for a still frame
  let still = null;
  const skyTexture = scene.background;
  function frame(now) {
    // canvas fully covered by section 2 (autoAlpha 0 → visibility hidden): skip the GPU work
    if (!still && introDone && cv.style.visibility === 'hidden') { needFirst = true; return; }
    // menu open: the scene sits blurred under the overlay, nothing to redraw (the slide is a CSS transform)
    if (!still && introDone && document.body.classList.contains('menu-open')) { needFirst = true; return; }
    const tt = now / 1000;
    // section 6 (its own journey, apart from the hero's): its scroll is the clock, at one steady pace from start to
    // end: the preloader on replay time, then the scroll story on its own progress (outroSp); the hero's sp is left
    // alone. Followed with the hero's smoothing, so it feels the same
    const outroOn = !still && outro.on;
    let outroSp = null;
    if (outroOn) {
      const dt6 = lastT < 0 ? 1 / 60 : Math.min(0.1, tt - lastT);
      outro.ds += (outro.d - outro.ds) * (reduce ? 1 : 1 - Math.pow(1 - S.followSmoothing, dt6 * 60));
      const L = outroLen();
      if (outro.ds < L.replay) setReplay((outro.ds / L.replay) * REPLAY_END);
      else { setReplay(null); outroSp = clamp((outro.ds - L.replay) / L.story); }
    } else { outro.ds = outro.d; if (replay !== null) setReplay(null); }
    if (still) sp = still.sp;
    else { // frame-rate independent follow (same feel at 60 and 120 Hz); ScrollSmoother already eases the scroll
      const dt = lastT < 0 ? 1 / 60 : Math.min(0.1, tt - lastT);
      sp += (scrollP() - sp) * (reduce ? 1 : 1 - Math.pow(1 - S.followSmoothing, dt * 60));
    }
    lastT = tt;
    if (t0 < 0) t0 = tt;
    const it = tt - t0;
    // section 6 replay: the story is held at its start (sp 0) and the preloader runs on replay time
    const rp = !still && introDone && replay !== null;
    let replayMoved = false;
    if (rp && replay !== replayShown) { introUpdate(replay); replayShown = replay; replayMoved = true; }
    else if (!rp && replayShown !== null) { // back to the scroll story: frame complete, near girder in place
      replayShown = null; introUpdate(99); beam.visible = true; nearBeam.position.copy(NEAR); nearBeam.rotation.y = 0; replayMoved = true;
    }
    const spv = rp ? 0 : outroSp ?? sp, itE = rp ? replay : it;
    const craneOn = rp ? replay < REPLAY_END : craneIntro; // the preloader crane is working
    if (rp) beam.visible = !craneOn; // the last girder hangs on the hook once the crane is back at rest
    // idle crane (above): a lift in progress drives the crane as the preloader's does; the replay / section 6 end it
    const dtI = lastI < 0 ? 0 : Math.min(.1, tt - lastI); lastI = tt;
    const ij = still ? null : idleStep(tt, dtI, rp || outroOn);
    // the crane's progress (spC, above): held while it is busy without the story's girder, else after spv at CRANE_RATE
    // (held too until the ground hoist is done: the scroll meanwhile speeds the hoist up, by as much as it moves)
    if (still) hoistQ = 2;
    else if (hoistQ < 2 && !craneIntro) {
      const ds = Math.max(0, spv - hoistSp) / HO.scroll; // the scroll's share: HO.scroll of story progress per phase
      const base = dtI / (hoistQ < 1 ? HO.down : HO.up); // its own pace; a scroll speeds it up to HO.fast × that, no more
      hoistQ = Math.min(2, hoistQ + Math.min(base + ds, base * (HO.fast ?? 1e9)));
    }
    hoistSp = spv;
    if (still || reduce || rp || outroOn || (!TOTAL && !HO)) spC = spv;
    else if (!(job || fetch || !loaded || hoistQ < 2)) { // eased follow: aims at closing the gap, capped at CRANE_RATE
      const want = clamp((spv - spC) * 5, -CRANE_RATE, CRANE_RATE);
      vC += (want - vC) * (1 - Math.exp(-dtI * 9));
      spC += vC * dtI;
      if (Math.abs(spv - spC) < 1e-4 && Math.abs(vC) < 1e-3) { spC = spv; vC = 0; }
    } else vC = 0;
    const p = pose(spC);
    if (hand && !still) { // after a hand-over (idle crane): from the crane's pose then into the story's
      const w = handWeight(tt, spC);
      if (w > 0) {
        // the girder still hooked moves like a crane would: one held low (being lowered into its seat, or still being
        // hoisted from the yard) first goes straight up to the travel height, then across; across it stays at the
        // travel height and only comes down to the story's height (the last seat) over the last part, once above it.
        // A function of w, so scrolling back runs the same path in reverse.
        const u = 1 - w, low = hand.y < Y0 - .3;
        const uy = smooth(low ? clamp(u / .4) : u), uh = smooth(low ? clamp((u - .3) / .7) : u);
        const yUp = lerp(hand.y, Math.max(p.y, Y0, hand.y), uy);
        p.y = lerp(yUp, p.y, smooth(clamp((uh - .6) / .4)));
        // across it heads straight for where the story will be once merged (its pose at spEnd), not for the story's pose
        // now (still near rest just after the scroll starts: the crane would swing back first, then on to the last
        // seat): one sweep. At w = 0 the scroll is at spEnd, so that pose is the story's own (no jump)
        const pe = hand.w0 < 0 ? pose(Math.max(spC, hand.spEnd)) : p;
        p.th = lerp(hand.th, pe.th, uh); p.r = lerp(hand.r, pe.r, uh); p.yaw = lerp(hand.yaw, pe.yaw, uh); p.hw = w;
      }
    }
    if (fetch && !still) fetchPose(p, tt); // the yard: hook coming down / girder going up
    if (hoistQ < 2) { // the ground hoist: the hook down to the girder (empty), then the girder up (its sway with it)
      if (hoistQ < 1) { p.empty = true; p.hookY = lerp(REST_HOOK, BEAM_GROUND + BH / 2 + 2.6, ease(hoistQ)); p.y = BEAM_GROUND; p.up = 0; }
      else { const u = ease(hoistQ - 1); p.y = lerp(BEAM_GROUND, p.y, u); p.up = u; }
    }
    applyLook(lookAt(spv));

    // page content comes in as the crane is about to lower the girder (config intro.crane.contentAt; site.js listens)
    if (!contentIn && (!craneIntro || it >= (IC.contentAt ?? IC.seatAt))) { contentIn = true; window.__vsContentIn = true; document.dispatchEvent(new Event('vs:content-in')); }
    if (craneIntro && (still || it >= IC.returnEnd)) {
      craneIntro = false; beam.visible = true; nearBeam.position.copy(NEAR); nearBeam.rotation.y = 0;
      if (YARD && !still) startFetchAfterIntro(tt); // the hook goes down to the yard for the first girder
      // the preloader is over (the crane back at rest): the hero cursor may show now (home.js)
      window.__vsPreloadDone = true; document.dispatchEvent(new Event('vs:preload-done'));
    }
    const cj = craneOn ? { c: introCrane(itE), b: nearBeam, J: NEAR_J, t: itE, tm: IC }
      : ij ? { c: craneJob(ij.u, ij.slot, ID.times, Y0, YARD ? hookOver(Math.max(0, yardN() - 1)) : REST_HOOK, ij.start), b: idleBeam, J: ij.slot, t: ij.u, tm: ID.times } : null;
    if (ij?.from) { // easing back onto the idle path from where the crane was (V / the wait after a hand-over)
      const k = ease(clamp((tt - ij.f0) / RESUME)), c = cj.c, f = ij.from;
      c.th = lerp(f.th, c.th, k); c.r = lerp(f.r, c.r, k); c.y = lerp(f.y, c.y, k); c.yaw = lerp(f.yaw, c.yaw, k);
      if (c.carrying) c.hookY = c.y + BH / 2 + 2.6;
      if (k >= 1) ij.from = null;
    }
    if (cj) {
      const c = cj.c;
      shown = { th: c.th, r: c.r, y: c.y, yaw: c.yaw };
      slew.rotation.y = c.th;
      trolley.position.set(c.r, yb - .35, 0);
      const tx = CXc + c.r * Math.cos(c.th), tz = CZc - c.r * Math.sin(c.th), ty = MAST + yb - .65;
      // the cursor's pendulum, while it carries: the girder swings, the hook block only a little (sway.hook)
      const bx = c.carrying ? tx + po.x : tx, bz = c.carrying ? tz + po.z : tz, HK = K.sway.hook ?? .25;
      const hx = c.carrying ? tx + po.x * HK : tx, hz = c.carrying ? tz + po.z * HK : tz;
      if (c.carrying) { cj.b.position.set(bx, c.y, bz); cj.b.rotation.y = c.yaw; }
      else if (cj.b === nearBeam) { nearBeam.position.copy(NEAR); nearBeam.rotation.y = 0; }
      hook.position.set(hx, c.hookY, hz); hook.rotation.y = c.carrying ? c.yaw : c.th;
      rod(rods[0], pa[0].set(hx - .25, c.hookY + .65, hz), pa[1].set(tx - .25, ty, tz), .05);
      rod(rods[1], pa[2].set(hx + .25, c.hookY + .65, hz), pa[3].set(tx + .25, ty, tz), .05);
      if (c.carrying) {
        hookAtt[0] = hookAtt[1] = 1;
        const ax = Math.sin(c.yaw), az = Math.cos(c.yaw), q = BL * .3, top = c.y + BH / 2;
        rod(rods[2], pa[4].set(bx + ax * q, top, bz + az * q), pa[5].set(hx, c.hookY - .65, hz), .04);
        rod(rods[3], pa[6].set(bx - ax * q, top, bz - az * q), pa[7].set(hx, c.hookY - .65, hz), .04);
      } else { // let go: the slings fall free from the seated girder's top (yaw 0) and hang under the hook
        const k = easeOutBack(clamp((cj.t - cj.tm.seatAt) / (cj.tm.releaseEnd - cj.tm.seatAt + .5))), q = BL * .3, T = cj.J.T, top = T.y + BH / 2;
        const qx = Math.sin(cj.J.yaw) * q, qz = Math.cos(cj.J.yaw) * q;
        looseSling(rods[2], pa[4].set(T.x + qx, top, T.z + qz), tx, c.hookY - .65, tz, c.th, 1, k, pa[5]);
        looseSling(rods[3], pa[6].set(T.x - qx, top, T.z - qz), tx, c.hookY - .65, tz, c.th, -1, k, pa[3]);
      }
    } else {
    slew.rotation.y = p.th;
    shown = { th: p.th, r: p.r, y: p.y, yaw: p.yaw };
    trolley.position.set(p.r, yb - .35, 0);
    // hanging on its slings the girder never quite rests: a slow pendulum (hook and all, the hoist cables lean) and a
    // slight twist; it settles as the girder seats (config.crane.sway)
    const swayK = reduce || p.empty ? 0 : (1 - p.seat) * (1 - (p.hw || 0)) * (p.up ?? 1), sway = K.sway.amp * swayK;
    const tx0 = CXc + p.r * Math.cos(p.th), tz0 = CZc - p.r * Math.sin(p.th);
    const free = p.ret > 0;
    const pk = p.empty ? 0 : (1 - p.seat) * (p.up ?? 1); // the cursor's pendulum, while it hangs (not on the ground)
    const bxw = free ? CX : tx0 + Math.sin(tt * .9) * sway + po.x * pk, bzw = free ? GZ : tz0 + Math.cos(tt * .7) * sway + po.z * pk;
    const yawS = p.yaw + (free ? 0 : Math.sin(tt * .55 + 1) * K.sway.twist * swayK);
    beam.position.set(bxw, p.y, bzw); beam.rotation.y = yawS;
    const HK = K.sway.hook ?? .25; // the hook block takes only a little of the girder's swing (its cables lean a touch)
    const hx = free ? tx0 : tx0 + (bxw - tx0) * HK, hz = free ? tz0 : tz0 + (bzw - tz0) * HK, hookY = p.empty ? p.hookY
      // let go: the rope is reeled in quickly (first third of the swing home) up to the rest height, clear of the girder
      : lerp(p.y + BH / 2 + 2.6, REST_HOOK, ease(clamp((spC - S.craneReturnStart) / (S.craneReturnLength * .35))));
    hook.position.set(hx, hookY, hz); hook.rotation.y = free ? p.th : yawS;
    const ty = MAST + yb - .65, tx = CXc + p.r * Math.cos(p.th), tz = CZc - p.r * Math.sin(p.th);
    const ax = Math.sin(free ? p.yaw : yawS), az = Math.cos(free ? p.yaw : yawS), q = BL * .3, top = p.y + BH / 2;
    rod(rods[0], pa[0].set(hx - .25, hookY + .65, hz), pa[1].set(tx - .25, ty, tz), .05);
    rod(rods[1], pa[2].set(hx + .25, hookY + .65, hz), pa[3].set(tx + .25, ty, tz), .05);
    if (p.empty) { // the hook on its way down to the yard: the slings hang straight under it
      looseSling(rods[2], pa[4].set(hx, hookY, hz), hx, hookY - .65, hz, p.th, 1, 1, pa[5]);
      looseSling(rods[3], pa[6].set(hx, hookY, hz), hx, hookY - .65, hz, p.th, -1, 1, pa[3]);
    } else if (!free) { hookAtt[0] = hookAtt[1] = 1; rod(rods[2], pa[4].set(bxw + ax * q, top, bzw + az * q), pa[5].set(hx, hookY - .65, hz), .04); rod(rods[3], pa[6].set(bxw - ax * q, top, bzw - az * q), pa[7].set(hx, hookY - .65, hz), .04); }
    else { // let go: the slings fall free from the seated girder (where they held it) and hang straight under the hook
      const k = easeOutBack(clamp((spC - S.craneReturnStart) / (S.craneReturnLength * .45)));
      looseSling(rods[2], pa[4].set(CX + ax * q, top, GZ + az * q), hx, hookY - .65, hz, p.th, 1, k, pa[5], top + .03);
      looseSling(rods[3], pa[6].set(CX - ax * q, top, GZ - az * q), hx, hookY - .65, hz, p.th, -1, k, pa[3], top + .03);
    }
    }
  

    if (still) { smx = smy = 0; } else { smx += (mx - smx) * MS.smoothing; smy += (my - smy) * MS.smoothing; }
    if (!introDone) { introUpdate(it); if (it > INTRO_END + .2) { introDone = true; introUpdate(99); lockScroll(false); } }
    const ivAt = (x) => ease(clamp((x - IN.cameraStart) / (IN.duration + IN.cameraEndExtra - IN.cameraStart)));
    const iv = still ? still.iv : rp ? ivAt(itE) : INTRO ? ivAt(it) : 1; // 0 = overview, 1 = hero view
    // the ground grid: on from the hero view (the look blend leaves it alone); in the preloader it comes in with the
    // camera's move from the overview, so the frame goes up on a clean ground
    if (grid) { grid.material.opacity = LK_.grid.opacity * iv; grid.visible = grid.material.opacity > 0.002; }
    // z: 0 hero view → 1 square-on elevation. During the preloader it is the intro camera (1 - iv, from the wide
    // overview); after it, the scroll zoom to the frontal view, linear so it moves evenly with the scroll.
    // the pull-back eases in and out (sine): it starts where the hero move stops (both at rest), so there is no jolt
    // between them, and it settles into the frontal view instead of stopping dead
    const zs = clamp((spv - S.zoomStart) / S.zoomLength), e = ease(clamp(spv / S.assemblyEnd)), z = Math.max(easeSine(zs), 1 - iv);
    const H = CAM.hero, F = zs >= 1 - iv ? CAM.frontal : CAM.overview;
    const fitR = F.fitWidth ? frontalRadius(F) : F.refAspect ? F.radius * Math.max(1, F.refAspect / camera.aspect) : F.radius;
    // the preloader's wide view, flattened (user: the building square-on to the screen): the camera stands flat × as far
    // with a lens that narrow, so the building keeps its size on screen but the rows behind the facade hardly spread
    // out. Eased off with the intro camera (a dolly zoom: the framing holds), gone at the hero view; the fog goes with it
    const flat = F === CAM.overview ? 1 + ((CAM.overview.flat ?? 1) - 1) * (1 - iv) : 1;
    const fov0 = innerWidth < CAM.mobileBreakpoint ? CAM.fovMobile : CAM.fov;
    const fovF = 2 * Math.atan(Math.tan(fov0 * Math.PI / 360) / flat) * 180 / Math.PI;
    if (Math.abs(camera.fov - fovF) > 1e-4) { camera.fov = fovF; camera.updateProjectionMatrix(); }
    scene.fog.near = SCENE.fog.near * flat; scene.fog.far = SCENE.fog.far * flat;
    const ang = (lerp(lerp(H.angle[0], H.angle[1], e), F.angle, z) + smx * MS.orbitDeg * iv) * Math.PI / 180;
    const rad = flat * lerp(lerp(H.radius[0], H.radius[1], e), fitR, z) * (1 + SCENE.section2.shrink * (rp || outroOn ? 0 : away.p)), hgt = lerp(lerp(CH + H.heightAboveRoof[0], CH + H.heightAboveRoof[1], e), HMAX * F.heightRatio, z) - smy * MS.lift * iv;
    { // the pendulum (above): kicked by the cursor's orbit only (not the scroll's camera move), applied next frame
      const oa = smx * MS.orbitDeg * iv, SW = K.sway, w = 2 * Math.PI / SW.period, dt = Math.min(.05, dtI);
      if (still) { po.x = po.z = pv.x = pv.z = 0; }
      else if (oPrev !== null && dt > 0) {
        const d = (oa - oPrev) * Math.PI / 180 * rad * SW.cursor; // the camera's move this frame (along its orbit)
        pv.x += -Math.sin(ang) * d; pv.z += Math.cos(ang) * d;
        pv.x += (-w * w * po.x - 2 * SW.damping * w * pv.x) * dt; pv.z += (-w * w * po.z - 2 * SW.damping * w * pv.z) * dt;
        po.x += pv.x * dt; po.z += pv.z * dt;
        const m = Math.hypot(po.x, po.z); if (m > SW.cursorMax) { po.x *= SW.cursorMax / m; po.z *= SW.cursorMax / m; }
        if (m < 1e-3 && Math.hypot(pv.x, pv.z) < 1e-3) po.x = po.z = pv.x = pv.z = 0;
      }
      oPrev = oa;
    }
    tgt.set(lerp(CX, CX + F.targetX, z), lerp(lerp(CH + H.targetAboveRoof[0], CH + H.targetAboveRoof[1], e), HMAX * F.targetHeightRatio, z), lerp(lerp(GZ + H.targetZOffset[0], GZ + H.targetZOffset[1], e), F.targetZ, z));
    // the crane fades with the scroll zoom; during the preloader it stays visible (it is working)
    const zc = craneOn ? zs : Math.min(z, easeSine(clamp((spC - S.zoomStart) / S.zoomLength))); // not before the crane is done
    const show = still?.hideCrane ? 0 : 1 - clamp((zc - S.craneFadeStart) / S.craneFadeLength);
    for (const m of [craneM, dark, concrete, cableMat]) m.opacity = show;
    lightSt.v = lampLevel(tt);
    const lv = lightSt.v * show; // the lamps fade with the crane
    lensM.color.copy(LAMP_OFF).lerp(LT_C, lightSt.v); lensM.opacity = show;
    glowM.opacity = lv; beamM.opacity = lv * (LT.cone ?? .1);
    for (const l of lamps) l.halo.visible = l.cone.visible = lv > .002; // off: only the dark lamp housings show
    for (const sp of lampSpots) sp.intensity = lv * (LT.spot ?? 60);
    if (YARD) placeYard(show);
    base.visible = slew.visible = hook.visible = show > .02; for (const r of rods) r.visible = show > .02; // the slings too: they stay on the hook after it lets go
    slingHooks.forEach((h, i) => { // the hook at the sling's end; the sling now ends at the hook's top
      const r = rods[i + 2]; h.position.copy(r.position); h.position.y -= HOOK_SINK * hookAtt[i]; h.visible = r.visible;
      _hB.set(0, r.scale.y, 0).applyQuaternion(r.quaternion).add(r.position); // the sling's other end (the hook block)
      rod(r, _hA.copy(h.position).setY(h.position.y + HOOK_H), _hB, .04);
    });
    const g = p.seat * (1 - ease(clamp((spC - S.greenFadeStart) / S.greenFadeLength))); // green fades back to steel as the hook lets go
    lastM.color.copy(STEEL).lerp(ACC, g); lastM.emissive.copy(ACC).multiplyScalar(MT.lastBeamGlow * g);
    lastBoltM.color.copy(JOINT).lerp(ACC, g); lastBoltM.emissive.copy(ACC).multiplyScalar(MT.lastBeamGlow * g);
    const bolts = seatBolts(spC);
    camera.position.set(tgt.x + Math.cos(ang) * rad, hgt, tgt.z + Math.sin(ang) * rad);
    camera.lookAt(tgt);
    // render on demand: skip the GPU work when nothing on screen changed (idle hero, between wheel ticks)
    const objSig = [beam.position.x, beam.position.y, beam.position.z, beam.rotation.y, hook.position.x, hook.position.y, hook.position.z,
      slew.rotation.y, nearBeam.position.x, nearBeam.position.y, nearBeam.position.z, show, g, bolts, ij ? ij.u : -1, resetAt, fetch ? (fetch.attached ? fetch.k : tt - fetch.t0) : -1];
    // grid streak: drawn in the scene only, so it redraws without the shadow map
    streakBusy = Math.abs(scrollP() - sp) > 1e-3 || Math.abs(vC) > 1e-3;
    const stk = streakStep(tt, !still && iv > .3 && !rp && !outroOn); // as soon as the grid fades in (the camera zooming in to the hero view)
    const camSig = [camera.position.x, camera.position.y, camera.position.z, tgt.x, tgt.y, tgt.z, view.r, stk, lv]; // view.r: the rail's share (applyView)
    const objMoved = changed(objSig, lastObj), camMoved = changed(camSig, lastCam);
    if (still || !introDone || craneIntro || replayMoved || objMoved || camMoved || needFirst) {
      if (still || !introDone || craneIntro || replayMoved || objMoved || needFirst) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      needFirst = false;
    }
    lastObj = objSig; lastCam = camSig;
  }
  let lastT = -1, lastObj = [], lastCam = [], needFirst = true;
  const changed = (a, b) => a.length !== b.length || a.some((v, i) => Math.abs(v - b[i]) > 1e-4);
  addEventListener('resize', () => { needFirst = true; });
  gsap.ticker.add((time) => frame(time * 1000));
  watchOutro();

  // ---------- still frames for UI assets (used by export-panel.js on ?export) ----------
  const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
  /**
   * Renders one phase of the story as a PNG.
   * @param {{ phase: keyof typeof STILLS, width: number, height: number, transparent?: boolean, hideCrane?: boolean }} o
   * @returns {Promise<Blob>}
   */
  async function capture({ phase, width, height, transparent = false, hideCrane = false }) {
    if (!introDone) { introDone = true; introUpdate(99); lockScroll(false); }
    still = { ...STILLS[phase], hideCrane };
    scene.background = transparent ? null : skyTexture;
    renderer.setClearColor(0x000000, transparent ? 0 : 1);
    renderer.setPixelRatio(1); renderer.setSize(width, height, false);
    camera.clearViewOffset(); camera.aspect = width / height; camera.fov = CAM.fov; camera.updateProjectionMatrix();
    await nextFrame(); await nextFrame(); await nextFrame();
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
    still = null; scene.background = skyTexture; renderer.setClearColor(0x000000, 1);
    resize();
    return blob;
  }
  return { capture, stills: Object.keys(STILLS), setReplay, REPLAY_END, idleCrane: TOTAL > 0 && !reduce, beams: { total: TOTAL }, ring: ringState, setLights };
}
