# Ilman’s Digital World

A responsive, explorable 3D portfolio for Muhammad Ilman Nafia Nursetya. The island, buildings, vegetation, water, clouds, and explorer are built from procedural Three.js geometry; no paid or third-party 3D assets are required.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```sh
npm install
npm run dev
```

Open the local URL Vite prints. To create and preview a production build:

```sh
npm run build
npm run preview
```

Run the layout, movement, and collision tests with:

```sh
npm test
```

## Controls

- WASD or arrow keys: move the explorer relative to the camera.
- E: open the nearest location; Escape closes the panel or Explore menu.
- Drag on the island: rotate the camera; use the wheel/pinch gesture to zoom.
- Mobile: drag the on-screen joystick to move and tap Explore near a location.
- The Explore menu opens any portfolio section directly, including when WebGL is unavailable.
- Sound (procedural ambient audio) and fullscreen controls are in the top-right corner.

Buildings and their floating labels are clickable. Movement is bounded to the island and blocked by landmark and tree collision circles. The camera follows the player smoothly; opening a location pauses movement and shifts focus toward that landmark.

## Update the portfolio content

- `src/game/stations.ts`: station names, short names, descriptions, taglines, facts, colors, interaction ranges, collision radii, and editable markers. Replace every placeholder fact before publishing.
- `src/game/layout.ts`: island dimensions, path curves, trees, bushes, flowers, grass, rocks, and collision entries.
- `src/game/world.ts`: movement, camera-relative input, sliding collisions, proximity detection, and station re-exports.
- `src/data/projects.ts`: project showcase cards and their detail copy. Replace all three clearly marked sample cards with real projects.
- Contact details are not supplied yet. Replace the placeholder Email, GitHub, LinkedIn, and Instagram rows in `src/game/stations.ts` with verified public details before adding links.
- Achievement and certificate content is intentionally placeholder-only; add only verifiable records.

Do not publish the project until placeholder copy has been reviewed and replaced where appropriate. No employers, project outcomes, certificates, dates, or social links have been fabricated.

## About page

The editorial About page lives at `/about`. Open it from the world’s **Explore → About** entry or visit `/about` directly. Returning to the world keeps the island mounted and pauses its render loop while About is open.

- Copy lives in `src/data/about.ts`: profile details, story, interests, journey chapters, gallery metadata, closing note, and placeholders. Edit this file to change the page content.
- All images are labelled placeholder SVGs in `public/images/about/`. Replace them with original photographs, update the `src`, `alt`, `label`, and `caption` values in `src/data/about.ts`, and keep descriptive alt text.
- The signature is intentionally not fabricated. Add `public/images/about/signature.png`, then set `signature.available` to `true` in `src/data/about.ts`. The dark closing panel inverts the signature automatically. Until then, the page shows a clearly marked placeholder.
- Keep only verifiable education, organisation, freelance, or achievement details. Unknown items remain elegant “To be added” placeholders.
- Layout and responsive styles are in `src/about/about.css`; the page is composed from the components in `src/about/`.
- `vercel.json` rewrites all paths to `/` so `/about` works on a direct load or refresh. Other static hosts need the same single-page-app fallback to `index.html`.

## Project structure

```text
src/
  App.tsx                    World overlay UI, panels, menu, loading, sound, fullscreen, mobile controls
  Root.tsx                   World/About route shell, transitions, titles, and preserved world layer
  about/
    AboutPage.tsx            About page composition, scroll root, focus and scroll locking
    AboutNavigation.tsx      Sticky navigation, mobile index overlay, custom section scrolling
    AboutHero.tsx            Opening profile spread
    PersonalStory.tsx        Story copy and editorial media
    InterestsSection.tsx     Interest rows and desktop hover previews
    JourneyTimeline.tsx      Sticky timeline and journey chapters
    PhotoGallery.tsx         Responsive gallery and lightbox trigger
    PhotoLightbox.tsx        Modal viewer, keyboard navigation and focus trap
    ClosingSection.tsx       Closing note, signature card and return actions
    SignatureMark.tsx        Signature image or labelled placeholder
    RevealLine.tsx           Masked line heading reveal
    useRevealOnVisible.ts    Visibility hook for reliable heading reveals
    scrollContext.ts         About scroll container context
    about.css                About page visual system and responsive rules
  lib/router.ts              History routing helpers for `/` and `/about`
  components/
    World.tsx                Canvas, lighting, scene composition, label overlay
    LoadingScreen.tsx        Animated loading progress screen
    LogoMark.tsx             Brand mark
    scene/
      Island.tsx             Turf, cliffs, beach, plaza, paths, mini-islets
      Water.tsx              Animated shader water and shoreline foam
      Foliage.tsx            Instanced trees, bushes, flowers, grass, rocks
      Clouds.tsx             Drifting cloud groups
      Buildings.tsx          Seven destination landmarks and interaction targets
      Player.tsx             Explorer model, movement animation, footsteps
      CameraController.tsx   Orbit controls, zoom, follow and focus framing
      StationLabels.tsx      DOM labels and per-frame projection
      materials.ts           Shared material palette
  data/projects.ts           Editable project showcase cards
  data/about.ts              Editable About page content and placeholder image metadata
  game/
    stations.ts              Station copy, facts, ranges, colors
    layout.ts                Deterministic island layout and colliders
    world.ts                 Input types, proximity, movement and collisions
    world.test.ts            Layout, proximity, boundary and collision tests
  audio/ambient.ts           Procedural ambient sound engine
  styles.css                 Responsive visual system and accessible states
```

The WebGL scene is lazy-loaded and uses instanced foliage, compact procedural geometry, responsive pixel ratio, and a CSS fallback when WebGL is unavailable. The initial UI and Explore menu remain navigable without WebGL.
