// Tunable settings for the section 6 scene (stadium-scene.js): a long-span stadium steel frame (a vault on arched
// ribs over the front, a horseshoe stand round the back and the rounded right end, two pointed arches at the left end) that erects itself as section 6 is scrolled.
// Look and light come from the hero (config.js: colours, the upgraded look). Units ≈ metres; build marks are scroll
// progress 0 → 1 through section 6 (from its top at the screen's top to its end).

export const STADIUM = {
  // plan: a D, the long axis along x from x = left: the left end straight (rounded corners), the right end a half circle
  plan: { left: -75, length: 180, halfWidth: 40, corner: 10, columnSpacing: 8 },
  levels: { floors: [7, 11.5, 16], top: 20 },  // ring beams (the ground storey open: pilotis), the heavy edge ring on top
  interior: { step: 8, inset: 6 },             // column grid + beam grid at the first floor inside the plan
  // the stand: a horseshoe roof along the back (−z), round the right end and on as a flat strip along the front:
  // width at the back, end at the middle of the right end, front along the front; outer edge rises (rise) toward the
  // back, inner edge innerY over the edge ring; from = its left end
  stand: { width: 20, end: 28, front: 6, rise: 20, innerY: 2, from: -46 },
  // the vault: arches across the width every step from x = from to the start of the right end; front = inset from
  // the front edge, crown height (absolute) at crownAt of the way front → back
  vault: { from: -46, step: 7.5, front: 0, crown: 44, crownAt: 0.65, segments: 16 },
  // the two pointed arches at the left end (z-y plane): x of the front layer, layers deep over depth, zc centre,
  // span = half the span, height, nodes per side
  towers: [
    { x: -46, zc: -4, span: 17, height: 50, layers: 4, depth: 14, nodes: 10 },
    { x: -56, zc: 16, span: 13, height: 36, layers: 4, depth: 10, nodes: 8 },
  ],
  // the curved terraces round the left end, under the towers: a half ring (radius, centre's x offset from the
  // left end) at these floor levels
  terrace: { radius: 24, dx: 6, levels: [7, 11.5] },
  pad: { size: 2.6, height: 0.7 },             // footing under every column

  // build order (scroll progress): [start, end] of each group's sweep; dur = one member's own drop / rise
  build: {
    pads: [0.0, 0.1], columns: [0.04, 0.26], floor: [0.16, 0.34], rings: [0.26, 0.44], facade: [0.36, 0.5],
    stand: [0.42, 0.58], arches: [0.52, 0.74], towers: [0.58, 0.76],
    dur: 0.06, drop: 9,
    // the last arch (start of the right end) comes in last (green[0] − dur), glows green as it seats, then fades back
    // to steel; the right end's ribs follow it
    green: [0.8, 0.84, 0.94],  // seated (full green), fade start, fade end
  },

  // camera (likova.space-style): one shot per figure (data/section6.ts, the same stretches of the scroll: 1 / n each),
  // close on the part being built then; within its stretch the camera drifts slowly from `from` to `to`, and over
  // the last `blend` of it glides on to the next shot's `from`. A pose: az (deg, from +x toward +z; +z is the front),
  // el (deg above the horizon), r (× fitRadius), target (x, y, z). The last shot ends on the 3/4 overview.
  camera: {
    fov: 32, fovMobile: 46, mobileBreakpoint: 700,
    blend: 0.3,
    shots: [
      // footings and columns going in: low, at the front-left corner
      { from: { az: 165, el: 7, r: 0.3, target: [-52, 4, 22] }, to: { az: 150, el: 10, r: 0.3, target: [-36, 5, 24] } },
      // floors, rings, facade, the stand: raking along the front facade
      { from: { az: 128, el: 11, r: 0.36, target: [-30, 9, 34] }, to: { az: 112, el: 14, r: 0.36, target: [8, 11, 34] } },
      // the vault's arches dropping in, the pointed arches: high, from behind the left end
      { from: { az: 205, el: 30, r: 0.5, target: [-32, 26, -2] }, to: { az: 180, el: 34, r: 0.48, target: [-6, 28, 0] } },
      // the last arch (green) and the right end closing, then out to the photo's angle (photo: the field of view
      // and framing of `photo` below; no cursor sway there). hold: the share of the stretch it stays on the arch
      // before pulling out (until the green has shown); arrive: the share at which it is at the photo's angle
      { from: { az: 28, el: 22, r: 0.5, target: [56, 24, 2] }, to: { az: 102, el: 33, r: 0.769, target: [11.5, 12, 0.7], photo: true }, hold: 0.35, arrive: 0.8 },
    ],
    fitRadius: 195,                             // radius 1 on a 16:9 screen; narrower screens back off
    orbitDeg: 3, lift: 2, smoothing: 0.05,      // cursor
  },
  // the photo of the finished building (HeroScene.astro #scene6-photo) the frame turns into at the end: its pixel size,
  // the vertical field of view it was matched at (on a 16:9 main viewport the camera then sees exactly the photo),
  // the progress over which it fades in over the frame (after the camera has arrived), and the black over it then
  // (the scene's `shade` deepens to this with the photo, so the white figures still read on the white roof)
  photo: { width: 2720, height: 1530, fov: 42, fade: [0.94, 0.99], shade: 0.45 },
  fog: { near: 140, far: 420 },
  followSmoothing: 0.5, // 0..1 per 60Hz frame (ScrollSmoother already eases the scroll)
  // speed limit: the build, the camera and the figures (section6.js) follow the scroll at most this fast (progress per
  // second: 0.16 → the whole section in ≥ 6 s, a figure in ≥ 1.5 s), so a fast scroll still plays every step
  maxRate: 0.16,
  height: 6,            // section 6's scroll length in screens (the build plays over height − 1)
  shade: 0.2,           // black over the scene (#scene6-shade), under the figures
};
