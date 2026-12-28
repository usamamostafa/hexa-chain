/**
 * HexaAds — Store-Compliant Google AdMob Bridge for Capacitor (@capacitor-community/admob)
 *
 * STORE RELEASE CHECKLIST:
 * 1. Replace PRODUCTION_IDS below with your real AdMob Ad Unit IDs from admob.google.com.
 * 2. Set IS_TESTING = false before creating your final release build.
 * 3. Pass your real Android AdMob App ID in GitHub Actions / AndroidManifest.xml
 *    and iOS GADApplicationIdentifier in ios/App/App/Info.plist.
 */
window.HexaAds = (() => {
  const IS_TESTING = true;

  // Official Google AdMob Test Ad Unit IDs (Safe during development & closed testing)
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

  // Replace before switching IS_TESTING = false
  const PRODUCTION_IDS = {
    android: {
      banner: 'ca-app-pub-REPLACE_ANDROID_BANNER',
      interstitial: 'ca-app-pub-REPLACE_ANDROID_INTERSTITIAL',
      rewarded: 'ca-app-pub-REPLACE_ANDROID_REWARDED'
    },
    ios: {
      banner: 'ca-app-pub-REPLACE_IOS_BANNER',
      interstitial: 'ca-app-pub-REPLACE_IOS_INTERSTITIAL',
      rewarded: 'ca-app-pub-REPLACE_IOS_REWARDED'
    }
  };

  let adTimer = null;
  let nativeReady = false;
  let isShowingAd = false;
  let privacyOptionsRequired = false;
  let onPrivacyRequirementChange = null;
  let onBannerResize = null;

  function getPlatform() {
    const cap = window.Capacitor;
    if (!cap || !cap.isNativePlatform?.()) return 'web';
    return cap.getPlatform() === 'ios' ? 'ios' : 'android';
  }

  function isValidAdUnitId(id) {
    return typeof id === 'string' && /^ca-app-pub-\d{16}\/\d{10}$/.test(id);
  }

  function getAdIds() {
    const platform = getPlatform();
    if (platform === 'web') return TEST_IDS.android;
    const chosen = (IS_TESTING ? TEST_IDS : PRODUCTION_IDS)[platform];
    if (!IS_TESTING) {
      if (!isValidAdUnitId(chosen.banner) || !isValidAdUnitId(chosen.interstitial) || !isValidAdUnitId(chosen.rewarded)) {
        console.error('[HexaAds] Production Ad Unit IDs are invalid or not configured.');
        return null;
      }
    }
    return chosen;
  }

  function getPlugin() {
    return window.Capacitor?.Plugins?.AdMob || null;
  }

  function updateBannerDockHeight(heightPx) {
    const slot = document.getElementById('banner-slot');
    if (slot && Number.isFinite(heightPx) && heightPx > 0) {
      slot.style.minHeight = `${Math.ceil(heightPx)}px`;
      slot.style.height = `${Math.ceil(heightPx)}px`;
    }
    if (typeof onBannerResize === 'function') onBannerResize(heightPx);
  }

  async function init(options = {}) {
    onPrivacyRequirementChange = options.onPrivacyRequirementChange || null;
    onBannerResize = options.onBannerResize || null;

    const platform = getPlatform();
    const plugin = getPlugin();
    if (!plugin || platform === 'web') return;

    try {
      // 1. UMP / GDPR Consent FIRST (per Google UMP + Apple ATT best practice)
      let canRequestAds = true;
      if (typeof plugin.requestConsentInfo === 'function') {
        const consentInfo = await plugin.requestConsentInfo().catch(() => null);
        if (consentInfo) {
          if (consentInfo.isConsentFormAvailable && consentInfo.status === 'REQUIRED') {
            await plugin.showConsentForm().catch(() => {});
            const refreshed = await plugin.requestConsentInfo().catch(() => consentInfo);
            if (refreshed) {
              canRequestAds = refreshed.canRequestAds !== false;
              privacyOptionsRequired = refreshed.privacyOptionsRequirementStatus === 'REQUIRED';
            }
          } else {
            canRequestAds = consentInfo.canRequestAds !== false;
            privacyOptionsRequired = consentInfo.privacyOptionsRequirementStatus === 'REQUIRED';
          }
        }
      }

      if (typeof onPrivacyRequirementChange === 'function') {
        onPrivacyRequirementChange(privacyOptionsRequired);
      }

      // 2. iOS App Tracking Transparency (ATT) AFTER UMP consent
      if (platform === 'ios' && typeof plugin.trackingAuthorizationStatus === 'function') {
        const tracking = await plugin.trackingAuthorizationStatus().catch(() => null);
        if (tracking && tracking.status === 'notDetermined') {
          await plugin.requestTrackingAuthorization().catch(() => {});
        }
      }

      // 3. Respect GDPR/UMP canRequestAds before initializing or requesting any ad
      if (!canRequestAds) {
        nativeReady = false;
        return;
      }

      const ids = getAdIds();
      if (!ids) {
        nativeReady = false;
        return;
      }

      // Listen for Adaptive Banner height changes to prevent overlapping #btn-free-coins
      if (typeof plugin.addListener === 'function') {
        plugin.addListener('bannerAdSizeChanged', (info) => {
          if (info && typeof info.height === 'number' && info.height > 0) {
            updateBannerDockHeight(info.height);
          }
        });
      }

      await plugin.initialize({ initializeForTesting: IS_TESTING });
      nativeReady = true;

      // Keep banner-slot space reserved so native bottom banner never overlaps interactive UI
      const placeholder = document.getElementById('banner-slot');
      if (placeholder) {
        placeholder.classList.add('banner-native-reserved');
        placeholder.setAttribute('aria-hidden', 'true');
      }

      await showBanner();
      await preloadInterstitial();
      await preloadRewarded();
    } catch (err) {
      console.warn('[HexaAds] Native AdMob init error:', err);
      nativeReady = false;
    }
  }

  async function openPrivacyOptions() {
    const plugin = getPlugin();
    if (!plugin || typeof plugin.showPrivacyOptionsForm !== 'function') return false;
    try {
      await plugin.showPrivacyOptionsForm();
      if (typeof plugin.requestConsentInfo === 'function') {
        const updated = await plugin.requestConsentInfo().catch(() => null);
        if (updated) {
          privacyOptionsRequired = updated.privacyOptionsRequirementStatus === 'REQUIRED';
          if (typeof onPrivacyRequirementChange === 'function') {
            onPrivacyRequirementChange(privacyOptionsRequired);
          }
          if (updated.canRequestAds && !nativeReady) {
            await init({ onPrivacyRequirementChange, onBannerResize });
          }
        }
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  async function showBanner() {
    const plugin = getPlugin();
    const ids = getAdIds();
    if (!nativeReady || !plugin || !ids) return;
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
    const ids = getAdIds();
    if (!nativeReady || !plugin || !ids) return;
    await plugin.prepareInterstitial({
      adId: ids.interstitial,
      isTesting: IS_TESTING
    }).catch(() => {});
  }

  async function preloadRewarded() {
    const plugin = getPlugin();
    const ids = getAdIds();
    if (!nativeReady || !plugin || !ids) return;
    await plugin.prepareRewardVideoAd({
      adId: ids.rewarded,
      isTesting: IS_TESTING
    }).catch(() => {});
  }

  async function showRewarded(labels, onRewarded, onUnavailable) {
    if (isShowingAd) return;
    isShowingAd = true;

    const platform = getPlatform();
    const plugin = getPlugin();

    // Native Android/iOS: NEVER fall back to web simulator
    if (platform !== 'web') {
      try {
        if (!nativeReady || !plugin) {
          onUnavailable?.();
          return;
        }
        const reward = await plugin.showRewardVideoAd();
        // Verify reward item payload before granting reward
        if (reward && Number(reward.amount) > 0) {
          onRewarded?.();
        } else {
          onUnavailable?.();
        }
      } catch (_) {
        onUnavailable?.();
      } finally {
        isShowingAd = false;
        preloadRewarded();
      }
      return;
    }

    // Web preview only: simulated rewarded video countdown
    runWebSimulator('rewarded', labels, () => {
      isShowingAd = false;
      onRewarded?.();
    });
  }

  async function showInterstitial(labels, onClosed) {
    if (isShowingAd) {
      onClosed?.();
      return;
    }
    isShowingAd = true;

    const platform = getPlatform();
    const plugin = getPlugin();

    // Native Android/iOS: fail silently if offline/no-fill and continue smoothly
    if (platform !== 'web') {
      try {
        if (nativeReady && plugin) {
          await plugin.showInterstitial();
        }
      } catch (_) {
        // Silent close on no-fill / offline
      } finally {
        isShowingAd = false;
        onClosed?.();
        preloadInterstitial();
      }
      return;
    }

    // Web preview only
    runWebSimulator('interstitial', labels, () => {
      isShowingAd = false;
      onClosed?.();
    });
  }

  function runWebSimulator(type, labels, onDone) {
    const modal = document.getElementById('modal-ad');
    const badge = document.getElementById('ad-type-badge');
    const countdownEl = document.getElementById('ad-countdown');
    const progressEl = document.getElementById('ad-progress');
    const claimBtn = document.getElementById('btn-ad-claim');

    if (!modal || !claimBtn) {
      onDone?.();
      return;
    }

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
        claimBtn.focus();
        claimBtn.onclick = () => {
          modal.classList.add('hidden');
          onDone?.();
        };
      }
    }, 50);
  }

  return {
    init,
    showRewarded,
    showInterstitial,
    openPrivacyOptions,
    isShowing() { return isShowingAd; },
    isPrivacyOptionsRequired() { return privacyOptionsRequired; }
  };
})();
