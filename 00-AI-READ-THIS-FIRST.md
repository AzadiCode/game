# Engine Studio (R28) — AI GUIDE  (read this first, every round)

Single-user 3D game creation studio + survival game, pure browser, Three.js r128 + Rapier. Open `index.html` (all files side by side, flat, no folders; one system per file — see File map).

**FAST START (do this every round, nothing more):** (1) read this guide from the top down to `## Changelog` and STOP there (the Changelog is an archive — never read it unless the user asks about history) → (2) classify the request with *Quick routing* → (3) open ONLY the listed files; find code with `grep -n "name" *.js` and view just that range → (4) implement directly → (5) zip = changed files + this guide. Do not open other files "to understand the project", do not re-read files already in context, no extra tests, no refactors nobody asked for.

## Working rules (MANDATORY)
1. Read ONLY this guide + the files the request needs (see routing). Never open `model-soldier.js` (≈1 MB base64, never changes).
2. Implement directly. No long test runs: `node --check <file>.js` at most. Whole-project redeclaration check: `cat` the local js files in index.html order into one file and `node --check` it. After MOVING code between files also check load order: a function declaration is only hoisted inside its own script, so load-time code (top-level statements, `new THREE…`, `$('x').onclick=`) may use only things from earlier files (R22 moved `FXU` into engine-core because engine-env needs it at load).
3. Reply in ONE zip containing: every file changed this round + the updated THIS guide. Never resend unchanged files.
4. Every round update this guide: Changelog (ONE short line), State/TODO, and the File map + Quick routing whenever files or systems change.
5. **New file or existing file? (decision test)** Create a NEW file only when ALL three are true: (a) the request adds a *separate system* — its own state + functions (+ maybe its own UI/data) that is not just a variant of something that exists; (b) it can realistically grow its own world later (more features, more settings, more content); (c) it can be unplugged by deleting the file plus a few one-line hooks. Typical new-file systems: audio, inventory, crafting, weather, minimap, quests, multiplayer, dialogue, save-slots, a new AI/unit-behaviour family, a new tool/editor mode.
   Everything else goes into the EXISTING file of its system — do NOT create a file for: a new weapon (`game-weapons.js`), a new prefab/building/unit model (`world-objects.js` / `world-assets.js`), a new inspector/Env/Build field (`index.html` + `ui-inspector.js` / `ui-panel.js`), a new tunable or number tweak, a bug fix, a one-off helper, anything under ~30 lines with no state of its own, or a feature that only extends one existing system. Too many tiny files is also a bug: it makes the AI open more files.
   Naming/placement: descriptive name with the layer prefix (`engine-*` rendering/world services, `world-*` objects/assets, `game-*` gameplay rules, `ui-*` panels, plain names for tools like `physics`, `play-mode`). First line of a new file = one-line comment `// <purpose> | provides: a(), b() | needs: x, y`. Keep its public surface small (a few entry functions); existing files call it with ONE line each, so the old files change as little as possible. If an existing file passes ~15 KB, or a section grows its own state + functions + UI, split it out (contiguous move + load-order check, rule 2). A file that mixes systems is a structure bug.
   When you add a file: (a) put it in the right place in `index.html` load order (+ `?v=` on its tag), (b) add a row to the File map, (c) add/adjust a Quick routing line, (d) add the Changelog line. No folders.
6. All js files are classic scripts sharing ONE global scope (the old IIFE was removed): top-level names must be unique across files; load order = order in `index.html`; code that runs at load time may only use things from earlier files; functions may use later ones at call time.
7. Persian user, direct style, working code over long explanations.

