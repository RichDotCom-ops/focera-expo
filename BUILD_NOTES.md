# Focera — Expo Build Notes

Built 2026-12-18. A 1:1 React Native port of the web app in
`~/workspace/focera-app` (the source of truth), following `CLAUDE_README.md`.
Expo SDK 58 · React Native 0.88 · React 19 · JavaScript.

## What was built

```
App.js                  Shell: splash, onboarding gate, tab bar, sheets, toast
index.js                registerRootComponent (template default)
app.json                Focera / slug focera / bundle id com.hassan.focera,
                        UIBackgroundModes: audio, ripple icon + splash
eas.json                development / preview / production profiles +
                        production submit stub (Apple IDs blank — see below)
assets/                 icon.png (1024, full-bleed ripple), splash-icon.png,
                        adaptive-icon.png (bare ripple), favicon.png —
                        rendered from focera-app/icons/icon.svg with resvg
src/
  data.js               AUTO-EXTRACTED from web app.js: all 110 sounds,
                        4 modes, 6 presets, category gradients, 32 icon paths
  engine.js             Audio engine (Layer class ported verbatim, see below)
  store.js              Playback state: play/stop/pause/mix/sleep timer/
                        share links, AsyncStorage persistence, lock-screen
  chime.js              Timer-finished chime (same 3 notes as web)
  theme.js              Brown palette tokens (light + espresso dark)
  hooks.js              usePlayback() external-store hook
  components/
    Icon.js             Renders the web SVG icon paths via react-native-svg
    RippleLogo.js       The ripple logo + Now Playing breathing artwork
    MiniPlayer.js       Mini-player above the tab bar
    ui.js               Gradient tiles, primary/ghost buttons, gear, sheets
  screens/
    Home.js             Greeting, 4 modes, Continue, night toggle, gear
    Sounds.js           Live search + category chips + 110 rows
    Mix.js              Volume sliders, save/saved/preset mixes, share link
    Player.js           Now Playing: breathing ripple, sleep timer, share
    Timer.js            Focus timer: filling gold ring, riding dot,
                        full-screen modal, confetti + chime, fade toggle
    Settings.js         Settings sheet (gear is on EVERY screen)
    Onboarding.js       3 pages; soft piano @0.22 starts on first tap
    Tour.js             6-step guided tour from Settings → Help
scripts/check-sounds.js Verification: 110 unique ids, params == web app
```

Screens/navigation: the web app is a single-page tab app, so the port uses
tab-state components (Home/Sounds/Mix/Timer + Player overlay view) rather
than file-based routing — behavior matches the web app exactly.

## How the audio port maps to the web engine

- `src/engine.js` contains the web `Layer` class **verbatim** — every
  generator (noise, crackle, rain, fire, wind, piano, guitar, trumpet, pad,
  drone, arp, bowl, chirp, purr, chimes, heartbeat, and `beat` with all 11
  styles: edm, run, funk, hiit, house, trap, pop, dnb, boxing, lofi, soft),
  same master chain (master gain → compressor), same generated white/pink/
  brown noise buffers, same generated stereo reverb send.
