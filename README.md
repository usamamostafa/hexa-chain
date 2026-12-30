# Hexa Chain — Gem Number Merge ⬡

A lightweight, offline-first 3D hexagonal number-merge mobile puzzle game built with **HTML5 Canvas + Vanilla CSS/JS + Capacitor 6**, ready for **Google Play (Android)** and **App Store (iOS)** with store-compliant **Google AdMob** monetization.

---

## 1. Key Features
- **Ascending Hex Chains:** Drag across 2+ matching adjacent gems and climb powers of 2 (`2 → 2 → 4 → 8 → 16`).
- **Frosted Gems & Endless Tier Retirement:** Merge beside frozen hexes to shatter the ice (`+5` coins); obsolete lowest tiers automatically upgrade as you reach new milestones.
- **3 Curated Themes:** Royal Obsidian, Desert Gold, and Ivory Ceramic (with native StatusBar contrast sync).
- **English Default + Persistent Arabic RTL:** Starts in English (`LTR`) with 1-tap switching to Arabic (`RTL`) saved across sessions.
- **Zero-Asset Procedural Audio + Haptics:** Tiny app size (`< 15 MB`), iOS AudioContext interruption recovery, and persistent mute state.
- **Mobile-Grade Performance & UX:** Frame-rate independent (`deltaTime`) animations for 60Hz/120Hz displays, background `visibilitychange` RAF pause, multi-touch pointer isolation, Android hardware Back button handling, and WCAG accessibility (`≥ 44px` tap targets, focus indicators, reduced-motion support).

---

## 2. Store-Compliant AdMob Integration (`www/ads.js`)
- **Strict Consent Flow:** Requests **Google UMP (GDPR)** consent first → exposes in-app **Privacy Settings** button whenever the user is in a consent region → requests **iOS ATT** → checks `canRequestAds` before initializing AdMob or requesting ads. Offline/unknown consent = no ads (retried when back online). Withdrawing consent removes the banner and stops ads.
  - Plugin 6.2 (current) has no `showPrivacyOptionsForm` / `canRequestAds`: the button resets UMP and shows the consent form again, and `canRequestAds` is derived from the consent status. On plugin ≥ 7.2 (Capacitor 7) the native fields and form are used automatically.
- **Adaptive Banner Safe Zone:** Listens to `bannerAdSizeChanged` to dynamically resize `#banner-slot` so the native banner never overlaps `#btn-free-coins`.
- **Reward Verification & Native Safety:** Verifies the rewarded payload (`reward.amount > 0`), locks double-taps (`isShowingAd`), waits for the ad's dismiss event (closing a rewarded ad early gives no reward and never locks later ads), never falls back to the web simulator on native builds, and fails gracefully offline.

---

## 3. Build & Release Steps

### Local Development & Sync
```bash
npm install
npm run sync:web   # Keeps docs/play/ identical to www/
npm run dev        # Local web preview
npm test           # Logic tests (undo/economy, consent, ad lifecycle) in jsdom
```

### Before Final Store Release
1. In [`www/ads.js`](./www/ads.js):
   - Replace `PRODUCTION_IDS` with your real Android & iOS AdMob Ad Unit IDs.
   - Set `IS_TESTING = false`.
2. Update `appId` in [`capacitor.config.json`](./capacitor.config.json) to your unique bundle ID.
3. Run `npm run sync` to update `docs/play/` and native projects.
4. **Host `app-ads.txt` at your Developer Domain Root:**
   Google AdMob crawls `https://<your-developer-domain>/app-ads.txt` at the **domain root** (e.g. `https://usamamostafa.github.io/app-ads.txt` via a `usamamostafa.github.io` GitHub Pages repo, or your custom domain root) — not only at `/hexa-chain/app-ads.txt`.

### Cloud Android Build (GitHub Actions)
Open **Actions → Build Android APK & Signed Release AAB → Run workflow**:
- **Debug APK:** Choose `build_type: debug` to download an installable `app-debug.apk` (uses your chosen AdMob App ID; launcher icons, including Android 8+ adaptive icons, are generated from `store-assets/app-icon-1024x1024.png` by `scripts/android-icons.py`).
- **Version:** `version_code` / `version_name` inputs are optional. Empty = taken from `package.json` `version` (`1.2.3` → versionCode `10203`). Google Play needs a higher versionCode on every upload, so bump `version` (or fill `version_code`) before each release build.
- **Signed Release AAB (Google Play):** Add these 4 Repository Secrets first, then choose `build_type: release` with your real Android AdMob App ID:
  - `ANDROID_KEYSTORE_BASE64` (`base64 -w 0 release.keystore`)
  - `ANDROID_KEYSTORE_PASSWORD`
  - `ANDROID_KEY_ALIAS`
  - `ANDROID_KEY_PASSWORD`

### iOS Release (Xcode)
```bash
npx cap add ios
npx cap sync ios
npm run ios:open
```
Add `GADApplicationIdentifier` and `NSUserTrackingUsageDescription` in `ios/App/App/Info.plist`, then run **Product → Archive → Distribute App**.