## File map (load order = order in `index.html`) — ONE SYSTEM PER FILE
| File | System / purpose | Edit frequency |
|---|---|---|
| `index.html` | static markup + CSS (top workspace bar `#top`/`#wsh`, rail `#gzm`, details `#drawer`, env fields `#envb`, project menu `#projmenu`, `#pb`, hidden `#asel/#psel`, `#edsh` host, `data-edsh-host` = generated strips), CDN libs, script order, `PLAY_ONLY/PROJECT` config line (Export rewrites it) | when UI changes |
| `model-soldier.js` | embedded soldier GLB base64 (`GLB`) | NEVER |
| `engine-core.js` | renderer (sRGB + ACES + soft shadows), scene, ground, editor/game cameras, `$`/`msg` (feeds `conLog`), shared FX uniforms `FXU` | rare |
| `engine-vision.js` | thin drifting mist / cleared areas (shader patch `VIS`, `VIS_ON`, `sst`) + `visAt` (CPU mirror for AI) | rare |
| `engine-env.js` | time of day `ENV`, sky dome, sun/moon/hemisphere, fog colours, `updateEnv`, `envApply/envLoad/envSave` | sometimes |
| `engine-light.js` | light COMPONENT (`comps.light`, presets `LP`, `newLight`), light pool + shadows (`updateLights`/`gatherLights` — `o._loff` disables), flicker, `pulse()`, light range gizmo | often |
| `engine-fx.js` | bullets/tracers/sparks (`shoot`, `tickFX`, `clearFX`), GPU particles (`emitter`), engine prefabs `buildFire/buildLamp`, per-frame `engineFX(dt)` | often |
| `world-objects.js` | `objs`, `build()` (tree/rock/zombie/wall/tower/worker/crate/empty), `make`, `apply`, `remove`, prefabs, `place`, `focus`, brain helpers, **TAGS** (`TAG0`, `hasTag/tagsOf/setTags/objsByTag`), editor multi-select `mSel` | sometimes |
| `world-compose.js` | (R28) **COMPOSITION**: parts + sockets — `o.comps.kids=[{n,t,p,r,s,sk,kids}]`, `o.comps.sock={name:{p,r}}`; `composeBuild/Apply/Attach/Detach/Group/Ungroup/AddSocket/DelSocket/SockWorld/SetKidWorld/RotPart`, editor markers (`composeVisSet/composeTick`), gizmo sub-selection `csel` | often |
| `world-assets.js` | GLB loader `register`, model normalisation, procedural guns, `addWeaponAssets` (soldier-ak/colt) | sometimes |
| `world-materials.js` | per-object/per-part MATERIAL overrides `o.comps.mats`: `matSlots/matGet/matSet/matReset/matApply`, copy-on-write clones, textures (image + procedural `MAT_PATTERNS`), tiling, presets `MAT_PRESETS`, user library `matUser`. Runs in the exported game too | often |
| `engine-traits.js` | TRAITS + DEFS + AUTO-CONNECT + **R28 capabilities**: `DEFS/def()` (model builder + default comps + tags), `TRAITS/trait()` (`connect struct turret light brain health resource interact mover detect storage`), `capTick` (mover/detect runtime) + `giveYield`, auto-connect grid (`connAt/connMoved/…`), compound physics (`connBody/connShapes`), glow tick, geometry helpers | often |
| `world-structures.js` | building DEFS with procedural PBR textures: `wall_stone/wood/metal` (via `wallDef`), `tower_stone/wood`. New building = one more block here | often |
| `engine-flow.js` | (R28) **FLOW**: visual behaviour graphs — `FLOWS` registry (plain data, saved/exported), `FLOW_NODES` registry (`flowDef`), interpreter (`flowTick/flowStart/flowReset`), events (`flowFire/flowSignal`), `flowSave/flowLoad/flowValidate`, exec feedback `FLOWDBG/FLOWLOG`. Runs in the exported game | often |
| `ui-inspector.js` | `select` (+`mSel` sync), inspector bindings (physics/hp/speed/prefab/duplicate), Brain UI, Light UI (`lightUI`), Env field bindings (`envUI`) | often |
| `editor-input.js` | pointer/touch/mouse/keys, `pan`, delegated tool buttons (`[data-t]`), shift/ctrl multi-select, compose pick modes, GLB import + drag-drop | rare |
| `editor-gizmo.js` | (R28) Unity-style gizmo: Move arrows / Rotate rings / Scale heads, **World/Local space (`X`, `#gzsp`)**, snap steps (`#gsmv/#gsrt/#gssc`), Transform numeric fields + undo grouping, **part/socket targeting via `cselTarget()`** (compose), live chip `#gzhud`, `gizmoTick()` | often |
| `physics.js` | Rapier world (`startPhys`, `addBody`, `stopPhys`), collider debug, shared runtime state globals (`T,kills,over,wood…`) | sometimes |
| `play-mode.js` | Play/Stop button, game camera switch, scene snapshot/restore, `flowReset+flowStart` at Play, `spawnWorker` | sometimes |
| `game-motion.js` | natural motion: `steer`, `angLerp`, `hurt` (fires Flow `damage`), `bulletHit` (fires Flow `damage`), `noise`, `fallAnim`, `animUnit`, `flash` | often |
| `game-weapons.js` | weapon table `WPN`, `weaponOf` | sometimes |
| `game-ai.js` | roles `roleOf`, far spawning `ZSPAWN/spawnFar`, `noFriend`, idle `roam` | often |
| `game-strategy.js` | building (`placeStruct`, Wall/Tower) + survivor orders (`updSel`, `issue`, `command`) + **R28 interact**: `interactRun` (tap actions on `comps.interact`), tap fires Flow `OnTap` | sometimes |
| `game-runtime.js` | per-frame game logic `runtime(dt)` (**calls `capTick` + `flowTick`**), tagged-resource harvesting (workers chop any `Resource`-tagged object), zombie attacks damage any hp-holder, `gameStart/gameEnd`, HUD. NO lighting code | very often |
| `ui-panel.js` | control bindings only: segmented controls, steppers, slider readouts `FMT`, tool hint chip, status expand, `select/lightUI/envUI` refresh wrap | when controls change |
| `editor-shell.js` | (R28) **WORKSPACE SHELL v2**: EDSH — top bar (brand · workspace tabs `#wsh` · status · undo/redo `#hz1/#hz2` · project popover `#pjbtn` · panels menu `#edbtn`), WORKSPACES (`EDSH.ws(id)` = panel presets), docks L/R/B + mobile sheet, resize, layout memory (`edsh.v2`), `register/open/close/toggle/isOpen/dockSize/adopt/cleanHTML`, panels get `select/tick`, `data-edsh-host` emptied on Export | rare |
| `editor-history.js` | (R28) **UNDO/REDO**: `hist` — snapshot commands over `{id,type,x,z,rot,s,comps}`; `hist.begin/done` (diff), `hist.made/kill` (create/delete), `hist.cmd` (atomic: consumes+creates, for group/attach/detach); Ctrl+Z/Y, `edDelete/edDuplicate` wrappers | often |
| `panel-hierarchy.js` | (R28) Hierarchy: object list + search (incl. tags), filters, multi-select rows, rename inline, eye/lock, **Group/Ungroup/Dup/Focus/Del bar**, tag badges | sometimes |
| `panel-inspector.js` | (R28) Inspector: context-aware — Identity (name, tags chips), Structure (parts/sockets), Capabilities summary, Materials, actions; multi-select bar (attach-all/delete-all); adopts `#drawer` (ids stay) | often |
| `panel-material.js` | Material panel UI (preview ball, presets, surface, emission, 5 texture channels, tiling, flags, copy/paste/reset) | often |
| `panel-env.js` | (R28) Environment panel: adopts `#envb` + live readouts (clock/day/exposure) | rare |
| `panel-traits.js` | (R28) Capabilities panel: search, add/remove any trait, fields auto-generated from trait schemas, "Make this a wall" preset | sometimes |
| `panel-assets.js` | (R28) Assets: imported models + defs + prefabs with real 3D thumbnails (cached), click = arm tool, dbl = place at camera, delete imported asset, instance counts, GLB drag-drop | sometimes |
| `panel-compose.js` | (R28) Compose: parts list (focus gizmo ◎ / detach ⤴ / delete), local P/R/S fields, sockets (add/focus/attach-to), attach pick mode, add-part-from-asset, prefab save, explode | often |
| `panel-flow.js` | (R28) Flow editor: canvas node graph (pan/zoom/pinch), searchable node library, port-drag links with type check, property editor, validation badges, assign-to-selection, live exec glow | often |
| `panel-console.js` | (R28) Console: msg/error/warn log (`conLog`), filters, FPS/draw/tris/objects/parts/physics/flow stats, clear | sometimes |
| `save-export.js` | IndexedDB save/load (incl. `flows`), Export (inlines local scripts; needs http(s)), AUTOSAVE | rare |
| `app-main.js` | main `loop`, physics init, startup. MUST stay the LAST script | rare |
| *(orphans)* `physics-play.js`, `game-sky-light.js` | not referenced by index.html — old experiments, kept untouched | — |