- Only context setup changed, for **react-native-audio-api v1.0.2**
  (verified against the installed package, not memory):
  - `new AudioContext()` from the library instead of `window.AudioContext`.
  - Background/lock-screen session: `AudioManager.setSystemOptions({ ios:
    { category: 'playback', mode: 'default', options: ['mixWithOthers'] } })`
    + `setAudioSessionActivity(true)`, plus `UIBackgroundModes: ["audio"]`
    in app.json and the library's own config plugin (also adds the Android
    foreground-service permissions).
  - Lock-screen controls: the web Media Session API maps to the library's
    `PlaybackNotificationManager.show({title, artist, album, state})`, with
    `playbackNotificationPlay/Pause/Stop` events wired to the same
    toggle/stop actions as the in-app buttons.
  - **Pause still fades the master gain and never suspends the context**
    (the web app's hard-won iOS rule).
  - Dropped web-only hacks that natives make unnecessary: the silent
    looping media element (silent-switch routing) and `navigator.audioSession`.
- `src/data.js` was produced by an extraction script that evaluates the
  web app's own data literals, so sound ids/names/categories/params/
  descriptions are byte-identical to the web app. Don't hand-edit it;
  re-run the extraction if the web app changes.

## Re-skin — Theme v4 pastel template (2026-12-18)

The web app was redesigned after the Expo build (pastel template + new
brand logo), and the Expo project was re-skinned to match it exactly.
Source of truth: web `styles.css` "Theme v4" block, web `icons/icon.svg`,
web `index.html` splash/player artwork, web `app.js` MODES/CAT_GRAD.

- **Palette** (`src/theme.js` rewritten): bg `#f6f1e7`, card `#fffdf7`,
  ink `#211d19`, muted `#8a8178`, line `#e7ddcb`; pastels lavender
  `#cfc9ec`, butter `#f5d67a`, sage `#b3c69c`, blush `#f6ddd2`, sky
  `#b9cfe0`, peach `#f2b880`. Primary buttons, play button, active tab
  pill and active chips are solid ink `#211d19` with white text (dark
  mode inverts to cream bg / ink text, per web). Dark theme is the web's
  warm-charcoal v4 (bg `#1f1b18`, card `#2b2521`, ink `#f6f1e7`, muted
  `#a79c8f`, deepened pastel softs). No brown/chocolate, purple, or blue
  remains anywhere in `src/` (verified by hex sweep; `data.js` contains
  only pastel hexes).
- **Logo**: `RippleLogo.js` deleted; new `src/components/BrandLogo.js`
  renders the final brand mark 1:1 from the web SVG — true-black
  (`#111111`, logo tile only) rounded square on cream with the cream
  sound mark (dot + two arcs), one butter dot accent, soft pastel dots
  on the outer tile. Used in the splash, Home header, MiniPlayer,
  Onboarding, and Tour. `PlayerArtwork` is the web player's hero: the
  brand mark inside a lavender circle, breathing animation kept.
- **Assets**: `icon.png` (1024), `splash-icon.png` (512), `favicon.png`
  re-rendered from the new `icons/icon.svg` with resvg;
  `adaptive-icon.png` is the black tile + mark on transparency, scaled
  into the adaptive safe zone. `app.json` splash and adaptive-icon
  background colors are now `#f6f1e7`.
- **Splash**: cream `#f6f1e7` in both modes, brand logo, "Focera" in
  Fraunces ink, tagline in muted (web parity).
- **Home**: mode cards are now the web's 2-column pastel grid — Calm
  lavender, Focus butter, Get Moving sage, Sleep blush (new `bg` field
  in `data.js` MODES), white icon tiles, serif mode names, white
  circular arrow button bottom-right. Continue rows use a lavender tile
  and an ink play button.
- **Categories**: `CAT_GRAD`/`CAT_COLOR` in `data.js` are now the solid
  pastels (Calm lavender, Focus butter, Sleep blush, Energy peach,
  Nature sage, Music sky) with ink icons everywhere (Sounds, Mix,
  Settings tiles: moon blush, replay lavender, help butter, share sky).
- **Timer**: progress ring is solid ink (theme ink, so cream in dark),
  riding dot is ink, floating dots and confetti use the pastel set +
  ink; digits in Fraunces.
- **Fonts**: `@expo-google-fonts/fraunces` (600 SemiBold) for headlines,
  titles, mode names and timer digits; `@expo-google-fonts/outfit`
  (400/500/600/700) for all body/UI text. Loaded with `useFonts` in
  `App.js` (font files bundle with the app — works offline); the
  `expo-font` config plugin was added by `expo install`. The splash
  stays up until fonts are loaded.
- **Sound data unchanged**: `check-sounds.js` still passes (110 sounds,
  0 diffs) — only MODES/CAT color fields changed.
- **Lint**: `npx expo lint` setup added by the lint command itself
  (`eslint` + `eslint-config-expo` devDeps, `eslint.config.js`). It
  reports 40 problems (20 errors / 20 warnings) — the identical count
  on the pre-re-skin tree, all pre-existing patterns (components/refs
  during render in Settings/Timer, unused catch vars). The re-skin
  introduced no new lint findings.
- Superseded notes: the "brown palette" / "ripple" mentions in the
  sections below are historical (initial build). Deviation #2 (mode
  card tile backgrounds) and #3 (confetti palette) are superseded by
  this re-skin: mode cards now use the web's pastel fills, confetti is
  pastel + ink.

