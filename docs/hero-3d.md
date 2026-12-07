# Hero 3D — how the scene works

For whoever maintains the WebGL background of the home page (3D artist, creative dev).

## Files

| File | Role |
|---|---|
| `src/scripts/scene/config.js` | **All tunable values**: colours, light, building and crane dimensions, preloader timing, scroll marks, camera, mouse. Start here. |
| `src/scripts/scene/hero-scene.js` | Builds the scene and runs the render loop. Exports `initHeroScene()`. |
| `src/scripts/scene/export-panel.js` | Panel for saving still frames as PNG (open the page with `?export`). |
| `src/scripts/home.js` | Calls `initHeroScene()` on the home page. |
| `src/components/home/HeroScene.astro` | The `<canvas id="scene">` element (fixed, full screen). |
| `src/components/home/HomePage.astro` | `.track` (520vh) gives the story its scroll length; section 2 overlaps its end. |

Stack: Three.js `~0.160` (pinned: lighting and colour output were tuned on this version), GSAP 3.13 ScrollTrigger + ScrollSmoother.

## The idea

*Topping out.* A three-to-five-storey shopping-centre steel frame has just been erected; a tower crane sets the **last roof girder**, which glows green `#59B956` as it seats, then fades back to steel. The scene is a calm background, not the focus: one sky colour, low-contrast steel, a soft key light.

## Geometry (all generated in code, no model files)