## Quick routing (request → open ONLY these)
| Request is about | Open | Also touch if needed |
|---|---|---|
| zombie/worker/soldier behaviour, roles, spawning, idle | `game-ai.js`, `game-runtime.js` | `game-motion.js` (feel) |
| movement feel, hit reaction, death animation | `game-motion.js` | — |
| weapons (new weapon, damage, ammo) | `game-weapons.js` | `world-assets.js` (new picker character), `ui-inspector.js` (Brain style list) |
| orders, selection, building Wall/Tower; drag-drawn connected barbed-wire segments | `game-strategy.js`, `editor-input.js` | `world-objects.js` (wall model) |
| game rules, waves, win/lose, HUD | `game-runtime.js` | `physics.js` (shared state globals) |
| light / fire / lamps / flicker / shadows | `engine-light.js` | `engine-fx.js` (fire/lamp prefabs, particles) |
| bullets, sparks, particles | `engine-fx.js` | — |
| sun / sky / fog / day length / exposure | `engine-env.js` | `index.html` + `ui-inspector.js` (Env fields), `panel-env.js` |
| mist / vision | `engine-vision.js` | — |
| **a new capability (trait)** — health-like, resource, interact, mover, detect, storage, turret-like, door, trap… | `engine-traits.js` (`trait('id',{...fields})` → shows up in the Capabilities panel by itself; runtime effects in `capTick` or the game file that reads it) | the game file that USES the trait |
| **tags** (recognition, identity, AI targeting, search) | `world-objects.js` (`TAG0` fallback + `hasTag/tagsOf/setTags/objsByTag`) | consumer (game-ai / game-runtime / engine-flow) |
| **composition: parts, sockets, attach/detach, grouping** | `world-compose.js` (engine) | `panel-compose.js` (UI), `editor-gizmo.js` (csel targeting) |
| **flow graphs: new node type, events, behaviour bugs** | `engine-flow.js` (`flowDef(ty,{...})` → appears in the panel-flow library by itself) | `panel-flow.js` (UI only if display needs it) |
| **undo/redo problems** | `editor-history.js` (`hist.begin/done` around edits, `hist.cmd` for multi-object ops) | the panel/input doing the edit |
| auto-connect rules (neighbours, posts, corners, grid, drag-paint) | `engine-traits.js` (AUTO-CONNECT section) | `editor-input.js` (paint hooks), `game-strategy.js` (play drag) |
| materials: colour/PBR/emission/textures/presets, per object or per part | `world-materials.js` (data+apply) | `panel-material.js` (UI) |
| a new editor panel | NEW `panel-<name>.js` + one `<script>` line after `panel-material.js` | `editor-shell.js` (workspace preset list `WS`) |
| hierarchy list / multi-select / group / naming / hide / lock | `panel-hierarchy.js`, `panel-inspector.js` | `editor-input.js` (`pick` filters hide/lock) |
| dock layout, workspace tabs, top bar, mobile sheet, Panels menu | `editor-shell.js` | — |
| imported/character models, GLB, drag-drop import | `world-assets.js`, `panel-assets.js` | `editor-input.js` (import + drop) |
| physics / colliders | `physics.js` | — |
| Play/Stop, scene snapshot | `play-mode.js` | — |
| save / load / export (incl. flows) | `save-export.js` | — |
| camera, renderer, ground | `engine-core.js` | — |
| mouse/touch/keys, tools, multi-select input | `editor-input.js` | — |
| gizmo handles, move/rotate/scale, snap, world/local, part editing | `editor-gizmo.js` | `index.html` (`#gzm` rail, `#drawer`, `#gzhud`), `world-objects.js` (`apply`) |
| inspector or panel fields | `index.html` + `ui-inspector.js` | `ui-panel.js` (slider readout `FMT`) |
| UI look, top bar, theme | `index.html` (CSS) | — |
| new object/unit/building type | `world-objects.js` | `panel-assets.js` (Assets card) |
| **a new building / prop with a pro model** (wall variant, tower, gate, fence…) | `world-structures.js` (`wallDef` for auto-connecting pieces, `def` for single objects) | `panel-assets.js` (card), `game-strategy.js` (`BSTY`/`bType` if buildable in play) |
| startup / main loop | `app-main.js` | — |
| **a NEW separate system** (rule 5 test passes) | create the new file | one-line hooks in `app-main.js`/`game-runtime.js`, `index.html` load order |
RULE: the game never owns visuals/lighting; if the game needs a new light effect, add the capability to the engine first, then just use it.