## Timer sync — Theme v4.1 reference design (2026-12-18)

Hassan's reference-photo timer design (web `styles.css` "Theme v4.1"
block) arrived mid-re-skin and was synced into Expo after it:

- **Timer** (`src/screens/Timer.js`, normal + full-screen): big soft
  white disc (76% of ring, `#fffef9`→`#f8efdd`, soft shadow; vertical
  linear gradient approximates the web radial — RN has no radial),
  two thin orbit rings (inset 6 / −14 equivalents), ring stroke 10
  with white track + ink gradient fill (`#57504a`→`#211d19`), black
  26px dot riding the ring (always visible, as on web), 5 pastel
  floating dots at the web positions, tiny gold `#c9a24d` four-point
  sparkle under the subtext. Preset chips are borderless white pills
  with soft shadow; active chip is ink with a warm gold glow shadow.
  Task input is now the white radius-20 bar (book icon left, chevron
  right). Reset is the line—Reset—line divider (74px lines) in both
  modes. Dark mode adapts: dark-card disc, cream orbits/riding dot,
  card chips/task bar. Subtext matches web `renderTimer()` exactly
  (task while running, else "One small step at a time"; full-screen
  static) — the "until your break" in web HTML is overwritten on load.
  All timer functionality untouched.
- **MiniPlayer**: radius 28 white card, stronger soft shadow, stop
  button lavender `#cfc9ec` with ink icon (play/pause already ink).
- **Tab bar** (`App.js`): floating radius-28 bar with 14px side
  margins and soft shadow (was edge-to-edge); active tab radius 20.
- Verified: `check-sounds.js` **PASS** (110), `expo export --platform
  ios` **PASS**, lint still 40 problems (20/20, identical to baseline,
  none new). `expo-doctor` 19/20 — the one failure is its React Native
  Directory network check ("unexpected server response" / egress
  denied in this environment), not a project issue; it was 20/20 in
  the re-skin run earlier the same day. Bundle compiles; not yet seen
  on a real iPhone.

## Verification (all run 2026-12-18)

- `npm install` / `npx expo install …` — all deps installed at SDK-58
  versions (react-native-audio-api 1.0.2 via npm, as it's not in Expo's
  versioned registry).
- `node scripts/check-sounds.js` — **PASS**: exactly 110 sounds, 110 unique
  ids, 0 parameter diffs vs the web app, 4 modes, 6 presets.
- `npx expo export --platform ios` — **PASS**: Metro bundled 865 modules
  into a Hermes bytecode bundle (`dist/_expo/static/js/ios/*.hbc`).
- `npx expo-doctor` — **20/20 checks passed.** (It caught one real issue
  during the build: SDK 58 removed the top-level `splash` key, so the
  splash is configured through the `expo-splash-screen` plugin instead.)
- After the Theme v4 re-skin (same day): `check-sounds.js` **PASS**,
  `npx expo export --platform ios` **PASS**, `npx expo-doctor` **20/20**.

## Deviations from the web app (all deliberate)

1. **No star anywhere**: the web sound data uses an icon named `star` for
   four sounds (Dream Drone, Starlight Pad, Music Box, Lullaby Music Box).
   The data is unchanged, but `Icon.js` renders `star` as the `sparkle`
   glyph so no star shape appears in the app.
2. Mode cards: the web's leftover CSS-var tile backgrounds were dropped;
   cards use the theme card color with the same brown gradient icon tiles
   (the gradients were extracted as 2-stop arrays).
3. Timer full-screen: a native `Modal` instead of the web's
   `requestFullscreen`; confetti is Animated views instead of DOM spans
   (same brown/gold palette, 70 pieces).
