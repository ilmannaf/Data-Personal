---
name: Ilman’s Digital World
description: An explorable miniature island portfolio
colors:
  primary: "#2f655b"
  coral: "#e88668"
  mint: "#65c9b4"
  neutral-bg: "#b7e6dd"
  surface: "#f8f5e9"
  surface-deep: "#efe9d6"
  ink: "#204942"
  ink-soft: "#54766e"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, sans-serif"
    fontSize: "25px"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  body:
    fontFamily: "DM Sans Variable, sans-serif"
    fontSize: "12px"
    fontWeight: 450
    lineHeight: 1.7
  label:
    fontFamily: "DM Sans Variable, sans-serif"
    fontSize: "9px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.15em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "15px"
  xl: "21px"
  pill: "99px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "0 13px"
    height: "46px"
  icon-button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0"
    size: "42px"
  world-label:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
  information-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "24px"
---

# Design System: Ilman’s Digital World

## Overview
**Creative North Star: “The Pocket Field Guide”**

A personal portfolio becomes a place to wander: a compact, sunlit archipelago with clear paths, distinctive stops, and one tiny explorer. The scene takes its material cues from carved wood, pale stone, faceted foliage, and shallow turquoise water. Its low-poly geometry keeps the world warm and readable without borrowing recognizable game characters or landmarks.

The interface behaves like an illustrated field guide laid over the playable world. Cream-paper panels, small map-like labels, and compact utility controls stay legible without competing with the island. The world is the main artifact; navigation and panels are direct ways into the same information, never a gate.

**Key Characteristics:**
- Faceted, hand-built island forms with soft sunlight and grounded shadows.
- Teal water, layered grass, warm earth, pale stone, and restrained coral/cobalt markers.
- Field-guide UI: paper surfaces, compact labels, tactile controls, clear information panels.
- Bricolage Grotesque display voice with DM Sans utility copy.

## Colors
The palette pairs a mint sea and living greens with warm paper, dark botanical ink, and a small coral signal.

### Primary
- **Island Canopy** (#2f655b): brand mark, primary actions, and the deepest interface surface.
- **Coral Marker** (#e88668): small attention points and warm landmark accents.
- **Lagoon Accent** (#65c9b4): Skills landmark and secondary scene details.

### Neutral
- **Sea Sky** (#b7e6dd): world background and water atmosphere.
- **Field Paper** (#f8f5e9): information panels, labels, controls, and loader.
- **Aged Paper** (#efe9d6): quiet loading and tonal surface transitions.
- **Forest Ink** (#204942): primary readable text.
- **Leaf Ink** (#54766e): supporting copy on pale surfaces.

**The World-First Rule.** Keep large natural regions in the 3D scene; use coral and saturated landmark hues as navigational punctuation rather than spraying accents through the UI.

## Typography
**Display / Body / Label Fonts:** Bricolage Grotesque Variable for place names and short expressive headings; DM Sans Variable for interface copy, controls, and utility labels. Both variable fonts are self-hosted from the project dependencies.

### Hierarchy
- **Display** (700, 20–38px, line-height 1.08, tracking -0.035em): place names and loading headline.
- **Body** (450–650, 10–12px, line-height 1.55–1.7): panel descriptions and supporting copy.
- **Label** (800–850, 8–10px, line-height 1.2, tracking 0.13–0.2em): navigation metadata and location markers.
- **Control** (650–800, 10–12px): direct action names, compact but never icon-only without an accessible name.

## Layout
The world occupies the full viewport; interface chrome anchors to the four edges while the island remains centered and interactive. Desktop uses corner-anchored controls and a lower-right location panel. At widths under 760px, the keyboard guide is replaced by a thumb joystick and Explore control; the information panel moves to the bottom and stays within the viewport. At 390px, the map, controls, and section labels remain within the viewport. Spacing follows a compact 4/8/12/18/24px rhythm. UI remains layered outside the R3F canvas so pointer controls and page controls have clear ownership.

## Elevation & Depth
Depth comes from the island’s soil strata, faceted geometry, directional shadows, and soft atmospheric layering. UI uses offset, diffuse shadows rather than colored glow.

**Shadow Vocabulary**
- `0 18px 50px rgba(28, 73, 64, 0.18), 0 3px 10px rgba(28, 73, 64, 0.1)`: information panels and focused navigation surfaces.
- `0 6px 20px rgba(30, 75, 64, 0.1)`: compact top-bar controls.
- Directional 1024px shadow maps: scene geometry; avoid post-processing.

## Shapes
The island and buildings use faceted, rounded silhouettes with readable low-poly profiles. UI cards use 12–21px radii, utility buttons use 12–13px radii, and location labels use pill silhouettes. Borders are full, low-contrast outlines; circular joystick and landmark platforms remain reserved for the world’s physical forms.

## Components
- **World label:** compact paper pill with one station-color dot, 6px 10px padding, and a 99px radius; scale stays below 1.3× at shipping viewport sizes; hover raises it subtly.
- **Explore map:** paper-filled utility button with a compass and direct label; opens seven working destination choices. Focus uses a visible 3px coral ring.
- **Information panel:** warm paper surface with a narrow three-color top rule, station-tinted map icon, clear title, scrollable details, and explicit close action. Escape also closes it.
- **Project row:** bordered, paper-toned row with index, title, placeholder status, and arrow; opens an in-panel detail view with a return action.
- **Movement controls:** desktop key and mouse guide; mobile joystick captures pointer movement and the adjacent Explore action is disabled when no destination is in range.
- **Utility icon button:** 42px paper surface with a full border, 12px radius, hover lift, active canopy fill, and accessible action label.

## Do's and Don'ts
### Do:
- **Do** keep missing projects, skills, achievements, and contact values visibly editable until verified.
- **Do** use the map menu as a direct route to every stop, even when WebGL is unavailable.
- **Do** retain the mint/grass/paper material relationships and authored, procedural scene geometry.
- **Do** preserve keyboard, pointer, touch, Escape, and reduced-motion support.

### Don't:
- **Don't** publish placeholder project or certificate copy as a real achievement.
- **Don't** make the player walk the only route to profile information.
- **Don't** add decorative blur or neon glow in place of meaningful depth.
- **Don't** add new highly saturated accents without a specific landmark or action role.