## Transform model (R23 + R28)
`o.x,o.z,o.rot,o.s` as before (yaw degrees, uniform scale). EXTRA editor transform lives in `o.comps.xf={y,rx,rz,sx,sy,sz}` (height, tilt X/Z degrees, per-axis scale multipliers; all optional, default 0/1) — saved/duplicated/exported with `comps`, read ONLY by `apply()` (Euler order YXZ). Play-mode unit animation (`animUnit`) ignores xf (units stay upright, uniform scale). Gizmo hooks: `gizmoTick()` is called from the `app-main.js` loop; it pointer-intercepts in the WINDOW capture phase (so editor-input never sees a gizmo drag).
**R28 sub-object editing:** when the Compose panel focuses a part or socket (`csel={ki,sk}`), `cselTarget()` gives the gizmo a target — Move edits world position (converted to the parent's local `p` by `composeSetKidWorld`), Rotate turns the local rotation (`composeRotPart`); snap + undo work the same as object dragging (history on the parent). Gizmo space: `W`=world axes (default), `L`=local (`X` key or rail `#gzsp`); snap steps: `#gsmv` move, `#gsrt` rotate, `#gssc` scale (0 = off; set from the Transform accordion).

## UI rules (R28 workspace)
- **Top bar `#top`** = brand · workspace tabs `#wsh` (Scene · Assets · Object · Materials · Compose · Flow · Environment · Console; scrollable on mobile) · status `#msg` (tap = expand; HUD during Play) · undo `#hz1` / redo `#hz2` · project popover `#pjbtn` (Save/Load/Export/Colliders/New + controls help) · panels menu `#edbtn` · `#play`. During Play the editor parts hide (`body.playing`), the bar stays as the HUD strip.
- **`#gzm`** = slim tool rail on the right edge: Move/Rotate/Scale (1/2/3), Snap, World/Local (X), · Duplicate/Focus/Prefab, · Material/Inspector/Deselect. `#drawer` = details (Transform P/R/S + snap segs, Physics, Brain, Light) — ADOPTED into the Inspector panel; its element ids are engine contracts, keep them.
- ALL static markup lives in `index.html`. Panels generate DOM only inside `#edsh`; `#wsh` and any `[data-edsh-host]` are generated too and emptied by `EDSH.cleanHTML()` on Export. Engine code reads/writes the hidden `<select>`/`<input>` values (`#asel/#psel` in `#engsel`); `ui-panel.js` only syncs. If JS sets a control value programmatically, go through the wrapped `select/lightUI/envUI`.
- New inspector field: add markup in the right `<details class="acc">` in `index.html` (use `.f/.l`, `seg`, `.num`, `.sw`), add its id to `FMT` in `ui-panel.js` if it is a slider with a readout, then wire the engine handler as before.
- Buttons use `pointer-events:none` on children because engine handlers use `e.target` (`envb` buttons in the Env fields, `col`). `[data-t]` buttons = placement tools (delegated click handler in editor-input.js — works for panel-generated tiles). `ui-panel.js` polls `tool` (150 ms) for the hint chip / `.on` states.
- Desktop theme: graphite dark (`--bg:#101216`, panels `--pn` + subtle blur, accent `--ac:#5b9dff`, danger `#ff5f5f`), 12.5px UI font, 10.5px uppercase section labels, tabular numbers, radii 8–12px. Mobile (<820px): two-row top bar (actions + scrollable workspaces), EDSH bottom sheet, 40px rail buttons, `#pb` play-build buttons.

## Editor shell, workspaces & panels (R28)
`editor-shell.js` owns the top bar + docks + workspaces. A panel is ONE file that calls `EDSH.register({id,title,icon,dock,order,open,build(el),show(),hide(),select(o),tick(o)})` (all hooks optional; `icon` = svg symbol id without `i-` OR raw paths; `dock` = 'left'|'right'|'bottom'; `open:true` = in the Scene preset; `build` runs once; `tick` ≈6 Hz while the panel is the ACTIVE tab). Helpers: `EDSH.h(tag,attrs,...kids)` DOM builder, `EDSH.css(text)` (injected, stripped on Export), `EDSH.adopt('#id')` (move existing static markup into a panel; a comment placeholder keeps its place for Export), `EDSH.open/close/toggle/isOpen(id)`, `EDSH.dockSize(d,v)` get/set dock width/height, `EDSH.ws(id)` switch workspace, `EDSH.panels()`. Start every panel file with `if(PLAY_ONLY)return;` (the exported game has an `EDSH` stub).
- **Workspaces** = panel presets: `WS` list in editor-shell.js (`{id,t,ic,l:[left panels],r:[right panels],b:[bottom panels]}`). Switching opens exactly those panels (activating the first per dock), keeps scene + selection, remembers the choice (`edsh.v2` in localStorage); user panel tweaks mark it `custom`. Add a panel to a workspace = add its id to the `WS` entry.
- Selection: the shell wraps `select()`; visible panels get `select(o)`. Panels poll via `tick` with a signature (hierarchy compares a string; nothing scans `objs` per frame).
- Layout: desktop ≥820px = left 272 / right 344 / bottom 262 px (resize by dragging the edge; Flow show() bumps the bottom to ≥380); mobile = one bottom sheet, tap the active tab to collapse, drag the grabber. Reset layout = Panels menu → Reset layout.
- Per-object editor data: `comps.name`, `comps.hide` (editor-only), `comps.lock` (not pickable), `comps.tags` (identity, AI/flows read), `comps.mats[slot]`, `comps.kids` (composition parts), `comps.sock` (sockets), `comps.flow` (`{id}` = assigned behaviour graph).
- **Materials:** slot = one unique material of the object incl. parts (order of first appearance in `o.mesh`). First edit CLONES the shared material for that object (copy-on-write); `comps.mats[slot]` is a sparse patch; `make()` re-applies (`matApply`) so save/load/duplicate/prefab/export all work. Textures: `tx[channel]={g,c1,c2}` (procedural) or `{u:dataURL}` (≤1024px). Hit flash restores `material.userData.eb`.
- **History (`editor-history.js`)**: everything about an object = `{id,type,x,z,rot,s,comps}` → snapshots are cheap deep copies. `hist.begin(list)/hist.done(name)` around a mutation (diff = one undo step; gizmo drags, field edits, tag/capability/material changes use this). `hist.made(o)` / `edDelete()` for create/delete. `hist.cmd(name,fn)` = atomic around multi-object ops (group/attach/detach — captures consumed AND created objects). NOT undoable: flow-graph edits, prefab registry, env, camera. Max 48 steps; suspend with `hist.suspend(fn)` (used by loadProject).
- **Console (`panel-console.js`)**: `conLog(lv,txt)` is fed by `msg()` (engine-core) + `window.onerror` (index.html) + wrapped `console.error/warn`; logs, filters, scene stats (fps, draw calls, tris, parts, physics, flow issues).

## Traits, Defs, Tags, Flow & Composition (R27/R28) — the object model
- **Def** = `def('id',{name,icon,desc,cost,hp,dim,connect?,turret?,light?(),build()})` in `world-structures.js`. `build(type)` / `dflt(type)` in `world-objects.js` ask `DEFS` first; defs get default `tags` (`DEF_TAGS`). Models are procedural parts merged per material; materials are named → editable slots in the Material panel; textures are canvas-painted (colour + normal), cached, shared; materials cloned per object.
- **Trait** = capability stored in `o.comps.<traitId>`: `connect struct turret light brain` + **R28: `health resource interact mover detect storage`** (schema `fields` → UI in panel-traits.js automatically). Game code asks the trait, never the type: `turretOf(o)`, `o.comps.struct`, `isUnit(o)`. `capTick(dt)` (engine-traits.js, called from runtime) runs mover patrol + detect scan in Play; `giveYield(o)` = harvest value of a resource.
- **Tags (R28)** = `o.comps.tags` labels (`hasTag/tagsOf/setTags/objsByTag` in world-objects.js). Legacy types fall back to `TAG0` (tree→Tree,Resource etc). Tags NEVER hardcode behaviour — they are what AI, flows and searches read: workers harvest anything tagged `Resource`; flow nodes (`HasTag/Nearest Tagged/On Detect/Set Tag`) query them; the Hierarchy search matches them.
- **Composition (R28)** = parts + sockets on ANY model: `o.comps.kids=[{n,t,p,r,s,sk,kids}]` (local transform, recursive), `o.comps.sock={name:{p,r}}`. `composeAttach` converts a scene object into a part (world→local), `composeDetach` back to an independent object (mesh re-used), sockets are named snap points other objects attach to (`composeAttach(o,child,{ki,sk})`). Parts follow the parent through `apply()` → `composeApply()` — also in the exported game. Grouping = an `empty`-type parent + parts; prefabs save the whole composition (`comps`).
- **Flow (R28)** = visual behaviour graphs, REAL runtime: `FLOWS[name]={nodes:[{id,ty,x,y,p}],links:[{a:[n,port],b:[n,port]}]}`; assign to an object via `comps.flow={id}`; events `ev_play/ev_tap/ev_timer/ev_detect/ev_damage/ev_signal`, flow `fl_wait/fl_branch/fl_repeat`, actions `do_move/damage/destroy/collect/spawn/light/say/signal/store/tag/pulse/rotate`, values `vl_num/bool/text/rand/dist/cmp/hastag/near/count`. Interpreter `flowTick(dt)` (from runtime) + `flowStart/flowReset` (play-mode); a node = `flowDef(ty,{label,ic,cat,ins,outs,prm,run(api)})` — panel-flow builds the library UI from this registry. Ships with `auto_gather` example (seek tagged Resources → walk → collect).
- **Auto-connect**: same `connect.group` in neighbouring cells links. `mode:'arms'` (def `userData.conn={arms,hib,mid,uv}`; bitmask N1 E2 S4 W8; pillar at end/corner/T/cross/lone, post every `every` cells; world UVs flow across cells) · `'hub'` (tower) · `'rotate'` (any model turns along the line; `fit` stretches). Physics: one fixed compound body per piece (`connBody/connShapes`). Placement: editor drag-paint (`connPaint*`), play Wall/Tower buttons.

## Key systems (current state)
- **Brain component (R6)**: `o.comps.brain={team:'enemy'|'survivor'|'none',goal}` on ANY object/model (Inspector → Brain). Helpers `teamOf/goalOf/isUnit` (world-objects.js); legacy zombie/worker fall back to their type. Enemy = hunts survivors/player; survivor = gathers/flees/huddles. Goals: survivor `guard` (stays at base), enemy `wander` (passive, small sense range). Un-ordered units always run their natural AI. **Strategy control (play)**: tap a survivor = select (green ring, multi), tap ground = move them (formation), tap tree = first one chops it; they hold the spot ~7 s then natural AI resumes (`w.cmd`, `w.hold`, `selU`, `issue()` in game-strategy.js). Tap empty with nothing selected = old player move.
- **Light component (engine)**: `o.comps.light={kind,color,intensity,range,flicker,shadow,day,vision,h}` — any object can carry one (Inspector → Light; saved/exported with the object). Presets `LP` (fire/lamp/torch/cool), tower uses a lamp variant. Runtime-only overrides on the object (never saved): `fxLight` (light without comps, e.g. player torch), `fxR` (range multiplier), `fxS` (flame size), `fxI` (intensity), `fxBoost`. `pulse(x,y,z,{color,intensity,range,dur})` = short flash (muzzle). Real PointLights are a fixed pool (`NPL=5`, first `NSH=2` cast cube shadows, count by Env → Shadows); each frame the engine gives them to the best lights near the focus. Light flickers with layered sines + position jitter (shadows dance) + colour temperature shift. Point light shadows + `receiveShadow` on all meshes => every character is lit on the side facing a fire/lamp and shaded/cast-shadowed on the opposite side, from any direction.
- **Fire prefab** (`type 'fire'`, toolbar 🔥): logs, stones, ember bed + GPU particle flames/embers/smoke/halo (`emitter`, shaders `EVS`) + built-in fire light. Works in the editor and in play. `type 'lamp'` = lamp post with light. Game base = the first fire object (created at Play if missing).
- **Environment (`ENV`)**: authored in Env panel: time of day (`hour`), exposure, shadows, play-only options (`playAuto` day/night cycle, `playDark` night darkness, `cycle` seconds/day). Live values `ENV.dayF/nightF/el/clock/dark`. Sky dome shader (gradient, sun disc, moon, stars, dusk glow), sun by day/moon by night, fog colour = horizon. Saved in project (`env`).
- **Black fog / vision (DISABLED in R4)**: `VIS_ON=false` in engine-vision.js switches the shader patch off; night is now natural darkness (low blue moon/hemi light + denser fog near/far at night). Old description: engine feature. `Material.prototype.onBeforeCompile` (engine-vision.js) patches every material; lights with `vision:1` automatically become vision sources (nearest 8, radius = range*.72) `VIS.src[i]=(x,z,radius,strength)`. Active only while playing with `ENV.playDark`. Materials with `userData.eye=1` ignore the fog. `visAt(x,z)` mirrors the shader for AI.
- **Colour pipeline**: output sRGB + ACES. Colours are written as normal hex; `M()`/`eyeM()` convert to linear. Imported models without normals get `computeVertexNormals()` in `norm()` (they rendered black before).
- **Shooting (R4)**: visible bullets. Raycast decides the hit point (`hit.toi`), then engine `shoot(x,y,z,dx,dz,dist,{color,spd,onHit})` (engine-fx.js) flies a glowing tracer + head glow + moving point light to the impact, with muzzle flash and impact sparks; damage is applied in `onHit` when the bullet arrives. `clearFX()` on game end. Player carries NO torch light.
- **AI**: zombies = notice delay → curved chase (heading lag) → wind-up attack; wander/investigate noise; at night drift to campfire; separation steering. Workers = gather by day (near core), flee toward fire, huddle at night.
- **Motion feel**: velocities smoothed (`steer`), knockback decays, yaw lerped, procedural lean/bob/roll, fall/topple/sink death animations (`o.fall`).
- Day = calm/build/gather (few zombies), night = horde (spawn outside fire radius).

## Tunables
`ENV.cycle/hour` (Env panel), `DAYB`, sun/moon/hemi intensities in `updateEnv`, light preset values `LP`, light energy `range²*.04` in `updateLights` (engine-light.js) · fire radius formula `9+sc*.75`, spawn caps/rates, sense ranges (game-runtime.js) · accel rates in `steer(...)` calls.

## Changelog  (ARCHIVE — STOP READING HERE unless the user asks about history; add ONE short line per round)
- R28: STUDIO REDESIGN — professional workspace (top bar + 8 workspaces, editor-shell v2), COMPOSITION system (world-compose.js: parts/sockets/attach/detach/group, gizmo edits parts), TAGS, 6 new capabilities (health/resource/interact/mover/detect/storage) + capTick, FLOW visual behaviour engine (engine-flow.js interpreter + panel-flow.js canvas editor, saved+exported), ASSETS/ENV/CONSOLE panels, UNDO/REDO (editor-history.js), gizmo world/local + snap steps, multi-select + group, drag-drop GLB, flows in save/export, `?v=28`, BUILD='R28'. Old dock/sheets UI removed.
- R27b: AUTOSAVE (save-export.js): IndexedDB slot `main` saved on change (4 s poll, tab hide, pagehide), auto-restored at startup (`autoLoad` in app-main.js), Menu → New clears it.
- R27: TRAITS ENGINE — `engine-traits.js` (defs, traits, auto-connect walls, compound physics, drag-paint), `world-structures.js` (stone/wood/metal walls + stone/wood towers with procedural PBR textures), `panel-traits.js` (add any trait to any model; "Make this a wall"); gameplay building now uses defs + grid + Style button; turrets are a trait. `?v=27`, `BUILD='R27'`.
- R26b: Replaced the thin fence-grid wall with a low concertina coil obstacle: thicker 3D helical wire, reinforced hoops, skids/anchors and visible barbs; increased module overlap and aligned the first module to the drag direction.
- R26: Wall is now a low, flat procedural barbed-wire world object; gameplay drag draws connected segments with normal object persistence and physics. `?v=26`, `BUILD='R26'`.
- R25: EDITOR SHELL — docks + registered panels (`editor-shell.js`), Hierarchy / Inspector / Material panels (one file each), per-object/per-part material system (`world-materials.js`: presets, PBR, emission, textures, tiling, copy-on-write), name/hide/lock per object, Export strips editor DOM. `?v=25`, `BUILD='R25'`.
- R1: night fog + sun/moon/shadows, smooth natural AI/motion, invisible bullets, camera follow.
- R2: project split into flat files + this guide (no logic change).
- R3: lighting moved INTO the engine (`engine-light.js`): light component on any object, fire/lamp prefabs, Env panel (time/sky/sun/moon/exposure/shadows), real point-light shadows, particles, sRGB+ACES, GPU flames. `game-sky-light.js` DELETED; game only calls engine features. Soldier no-normals black bug fixed. Browser-tested headless (Chromium/SwiftShader): editor day/night, play, save/load.

- R4: removed black-fog darkness (natural dense night instead), removed player torch light, calmer/less saturated ground (no yellow-green glow), visible bullets with light/sparks (`shoot`, `tickFX`, `clearFX` in engine-fx.js).

- R4b: fire shadows short & soft: shadow-casting lights are lifted to >=2.5m (`gatherLights`), point shadow map 512, workers cast no shadow.

- R4c: removed the brown/orange cast at dusk: fog colour is a pure night-navy→day-blue blend (dusk glow stays in the sky dome only), no dusk tint on hemisphere light.

- R4d: reverted the wrong guess: ground texture colours and fire flicker colour are back to the originals.

- R4e: fog near/far now scale with camera distance `cur.d` (zoom-out no longer fills the screen with fog colour).

- R4f: fog = thin haze day+night. Starts just beyond the fire light radius (`fireR*1.4+4` world units around the player, converted to camera distance in `updateEnv`), fades gradually (r2=r1+55), night haze colour `cFogN`. Tune r1/r2 there.

- R5: the cloud/vision mechanic is BACK (`VIS_ON=true`) but thin: partial cover `VIS.mist` (.64 night → .48 day), light mist colour (no black, no dusk tint), slowly drifting noise, active in play day+night (editor clear). Revealed around fire/towers (radius rg*.95, a bit beyond the fire light) and around the player (r=9, no light). Bullets ignore the mist. Scene fog is camera-relative (`cur.d`), never fixed distances. Mist `VIS.mist` = .92 night / .80 day; clear radius fire/tower = rg*1.42, player 13.5; soft wobbly cloud edge (smoothstep r*.12..r + noise, mirrored in `visAt`). Mist noise variation is tiny (no gaps between wisps).

- R5b: removed the R4e/R4f scene-fog changes (camera-relative / thin haze); original far fog restored.

- R5c: camera-relative fog restored (fixed-distance fog turned the screen fog-blue when zooming out); mist cover raised a bit (.78 night, .62 day).

- R5d: cleared area smaller (rg*.68, player 6.5), mist cover higher (.92 night / .80 day).

- R5e: radii back to rg*.95 / 9 (R5d change was a misunderstanding); gaps between mist wisps removed (noise nz .85-1).

- R5f: cloud boundary 1.5x farther from fire/towers/player; edge is a wide soft gradient with slow wobble (round, not sharp).

- R6: brain component + selectable/commandable survivors (strategy), AI no longer tied to type 'zombie'/'worker'.

- R6b: Play no longer fails when every asset is a survivor: player = selected asset, else first neutral asset, else first survivor asset (never an enemy). The other survivors stay AI/commandable.

- R7: NO special player. Every survivor (incl. the former player, flagged `o.surv` at Play) is the same unit in one survivors loop (game-runtime.js): selected/ordered = under command; 5 s after the last order (`w.ctl`) it returns to natural AI. Survivors never flee: they defend in their own style (`brain.style` ranged=shoot / melee=strike; default: imported models ranged, worker melee). Game over = no survivors left. Every survivor clears the mist around itself (`survList`, engine-light). Tapping ground with nothing selected does nothing now.

- R8: ROLES. `roleOf(o)` (game-ai.js): **worker** (type 'worker' or Brain style `worker`) gathers wood, NEVER fights, flees from zombies within ~14 (away vector + pull toward fire/soldiers, speed 5.4); **soldier** (any other survivor, or style ranged/melee) never gathers: guards a post around the fire, fights only enemies within range and a leash (`fireR+16`), returns home after. Ordered units still obey orders. Zombies now spawn by themselves far away (`spawnFar` in game-ai.js: 40-56 units from the base, groups of 1-4, 80% march toward the base via `o.inv`), caps day `7+wave*2`, night `16+wave*3` (max 45). Inspector Brain style has a new `worker` option.

- R9: bullets (units + towers) pass through our own survivors (`noFriend` filter in `castRay`). Selection is persistent: tap a unit = select only it, tap anywhere/tree = it goes there and STAYS selected; tap it again or double-tap empty = unselect; double-tap a unit = select all survivors of the same `type` (soldiers only / workers only). Selected idle soldiers still shoot. Only a worker chops a tapped tree.

- R10: invasion (`ZSPAWN` in game-ai.js: max 100, day cap 22+4*wave, night 45+6*wave, groups of 2-7 every ~1 s, 24 zombies already marching at Play start, marchers speed x1.1). Camera no longer auto-follows units (only follows on keyboard walking). Worker flee: trigger 6 / stop 8 (was 14), 0.25-0.6 s reaction freeze, smoothed heading, speed 4.1, gentle accel — zombies can catch and hurt them. Idle soldiers stand still at their post and face the fire.

- R11: soldiers can shoot/strike in EVERY state (while walking to an order, keyboard, selected, hold, auto) — before, `canFight` was off while ordered. Base leash only in auto mode. Ranged soldiers in auto mode back off (toward the fire) when a zombie gets closer than 3 while shooting; detection range 13.

- R12: soldier auto mode is active: detects zombies up to 22 (ranged) / 14 (melee), leash fireR+24, moves in when target >9 away, backs off when <4, circles the target while shooting (shoots up to 17). With no enemy it returns to its post and stands facing the fire.

- R13: R11-kiting and R12 (chasing/circling, big detection, leash) REVERTED to the original fight values (detect 10.5/7.5, move in only when >7.5 and inside fireR*1.1+5). Soldiers still shoot in every state. Idle behaviour (soldiers and idle workers): `roam()` (game-ai.js) — mostly stand still facing the fire, sometimes stroll very slowly (1.15 u/s, soft accel) to a random spot inside the base zone `ZR=max(5,fireR*.8)` (grows with the base); outside the zone they walk back calmly.

- R14: auto-mode soldiers drop a target when further than `fireR*1.1+8` from the fire and walk back (speed grows with distance, max 3.6); melee soldiers only chase inside `fireR*1.1+5` too, so nobody drifts away from the base. Workers calmer: gather 2.2, night-home 2.6, flee 3.6, ordered move 3.2, softer acceleration.

- R15: two new survivor characters in the asset picker (same soldier GLB + procedural gun, built-in aliases, not saved as buffers; `addWeaponAssets()` in world-assets.js, called from startup in save-export.js): `soldier-ak` (full-auto bursts of 3-6, 30-round mag, 2.3 s reload, dmg .55) and `soldier-colt` (semi-auto pistol, 12-round mag, 1.6 s reload, dmg 1). They are ready-made survivors (`brain.weapon='ak'|'colt'`, style ranged). Weapon table `WPN` + `weaponOf()` in game-weapons.js; per-unit `w.ammo/w.rld`; `bulletHit(o,dx,dz,dmg)` got a damage param (game-motion.js). The old plain `soldier` keeps the single-shot `std` weapon. HUD shows ammo of the first selected unit.

- R16: base = near the fire. Auto soldiers: engage only inside the zone `ZR=max(5,fireR*.8)` (ranged moves in only when `dc<ZR`, melee `<ZR+2`); beyond `ZR+3` they fall back toward the fire while still shooting; targets that would pull them beyond `ZR+10` are dropped. Worker speeds are the `WK` table (gather 1.8, home 2.2, ordered 2.6, flee 3.2, accel 3.2). HUD starts with `BUILD` (R16) to check the running version; local scripts in index.html carry `?v=16` (bump it each round) so browsers/GitHub Pages don't serve stale files. NOTE: a SELECTED unit never returns to auto mode until unselected (tap it again or double-tap empty ground).

- R17: worker flee much calmer: speed 2.4 (history 5.4 -> 4.1 -> 3.6 -> 3.2 -> 2.4), flee acceleration 2 (`WK.facc`, history 10 -> 4.5 -> 3.2 -> 2), heading smoothing `WK.turn` 2.5 (was 4). Bump `?v=` in index.html each round.

- R19/R20: the user DID want weapon choice in the selected soldier's settings. R20 = Inspector > Brain > Style now has `AK (rapid fire, reloads)` and `Colt (pistol, reloads)` (sets `brain.style='ranged'` + `brain.weapon`), works on ANY survivor incl. uploaded models. Asset-picker entries `soldier-ak`/`soldier-colt` stay too. The Brain panel only shows for units: set Role = survivor first.

- R21: UI REDESIGN (no engine/game logic change). Glass dock + sheets, Build grid (tiles + model/prefab pickers), Menu sheet (Save/Load/Export/Colliders + controls help), Env sheet with switches/segments, collapsible inspector (swipe/tap header; starts collapsed while placing so the world stays visible; accordions Transform/Physics/Brain/Light; Brain extras hidden when role=none), quick actions (duplicate/focus/prefab/delete/close), "Placing …" chip with ✕, stepper inputs, big touch sliders with live readouts, light/dark theme, desktop side-docking. New file `ui-panel.js`. Startup message shortened (`'Editor'+physMsg`, help moved to Menu → Controls). `#pb` moved out of `#bar` so Wall/Tower are visible in exported (PLAY_ONLY) games. `BUILD='R21'`, `?v=21`.

- R22: STRUCTURE ONLY (no behaviour change; code lines verified identical to R21 except `BUILD`). Split mixed files into one-system-per-file: engine-light → `engine-env.js` + `engine-light.js` + `engine-fx.js`; vision shader out of engine-core → `engine-vision.js` (+`visAt` from game-motion); inspector/brain/light/env-panel bindings from world-objects & engine-light → `ui-inspector.js`; GLB/assets → `world-assets.js`; physics-play → `physics.js` + `play-mode.js`; game-runtime → + `game-ai.js`, `game-weapons.js`, `game-strategy.js`; save-export → + `app-main.js` (loop+startup, last). New rule 5 (one system = one file). `?v=22`, `BUILD='R22'`.

- R22b: GUIDE ONLY (no code change): FAST START block, new-file decision test (rule 5: new file only for a separate growable system; otherwise extend the existing file), Quick routing as a table with 'also touch' column, changelog marked as archive, removed stale `game-sky-light.js` note.

- R24: panel replaced by right-edge tool rail + on-demand drawer + live value chip (user wanted something creative, not a window; R23b was too tiny). Gizmo mid-size (factor .13). ROTATE rewritten: tangent drag (handle follows the finger along the ring, no plane intersection → no dead zones on edge-on rings), yellow wedge shows the angle turned, 15° tick ruler + thumb dot on the active ring (other rings hidden while dragging). `?v=24`, `BUILD='R24'`.
- R23b: (superseded by R24).
- R23: NEW `editor-gizmo.js` (rule 5 test passed: separate growable system): Unity-style gizmo — Move (3 arrows with cone heads + centre = free XZ drag), Rotate (3 rings: yaw / tilt X / tilt Z), Scale (3 axes with cube heads in object-local space + centre cube = uniform), per-axis colours X red / Y green / Z blue, yellow highlight on the active handle, constant on-screen size, touch-friendly screen-space picking, Snap toggle (0.5 move · 15° rotate · 0.05 scale). Inspector redesigned as compact right-docked panel with numeric P/R/S fields + resets. `apply()` now reads `comps.xf`. `?v=23`, `BUILD='R23'`.

## State / TODO ideas
- R28 WAS verified in a headless browser: 41 automated checks green (create/transform/tags/undo, compose attach→move→detach, capabilities, flow assign+save/load, multi-delete/group undo, Play with physics + flow, export single-file → auto-plays with editor stripped, mobile sheet, FPS parity with R27). Suggested next: try it by hand on a real phone.
- Flow: more nodes (Play Animation, Timer per object state, Branch on distance), node presets ("behaviour templates"), comments/colours, copy-paste subgraphs, zoom-to-fit.
- Capabilities next: gate (door), trap, repair, equipment slot trait that reads sockets; stone economy (stone currently only labelled).
- Assets panel: folder/tag organisation for imports, GLB texture list, replace-model on instances.
- Hierarchy: drag-to-reorder rows, expandable part subtree rows, saved filters.
- Animation workspace (skipped in R28 — no fake UI): would list imported GLB clips per asset, allow per-unit clip choice + speed; needs a real mixer per unit first (runtime uses procedural animUnit).
- Export currently keeps `#drawer` markup in the file (hidden, harmless); could be stripped for size.
- Verify on a real phone: performance (5 point lights, 1 cube-shadow light by default; Env → Shadows Off/Medium/High), flame size/brightness tuning.
- Possible next: spot lights, bloom, sound cues, fuel/feeding the fire, zombie variety, multi-scene tabs.