4. Share sheets use React Native's `Share` (the web used `navigator.share`
   / clipboard fallback). Share-my-mix links keep the exact web format
   `https://richdotcom-ops.github.io/focera-app-/#mix=Name:id.vol,...` so
   web and native links are interchangeable; incoming links (custom scheme
   or universal) are parsed by the same `#mix=` parser.
5. Storage keys are identical to the web (`focera-saved`, `focera-volumes`,
   `focera-theme`, `focera-onboarded`) but live in AsyncStorage.
6. The greeting still says "Hassan" — web parity; make it generic before
   public release if desired.

## Premium screen — display-only (2026-12-18)

Hassan approved pricing on 2026-12-18: **Monthly $4.99/mo · Yearly
$29.99/yr ("Best value", ~$2.50/mo) · Lifetime $79.99 one-time**. Added to
BOTH apps the same day (web shipped live as SW v37):

- **New screen** `src/screens/Premium.js` — a `Sheet` mirroring the web
  premium sheet 1:1: crown tile + "Focera Premium", headline "Everything,
  unlocked.", Free-vs-Premium summary (Free keeps Calm Down + starter
  sounds free forever; Premium = all 110 sounds, unlimited saved mixes,
  share-my-mix links, focus + sleep timer with fade), the three pastel
  price cards (sky / lavender / butter, ink text in both modes, Yearly
  carries the ink ring + "Best value" tag), footer "No streaks. No
  scores. Just sound." + "Prices in USD. Premium launches with the
  iPhone app."
- **Display-only on purpose**: every plan button says "Coming soon" and
  taps through to the toast "Premium launches with the iPhone app —
  coming soon". No feature is locked and there is no checkout — real
  charging arrives with App Store in-app purchase (needs Hassan's Apple
  Developer account, see below).
- **Entry points**: Settings row "Focera Premium" (butter crown tile,
  right after Dark mode) and a lavender Premium card on Home below
  "Your start" ("Every sound, every mix" + "See plans" pill). Wired via
  `premiumOpen` state in `App.js` (`onPremium` prop on Home + Settings).
- **Crown icon**: new `crown` glyph added to the web `ICON_PATHS` and
  mirrored into `src/data.js` exactly as the extraction would emit it
  (sounds/modes/presets untouched).
- Verified: `check-sounds.js` **PASS** (110, 0 diffs), `expo export
  --platform ios` **PASS**, `expo-doctor` **20/20**, lint **40 problems
  (20/20) — identical to baseline** (the Settings row deliberately uses
  a plain Pressable like the "My start sound" row; using the local
  `Row` helper there added one `static-components` error).

## Premium screen — REMOVED (2026-12-18)

Hassan decided the same day that **Focera is completely free for now**, so
the Premium screen above was removed from BOTH apps: `src/screens/Premium.js`
deleted, the `premiumOpen`/`onPremium` wiring in `App.js` removed, the Home
Premium card and the Settings "Focera Premium" row removed, and the now-unused
`crown` glyph dropped from `src/data.js` (mirrored in the web app). Nothing was
ever locked, so all 110 sounds and every feature remain fully available. The
screen can be restored from git history if Hassan turns Premium on later; the
approved prices stay recorded in `~/MEMORY.md`.

## Sheet safe-area + internal scroll fix (2026-12-18)

Mirrors the web fix for Hassan's "Settings sheet top is cut off" report.
The shared `Sheet` component (`src/components/ui.js`) capped the sheet at
`maxHeight: '88%'` but never scrolled its children, so on shorter effective
viewports overflowing rows (and the Done button) were clipped with no way
to reach them, and the cap ignored the status-bar/notch inset.

- Backdrop now takes `paddingTop: insets.top + 12` (react-native-safe-area-
  context `useSafeAreaInsets`) so the sheet can never slide under the
  status bar; sheet `maxHeight` is now `'100%'` of that padded area.
- Children render inside a `ScrollView` (`flexShrink: 1`, no indicator)
  under the fixed grab handle; a ref + effect scrolls it to `y: 0`
  whenever the sheet opens, so it always starts at the top.
