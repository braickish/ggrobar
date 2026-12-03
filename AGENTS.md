# GGROBAR

A Christmas lane-crossing browser game: Grandma walks home on Christmas Eve past cars, sleds, thin ice
and a regularly swooping sleigh. Built for a parent and their kids; keep it approachable and kid-friendly
(getting hit is cartoonish: pancake, ice cube, snowman).

- The name is an acronym the user chose. Keep the song's lyrics, melody and full title out of the game (the title
  card's one-line intro, which nods to the song, is the user's own wording, added at their request),
  and don't copy Frogger's look, layout or sounds; the lane-crossing genre itself is fine.
- Static site, no build step, ES modules: `index.html`, `style.css`, `stages.js` (the walk's sections and rows,
  meant to be edited by hand), `logic.js` (pure rules, imported by the game and by Node tests), `art.js` (all
  drawing), `sound.js` (Web Audio synth, no files; iPhone unlock copied from Witch's Brew), `game.js` (loop, input, rendering).
- One long walk, not rounds: `buildRoute` stitches the sections into ~68 rows: a `start` row, each section's rows,
  a `checkpoint` row before every section after the first, and Grandma's `yard` (the only house) at the end.
  Checkpoints are where she respawns. The cold meter only refills at a stop whose section has `warms: true` (the
  warming hut), so it runs in two legs (party → hut, hut → home), each `COLD_BASE + coldPerRow(night)` × rows
  (`coldMax`). The user asked for this so freezing actually happens and eggnog matters: each glass adds `NOG_WARMTH` s
  (capped at full). On respawn she gets back the meter she had when she reached that stop (the user's idea), raised to
  at least `coldFloor` (a fair share for the rows left in the leg) so she can't freeze over and over (`respawnCold`).
  Time-left points are paid only at the hut and at home. Each stop is drawn as a real place, no
  writing on the ground (the user asked for artwork instead of names): the party house's porch and steps, about three
  tiles wide with no pillars (`start`; the user asked for narrower steps), a mailbox and a tall two-lantern lamppost
  on a real street corner (the sidewalk's curb rounds the corner into a side street with a crosswalk), the warming hut (log cabin with live chimney smoke) and a
  campfire, and the neighbor's house with its porch. A row's `scene` names it; `SCENES` in logic.js marks which tiles
  the scenery blocks (like trees), and `Art.scene()` / `drawStopGround()` draw it. Tall parts turn see-through while
  Grandma is behind them. There's no progress bar any more (the user removed it to keep the screen simpler). Reaching the yard is the
  win; "Next Christmas Eve" rebuilds the route with `night + 1` (faster, more sleigh) keeping score and lives.
- View size: 910 units tall (`H_WIDE`) on wide screens. On a phone held upright (`#stage.fill`) the board fills the
  width edge to edge and `H` is whatever fits the height (`H_MIN`..`H_MAX`), drawn at ≤2× pixel density (2.5× halved
  the throttled frame rate). The user asked for full-screen on iPhone.
- Scrolling: world coordinates, row r spans y = -(r+1)·T..-r·T. `cam` is the row at the bottom of the `H`-unit view;
  it glides forward to keep her `GRAN_FROM_BOTTOM` rows up and never moves back except on respawn. She can't step
  below the screen. The sky + cottage sit above the yard, and `camMax` stops the camera with them filling the top.
- Neighborhood (first section, "Holly Lane"): `lawn` rows have `deco: 'S..B.T...'` (snowman / lit bush / little tree,
  blocking like trees, drawn by `Art.yardDeco`); `sidewalk` rows have `ebike`, `carolers` (stop to sing) and `dogwalker`
  (stops to sniff); e-bikes ride the `road` rows. The user wanted it to feel like a real neighborhood: blocks of yard /
  two-row yard (things in its two rows never share a column, tested) / sidewalk / two-lane street (a `road` row with
  no `kind` is an empty lane) / sidewalk (never two sidewalks in a row, tested), quiet at first, then Main Street at the top.
  Sections with `presents: true` get one present per Santa visit, never on their own (the user wanted fewer, tied to
  Santa): Santa's cycle becomes `fly` (an invisible high pass the other way, timed by `flyX`/`flySackX`; only the bells
  are heard, he's never drawn) → the present (`pickDropSpot`, near her) drops in from above the screen when he'd pass over its column
  → `turn` (0.5 s) → the usual low `warn`/`swoop` coming back the other way. Each present: a growing shadow (no red ring; the user removed it) for `DROP_WARN` s, then it
  lands and squashes her if she's on that tile. A landed present is worth `DROP_PTS` if she steps on it, vanishes if a
  mover drives over its tile (`presentRunOver`), and pops after `DROP_STAY` s (same sparkle as being run over; the user didn't want blinking).
  Lawn `C` is a trash can (the user found the lit bushes `B` too busy, so they're unused but still drawable). Sections
  with `raccoonsEvery` pick an upright can just ahead of her (`pickRaccoonCan`): it rattles with eyes peeking out for
  `RACCOON_WARN` s, tips over for good (`tipped`, reset each night), and a raccoon dashes along the row at
  `RACCOON_SPEED`, splatting her ("Trash panda!") and taking any landed present it passes.
- Forest: `forest` rows have `trees: 'T..TT.T.T'` (blocking tiles, drawn as tall still sprites); `trail` rows have
  animals. Animal personalities are lane-wide stop/go cycles (`stops`, `KIND_ACCEL`) so spacing stays even.
  `routeIsWalkable` (BFS) and the gap tests in `tests/logic.test.mjs` guard against impossible layouts.
- Movers loop over a 15-tile track (3 hidden tiles each side) with even spacing, so gaps never change.
- Santa: idle → (fly → turn, in present sections) → warn (bells, plus a red glow washing in from the row's edge with the lead reindeer's red nose
  peeking in, `SANTA_WARN` s) → swoop (the nose lights the row ahead). The lead reindeer has a red nose but is
  deliberately not named (the well-known red-nosed reindeer is a trademarked character). Row picking favours
  rows near Grandma (`pickSantaRow`), limited to rows on screen. Interval comes from each section's `santaEvery`.
- Hits: `hitKind` decides head-on (the mover's front has only just reached her → splat) vs side (she stepped into
  its side/back → `bounceOff`: she reverses her step from exactly where she is and twirls the way it was going,
  no life lost), and after the twirl she stumbles one more row back (`stumbleDir`, slower `STUMBLE_TIME` step, input
  ignored meanwhile; no second stumble if she bounces mid-stumble). The user asked for this to make bounces cost
  something. A still Grandma is always reached front-first (tested, even for the fastest deer). The sleigh
  always splats.
- Art: hand-drawn storybook style drawn with canvas calls. Every shape goes through `sketchy()` in art.js, a
  Proxy over the 2D context that records path commands and redraws them as wobbly lines (fill and outline
  wobble differently; dark ink outlines get a second thinner pass). Moving things "boil": `sprite()` caches
  `BOIL_FRAMES` versions and `setTime()` swaps them ~6×/s. Scenery (house, trees, lampposts) uses `still`
  sprites that never boil (the boiling house looked like it was shaking). Sprites get a crayon texture.
- Smoothness: the loop advances by the real frame time (split into ≤1/60 s steps), so 120 Hz screens don't judder;
  anything per-update must scale by `dt` (particles do). `resize()` returns early if the size is unchanged and draws
  at once after resizing: a resize blanks the canvas and clears every sprite cache. The header has a fixed height so
  a growing score can't wrap the tagline and resize the board (that caused black flashes and stutter).
- Performance (tested with Chrome's CPU throttled 4×, phone-sized at DPR 3): don't draw complex sketchy shapes every
  frame; cache them. Grandma is cached per pose (`grandmaPose`), the cottage as one sprite with smoke and twinkle
  live. The ground is a ring of 32 row slots on one canvas (`paintRow`/`drawGround`), copied to the screen
  pixel-for-pixel in ≤2 runs; `scale` is rounded so a row is a whole number of pixels. Drawing many separate
  scaled row images per frame, or one scaled strip, halved the frame rate. Tree/lamppost sprites are kept
  tight (`RISE`) because 30 trees can be on screen. `Art.warmTasks()` pre-builds every sprite a few ms per
  frame after load. Sleigh bells were trimmed to ~22 audio nodes for the same reason.
- Grandma toddles (`HOP_TIME` 0.17 s, eased, 4-unit lift, rocks side to side, alternating foot) at `GRAN_SCALE` 1.05
  (the user found 0.8 too small next to the carolers; she's now a little shorter than the adults)
  with her feet 10 units above the lane's bottom so she sits in the lane like the vehicles.
- Eggnog stacks: `nog` counts glasses, points ×(nog + 1), kept through checkpoints until she loses a life (reset each
  night). `tipsy` seconds (`nogTime`, longer per glass) make most forward/back steps veer a column left or right, like she's tipsy (`nogDrift`, 50%+ and higher per glass;
  the user wanted it obvious). The HUD header and status row are capped at the board's width via `--board-w` (set in
  `resize()`), with type sized in container units so it fits.
- Fonts: Mountains of Christmas (titles) and Gaegu (handwritten UI and in-game text) from Google Fonts.
- `?debug` exposes `window.ggrobar` (see README). Screenshots/play tests were done with Playwright from
  `~/workspace/projects/witches-brew/node_modules`; there's no Playwright dependency here.
- Deployed on GitHub Pages from `main` at the repo root: https://braickish.github.io/ggrobar/
- **Before every push: `npm run bump`.** It stamps a new `?v=` on the stylesheet, `game.js` and every module
  import. Pages lets browsers cache each file ~10 min, and a browser holding the previous release could mix an old
  module with a new one (e.g. old `stages.js` without `SECTIONS`), which stops the game loading: a blank board.
  index.html also shows a "reload" card if the game hasn't started 4 s after load.
- Ideas for later: leaderboard (same Supabase pattern as Witch's Brew; a fixed-length walk suits it), the kids'
  own drawings, more sections, a "cocoa" extra life.
- **iOS app (App Store, started 2026-12-02):** `app/` is a Capacitor shell around the game (see `app/README.md`);
  `app/build-web.mjs` copies the game in with bundled fonts and the app's own wording (`APP_WORDS`: in the app and
  store listing nothing spells out the song title, the user's call for Guideline 5.2; the website keeps its wording).
  Store name "GGROBAR: Save Grandma", iPhone and iPad. `store/` has the listing, review notes, icon and screenshots;
  `tools/store/capture.mjs` re-renders them (screenshots use `app/www`, so build it first). `support.html` and
  `privacy.html` in the root are the listing's support and privacy URLs. The header pads by `env(safe-area-inset-top)`
  so it clears the Dynamic Island when running full screen.
