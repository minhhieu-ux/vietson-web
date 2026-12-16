// Tunable settings for the hero 3D scene (hero-scene.js).
// Change values here, not in hero-scene.js. Units: Three.js world units (≈ metres), seconds, degrees,
// and scroll progress 0 → 1 along the .track element (0 = top of the page, 1 = end of the 3D story).
// See docs/hero-3d.md for how each phase plays out.

export const SCENE = {
  colors: {
    sky: '#02172A',            // background + fog (single colour, no ground plane)
    steel: '#4f7298',          // building frame
    lastBeamAccent: '#59B956', // the last girder while it is being seated
    crane: '#5a7ca4',          // crane lattice
    craneDark: '#081a30',      // cab, trolley, hook block
    craneConcrete: '#2c4a6e',  // counterweight and mast foot
    plinth: '#2c4a6e',         // slab under the building
    cable: '#3b5a80',          // hoist cables and slings
    joint: '#819cba',          // joints: plates, bolts, nuts (their own colour, lighter than the steel)
  },

  fog: { near: 90, far: 260 },

  light: {
    hemiSky: '#9fb9d6', hemiGround: '#04213B', hemiIntensity: 1.1,
    sun: '#cfe0f2', sunIntensity: 1.0,
    sunPosition: [-60, 120, -70], sunTarget: [40, 0, -5],
    shadowMapSize: 2048, shadowExtent: 95, shadowBias: -0.0004,
  },

  materials: {
    steel: { metalness: 0.3, roughness: 0.55 },
    crane: { metalness: 0.2, roughness: 0.6 },
    craneDark: { metalness: 0.1, roughness: 0.8 },
    craneConcrete: { roughness: 0.9 },
    plinth: { metalness: 0.1, roughness: 0.9 },
    lastBeamGlow: 0.15, // emissive strength of the green while seated
  },

  building: {
    originX: 20,                         // x of the first column line (the facade facing the camera)
    storeyHeight: 6,
    girderLevel: 3,                      // storey of the missing (last) girder
    baySpan: 15,                         // column spacing along x
    columnLinesZ: [-45, -30, -15, 0, 15, 30],
    bayStoreys: [3, 4, 5, 4, 3],         // stepped massing across the 5 bays along z
    lastGirderBay: 4,                    // bay (0-based) whose roof girder the crane installs
    girderDepth: 1.5,
    columnWidth: 1.4,
    plinth: { height: 1.26, margin: 5 },
    // Tekla-style joints: end / fin plates + bolts on the girders, base plates + anchor nuts, stiffeners, cap plates
    connections: { enabled: true, boltSize: 0.13 },
  },

  crane: {
    position: [7.648, 38.585], // mast x, z (to the right of the building on screen). Was [7, 41]: the mast alone moved 2.5 along
                           // the rest jib toward screen-left; restRadius grew by as much, so the hook and the yard stay put
    mastHeight: 25,
    jibLength: 40,       // rounded down to whole 2 m panels (tip at 39.4): one panel past the farthest trolley stop (the
                         // near-last girder, ≈ 36 from the mast); the preloader shows it side-on, so a longer jib read as
                         // longer there than in the scroll story
    counterJibLength: 13,
    restAngle: -1.833,   // radians; jib square to the hero camera, counterweight on screen-left
    restRadius: 9,        // trolley distance from the mast when at rest (the girder well clear of the mast; half of it may sit under the rail)
    // the story's girder starts on the ground under the resting hook: as soon as the preloader is over the hook goes
    // down to it (down s) and hoists it to the ready height (up s), on its own; scrolling meanwhile speeds it up with the
    // wheel (scroll = story progress that moves one phase), at most `fast` × its own pace (up ≥ 1.3 s). The scroll story waits for it. The preloader's girder
    // starts on the ground too (intro.crane.hoistStart).
    hoist: { down: 1.1, up: 3.2, scroll: 0.04, fast: 2.5, yaw: Math.PI / 2 + 0.35 }, // yaw: across the jib, skewed a touch
    // the girder hanging on the hook: pendulum (units) and twist (rad), settling as it seats; and its own swing when the
    // cursor turns the view (the crane moves rigid, the girder on its slings lags and swings back): cursor = how much of
    // the camera's move it takes, period (s) and damping (0..1) of that swing, cursorMax = its largest offset (units)
    // hook = how much of the girder's swing the hook block takes (its hoist cables lean only a touch)
    sway: { amp: 0.35, twist: 0.06, cursor: 0.35, period: 2.6, damping: 0.12, cursorMax: 1.6, hook: 0.25 },
    // work lights under the jib (the hero's switch, home.js): off by default. at = fractions of the jib, color a soft
    // warm yellow (sodium-like, muted so it sits with the navy); glow = the lamp's halo size, cone = the beam's opacity, spot = intensity of the 2 real lights
    lights: { at: [0.22, 0.45, 0.68, 0.9], color: '#ffd99a', glow: 1.3, cone: 0.05, spot: 25 },
  },

  intro: {
    duration: 3.4,       // preloader length; scroll is locked until it ends (+0.2s)
    memberDuration: 0.7, // how long each column/girder takes to rise or drop in
    cameraStart: 1.4,    // camera starts moving from the overview to the hero view
    cameraEndExtra: 0.6, // camera arrives this long after the preloader ends
    // once the frame has assembled, the crane carries in the near-last girder, seats it, lets go and swings back
    // to rest (seconds from load). The page content (logo, rail, photo) comes in as the girder seats;
    // scrolling unlocks once the crane is back at rest.
    // contentAt: the page content (logo first, scaling up) comes in as soon as the camera has zoomed in to the hero view
    // (duration + cameraEndExtra = 4.0 s)
    // same pace as the idle lifts (idle.times): seat, reel the rope in, swing home; the hook then goes down to the yard
    // (idle.lower) and hoists the next girder. downAt = returnEnd: the rope stays up all the way home
    // hoistStart → carryStart: the crane hoists its girder off the ground (as the camera starts zooming in), then
    // swings out once most of the frame is in (user's call: a beat after the zoom starts; was 3.6, then 1.4)
    crane: { hoistStart: 0.4, carryStart: 2.4, swingEnd: 4.2, seatAt: 5.0, releaseEnd: 5.3, downAt: 6.9, returnEnd: 6.9, contentAt: 4.0 },
  },

  // Scroll progress marks (0 → 1 along .track)
  scroll: {
    assemblyEnd: 0.55,       // crane has seated the last girder
    boltsStart: 0.53, boltsLength: 0.05, // the last girder's bolts go in, one after another, as it seats
    greenFadeStart: 0.57, greenFadeLength: 0.2,   // green → steel as the hook lets go
    craneReturnStart: 0.6, craneReturnLength: 0.2, // crane swings back to rest
    // once the last girder is seated the camera moves to the frontal elevation, easing in and out (sine) right from
    // where the hero move ends (assemblyEnd), so it flows on without a jolt, and is square-on as section 2 rises
    zoomStart: 0.55, zoomLength: 0.3,
    craneFadeStart: 0.1, craneFadeLength: 0.5,     // in zoom progress (0 → 1), not page progress
    followSmoothing: 0.75,   // 0..1 per 60Hz frame; 1 = no lag (ScrollSmoother already eases scroll; was 0.5: one less lag stacked)
  },

  camera: {
    fov: 32, fovMobile: 46, mobileBreakpoint: 700,
    // hero view: orbit angle (deg), distance, height and look-at target, at scroll 0 → assemblyEnd
    hero: {
      angle: [195, 206], radius: [64, 44],
      heightAboveRoof: [6, 4], targetAboveRoof: [5, 1], targetZOffset: [2.5, 2],
    },
    // wide view at the start of the preloader (the camera eases from here to the hero view)
    // flat: the camera that many times as far with a lens that much narrower (same size on screen, flatter: user)
    overview: { angle: 180, radius: 128, heightRatio: 0.55, targetX: 10, targetHeightRatio: 0.5, targetZ: -7.5, flat: 3 },
    // frontal elevation at the end of the scroll zoom (Figma 422:30621): the whole building fits the screen.
    // radius is for screens of refAspect or wider; on narrower screens it grows so the width still fits.
    // (fitWidth instead of radius / refAspect: the building is that share of the main viewport's width, any screen)
    frontal: { angle: 180, radius: 95, refAspect: 16 / 9, heightRatio: 0.62, targetX: 10, targetHeightRatio: 0.58, targetZ: -7.5 },
  },

  // Idle crane: at the top of the hero, after `delay` s without scrolling (or on V / Enter, or the hint button), the
  // crane sets one of four girders at the back of the frame, in order, then stops; a click on the hero ("Reset") takes
  // them out and the crane starts again restartDelay s later. A seat = [column line along z (index in
  // building.columnLinesZ), bay along x (0-based), storey]; within the jib's reach, under the hook's highest point and
  // mostly hidden from the hero camera; empty until the crane sets it. Bottom-up, so nothing is lowered through a girder.
  // topProgress: how near the top counts as "the hero" (and how much scroll counts as scrolling during a lift);
  // handOver: scroll (story progress) over which a crane caught mid-carry merges into the story's way to the last seat
  // (hero-scene.js: the whole hand-over logic); maxQueue: presses kept in line; times: one lift (s), as intro.crane.
  // OFF on the home page (user's call: the hero back to the earlier story, the frame complete, the crane bringing only
  // the last girder; no girders 1–4, no yard, no cursor ring / V / Reset). Kept for the About page (later).
  idle: {
    enabled: false, delay: 5, restartDelay: 2,
    slots: [[5, 1, 1], [5, 1, 2], [5, 1, 3], [4, 0, 3]],
    topProgress: 0.004, maxQueue: 3, handOver: 0.2,
    hoist: 5, lower: 1.5, // s: hoisting a girder from the yard to the rest height (the wait between lifts); the hook's way down after the preloader
    // downAt: back at rest (hook up meanwhile), only then the hook comes down to the yard (by returnEnd)
    times: { carryStart: 0, swingEnd: 1.6, seatAt: 2.4, releaseEnd: 2.7, downAt: 4.3, returnEnd: 5.3 },
  },

  mouse: { orbitDeg: 4, lift: 2.2, smoothing: 0.05 },

  // "Look" upgrade (inspired by likova.space): soft image-based light, matte steel, ground grid, optional vignette.
  // At the top of the page the original look shows (with the featured photo); scrolling blends into this one.
  // enabled: false keeps the original look all the way.
  look: {
    enabled: true,
    environmentIntensity: 0.4,    // soft sky light from every direction (RoomEnvironment IBL)
    hemiIntensity: 0.3,           // replaces light.hemiIntensity when enabled
    sunIntensity: 1.3,            // replaces light.sunIntensity when enabled
    steel: { metalness: 0.12, roughness: 0.78 },
    crane: { metalness: 0.1, roughness: 0.8 },
    plinth: { metalness: 0.05, roughness: 0.95 },
    grid: { enabled: true, color: '#2a4a70', opacity: 0.25, size: 600, divisions: 120,
      // lights run along the grid lines, turning 90° at crossings: every = seconds from one's start to the next's (random
      // in range; several run at once, up to max), speed (units/s), tail (in grid cells), cells = each straight run
      // (grid cells, random in range), turns = how many 90° turns (random in range), reach = how far from the building
      // it may start (units), color / opacity: a touch brighter than the grid. Only while the grid shows.
      streaks: { enabled: true, every: [0.8, 1.2], max: 5, speed: 22, tail: 2.5, cells: [4, 9], turns: [1, 2], reach: 80, color: '#6f9fd8', opacity: 0.95 } },
    vignette: false,
    // the page opens on the original look and blends to this one over this scroll range (null = always on)
    blend: { start: 0, end: 0.45 }, // linear, so the brightening is even (ends just before the beam seats at 0.55)
  },

  // Section 2 rises with a stepped top edge (home.js); behind it the building moves up and shrinks
  // and the canvas only hides once the steps have covered the screen.
  // While section 2 rises the building moves up (parallax) and shrinks: the canvas slides up pushUpPercent and the
  // camera backs off to (1 + shrink) × its distance, so the building ends ≈ 1 / (1 + shrink) of its size.
  // Section 6 (after the featured projects): its own journey, apart from the hero's: the scene shows again behind
  // the section (transparent) and its scroll plays the whole journey from the start, the preloader then the scroll
  // story, at one steady pace equal to the hero's (the story over as much scroll as the hero's .track; the preloader so
  // its crane moves as fast per px as the hero's crane). The section is sized to it (hero-scene.js, outroLen).
  // replaySpeed: > 1 makes the preloader part longer (slower), < 1 shorter
  outro: { replaySpeed: 1 },

  section2: { pushUpPercent: -35, shrink: 0.25, scrub: 0.6, end: 'top top', fadeStart: 'top 4%' }, // end = when home.js closes the steps
};