- Applies to every sheet (Settings, Premium, Start picker, Tour, sleep
  timer) since they all share this component. Premium/Start picker keep
  their own inner ScrollViews, same as the web app's inner scroll areas.
- Verified: `check-sounds.js` **PASS** (110, 0 diffs), `expo export
  --platform ios` **PASS**, `expo-doctor` **20/20**, lint **40 problems
  (20/20) — identical to baseline**. Not yet seen on a real iPhone
  (needs the development build, below).

## Release prep (2026-12-18)

Hassan now has both accounts: Apple Developer Program (purchased and
active 2026-12-18) and an Expo account. All non-interactive prep for the
first EAS build + TestFlight submit is done; what remains is only the
steps that require Hassan's own sign-in (full ordered list in
`ASC_CHECKLIST.md` §6).

- **app.json audit**: name `Focera`, bundle ID `com.hassan.focera`,
  version `1.0.0`, scheme `focera`, `UIBackgroundModes: ["audio"]`,
  splash via the `expo-splash-screen` plugin on cream `#f6f1e7` with the
  final brand logo (icon.png / splash-icon.png visually re-verified —
  black tile + cream sound mark, not the old ripple). Added
  `ios.buildNumber: "1"` (production profile auto-increments from
  there; `appVersionSource: "remote"`).
