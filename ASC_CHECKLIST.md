# Focera — App Store Connect Checklist

Prepared 2026-12-18 for the first EAS build + TestFlight submit.
Everything here is copy-ready. Items marked ⏳ need Hassan signed in
(his Apple ID / his Expo account) — Muse cannot do those steps.

## 1. App record (App Store Connect → My Apps → + → New App)

| Field | Value |
|---|---|
| Platform | iOS |
| App name | `Focera` |
| Subtitle (30 char max) | `ADHD Focus Sounds` |
| Primary language | English (U.S.) |
| Bundle ID | `com.hassan.focera` (register/select at build time — EAS can create it during the first build's credential step) |
| SKU | `focera-ios-001` |
| User access | Full access |

> **ASO alternative (from `~/workspace/focera/research/marketing-report.md` §3):**
> name `Focera: ADHD Focus Sounds` + subtitle `Brown noise, rain & sleep`
> puts the two highest-intent search phrases in the name itself. Pick one
> combo before creating the record; the keyword set below matches the
> primary combo in the table (no word repeated across name/subtitle/keywords).

## 2. Listing copy (first version page)

- **Promotional text** (changeable anytime, not indexed):
  `Three taps to a quieter brain. No streaks, no scores, nothing to fall behind on.`
- **Description**:
  ```
  Focera is the calm-down button for a loud ADHD brain.

  Open it, answer one question — how does your mind feel? — and sound
  starts. Calm down, Focus, Get Moving, or Sleep. That's the whole menu.

  • 110 sounds made to layer: rain, brown noise, soft piano, guitar,
    fire, wind, ocean and more
  • Mix any sounds together and save your own mixes
  • Focus timer with a gentle finish, and a sleep timer that fades out
  • Your start: pick the sound Home's play button begins with
  • Works offline — every sound is generated on your device

  No streaks. No scores. Nothing to fall behind on. Miss a week and
  Focera is exactly where you left it.

  Everything included. No in-app purchases, ads, account, or tracking.

  Focera is designed for ADHD brains, but it is not a medical treatment
  and doesn't diagnose, treat, or cure any condition. It's sound, made
  simple — many people find it calming, and you can see how your brain
  responds.
  ```
- **Keywords** (100 char max, commas, no spaces, no repeats of name/subtitle words):
  `calm,relax,study,pomodoro,brown,white,pink,noise,rain,sleep,mixer,ambient,wind,breathing,quiet,mind`
- **Category**: Primary `Health & Fitness` · Secondary `Music`
  (marketing report suggested Productivity as the secondary — Music is
  Hassan's pick; either can be changed later.)
- **Price**: Free (all countries). **No in-app purchases at launch** —
  Focera is completely free for now (Hassan's decision, 2026-12-18).
  Do NOT create any Premium products in App Store Connect.

## 3. URLs (all live)

- Marketing URL: https://richdotcom-ops.github.io/focera-app-/landing.html
- Privacy Policy URL: https://richdotcom-ops.github.io/focera-app-/privacy.html
- Support URL: https://richdotcom-ops.github.io/focera-app-/support.html

## 4. Privacy & compliance answers

- **App Privacy**: `Data Not Collected` (no accounts, no analytics, no
  ads, no tracking; saved mixes/settings live only in on-device storage).
- **Age rating**: answer the questionnaire honestly — no objectionable
  content; expected 4+.
- **Export compliance**: the app ships no custom encryption (standard
  OS/HTTPS facilities only) — answer accordingly in the build prompt.
- **Content rights**: all sounds are generated in-app; no third-party
  content to declare.
- ⚠️ **iPad decision**: `app.json` currently has `supportsTablet: true`,
  which means App Store Connect will require iPad screenshots for the
  listing. Either supply iPad screenshots too, or set
  `ios.supportsTablet` to `false` (iPhone-only) before the production
  submit. Decide before step 6 below.

## 5. Screenshots to capture (after the TestFlight build is on a phone)

iPhone (6.9" or 6.7" set is enough — ASC scales the rest):
1. Home — caption idea: "How does your mind feel? Calm, Focus, or Sleep"
2. Calm Down / Now Playing — "Brown noise + rain, layered your way"
3. Your Mix — "Mix rain, brown noise & soft music"
4. Focus Timer — "A gentle focus timer. No streaks, no pressure"
Use the pastel design, big readable captions, no medical claims.

## 6. Remaining steps that need Hassan's sign-in (in order)

1. ⏳ **Expo login** — in the project: `npx eas-cli login` with Hassan's
   Expo account, then `npx eas-cli init` to link the project (writes
   `extra.eas.projectId` into `app.json`). Nothing is linked yet.
2. ⏳ **First build** — `npx eas-cli build --platform ios --profile preview`
   (internal/TestFlight-style build) or `--profile development` for the
   dev client. During credentials setup, sign in with Hassan's Apple ID
   and let EAS create/manage the distribution certificate, provisioning
   profile, and the `com.hassan.focera` App ID. Register Hassan's iPhone
   when prompted (needed for internal/development builds).
3. ⏳ **Create the App Store Connect record** (section 1) — signed in as
   Hassan at appstoreconnect.apple.com. This produces the **ASC App ID**
   (numeric, App Information page).
4. ⏳ **Fill `eas.json` → `submit.production.ios`** with the real values:
   - `appleId` — Hassan's Apple ID email
   - `ascAppId` — the numeric ID from step 3
   - `appleTeamId` — 10-character Team ID (Apple Developer portal →
     Membership details)
   Then `npx eas-cli build --platform ios --profile production` and
   `npx eas-cli submit --platform ios --profile production`.
5. ⏳ **TestFlight** — add Hassan as an internal tester (no Apple beta
   review for internal). External testers later need the Beta App Review
   (beta description + contact info + what to test).
6. ⏳ **Submit for App Review** — after real-iPhone testing: listing
   copy (section 2), privacy answers (section 4), screenshots
   (section 5), then Submit. No medical claims anywhere in the listing.