- **Building** — stepped massing 3 · 4 · 5 · 4 · 3 storeys across five bays (`building.bayStoreys`), 6 m storeys, 15 m bays. Columns and girders are I-sections (`iShape` → `ExtrudeGeometry`) drawn as `InstancedMesh` (three meshes total: columns, girders along z, girders along x). Girders along x exist only on the end frames and at each bay's roof level, to keep the frame sparse. One girder is left out: bay `building.lastGirderBay`, level `building.girderLevel`, on the facade facing the camera.
- **Plinth** — one slab under the footprint; there is no ground plane.
- **Tower crane** — square lattice mast, triangular jib and counter-jib, A-frame head with pendant ties, all as one `InstancedMesh` of stretched unit boxes (`lattice()`). Cab, trolley, hook block and counterweight are boxes. Cables are thin cylinders (`rod()`), re-aimed every frame. The jib (`crane.jibLength` 40, rounded down to whole 2 m panels: tip at 39.4, the chords end at the last panel's nodes) ends one panel past the farthest trolley stop (the near-last girder, ≈ 36 from the mast): the preloader shows it side-on, so a longer jib looked longer there than in the scroll story. When the hook lets go, the two slings stay on it and fall free (`looseSling()`): from where they held the girder they swing (slight overshoot) to hanging straight down under the hook, and ride up with it.
- **The last beam** — its own mesh with a cloned steel material (`lastM`) so its colour can change alone.

Units are roughly metres. +x runs away from the camera across the building's depth, z runs along the long facade; the crane stands at `crane.position` (x, z), to the right of the building on screen.

## Timeline

Scroll progress `sp` runs 0 → 1 along `.track` (ScrollTrigger, `top top` → `bottom bottom`), smoothed per frame by `scroll.followSmoothing`.

| Phase | When | What happens |
|---|---|---|
| Preloader | 0 → `intro.duration` s (3.4 s) | Columns grow up, girders drop in level by level (`introUpdate`). Camera eases from the wide overview to the hero view (`intro.cameraStart` → end + `cameraEndExtra`). Scroll is locked. |
| Preloader crane | 3.6 → 7.2 s (`intro.crane`) | Once the frame stands, the crane carries the near-last girder (bay 3, level 3, near face) in, seats it (5.5 s — the page content comes in, event `vs:content-in`), lets go (the slings fall free and hang under the hook) and swings back to rest. Scroll unlocks when it is back; the last girder appears on the hook off screen. |
| Carry | `sp` 0 → 0.55 (`scroll.assemblyEnd`) | Crane swings from rest (`crane.restAngle`, jib square to the camera) to the gap, the trolley runs out, the beam lowers and turns to align, then seats and turns green. Camera eases closer (hero angle 195° → 206°, radius 64 → 44). |
| Release | 0.57 → 0.77 | Green fades back to steel (`greenFadeStart/Length`). From 0.6 → 0.8 the hook lifts away and the crane swings home (`craneReturnStart/Length`). |
| Pull back | 0.55 → 0.85 | Camera eases in and out (sine) from where the hero move stops, so there is no jolt, to a square-on frontal elevation (`camera.frontal`) where the whole building fits the screen, square-on as section 2 rises. The crane fades out over the first 10–60 % of this move (`craneFadeStart/Length`). The preloader's wide view is `camera.overview`. |
| Hand-off | section 2 enters | Section 2 rises through a stepped mask of 5 columns, middle first, like the 3 · 4 · 5 · 4 · 3 bays (`home.js`). Behind it the building moves up (canvas −35 %) and shrinks a little (camera backs off ×1.25, `section2.shrink`) and fades only once the steps cover the screen (`section2`). Section 2 starts rising at ≈ 0.83 (its `margin-top: -70vh` in `HomePage.astro`), once the crane is gone. Rendering pauses while the canvas is hidden. |
| Section 6 replay | section 6 on screen | Its own journey, apart from the hero's (the hero's `sp` and the preloader are not touched). The canvas shows again behind section 6 (see-through; its height is set to the journey's length, `outroLen`) and its scroll replays the whole journey from the start at one steady pace equal to the hero's: from the section's top at the screen's top, the preloader on scroll time (`setReplay`, camera overview → hero; as long as makes its crane move as fast per px as the hero's crane, × `outro.replaySpeed`), then the scroll story 0 → 1 over as much scroll as the hero's `.track` (carry, seat, green, release, pull back to the frontal view), followed with the same `followSmoothing`. Section 2's shrink is not applied there. Before the section's top reaches the screen's top, section 5's see-through step shows the first frame (empty plinth, wide view). |

Mouse movement orbits the camera ±`mouse.orbitDeg`° and lifts it ±`mouse.lift`, eased by `mouse.smoothing`.

### Changing the timing

- Story longer or shorter on the page → `.track { height }` in `HomePage.astro`.
- Moment section 2 arrives → `.s2 { margin-top }` in `HomePage.astro`. Keep it after the crane has faded (≈ 0.83 of the track): `margin-top ≈ -(1 - 0.83) × (track height − 100vh)`.
- Phase boundaries → `scroll.*` in `config.js`.

## Look

- Renderer: `NoToneMapping`, sRGB output, PCF soft shadows (2048 map), pixel ratio capped at 2.
- Light: hemisphere (`#9fb9d6` / `#04213B`, 1.1 → 0.3) plus one directional key (`#cfe0f2`, 1.0 → 1.3) from behind-left, casting member-on-member shadows; values after the arrow are the upgraded look (see Look blend).
- Fog in the sky colour from 90 to 260 so far members melt into the background.
- Crane materials are transparent so the crane can fade; the building never fades.

## Look blend

The page opens on the original look (no image-based light). The featured-projects strip (`FeaturedProjects.astro`, data in `src/data/projects.ts`) cycles its 3 projects over scroll 0 → `craneReturnStart + ¼·craneReturnLength` and then steps out (`home.js`). As soon as scrolling starts the scene blends, linearly over `look.blend` (0 → 0.45 of the track), into the upgraded look from `config.look`: soft RoomEnvironment light (`environmentIntensity`), matte steel, a stronger key light and a faint ground grid that fog fades into the sky. `applyLook(mix)` in `hero-scene.js` interpolates light intensities, metalness/roughness, environment intensity and grid opacity. Set `look.enabled: false` to keep the original look all the way, or `look.blend: null` to use the upgraded look from the first frame.

## Reduced motion

With `prefers-reduced-motion: reduce`: no preloader (frame appears built), no smooth scroll, no smoothing lag, no beam sway, no parallax push on the canvas.

## No WebGL

If the renderer cannot be created, the canvas is hidden, scroll unlocks, and the page shows the plain sky colour.

## Exporting stills for UI assets

Open the home page with `?export` (for example `https://<deployment>/?export`). A panel lets you save PNGs of six phases (overview, hero, swing, seated, release, frontal) at 4K, 2560×1440, 1920×1080, the Figma frame size or the window size, with an optional transparent background and an option to hide the crane. The phases are defined in `STILLS` in `hero-scene.js`.

## Replacing the geometry with a modelled asset (option)

The scene is procedural so every dimension is a number in `config.js`. To use a model from Blender instead:

1. Export the building and crane as glTF (`.glb`), metres, +Y up, crane parts as separate named nodes: mast, slew (rotating top), trolley, hook, last beam.
2. Load with `GLTFLoader` from `three/examples/jsm/loaders/GLTFLoader.js` in `hero-scene.js`, replacing the "building" and "tower crane" sections.
3. Keep the motion code: drive `slew.rotation.y`, the trolley's x, the hook and beam positions, and `lastM`'s colour exactly as the `frame()` function does now.
4. Keep the preloader by animating per-member visibility, or replace it with a simpler build-up.