- **eas.json**: profiles confirmed — `development` (developmentClient,
  internal), `preview` (internal), `production` (autoIncrement).
  One fix: `development` no longer sets `ios.simulator: true`, so the
  dev build targets Hassan's physical iPhone (the whole point of it —
  this app can't run in Expo Go). `submit.production.ios` is an empty
  object on purpose: eas-cli's schema **rejects empty-string values**
  for `appleId`/`ascAppId`/`appleTeamId` (verified with eas-cli 28.5.0 —
  the old stub's `""` values made `eas config` fail validation), so the
  three fields are filled with real values at submit time per
  `ASC_CHECKLIST.md` §6 step 4. `eas config` now gets past validation
  and stops only at "An Expo user account is required" — i.e. at
  Hassan's login, as intended.
- **Project linking**: NOT linked — no `extra.eas.projectId` in
  app.json, no `.eas` directory. Linking (`eas init`) writes under
  Hassan's Expo account, so it's his sign-in step 1.
- **eas-cli**: installed locally at `~/workspace/tools/eas-cli`
  (v28.5.0, outside the project so it isn't an app dependency). Run it
  as `~/workspace/tools/eas-cli/node_modules/.bin/eas <cmd>` or
  `npx eas-cli@latest <cmd>` from the project root.
- **ASC_CHECKLIST.md** (new): copy-ready App Store Connect record
  fields (name `Focera`, subtitle `ADHD Focus Sounds`, SKU
  `focera-ios-001`, Health & Fitness / Music, FREE with **no in-app
  purchases** — per Hassan's completely-free decision), full listing
  copy + keywords from the marketing report's ASO, the live
  landing/privacy/support URLs, privacy answers (Data Not Collected),
  screenshot plan, and the ordered sign-in steps. One open decision
  flagged there: `supportsTablet: true` currently forces iPad
  screenshots at listing time — flip to `false` before production
  submit if Focera ships iPhone-only.
- **Verification after prep**: `check-sounds.js` **PASS** (110, 0
  diffs), `expo export --platform ios` **PASS**, `expo-doctor`
  **20/20**, lint **40 problems (20/20) — identical to baseline**.

## NOT done yet — needs Hassan

1. **EAS Build / Submit**: both accounts now exist (Apple Developer
   active, Expo account created). Remaining sign-in steps, in order:
   `eas login` + `eas init` (link project) → first build (EAS manages
   signing with Hassan's Apple ID) → create the ASC app record → fill
   `submit.production.ios` → production build + submit → TestFlight.
   Full walkthrough: `ASC_CHECKLIST.md` §6.
2. **Real-device testing**: react-native-audio-api contains native code,
   so the app needs a development build (`eas build --profile
   development`) — it will NOT run in Expo Go. Test on a real iPhone:
   lock-screen playback + controls, silent switch, background audio,
   every sound, timer/lock interactions.
3. **App Store listing** (from EXPO_HANDOFF.md): name "Focera: ADHD Focus
   Sounds", subtitle "Brown noise, rain & sleep", privacy "Data Not
   Collected", Marketing/Privacy/Support URLs point at the live web pages.
   No medical claims.
4. **GitHub push**: not pushed (per instructions — the snapshot push route
   is text-only and this project carries node_modules/binary assets).
   Project is committed locally only.

## Build 8 fix round (2026-12-19, after Hassan's build 7 device test)

Build 7 fixed the launch crash and rendered correctly on Hassan's
iPhone, but he reported: (1) NO AUDIO at all; (2) taps mostly dead —
sound rows, Settings gear, dark-mode toggle ("nothing works aside from
the timer"); (3) the app froze after ~26s of use; (4) his name
"Hassan" was hardcoded in the Home greeting and the Tour; (5) Home
mode cards rendered as one full-width stacked column instead of the
2-column grid.

Diagnosis (code evidence):
- All audio setup happened synchronously INSIDE tap handlers
  (store.playSound/playMix -> unlockAudio -> ensureCtx): require() of
  react-native-audio-api (whose module evaluation synchronously runs
  the native install()), session calls, new AudioContext(), and the
  reverb/noise buffer generation. If any step failed on device, the
  failure was invisible: Layer throws when ensureCtx() returns null,
  and playSound caught that and returned with the store untouched —
  no sound AND no row state change, so the tap looked completely dead.
- A failed context creation was never cached, so every later audio
  tap re-ran the full expensive native init synchronously on the JS
  thread — the credible mechanism for the progressive unresponsiveness
  and the eventual freeze, and for unrelated taps (gear, moon) feeling
  dead right after sound taps. The gear/toggle handlers themselves
  contain no audio code and no defect was found in them.
- The library creates contexts in 'suspended' state and resume() is
  promise-based; build 7 fired resume() un-awaited from taps and never
  checked the result, and setAudioSessionActivity was fire-and-forget
  with .catch(()=>{}) — a failed activation stayed invisible.
  (Which exact native step failed on the phone is NOT proven — the
  failure was swallowed by design; build 8 makes it visible instead.)
- Home grid: modeCard used width:'48%' + flexGrow inside a flexWrap
  row; on device the pair + 12px gap could exceed the line box, so
  each card wrapped to its own line and flexGrow stretched it
  full-width — matching Hassan's screenshot.

Fixes:
- engine.js: initAudio() initializes the engine ONCE, asynchronously —
  loadAudioApi + buildContext (the old ensureCtx body) + awaited
  setAudioSessionActivity(true) + awaited ctx.resume(). ensureCtx() is
  now a pure sync accessor that never does native setup inline.
  Failures are recorded: getAudioStatus() + onAudioUnavailable().
- App.js: initAudio() is scheduled 900ms after booted+fontsReady
  (post-first-render; the library is still never imported at module
  scope, so build 6/7 launch safety is preserved). On failure the user
  gets one toast; Settings shows the status + error line.
- store.js: playSound/playMix replay through the init promise when no
  context exists yet instead of doing native work in the tap.
  Added userName (AsyncStorage 'focera-name') + setUserName().
- Onboarding.js: piano start is async via initAudio (no sync audio
  work in onTouchStart anymore); new page 2 "What is your name?" with
  a text input, saved via setUserName; blank is fine.
- Home.js: greeting uses store.userName (no name -> greeting alone);
  mode cards are explicit rows of two flex:1 cards (modeRow), no
  percentage widths / wrap / flexGrow.
- Tour.js: step 1 title personalizes with store.userName.
- Settings.js: "Your name" edit field + audio-unavailable warning line.
- No user-facing "Hassan" remains anywhere in src (grep clean,
  including comments).

Verification (STATIC ONLY — real-device proof requires Hassan's
TestFlight test of build 8): check-sounds PASS (110 sounds, 0 param
diffs, src/data.js untouched), npx expo export --platform ios PASS,
expo-doctor 20/20, expo lint 40 problems (20 errors / 20 warnings) —
identical to the pre-change baseline.
