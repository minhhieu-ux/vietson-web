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
const MAX_DPR = 1.5; // perf: caps the canvas resolution on retina/4K screens (the scene is a background)

export function initHeroScene({ canvas, track, section2, outro: outroEl = null }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  // ?export: keep the drawing buffer so frames can be saved as PNG (asset export panel)
  const exportMode = __VS_EXPORT__ && new URLSearchParams(location.search).has('export'); // never in production
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: exportMode }); }
  catch (err) { console.warn('[hero-scene] WebGL unavailable, showing the static background instead.', err); canvas.style.display = 'none'; window.__vsContentIn = true; document.dispatchEvent(new Event('vs:content-in')); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, MAX_DPR));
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
  for (const m of [craneM, dark, concrete]) m.transparent = true;
  const ACC = new THREE.Color(C.lastBeamAccent), STEEL = new THREE.Color(C.steel);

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

  // ---------- look blend: 0 = original look (hero at rest), 1 = upgraded look (config.look) ----------
  // The page opens on the original look; scrolling eases in the softer, brighter look (config.look.blend).
  const lookFrom = { hemi: L.hemiIntensity, sun: L.sunIntensity, env: 0, grid: 0, steel: MT.steel, crane: MT.crane, plinth: MT.plinth };
  const lookTo = { hemi: LK_.hemiIntensity, sun: LK_.sunIntensity, env: LK_.environmentIntensity, grid: LK_.grid.opacity, steel: LK_.steel, crane: LK_.crane, plinth: LK_.plinth };
  let lookMix = -1;
  function applyLook(m) {
    if (Math.abs(m - lookMix) < 1e-4) return;
    lookMix = m;
    const mix = (a, b) => a + (b - a) * m;
    hemi.intensity = mix(lookFrom.hemi, lookTo.hemi);
    sun.intensity = mix(lookFrom.sun, lookTo.sun);
    const env = mix(lookFrom.env, lookTo.env);
    for (const [mat, key] of [[steel, 'steel'], [lastM, 'steel'], [craneM, 'crane'], [plinth.material, 'plinth']]) {
      mat.metalness = mix(lookFrom[key].metalness, lookTo[key].metalness);
      mat.roughness = mix(lookFrom[key].roughness, lookTo[key].roughness);
    }
    for (const mat of [steel, lastM, craneM, dark, concrete, plinth.material]) mat.envMapIntensity = env;
    if (grid) { grid.material.opacity = mix(lookFrom.grid, lookTo.grid); grid.visible = grid.material.opacity > 0.002; }
  }
  const lookAt = (sp) => !LK_.enabled ? 0 : LK_.blend ? clamp((sp - LK_.blend.start) / (LK_.blend.end - LK_.blend.start)) : 1; // linear = even pace
  const imCol = new THREE.InstancedMesh(colG, steel, cols.length); imCol.castShadow = imCol.receiveShadow = true; scene.add(imCol);
  const _cm = new THREE.Matrix4(), _cs = new THREE.Matrix4();
  cols.forEach(([p, n], i) => imCol.setMatrixAt(i, _cm.makeTranslation(p.x, 0, p.z).multiply(_cs.makeScale(1, n * LV, 1))));
  const imBz = placeAll(bzG, bz), imBx = placeAll(bxG, bx);
  // ---------- preloader: the frame assembles itself (columns rise, then girders drop in level by level) ----------
  const GROUPS = [[imCol, cols.map(c => c[0]), 'rise'], [imBz, bz, 'drop'], [imBx, bx, 'drop']];
  const D = []; // per instance: delay (s)
  GROUPS.forEach(([im, list, kind], g) => D[g] = list.map((p, i) => kind === 'rise' ? .15 + (p.x - CX) / 45 * .5 + (30 - p.z) / 75 * .5 + Math.random() * .1 : 1.1 + Math.floor(p.y / LV) * .55 + (30 - p.z) / 75 * .35 + Math.random() * .12));
  // no preloader with reduced motion, or when BaseLayout's head script says this arrival skips it (page curtain instead)
  const INTRO = reduce || window.__vsPreload === false ? 0 : IN.duration, DUR = IN.memberDuration;
  const _m = new THREE.Matrix4(), _s = new THREE.Matrix4();
  function introUpdate(t) {
    GROUPS.forEach(([im, list, kind], g) => { list.forEach((p, i) => { const k = clamp((t - D[g][i]) / DUR), e = 1 - (1 - k) ** 3;
      if (kind === 'rise') _m.makeTranslation(p.x, p.y, p.z).multiply(_s.makeScale(1, Math.max(e, .0001) * cols[i][1] * LV, 1));
      else _m.makeTranslation(p.x, p.y + (1 - e) * 14, p.z).multiply(_s.makeScale(k > 0 ? 1 : .0001, k > 0 ? 1 : .0001, k > 0 ? 1 : .0001));
      im.setMatrixAt(i, _m); }); im.instanceMatrix.needsUpdate = true; });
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
  // cables as thin solid rods so they read at any resolution
  const cableMat = new THREE.MeshBasicMaterial({ color: C.cable, fog: true, transparent: true });
  const rodG = new THREE.CylinderGeometry(1, 1, 1, 6); rodG.translate(0, .5, 0);
  const rods = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(rodG, cableMat); scene.add(m); return m; });
  const _up = V(0, 1, 0), _d = V();
  function rod(m, A, B, r) { _d.subVectors(B, A); const L = _d.length(); m.position.copy(A); m.scale.set(r, L, r); m.quaternion.setFromUnitVectors(_up, _d.normalize()); }
  const P = () => V(); const pa = [P(), P(), P(), P(), P(), P(), P(), P()];
  // slings once the hook lets go: they stay on the hook and fall free, swinging from where they held the girder to
  // hanging straight down under the hook (k: 0 → 1, a slight overshoot, as a rope settling); A = the attach point,
  // the sling keeps its length (SL) once it hangs
  const easeOutBack = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
  const _hang = V();
  function looseSling(m, A, hx, hy, hz, th, side, k, out) {
    const SL = Math.hypot(BL * .3, 1.95); // hook bottom to the girder's top, at the attach points
    _hang.set(hx + Math.cos(th) * .12 * side, hy - SL, hz - Math.sin(th) * .12 * side);
    out.copy(A).lerp(_hang, k);
    rod(m, out, pa[7].set(hx, hy, hz), .04);
  }

  // the last beam
  const BL = SP - COL;
  const beam = mesh(iAlongZ(BL, BH, .62, .07, .1), lastM, scene);
  // the near-last girder: carried in by the crane during the preloader, then part of the frame
  const NEAR = V(CX, NL * LV - BH / 2, (ZS[LK - 1] + ZS[LK]) / 2);
  const nearBeam = mesh(iAlongZ(BL, BH, .62, .07, .1), steel, scene);
  nearBeam.position.copy(NEAR);

  // ---------- motion keyed to scroll ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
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
  function pose(sp) {
    const s = clamp(sp / S.assemblyEnd);
    const a = ease(clamp(s / .5)), b = ease(clamp((s - .5) / .38)), c = ease(clamp((s - .88) / .12));
    const ret = ease(clamp((sp - S.craneReturnStart) / S.craneReturnLength)); // after seating: crane swings back home
    const th = lerp(lerp(TH0, THF, a), TH0, ret);
    return { th, r: lerp(lerp(R0, RF, a), R0, ret), y: lerp(lerp(CH + 2.5, CH + 3, a), REST + 1, b) - 1 * c, seat: c, yaw: lerp(lerp(TH0, THF, a), 0, b), ret };
  }
  // ---------- preloader crane: sets the near-last girder, then swings back to rest (config.intro.crane) ----------
  const IC = IN.crane;
  const DXn = NEAR.x - CXc, DZn = NEAR.z - CZc, RN = Math.hypot(DXn, DZn), THN = Math.atan2(-DZn, DXn);
  const REST_HOOK = CH + 2.5 + BH / 2 + 2.6; // hook height of the scroll pose at sp = 0
  const INTRO_END = INTRO ? Math.max(INTRO, IC.returnEnd) : 0;
  function introCrane(it) {
    const swing = ease(clamp((it - IC.carryStart) / (IC.swingEnd - IC.carryStart)));
    const lower = ease(clamp((it - IC.swingEnd) / (IC.seatAt - IC.swingEnd)));
    const back = ease(clamp((it - IC.releaseEnd) / (IC.returnEnd - IC.releaseEnd)));
    const carrying = it < IC.seatAt;
    const th = it < IC.releaseEnd ? lerp(TH0, THN, swing) : lerp(THN, TH0, back);
    const r = it < IC.releaseEnd ? lerp(R0, RN, swing) : lerp(RN, R0, back);
    const y = lerp(CH + 3, NEAR.y, lower);
    const hookY = carrying ? y + BH / 2 + 2.6 : lerp(NEAR.y + BH / 2 + 2.6, REST_HOOK, ease(clamp((it - IC.seatAt) / (IC.returnEnd - IC.seatAt))));
    return { th, r, y, yaw: lerp(TH0, 0, swing), carrying, hookY };
  }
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
  function resize() { renderer.setSize(innerWidth, innerHeight, false); if (railIn) view.r = railW(); applyView(); }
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
    const p = pose(spv);
    applyLook(lookAt(spv));

    // page content comes in as the crane seats the girder (site.js listens)
    if (!contentIn && (!craneIntro || it >= IC.seatAt)) { contentIn = true; window.__vsContentIn = true; document.dispatchEvent(new Event('vs:content-in')); }
    if (craneIntro && (still || it >= IC.returnEnd)) { craneIntro = false; beam.visible = true; nearBeam.position.copy(NEAR); nearBeam.rotation.y = 0; }
    if (craneOn) {
      const c = introCrane(itE);
      slew.rotation.y = c.th;
      trolley.position.set(c.r, yb - .35, 0);
      const tx = CXc + c.r * Math.cos(c.th), tz = CZc - c.r * Math.sin(c.th), ty = MAST + yb - .65;
      if (c.carrying) { nearBeam.position.set(tx, c.y, tz); nearBeam.rotation.y = c.yaw; }
      else { nearBeam.position.copy(NEAR); nearBeam.rotation.y = 0; }
      hook.position.set(tx, c.hookY, tz); hook.rotation.y = c.carrying ? c.yaw : c.th;
      rod(rods[0], pa[0].set(tx - .25, c.hookY + .65, tz), pa[1].set(tx - .25, ty, tz), .05);
      rod(rods[1], pa[2].set(tx + .25, c.hookY + .65, tz), pa[3].set(tx + .25, ty, tz), .05);
      if (c.carrying) {
        const ax = Math.sin(c.yaw), az = Math.cos(c.yaw), q = BL * .3, top = c.y + BH / 2;
        rod(rods[2], pa[4].set(tx + ax * q, top, tz + az * q), pa[5].set(tx, c.hookY - .65, tz), .04);
        rod(rods[3], pa[6].set(tx - ax * q, top, tz - az * q), pa[7].set(tx, c.hookY - .65, tz), .04);
      } else { // let go: the slings fall free from the seated girder's top (yaw 0) and hang under the hook
        const k = easeOutBack(clamp((itE - IC.seatAt) / (IC.releaseEnd - IC.seatAt + .5))), q = BL * .3, top = NEAR.y + BH / 2;
        looseSling(rods[2], pa[4].set(NEAR.x, top, NEAR.z + q), tx, c.hookY - .65, tz, c.th, 1, k, pa[5]);
        looseSling(rods[3], pa[6].set(NEAR.x, top, NEAR.z - q), tx, c.hookY - .65, tz, c.th, -1, k, pa[3]);
      }
    } else {
    slew.rotation.y = p.th;
    trolley.position.set(p.r, yb - .35, 0);
    const sway = reduce ? 0 : (1 - p.seat) * .12;
    const tx0 = CXc + p.r * Math.cos(p.th), tz0 = CZc - p.r * Math.sin(p.th);
    const free = p.ret > 0;
    const bxw = free ? CX : tx0 + Math.sin(tt * .9) * sway, bzw = free ? GZ : tz0 + Math.cos(tt * .7) * sway;
    beam.position.set(bxw, p.y, bzw); beam.rotation.y = p.yaw;
    const hx = free ? tx0 : bxw, hz = free ? tz0 : bzw, hookY = lerp(p.y + BH / 2 + 2.6, MAST - 2.5, p.ret);
    hook.position.set(hx, hookY, hz); hook.rotation.y = free ? p.th : p.yaw;
    const ty = MAST + yb - .65, tx = CXc + p.r * Math.cos(p.th), tz = CZc - p.r * Math.sin(p.th);
    const ax = Math.sin(p.yaw), az = Math.cos(p.yaw), q = BL * .3, top = p.y + BH / 2;
    rod(rods[0], pa[0].set(hx - .25, hookY + .65, hz), pa[1].set(tx - .25, ty, tz), .05);
    rod(rods[1], pa[2].set(hx + .25, hookY + .65, hz), pa[3].set(tx + .25, ty, tz), .05);
    if (!free) { rod(rods[2], pa[4].set(bxw + ax * q, top, bzw + az * q), pa[5].set(bxw, hookY - .65, bzw), .04); rod(rods[3], pa[6].set(bxw - ax * q, top, bzw - az * q), pa[7].set(bxw, hookY - .65, bzw), .04); }
    else { // let go: the slings fall free from the seated girder (where they held it) and hang straight under the hook
      const k = easeOutBack(clamp((spv - S.craneReturnStart) / (S.craneReturnLength * .45)));
      looseSling(rods[2], pa[4].set(CX + ax * q, top, GZ + az * q), hx, hookY - .65, hz, p.th, 1, k, pa[5]);
      looseSling(rods[3], pa[6].set(CX - ax * q, top, GZ - az * q), hx, hookY - .65, hz, p.th, -1, k, pa[3]);
    }
    }
  

    if (still) { smx = smy = 0; } else { smx += (mx - smx) * MS.smoothing; smy += (my - smy) * MS.smoothing; }
    if (!introDone) { introUpdate(it); if (it > INTRO_END + .2) { introDone = true; introUpdate(99); lockScroll(false); } }
    const ivAt = (x) => ease(clamp((x - IN.cameraStart) / (IN.duration + IN.cameraEndExtra - IN.cameraStart)));
    const iv = still ? still.iv : rp ? ivAt(itE) : INTRO ? ivAt(it) : 1; // 0 = overview, 1 = hero view
    // z: 0 hero view → 1 square-on elevation. During the preloader it is the intro camera (1 - iv, from the wide
    // overview); after it, the scroll zoom to the frontal view, linear so it moves evenly with the scroll.
    // the pull-back eases in and out (sine): it starts where the hero move stops (both at rest), so there is no jolt
    // between them, and it settles into the frontal view instead of stopping dead
    const zs = clamp((spv - S.zoomStart) / S.zoomLength), e = ease(clamp(spv / S.assemblyEnd)), z = Math.max(easeSine(zs), 1 - iv);
    const H = CAM.hero, F = zs >= 1 - iv ? CAM.frontal : CAM.overview;
    const fitR = F.fitWidth ? frontalRadius(F) : F.refAspect ? F.radius * Math.max(1, F.refAspect / camera.aspect) : F.radius;
    const ang = (lerp(lerp(H.angle[0], H.angle[1], e), F.angle, z) + smx * MS.orbitDeg) * Math.PI / 180;
    const rad = lerp(lerp(H.radius[0], H.radius[1], e), fitR, z) * (1 + SCENE.section2.shrink * (rp || outroOn ? 0 : away.p)), hgt = lerp(lerp(CH + H.heightAboveRoof[0], CH + H.heightAboveRoof[1], e), HMAX * F.heightRatio, z) - smy * MS.lift;
    tgt.set(lerp(CX, CX + F.targetX, z), lerp(lerp(CH + H.targetAboveRoof[0], CH + H.targetAboveRoof[1], e), HMAX * F.targetHeightRatio, z), lerp(lerp(GZ + H.targetZOffset[0], GZ + H.targetZOffset[1], e), F.targetZ, z));
    // the crane fades with the scroll zoom; during the preloader it stays visible (it is working)
    const zc = craneOn ? zs : z;
    const show = still?.hideCrane ? 0 : 1 - clamp((zc - S.craneFadeStart) / S.craneFadeLength);
    for (const m of [craneM, dark, concrete, cableMat]) m.opacity = show;
    base.visible = slew.visible = hook.visible = show > .02; for (const r of rods) r.visible = show > .02; // the slings too: they stay on the hook after it lets go
    const g = p.seat * (1 - ease(clamp((spv - S.greenFadeStart) / S.greenFadeLength))); // green fades back to steel as the hook lets go
    lastM.color.copy(STEEL).lerp(ACC, g); lastM.emissive.copy(ACC).multiplyScalar(MT.lastBeamGlow * g);
    camera.position.set(tgt.x + Math.cos(ang) * rad, hgt, tgt.z + Math.sin(ang) * rad);
    camera.lookAt(tgt);
    // render on demand: skip the GPU work when nothing on screen changed (idle hero, between wheel ticks)
    const objSig = [beam.position.x, beam.position.y, beam.position.z, beam.rotation.y, hook.position.x, hook.position.y, hook.position.z,
      slew.rotation.y, nearBeam.position.x, nearBeam.position.y, nearBeam.position.z, show, g];
    const camSig = [camera.position.x, camera.position.y, camera.position.z, tgt.x, tgt.y, tgt.z, view.r]; // view.r: the rail's share (applyView)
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
    renderer.setPixelRatio(Math.min(devicePixelRatio, MAX_DPR)); resize();
    return blob;
  }
  return { capture, stills: Object.keys(STILLS), setReplay, REPLAY_END };
}
