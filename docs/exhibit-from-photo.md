# Prompt: a museum exhibit from a photo — any device (lite spec → model → realism pass)

Copy everything below the line into a new Claude Code session in this repo and fill in the `{{…}}` fields. It works
for every kind of exhibit — desktop PCs, CRT monitors, keyboards, laptops, all-in-ones, consoles, cameras, printers,
calculators, pagers, phones. It encodes the practice that gave the biggest quality jump (2026-11-26 phone pass,
commits `153930e`, `55596de`): a ≤ 5 KB spec instead of a full one, a fixed compare checklist on close-ups and 3/4
views, and material rules chosen by **surface type** (aged matte plastic / fresh glossy plastic / glossy black, metal
and glass / screens). To **improve an existing exhibit**, fill in its id and follow "Rework" at the end of step 0.

---

Build the museum exhibit **{{DEVICE}}** (maker, model, colour) as a procedural three.js model that matches the photo
as closely as possible in shapes, details, materials and colour, and works like the real thing where it makes sense
(power, screen, keys, lid).

- Exhibit id: `{{EXHIBIT_ID}}` (kebab-case) · year: {{YEAR}} · made by / country: {{MADE}}
- Photo(s): {{PHOTO}} (the museum photo first; if it shows several devices, say which one)
- Real size, if known: {{W}} × {{D}} × {{H}} mm (else look it up once: maker's page, GSMArena, a manual)

## Ground rules (read first, do not skip)
- Read `CLAUDE.md`. three.js is **r160** (importmap) — check any API from `.claude/skills/threejs-*` (written for
  r186) exists in r160. `museum.html` is frozen. New exhibit = `lib/exhibits/<id>.js` (`export default makeXxx`) + an
  entry in `lib/catalog.js`; phones may put the device in `lib/phones/<model>.js`. Geometry is procedural only.
- **Token budget: about 40–60k per device** (a big multi-part set like PC + monitor + keyboard + mouse: up to ~90k).
  Never look at reference photos one by one at full size — one contact sheet. Do not read sibling files whole (a
  440-line exhibit ≈ 15k tokens): grep for the one trick you need. `device-specs/_procedure-lite.md` is the long form.
- **No new shader programs** unless there is no other way: reuse the material kinds siblings use (`plastic()`,
  `agedPlastic()`, `GROOVE`'s plain Standard, `Screen`'s Physical, the keyboard kit's key material). Quality only via
  `lib/quality.js` (`seg(n, min)`, `canvasTex`, `Screen`) — no quality numbers in the model.
- Performance rules from `CLAUDE.md`: merge identical parts (`merged`, `mergeGeometries`, `InstancedMesh`), nothing
  allocated in the render loop, `castShadow` only on parts whose shadow is visible, canvas textures redrawn only on
  change and FPS-limited, `ex.tick()` returns `true` only while something moves. Budget: `docs/PERFORMANCE.md`.
- One device per session. Commit only when the human asks; no AI attribution. Save progress to memory after each step.
- Browser scripts need the server, started once in the background: `python3 -m http.server 8765`. Run
  `node scripts/*` as **standalone commands** (no `cd`, `&&`, pipes, redirects) — the sandbox exemption in
  `.claude/settings.local.json`; chained, Chrome cannot start. Scratch files go to the session scratchpad.

## 0. Classify the exhibit — pick the kit, scale and a sibling
| Type | Kit (`lib/kit/`) | Scale, origin | Siblings to grep |
|---|---|---|---|
| Phone, smartphone | `handheld.js` `phoneExhibit(build, { W, L, hint, keys })`, `phone.js` (`PhoneOS`, `phoneInput`, `GLY`) | build in mm, scaled by S on an easel; origin = middle of the bottom edge, face up (+y), top → −z | `lg-cookie`, `samsung-e1200`, `iphone-4`, `htc-desire` |
| Pager, calculator, LCD game, pet, small flat device | `handheld.js` `pedestal`, `easel`, `keyPad`, `slab`, `planRect`, `seg7`, `reflectiveLCD` | `const S = k / 100, m = (mm) => mm * S` (shown k× life size), lies on the tilted easel | `citizen-sr260`, `tetris-apollo`, `motorola-advisor`, `tamagotchi` |
| Console, camera, printer, box-shaped device | `handheld.js` `pedestal` (no easel), `laptop.js` `decalAtlas` | `S = k / 100` (1.4–2×), stands on the pedestal | `sega-mega-drive-2`, `polaroid-636`, `canon-bj10` |
| Laptop | `laptop.js` `lapSlab`, `bowRect`, `laptopLid`; `screen.js` `winClassicScreen` / `winXPScreen`; `keyboard.js` `buildSculptedKeys` | true size, `m = (mm) => mm / 100` (1 unit = 100 mm), origin = centre of the base on the floor, hinge → −z | `presario-1245`, `satellite-pro-4300`, `versa-p440`, `thinkpad-380d` |
| Desktop PC, CRT monitor, keyboard, mouse | `desktop.js` `crtMonitor`, `archRect`, `pcKeyboard`, `layout104`, `ballMouse` | true size, 1 unit = 100 mm, every part stands on the floor | `pentium-i`, `pentium-ii`, `gulipin` |
| All-in-one, keyboard computer | `keyboard.js` `buildSculptedKeys`; `desktop.js` `pcKeyboard` | true size, 1 unit = 100 mm | `ibm-ps2`, `imac-g3`, `imac-g4`, `orel-bk08`, `robik`, `precomputer-1000`, `canon-navigator` |

Always from `core.js`: `plastic`, `agedPlastic`, `GROOVE`, `merged`, `shadowed`, `roundRect`, `contactShadows`,
`bakeAO` / `aoFloor`; `laptop.js` `decalAtlas` for print; `screen.js` `new Screen(w, h, { res, fps, offColor, draw })`
(`pixel: true` for small LCDs, `bulge` for CRT glass). Tables of all helpers: `docs/ARCHITECTURE.md` («Реализм
экспоната» and the kit sections).

**Rework of an existing exhibit:** reuse its spec if there is one (`device-specs/<slug>/spec.md`), do step 1 only for
missing views and step 2 for colours, skip 3–4 unless the shape is wrong, then 5–10. First take a *before* set on the
old code: `node scripts/views.mjs <id> <scratch>/before` and `node scripts/qcheck.mjs <id>`.

## 1. References (≈ 5k tokens)
- Download what is missing into `device-specs/<slug>/references/`: front, side, back, the ends with ports, a close-up
  of keys / buttons / badges. One sheet: `node scripts/refsheet.mjs <scratch>/refs.jpg --cell 360 --cols 4
  photo.png@x,y,w,h ref1.jpg …` (`file@x,y,w,h` crops; webp → png: `ffmpeg -i in.webp out.png`).
- **Check the aspect** of the device in the museum photo against the real size. Within ±2 % → the photo is the plan
  source (px/mm = width px / real width). Off (group photos are composites, perspective) → calibrate x and y
  separately or take the plan from a calibrated reference; depth from a side view or a known part (key pitch 19 mm,
  a 3.5" floppy 90 mm, a CRT's diagonal).
- The human's photo beats the catalogue photo; if they disagree, say so.

## 2. Colours (≈ 1k tokens)
`node scripts/sample-colors.mjs <image> paper:x,y,w,h body:… key:… trim:…` → median / p10 / p90 per region. Always
sample a neutral (paper, label, white key) for white balance. The p10 … p90 spread of a part tells gloss: a wide
spread with bright p90 = glossy or metal (low roughness), a narrow one = matte.

## 3. Lite spec — one file, ≤ 5 KB (≈ 3k tokens)
`device-specs/<slug>/spec.md`, the shape of `device-specs/lg-cookie-black/spec.md`: identity (one paragraph: model,
variant, what was rejected), sources + px/mm, a **plan table** (part, size, centre, note — say where the origin is),
the section / side profile in two lines (big devices: a second table for the side or each part), a **material table**
(photo median → albedo, roughness / metal / env), **top-5 details that must not be simplified**, unknowns. Estimates
marked `~`. No JSON twin, no per-number tolerances, no validation sections. Add a row to `device-specs/INDEX.md`.
Material tables in phone specs written before 2026-11-26 list env ≤ 0.2 — outdated, the code is the reference.

## 4. Model (≈ 15–25k tokens per device)
Build from the kit of step 0; copy the wiring of the sibling (grep its `make…` / `build…` head and its `return {}`).
The exhibit returns at least `{ group, screens, view }` (computers: the room powers a screen when it is clicked),
`lid` for a hinged lid, and for an interactive device `hint`, `keys`, `onPower`, `tick`, `onPointer`, `onKey` — as its
sibling does.

**Shape rules (what makes forms read real):**
- **Flat slabs with small eased edges, not pillows.** `ExtrudeGeometry` of the plan outline with `bevelEnabled`
  (bevel ≈ 1–3 mm on bodies, 0.1–0.3 mm on plates and keys; `lapSlab`, `slab` do this). `RoundedBoxGeometry` with a
  radius near the thickness inflates a device. Domes, arched tops, tapers: their own helpers (`archRect`, a second
  shell with a larger bevel, `taperBack`), not a bigger radius.
- **Shells that meet never share a coplanar side** (front / back shell, bezel / chin, lid / base): inset one outline
  by 0.1–0.15 mm. Coplanar sides z-fight into dark teeth along the edge — invisible while both are dark, glaring once
  one is metal or light. The step reads as the real parting line.
- Corner radius ≤ height / 2 − 0.05 (a capsule radius gives zero-length edges → notched triangles).
- **Recesses without booleans:** a dark plate (`GROOVE`) slightly larger than the part above it, nearly flush; a
  sunk panel = 4 thin dark strips; a port or slot = a dark rounded "pill". **Ends matter:** connectors, slots,
  sliders, vents, screws, feet — check every side the references show.
- **Keys = one mesh:** `keyPad` (handhelds) or `buildSculptedKeys` / `pcKeyboard` (keyboards), legends in one atlas,
  pressing keeps working. A keymat is keys with ~0.3 mm dark gaps over one dark bed, outer keys follow the body;
  computer keys have row profile and taper (the keyboard kit). The maker's own digit font and every icon on a key.
- All small dark details of an exhibit → one `merged(darks, GROOVE)`, no shadows. All print (logos, badges, legends,
  grilles, labels) → one `decalAtlas` per exhibit; round decals in a non-square atlas cell are drawn in a frame scaled
  by the cell aspect, or they come out oval. Faint print on the photo → lower the atlas opacity, don't drop it.
- Metal parts (trays, trim, buttons, rings, hinges) are the metal material with a dark hairline outline where they
  meet — never a solid black box.
- Moving parts (lid pivot, buttons, cartridge, flash) keep their pivot and pick logic; after a shape change check they
  still move and do not sink into a new recess.

## 5. Materials — choose by surface type
The hall's `scene.environment` is a bright white box (`RoomEnvironment`); warm lights add yellow. What that means for
each kind of surface:

**A. Aged matte plastic** (beige / grey computers, keyboards, old consoles): `agedPlastic(color, roughness ≈ 0.6)` —
uneven yellowing + orange-peel micro normal, one program for all of it; bake contact darkening (`bakeAO`, `aoFloor`)
and add `contactShadows`. The room env suits matte plastic. Start from the sampled median, screenshot next to the photo
and correct 2–3 times — the warm light pushes beige to yellow, so the hex usually ends cooler and less saturated.

**B. Fresh glossy or translucent plastic** (iMac G3 / G4): no ageing; its own `MeshPhysicalMaterial` with a tileable
canvas texture drawn once at first build (not at page load), as in `imac-g3` / `imac-g4`.

**C. Glossy black, metal, glass** (phones, glossy consoles and cameras, chrome trim, polished steel, screen glass):
under the white room these turn grey and milky, and cutting `envMapIntensity` to ≈ 0.1 to hide it kills the Fresnel
edges — in a 3/4 view the sides go solid black and the form is lost. Use the studio reflection map instead
(`lib/kit/handheld.js`): `phoneExhibit()` applies it; any other exhibit calls `useStudio(group)` on the group that
holds these parts, or sets `mat.envMap = studioEnv()` on single materials (keep matte aged plastic on the room env —
the studio map is darker and would dull it). Shared kit materials are skipped automatically. Validated on all 8
phones; on other exhibit types compare before / after and keep it only where it wins. Under the studio map:

| Surface | Albedo | roughness | metalness | envMapIntensity |
|---|---|---|---|---|
| Glossy black plastic | `0x050506`–`0x0a0b0c`, darker than the photo median | 0.08–0.14 | 0 | 0.5–0.7 |
| Satin / matte black | `0x0b0b0c`–`0x1e1d1c` | 0.5–0.55 | 0 | 0.6 |
| Satin coloured plastic (navy, blue) | photo median, slightly darker | 0.55–0.6 | 0 | start 0.35 (more → slate haze); up to 0.8 if flat |
| Glossy dark keys / keymat | near-black cells | 0.14–0.3 | 0 | 0.4–0.5 |
| Polished steel / chrome | `0xb4b8be`–`0xc9cdd1` | **0.18–0.3** (lower → a flat band mirrors only the dark hall → black) | 0.95–1 | 1 |
| Satin metal (bezel, ring, champagne, nickel) | `0x77736b` … `0x9aa5ac` … `0xa89a84` | 0.3–0.55 (big face-on parts higher) | 0.75–0.95 | 1 |
| Metallic paint (graphite) | `0x4a515b`-ish, slightly cool | 0.36 | **0.5** (full metal turns bronze in the warm light) | 1 |
| Black window / glass panel | `0x020203`–`0x141518` | 0.06–0.1 | 0 | 0.1–0.4 |

Never fix a body or keys that read "too grey" by cutting env below ~0.3 — lower the albedo or roughness instead.

**D. Screens:** off = dark glass. In front it must read black / dark grey (a CRT dark grey-green), never a milky
gradient; in 3/4 only a dark sheen. `Screen` is Physical with clearcoat: on a studio-mapped device set
`scr.mat.envMapIntensity` 0.2–0.25; on a room-env device, if the glass reads milky, lower it the same way. Unlit
reflective LCDs (calculators, games, old phones): `reflectiveLCD(scr)`. Screen content: the device's real UI, redrawn
only on change (`fps` low, `lastDraw` reset on input).

For every material write the photo colour and why the chosen hex differs in a comment next to it.

## 6. Compare loop — 2–3 rounds (≈ 5k tokens each)
1. `node scripts/views.mjs <id> <scratch>/r1` → `-front`, `-q34`, `-side`, `-close` (`--power` lights the screen;
   custom views `name:zoom:dx:dy[:mx:my]`; big or multi-part exhibits: fewer zoom steps, e.g. `front:6:0:0`, plus a
   view per part).
2. One side-by-side sheet with the photo: `node scripts/refsheet.mjs <scratch>/cmp.jpg --cell 640 --cols 3
   photo.png@x,y,w,h <scratch>/r1-front.png@x,y,w,h <scratch>/r1-q34.png@x,y,w,h`. Look at that one image.
3. Fix the biggest difference first: silhouette and proportions → value / colour → key and button layout → print.
   Then the checklist, on close-ups, every round. Stop after 3 rounds only when every point passes:
   1. **Value:** each part as dark / light as on the photo (front view), hue second.
   2. **3/4 view:** edges, rims, seams catch highlights; no solid-black sides; metal reads as metal; ageing visible on
      matte plastic.
   3. **Recesses and ends:** sunk panels, gaps, ports, slots, vents, screws, feet where the references show them.
   4. **Keys:** construction (keymat / separate / sculpted rows), gaps, profile, legends in the maker's font, icons.
   5. **Buttons and badges:** material, profile, dark recess, engraved vs printed, logo shapes.
   6. **Screens:** off = dark glass (front and 3/4); on (`--power`): content crisp, no milky overlay.
   7. **Artefacts:** no z-fight teeth, notches, oval decals, shading seams; no warm / bronze cast on neutral greys.
   8. **Scale and framing:** real size × the type's scale (computers true size, small devices enlarged k× like their
      siblings); `view` (`{ y, dist }`) frames it like siblings of the same type — the room shows one exhibit at a time.

## 7. Interaction
Power, screen, keys, lid / buttons do what the real device did. Computers: clicking the screen powers it (room), the
screen shows the era's boot / OS (`winClassicScreen`, `winXPScreen`, `textScreen` in `screen.js`). Handhelds: `onPower`,
`onPointer` returning `'power'` for an own power button (`citizen-sr260`, `canon-bj10`), `onKey` with a key map,
`hint` and `keys` for the help panel. Check clicks and keys in the browser, console clean.

## 8. Verify
- `node scripts/qcheck.mjs --nav <id>`: console clean at `?q=low` and `?q=high` and after leaving the exhibit and
  coming back. Draw calls and programs in the range of siblings of the same type (the exact numbers depend on the
  window's neighbours — compare the same id before / after: `git stash` → `qcheck` → `git stash pop` → `qcheck`). A
  material kind new to the scene shows as more programs — find it. `studioEnv` adds one program once (the equirect →
  PMREM shader), not per exhibit.
- Budget and checklist: `docs/PERFORMANCE.md`. `node scripts/thumbs.mjs <id>` (grid thumbnails).

## 9. Docs
`device-specs/<slug>/spec.md` (final numbers) + `device-specs/INDEX.md`; `docs/exhibits/<nn>-…/README.md` status
line and `docs/exhibits/PLAN.md` (✅ + date, progress) when it is a catalogued exhibit; `CHANGELOG.md` `[Unreleased]`
(Added for a new exhibit, Changed for a rework); `docs/PERFORMANCE.md` one paragraph (draw calls, programs, meshes with
shadows, textures); new reusable helpers → `docs/ARCHITECTURE.md` tables.

## 10. Report
Short and honest: what was compared and how (sheets in the scratchpad, full paths), the checklist result, measured
numbers (qcheck before / after), what is estimated or not verified (unseen sides, sub-model), what was left out. Then
ask whether to commit.
