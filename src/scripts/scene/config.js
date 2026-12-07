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
  },

  crane: {
    position: [7, 41],   // mast x, z (to the right of the building on screen)
    mastHeight: 25,
    jibLength: 40,       // rounded down to whole 2 m panels (tip at 39.4): one panel past the farthest trolley stop (the
                         // near-last girder, ≈ 36 from the mast); the preloader shows it side-on, so a longer jib read as
                         // longer there than in the scroll story
    counterJibLength: 13,
    restAngle: -1.833,   // radians; jib square to the hero camera, counterweight on screen-left
    restRadius: 12,      // trolley distance from the mast when at rest
  },

  intro: {
    duration: 3.4,       // preloader length; scroll is locked until it ends (+0.2s)
    memberDuration: 0.7, // how long each column/girder takes to rise or drop in
    cameraStart: 1.4,    // camera starts moving from the overview to the hero view
    cameraEndExtra: 0.6, // camera arrives this long after the preloader ends
    // once the frame has assembled, the crane carries in the near-last girder, seats it, lets go and swings back
    // to rest (seconds from load). The page content (logo, rail, photo) comes in as the girder seats;
    // scrolling unlocks once the crane is back at rest.
    crane: { carryStart: 3.6, swingEnd: 4.9, seatAt: 5.5, releaseEnd: 5.8, returnEnd: 7.2 },
  },

  // Scroll progress marks (0 → 1 along .track)
  scroll: {
    assemblyEnd: 0.55,       // crane has seated the last girder
    greenFadeStart: 0.57, greenFadeLength: 0.2,   // green → steel as the hook lets go
    craneReturnStart: 0.6, craneReturnLength: 0.2, // crane swings back to rest
    // once the last girder is seated the camera moves to the frontal elevation, easing in and out (sine) right from
    // where the hero move ends (assemblyEnd), so it flows on without a jolt, and is square-on as section 2 rises
    zoomStart: 0.55, zoomLength: 0.3,
    craneFadeStart: 0.1, craneFadeLength: 0.5,     // in zoom progress (0 → 1), not page progress
    followSmoothing: 0.5,    // 0..1 per 60Hz frame; 1 = no lag (ScrollSmoother already eases scroll)
  },

  camera: {
    fov: 32, fovMobile: 46, mobileBreakpoint: 700,
    // hero view: orbit angle (deg), distance, height and look-at target, at scroll 0 → assemblyEnd
    hero: {
      angle: [195, 206], radius: [64, 44],
      heightAboveRoof: [6, 4], targetAboveRoof: [5, 1], targetZOffset: [2.5, 2],
    },
    // wide view at the start of the preloader (the camera eases from here to the hero view)
    overview: { angle: 180, radius: 128, heightRatio: 0.55, targetX: 10, targetHeightRatio: 0.5, targetZ: -7.5 },
    // frontal elevation at the end of the scroll zoom (Figma 422:30621): the whole building fits the screen.
    // radius is for screens of refAspect or wider; on narrower screens it grows so the width still fits.
    // (fitWidth instead of radius / refAspect: the building is that share of the main viewport's width, any screen)
    frontal: { angle: 180, radius: 95, refAspect: 16 / 9, heightRatio: 0.62, targetX: 10, targetHeightRatio: 0.58, targetZ: -7.5 },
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
    grid: { enabled: true, color: '#2a4a70', opacity: 0.25, size: 600, divisions: 120 },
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
