/**
 * HexaAds — Unified AdMob bridge for Capacitor (@capacitor-community/admob)
 * with automatic browser simulation fallback for local testing.
 *
 * IMPORTANT BEFORE STORE RELEASE:
 * 1. Set IS_TESTING = false.
 * 2. Replace the PRODUCTION_IDS with your real AdMob Ad Unit IDs from admob.google.com.
 * 3. Add your AdMob App ID to AndroidManifest.xml and ios/App/App/Info.plist.
 */
window.HexaAds = (() => {
  const IS_TESTING = true;

  // Official Google AdMob Test Ad Unit IDs (Safe during development)
  const TEST_IDS = {
    android: {
      banner: 'ca-app-pub-3940256099942544/6300978111',
      interstitial: 'ca-app-pub-3940256099942544/1033173712',
      rewarded: 'ca-app-pub-3940256099942544/5224354917'
    },
    ios: {
      banner: 'ca-app-pub-3940256099942544/2934735716',
      interstitial: 'ca-app-pub-3940256099942544/4411468910',
      rewarded: 'ca-app-pub-3940256099942544/1712485313'
    }
  };

  // Replace these with your own AdMob IDs before publishing
  const PRODUCTION_IDS = {
    android: {
      banner: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY',
      interstitial: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY',
      rewarded: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY'
    },
    ios: {
      banner: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY',
      interstitial: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY',
      rewarded: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY'
    }
  };

  let adTimer = null;
  let nativeReady = false;

  function getPlatform() {
    const cap = window.Capacitor;
    if (!cap || !cap.isNativePlatform?.()) return 'web';
    return cap.getPlatform() === 'ios' ? 'ios' : 'android';
  }

  function getAdIds() {
    const platform = getPlatform();
    if (platform === 'web') return TEST_IDS.android;
    return (IS_TESTING ? TEST_IDS : PRODUCTION_IDS)[platform];
  }

  function getPlugin() {
    return window.Capacitor?.Plugins?.AdMob || null;
  }

  async function init() {
    const plugin = getPlugin();
    if (!plugin || getPlatform() === 'web') return;

    try {
      // Request ATT on iOS 14.5+ and UMP/GDPR consent where required
      const tracking = await plugin.trackingAuthorizationStatus().catch(() => null);
      if (tracking && tracking.status === 'notDetermined') {
        await plugin.requestTrackingAuthorization().catch(() => {});
      }

      const consentInfo = await plugin.requestConsentInfo().catch(() => null);
      if (consentInfo?.isConsentFormAvailable && consentInfo.status === 'REQUIRED') {
        await plugin.showConsentForm().catch(() => {});
      }

      await plugin.initialize({ initializeForTesting: IS_TESTING });
      nativeReady = true;

      // Hide web placeholder and show real adaptive banner docked at bottom
      const placeholder = document.getElementById('banner-slot');
      if (placeholder) placeholder.style.visibility = 'hidden';

      await showBanner();
      await preloadInterstitial();
      await preloadRewarded();
    } catch (err) {
      console.warn('[HexaAds] Native AdMob init skipped:', err);
    }
  }

  async function showBanner() {
    const plugin = getPlugin();
    if (!nativeReady || !plugin) return;
    const ids = getAdIds();
    await plugin.showBanner({
      adId: ids.banner,
      adSize: 'ADAPTIVE_BANNER',
      position: 'BOTTOM_CENTER',
      margin: 0,
      isTesting: IS_TESTING
    }).catch(() => {});
  }

  async function preloadInterstitial() {
    const plugin = getPlugin();
    if (!nativeReady || !plugin) return;
    await plugin.prepareInterstitial({
      adId: getAdIds().interstitial,
      isTesting: IS_TESTING
    }).catch(() => {});
  }

  async function preloadRewarded() {
    const plugin = getPlugin();
    if (!nativeReady || !plugin) return;
    await plugin.prepareRewardVideoAd({
      adId: getAdIds().rewarded,
      isTesting: IS_TESTING
    }).catch(() => {});
  }

  async function showRewarded(labels, onRewarded) {
    const plugin = getPlugin();
    if (nativeReady && plugin) {
      try {
        await plugin.showRewardVideoAd();
        onRewarded?.();
        preloadRewarded();
        return;
      } catch (_) {
        preloadRewarded();
      }
    }
    runWebSimulator('rewarded', labels, onRewarded);
  }

  async function showInterstitial(labels, onClosed) {
    const plugin = getPlugin();
    if (nativeReady && plugin) {
      try {
        await plugin.showInterstitial();
        onClosed?.();
        preloadInterstitial();
        return;
      } catch (_) {
        preloadInterstitial();
      }
    }
    runWebSimulator('interstitial', labels, onClosed);
  }

  function runWebSimulator(type, labels, onDone) {
    const modal = document.getElementById('modal-ad');
    const badge = document.getElementById('ad-type-badge');
    const countdownEl = document.getElementById('ad-countdown');
    const progressEl = document.getElementById('ad-progress');
    const claimBtn = document.getElementById('btn-ad-claim');

    const durationMs = type === 'rewarded' ? 3000 : 2000;
    badge.textContent = type === 'rewarded' ? 'AdMob • Rewarded' : 'AdMob • Interstitial';
    badge.style.background = type === 'rewarded' ? '#0d9488' : '#0284c7';
    claimBtn.textContent = labels.adWait;
    claimBtn.disabled = true;
    progressEl.style.width = '0%';
    modal.classList.remove('hidden');

    const start = performance.now();
    clearInterval(adTimer);
    adTimer = setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      const rem = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
      progressEl.style.width = pct + '%';
      countdownEl.textContent = rem + 's';

      if (elapsed >= durationMs) {
        clearInterval(adTimer);
        claimBtn.disabled = false;
        claimBtn.textContent = type === 'rewarded' ? labels.adClaim : labels.adClose;
        claimBtn.onclick = () => {
          modal.classList.add('hidden');
          onDone?.();
        };
      }
    }, 50);
  }

  return { init, showRewarded, showInterstitial };
})();
