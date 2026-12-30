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
  let sdkInitialized = false;
  let sizeListenerAdded = false;
  let onlineRetryArmed = false;
  let initInFlight = null;
  let isShowingAd = false;
  let privacyOptionsRequired = false;
  let onPrivacyRequirementChange = null;
  let onBannerResize = null;

  // Plugin event names (@capacitor-community/admob 6.x+)
  const EVENTS = {
    rewardDismissed: 'onRewardedVideoAdDismissed',
    rewardFailed: 'onRewardedVideoAdFailedToShow',
    interstitialDismissed: 'interstitialAdDismissed',
    interstitialFailed: 'interstitialAdFailedToShow'
  };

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

  function notifyBannerResize(heightPx) {
    if (typeof onBannerResize === 'function') onBannerResize(heightPx);
  }

  function updateBannerDockHeight(heightPx) {
    const slot = document.getElementById('banner-slot');
    if (slot && Number.isFinite(heightPx) && heightPx > 0) {
      slot.classList.remove('banner-collapsed');
      slot.style.minHeight = `${Math.ceil(heightPx)}px`;
      slot.style.height = `${Math.ceil(heightPx)}px`;
    }
    notifyBannerResize(heightPx);
  }

  // Native: the web placeholder text ("AD | Adaptive Banner Safe Zone") must never show.
  // collapsed = no ads allowed/available → give the space back to the board.
  function setNativeDock(collapsed) {
    const slot = document.getElementById('banner-slot');
    if (!slot) return;
    slot.classList.add('banner-native-reserved');
    slot.setAttribute('aria-hidden', 'true');
    slot.classList.toggle('banner-collapsed', collapsed);
    if (collapsed) {
      slot.style.minHeight = '';
      slot.style.height = '';
    }
    notifyBannerResize(collapsed ? 0 : slot.offsetHeight);
  }

  function setPrivacyRequired(required) {
    privacyOptionsRequired = Boolean(required);
    if (typeof onPrivacyRequirementChange === 'function') {
      onPrivacyRequirementChange(privacyOptionsRequired);
    }
  }

  /**
   * Normalises UMP consent info across plugin versions.
   * canRequestAds / privacyOptionsRequirementStatus exist only from plugin 7.2;
   * on older versions they are derived from status + isConsentFormAvailable.
   */
  function readConsent(info) {
    if (!info || typeof info !== 'object') return null;
    const status = info.status;
    const canRequestAds = typeof info.canRequestAds === 'boolean'
      ? info.canRequestAds
      : status === 'OBTAINED' || status === 'NOT_REQUIRED';
    const privacyRequired = typeof info.privacyOptionsRequirementStatus === 'string'
      ? info.privacyOptionsRequirementStatus === 'REQUIRED'
      : Boolean(info.isConsentFormAvailable) && (status === 'OBTAINED' || status === 'REQUIRED');
    return { status, canRequestAds, privacyRequired, formAvailable: Boolean(info.isConsentFormAvailable) };
  }

  // Offline at launch: consent can't be read, so no ads until the device is back online.
  function armOnlineRetry() {
    if (onlineRetryArmed) return;
    onlineRetryArmed = true;
    window.addEventListener('online', () => {
      onlineRetryArmed = false;
      if (!nativeReady) init();
    }, { once: true });
  }

  async function stopAds() {
    nativeReady = false;
    const plugin = getPlugin();
    if (plugin && typeof plugin.removeBanner === 'function') {
      await plugin.removeBanner().catch(() => {});
    }
    setNativeDock(true);
  }

  function init(options = {}) {
    if (options.onPrivacyRequirementChange) onPrivacyRequirementChange = options.onPrivacyRequirementChange;
    if (options.onBannerResize) onBannerResize = options.onBannerResize;
    if (initInFlight) return initInFlight;
    initInFlight = runInit().finally(() => { initInFlight = null; });
    return initInFlight;
  }

  async function runInit() {
    const platform = getPlatform();
    const plugin = getPlugin();
    if (platform === 'web') return;
    // Hide the placeholder at once on native; keep its space until consent is known
    setNativeDock(false);
    if (!plugin) {
      setNativeDock(true);
      return;
    }

    try {
      // 1. UMP / GDPR consent FIRST (Google UMP + Apple ATT best practice)
      let canRequestAds = typeof plugin.requestConsentInfo !== 'function';
      if (!canRequestAds) {
        let consent = readConsent(await plugin.requestConsentInfo().catch(() => null));
        if (consent && consent.formAvailable && consent.status === 'REQUIRED') {
          await plugin.showConsentForm().catch(() => {});
          consent = readConsent(await plugin.requestConsentInfo().catch(() => null)) || consent;
        }
        // Never assume consent when it couldn't be read (offline / UMP error)
        canRequestAds = Boolean(consent && consent.canRequestAds);
        setPrivacyRequired(consent && consent.privacyRequired);
        if (!consent) armOnlineRetry();
      }

      // 2. iOS App Tracking Transparency (ATT) AFTER UMP consent
      if (canRequestAds && platform === 'ios' && typeof plugin.trackingAuthorizationStatus === 'function') {
        const tracking = await plugin.trackingAuthorizationStatus().catch(() => null);
        if (tracking && tracking.status === 'notDetermined') {
          await plugin.requestTrackingAuthorization().catch(() => {});
        }
      }

      // 3. Respect canRequestAds before initializing or requesting any ad
      const ids = getAdIds();
      if (!canRequestAds || !ids) {
        await stopAds();
        return;
      }

      // Adaptive Banner height changes → resize the dock so it never overlaps #btn-free-coins
      if (!sizeListenerAdded && typeof plugin.addListener === 'function') {
        sizeListenerAdded = true;
        Promise.resolve(plugin.addListener('bannerAdSizeChanged', (info) => {
          if (nativeReady && info && typeof info.height === 'number' && info.height > 0) {
            updateBannerDockHeight(info.height);
          }
        })).catch(() => { sizeListenerAdded = false; });
      }

      if (!sdkInitialized) {
        await plugin.initialize({ initializeForTesting: IS_TESTING });
        sdkInitialized = true;
      }
      nativeReady = true;
      setNativeDock(false);

      await showBanner();
      await preloadInterstitial();
      await preloadRewarded();
    } catch (err) {
      console.warn('[HexaAds] Native AdMob init error:', err);
      await stopAds();
    }
  }

  async function openPrivacyOptions() {
    const plugin = getPlugin();
    if (!plugin || getPlatform() === 'web') return false;
    try {
      let didReset = false;
      if (typeof plugin.showPrivacyOptionsForm === 'function') {
        await plugin.showPrivacyOptionsForm();
      } else if (typeof plugin.resetConsentInfo === 'function' && typeof plugin.showConsentForm === 'function') {
        // Plugin < 7.2 has no privacy options form: reset UMP and ask again
        await plugin.resetConsentInfo();
        didReset = true;
        await plugin.requestConsentInfo();
        await plugin.showConsentForm();
      } else {
        return false;
      }

      const consent = typeof plugin.requestConsentInfo === 'function'
        ? readConsent(await plugin.requestConsentInfo().catch(() => null))
        : null;
      if (!consent) {
        // Consent was cleared but can't be read back: stop ads to be safe
        if (didReset) await stopAds();
        return true;
      }
      setPrivacyRequired(consent.privacyRequired);
      if (!consent.canRequestAds) {
        await stopAds();
      } else if (!nativeReady) {
        await init();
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

  /**
   * Shows a full-screen ad and resolves only when it is over.
   * The plugin's show promise does not track dismissal: showRewardVideoAd never settles when
   * the user closes early, and showInterstitial resolves as soon as the ad appears.
   * Result: 'rewarded' | 'closed' | 'error'.
   */
  async function showFullScreen(plugin, showFn, dismissedEvent, failedEvent) {
    const handles = [];
    let finish;
    const done = new Promise((resolve) => { finish = resolve; });
    if (typeof plugin.addListener === 'function') {
      // The reward callback can land just after the dismiss event, so give it a moment
      const added = await Promise.all([
        Promise.resolve(plugin.addListener(dismissedEvent, () => setTimeout(() => finish('closed'), 400))).catch(() => null),
        Promise.resolve(plugin.addListener(failedEvent, () => finish('error'))).catch(() => null)
      ]);
      handles.push(...added);
    }
    const listening = handles.some(Boolean);
    // Safety net: never leave isShowingAd stuck if the dismiss event is lost
    const safety = setTimeout(() => finish('closed'), 180000);
    showFn().then(
      (result) => {
        if (result !== undefined) finish(result);
        else if (!listening) finish('closed');
      },
      () => finish('error')
    );
    const outcome = await done;
    clearTimeout(safety);
    handles.forEach((h) => { try { h?.remove?.(); } catch (_) {} });
    return outcome;
  }

  async function showRewarded(labels, onRewarded, onUnavailable, onClosedEarly) {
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
        const outcome = await showFullScreen(
          plugin,
          // Verify the reward payload before granting anything
          () => plugin.showRewardVideoAd().then((reward) => (reward && Number(reward.amount) > 0 ? 'rewarded' : 'closed')),
          EVENTS.rewardDismissed,
          EVENTS.rewardFailed
        );
        if (outcome === 'rewarded') onRewarded?.();
        else if (outcome === 'closed') (onClosedEarly || onUnavailable)?.();
        else onUnavailable?.();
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
    // Double tap while another ad is up: ignore it, so onClosed (e.g. a restart) never runs twice
    if (isShowingAd) return;
    isShowingAd = true;

    const platform = getPlatform();
    const plugin = getPlugin();

    // Native Android/iOS: fail silently if offline/no-fill and continue smoothly
    if (platform !== 'web') {
      try {
        if (nativeReady && plugin) {
          await showFullScreen(
            plugin,
            () => plugin.showInterstitial().then(() => undefined),
            EVENTS.interstitialDismissed,
            EVENTS.interstitialFailed
          );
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
    badge.textContent = type === 'rewarded'
      ? (labels.adBadgeRewarded || 'AdMob • Rewarded')
      : (labels.adBadgeInterstitial || 'AdMob • Interstitial');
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
