// Logic tests for www/ in jsdom (no browser, no network). Run: npm test
const path = require('path');
const fs = require('fs');
const { JSDOM } = require('jsdom');
const repo = process.argv[2] || path.join(__dirname, '..');
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'ok  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makeCtx() {
  const fn = () => ctx;
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (k === 'measureText' ? () => ({ width: 10 }) : (k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : fn))), set: (t, k, v) => { t[k] = v; return true; } });
  return ctx;
}

async function boot({ native = null } = {}) {
  const html = fs.readFileSync(path.join(repo, 'www/index.html'), 'utf8').replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/g, '');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.test/' });
  const w = dom.window;
  w.HTMLCanvasElement.prototype.getContext = () => makeCtx();
  w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  w.AudioContext = undefined;
  if (native) w.Capacitor = native;
  for (const f of ['audio.js', 'ads.js']) w.eval(fs.readFileSync(path.join(repo, 'www', f), 'utf8'));
  let game = fs.readFileSync(path.join(repo, 'www/game.js'), 'utf8');
  game = game.replace(/  startRenderLoop\(\);\n\}\)\(\);\s*$/, `  window.__hx = { get state() { return state; }, setChain(c) { chain = c; }, executeChain, useUndo, applyHammerOn, useShuffle, reviveAfterGameOver, toggleHammer, grantFreeCoins, get hammerMode() { return hammerMode; }, areNeighbors, syncNativeStatusBar };\n})();`);
  w.eval(game);
  if (!w.__hx) throw new Error('hook not injected');
  return w;
}

function findPair(hx) {
  const tiles = Object.values(hx.state.tiles);
  for (const a of tiles) for (const b of tiles) {
    if (a !== b && !a.frozen && !b.frozen && a.val === b.val && hx.areNeighbors(a, b)) return [a.key, b.key];
  }
  return null;
}

(async () => {
  // 1. Undo keeps ad coins earned after the move
  {
    const w = await boot(); const hx = w.__hx;
    hx.state.coins = 100;
    const pair = findPair(hx); hx.setChain(pair); hx.executeChain();
    const afterMove = hx.state.coins; const delta = afterMove - 100;
    hx.state.coins += 60; // ad reward (+60) after the move
    hx.useUndo();
    ok('undo keeps +60 ad coins', hx.state.coins === 100 + 60 - 25, `coins=${hx.state.coins} delta=${delta}`);
    ok('undo cleared history', hx.state.history === null);
  }
  {
    const w = await boot(); const hx = w.__hx;
    hx.state.coins = 100; hx.state.maxTile = 0; // next merge sets a new record → +10 coins
    const pair = findPair(hx); hx.setChain(pair); hx.executeChain();
    const earned = hx.state.coins - 100;
    hx.state.coins += 60;
    hx.useUndo();
    ok('undo removes only the move\'s own coins', earned >= 10 && hx.state.coins === 100 + 60 - 25, `earned=${earned} coins=${hx.state.coins}`);
  }
  // 2. Undo of a free-hammer move gives the free hammer back; a later ad hammer is kept
  {
    const w = await boot(); const hx = w.__hx;
    hx.state.coins = 30; hx.state.freeHammerReady = true;
    const tile = Object.values(hx.state.tiles)[0];
    hx.applyHammerOn(tile);
    ok('hammer consumed free token', hx.state.freeHammerReady === false && hx.state.coins === 30);
    hx.useUndo();
    ok('undo returns free hammer + charges 25', hx.state.freeHammerReady === true && hx.state.coins === 5, `coins=${hx.state.coins}`);
  }
  {
    const w = await boot(); const hx = w.__hx;
    hx.state.coins = 100; hx.state.freeHammerReady = false;
    const pair = findPair(hx); hx.setChain(pair); hx.executeChain();
    hx.state.freeHammerReady = true; // granted by an ad after the move
    hx.useUndo();
    ok('undo keeps ad free hammer granted after the move', hx.state.freeHammerReady === true);
  }
  // 3. Paid hammer refund on undo
  {
    const w = await boot(); const hx = w.__hx;
    hx.state.coins = 100;
    hx.applyHammerOn(Object.values(hx.state.tiles)[1]);
    ok('paid hammer spends 40', hx.state.coins === 60);
    hx.useUndo();
    ok('undo refunds hammer minus undo cost', hx.state.coins === 75, `coins=${hx.state.coins}`);
  }
  // 4. Revive clears history
  {
    const w = await boot(); const hx = w.__hx;
    hx.state.coins = 100; const pair = findPair(hx); hx.setChain(pair); hx.executeChain();
    hx.reviveAfterGameOver();
    await sleep(3300); w.document.getElementById('btn-ad-claim').click();
    ok('revive clears undo history', hx.state.history === null);
  }
  // 5. Web preview badge in Arabic
  {
    const w = await boot(); const hx = w.__hx;
    w.document.getElementById('btn-lang').click();
    hx.state.coins = 0; hx.useShuffle();
    await sleep(100);
    const badge = w.document.getElementById('ad-type-badge').textContent;
    ok('arabic web ad badge', /معاينة/.test(badge), badge);
  }
  // 6. Theme-color meta follows theme
  {
    const w = await boot(); const hx = w.__hx;
    hx.syncNativeStatusBar('ivory');
    ok('theme-color meta = ivory bg', w.document.querySelector('meta[name="theme-color"]').content === '#f5f0e4');
  }

  // Native mocks
  function mockNative({ consent, platform = 'android', rewardBehavior = 'reward' }) {
    const listeners = {};
    const calls = [];
    const plugin = {
      requestConsentInfo: async () => { calls.push('requestConsentInfo'); if (consent === 'offline') throw new Error('offline'); return consent(); },
      showConsentForm: async () => { calls.push('showConsentForm'); return {}; },
      resetConsentInfo: async () => { calls.push('resetConsentInfo'); },
      initialize: async () => { calls.push('initialize'); },
      showBanner: async () => { calls.push('showBanner'); },
      removeBanner: async () => { calls.push('removeBanner'); },
      prepareInterstitial: async () => {}, prepareRewardVideoAd: async () => {},
      addListener: async (evt, fn) => { (listeners[evt] ||= []).push(fn); return { remove() { listeners[evt] = listeners[evt].filter((f) => f !== fn); } }; },
      showRewardVideoAd: () => new Promise((resolve) => {
        if (rewardBehavior === 'reward') setTimeout(() => resolve({ type: 'coins', amount: 1 }), 20);
        if (rewardBehavior === 'early') setTimeout(() => (listeners.onRewardedVideoAdDismissed || []).forEach((f) => f()), 20); // never resolves, like the real plugin
      }),
      showInterstitial: async () => { calls.push('showInterstitial'); setTimeout(() => (listeners.interstitialAdDismissed || []).forEach((f) => f()), 50); }
    };
    return { cap: { isNativePlatform: () => true, getPlatform: () => platform, Plugins: { AdMob: plugin } }, calls, listeners };
  }

  // 7. Offline consent → no ads, dock collapsed, placeholder hidden
  {
    const m = mockNative({ consent: 'offline' });
    const w = await boot({ native: m.cap }); await sleep(50);
    const slot = w.document.getElementById('banner-slot');
    ok('offline: no initialize', !m.calls.includes('initialize'));
    ok('offline: dock hidden + collapsed', slot.classList.contains('banner-native-reserved') && slot.classList.contains('banner-collapsed'));
  }
  // 8. EEA, consent obtained (plugin 6.2 shape) → ads + privacy button; withdraw → ads stop
  {
    let state = { status: 'OBTAINED', isConsentFormAvailable: true };
    const m = mockNative({ consent: () => state });
    const w = await boot({ native: m.cap }); await sleep(50);
    const btn = w.document.getElementById('btn-privacy');
    const slot = w.document.getElementById('banner-slot');
    ok('EEA: ads initialized', m.calls.includes('initialize') && m.calls.includes('showBanner'));
    ok('EEA: privacy button visible (plugin 6.2 fallback)', !btn.classList.contains('hidden'));
    ok('EEA: placeholder hidden, dock kept', slot.classList.contains('banner-native-reserved') && !slot.classList.contains('banner-collapsed'));
    state = { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false, privacyOptionsRequirementStatus: 'REQUIRED' };
    await w.HexaAds.openPrivacyOptions();
    ok('withdraw: reset+form used on 6.2', m.calls.includes('resetConsentInfo') && m.calls.filter((c) => c === 'showConsentForm').length >= 1);
    ok('withdraw: banner removed + dock collapsed', m.calls.includes('removeBanner') && slot.classList.contains('banner-collapsed'));
    let unavailable = false;
    await w.HexaAds.showRewarded({}, () => {}, () => { unavailable = true; });
    ok('withdraw: rewarded unavailable after', unavailable);
  }
  // 9. Outside EEA → no privacy button
  {
    const m = mockNative({ consent: () => ({ status: 'NOT_REQUIRED', isConsentFormAvailable: false }) });
    const w = await boot({ native: m.cap }); await sleep(50);
    ok('non-EEA: privacy hidden, ads on', w.document.getElementById('btn-privacy').classList.contains('hidden') && m.calls.includes('showBanner'));
  }
  // 10. Rewarded closed early doesn't hang; next ad still works
  {
    const m = mockNative({ consent: () => ({ status: 'NOT_REQUIRED' }), rewardBehavior: 'early' });
    const w = await boot({ native: m.cap }); await sleep(50);
    let early = false, rewarded = false;
    await w.HexaAds.showRewarded({}, () => { rewarded = true; }, () => {}, () => { early = true; });
    ok('early close → onClosedEarly, no reward, unlocked', early && !rewarded && !w.HexaAds.isShowing());
  }
  // 11. Interstitial double tap: second call ignored, onClosed once, after dismiss
  {
    const m = mockNative({ consent: () => ({ status: 'NOT_REQUIRED' }) });
    const w = await boot({ native: m.cap }); await sleep(50);
    let closed = 0;
    const p1 = w.HexaAds.showInterstitial({}, () => { closed++; });
    w.HexaAds.showInterstitial({}, () => { closed++; });
    await sleep(10);
    ok('interstitial waits for dismiss', closed === 0 && w.HexaAds.isShowing());
    await p1;
    ok('interstitial onClosed once', closed === 1);
  }
  console.log(results.join('\n'));
  const fails = results.filter((r) => r.startsWith('FAIL')).length;
  console.log(`\n${results.length - fails}/${results.length} passed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
