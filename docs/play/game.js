/**
 * Hexa Chain — Store-Ready 3D Gemstone Canvas Engine
 * Features:
 * - Hardened state validation & safe persistence (language, theme, cooldown, coins)
 * - Soft-lock prevention & zero-exploit Undo / Hammer / Shuffle / Revive
 * - Cached theme palette, visibilitychange RAF pause, 120Hz deltaTime animations
 * - Multi-touch activePointerId isolation, pointercancel abort, scaled pointer calibration
 * - Capacitor App backButton handling, StatusBar theme sync, modal focus trap & Escape key
 */
(() => {
  const I18N = {
    en: {
      dir: 'ltr',
      docTitle: 'Hexa Chain — Gem Number Merge',
      langBtn: 'عربي',
      playBadge: '▶ AD',
      score: 'SCORE',
      best: 'BEST',
      hintDefault: 'Swipe to chain matching gems & level up (2→2→4→8)',
      hintHammer: 'Tap any gem on the board to shatter it',
      hintFrozen: 'Merge next to a frosted gem to break the ice (+5✦)',
      hintRetired: (v) => `Milestone! All ${v} gems upgraded & cleared ✨`,
      hintTheme: (name) => `Theme: ${name}`,
      adUnavailable: 'Ad unavailable right now — please check your connection',
      adClosedEarly: 'Watch the whole ad to get the reward',
      adBadgeRewarded: 'Ad preview • Rewarded',
      adBadgeInterstitial: 'Ad preview • Interstitial',
      undo: 'Undo',
      hammer: 'Hammer',
      shuffle: 'Shuffle',
      adFree: '▶ FREE',
      tokenReady: 'FREE ×1',
      freeCoins: 'Free Coins via Rewarded Ad',
      banner: 'Adaptive Banner Safe Zone',
      goTitle: 'Out of Moves!',
      goDesc: 'Watch a short ad to shuffle the board, clear lowest gems, and keep your streak!',
      goDescEltna: 'Round finished! Your score has been sent to 3eltna 🏆',
      eltnaNoAds: 'Rewarded ads are disabled during 3eltna challenge',
      eltnaSaved: 'Score saved to 3eltna leaderboard 🏆',
      eltnaFailed: 'Could not save score right now — try again',
      goScore: 'Round Score',
      goMax: 'Top Gem',
      revive: 'Revive Free (Rewarded Ad)',
      playAgain: 'New Round',
      adTitle: 'Web Demo Ad Preview',
      adSub: 'Rewarded video preview for web demo mode.',
      adWait: 'Please wait...',
      adClaim: 'Claim Reward & Continue ✓',
      adClose: 'Close Ad ✓',
      noUndo: 'No previous move to undo yet',
      comboText: (n) => (n >= 6 ? 'LEGENDARY! ★' : n >= 4 ? 'AWESOME! ⚡' : 'SWEET! ✦'),
      themes: { royal: 'Royal Obsidian', desert: 'Desert Gold', ivory: 'Ivory Ceramic' },
      aria: {
        coinQuick: 'Get Free Coins',
        privacy: 'Privacy Settings',
        theme: 'Switch Theme',
        lang: 'Switch Language to Arabic',
        sound: 'Toggle Sound',
        restart: 'New Game',
        board: 'Hexa Chain Game Board',
        undo: 'Undo last move',
        hammer: 'Hammer smash gem',
        shuffle: 'Shuffle board',
        freeCoins: 'Get 60 free coins via rewarded ad'
      }
    },
    ar: {
      dir: 'rtl',
      docTitle: 'Hexa Chain — سلسلة السداسيات',
      langBtn: 'EN',
      playBadge: '▶ إعلان',
      score: 'النقاط',
      best: 'القياسي',
      hintDefault: 'اسحب لربط الجواهر المتشابهة والتصاعد بها (2→2→4→8)',
      hintHammer: 'اضغط على أي جوهرة لتكسيرها الآن',
      hintFrozen: 'ادمج جواهر بجانب الخلية المتجمدة لكسر الجليد (+5✦)',
      hintRetired: (v) => `ترقية رائعة! تم تنظيف كل جواهر ${v} تلقائياً ✨`,
      hintTheme: (name) => `الثيم الحالي: ${name}`,
      adUnavailable: 'الإعلان غير متاح حالياً — تحقق من اتصال الإنترنت',
      adClosedEarly: 'أكمل مشاهدة الإعلان للحصول على المكافأة',
      adBadgeRewarded: 'معاينة إعلان • بمكافأة',
      adBadgeInterstitial: 'معاينة إعلان • ملء الشاشة',
      undo: 'تراجع',
      hammer: 'مطرقة',
      shuffle: 'خلط',
      adFree: '▶ مجاناً',
      tokenReady: 'مجاناً ×1',
      freeCoins: 'عملات مجانية بإعلان مكافأة',
      banner: 'مساحة البانر الذكي الآمنة',
      goTitle: 'انتهت الحركات!',
      goDesc: 'شاهد إعلاناً قصيراً لخلط اللوحة ومسح أصغر الجواهر ومواصلة نفس الرقم القياسي!',
      goDescEltna: 'انتهت الجولة وتم إرسال نتيجتك إلى عيلتنا 🏆',
      eltnaNoAds: 'إعلانات المكافأة غير متاحة أثناء تحدي عيلتنا',
      eltnaSaved: 'تم حفظ نتيجتك في عيلتنا 🏆',
      eltnaFailed: 'تعذر حفظ النتيجة الآن — حاول مرة أخرى',
      goScore: 'نقاط الجولة',
      goMax: 'أعلى جوهرة',
      revive: 'استمر بالمجان (إعلان مكافأة)',
      playAgain: 'جولة جديدة',
      adTitle: 'معاينة إعلان الويب',
      adSub: 'معاينة إعلان مكافأة لوضع تجربة الويب.',
      adWait: 'انتظر انتهاء الإعلان...',
      adClaim: 'استلام المكافأة والمتابعة ✓',
      adClose: 'إغلاق الإعلان ✓',
      noUndo: 'لا توجد حركة سابقة للتراجع عنها',
      comboText: (n) => (n >= 6 ? 'أسطوري! ★' : n >= 4 ? 'مذهل! ⚡' : 'رائع! ✦'),
      themes: { royal: 'الجوهرة الملكية', desert: 'رمال الذهب', ivory: 'العاج الفاخر' },
      aria: {
        coinQuick: 'احصل على عملات مجانية',
        privacy: 'إعدادات الخصوصية',
        theme: 'تبديل الثيم',
        lang: 'تبديل اللغة إلى الإنجليزية',
        sound: 'تشغيل أو كتم الصوت',
        restart: 'جولة جديدة',
        board: 'لوحة لعب سلسلة السداسيات',
        undo: 'التراجع عن آخر حركة',
        hammer: 'مطرقة لتكسير جوهرة',
        shuffle: 'خلط الجواهر على اللوحة',
        freeCoins: 'احصل على 60 عملة مجاناً بمشاهدة إعلان'
      }
    }
  };

  const GEM_STYLES = {
    2:    { hi: '#5eead4', mid: '#14b8a6', lo: '#0f766e', edge: '#0a4d48', rim: 'rgba(204,251,241,0.55)', text: '#ffffff' },
    4:    { hi: '#7dd3fc', mid: '#0ea5e9', lo: '#0369a1', edge: '#0c4a6e', rim: 'rgba(224,242,254,0.55)', text: '#ffffff' },
    8:    { hi: '#fcd34d', mid: '#f59e0b', lo: '#b45309', edge: '#78350f', rim: 'rgba(254,243,199,0.65)', text: '#ffffff' },
    16:   { hi: '#fda4af', mid: '#f43f5e', lo: '#be123c', edge: '#881337', rim: 'rgba(255,228,230,0.55)', text: '#ffffff' },
    32:   { hi: '#6ee7b7', mid: '#10b981', lo: '#047857', edge: '#064e3b', rim: 'rgba(209,250,229,0.55)', text: '#ffffff' },
    64:   { hi: '#fdba74', mid: '#f97316', lo: '#c2410c', edge: '#7c2d12', rim: 'rgba(255,237,213,0.60)', text: '#ffffff' },
    128:  { hi: '#93c5fd', mid: '#3b82f6', lo: '#1d4ed8', edge: '#1e3a8a', rim: 'rgba(219,234,254,0.60)', text: '#ffffff' },
    256:  { hi: '#fef08a', mid: '#eab308', lo: '#a16207', edge: '#713f12', rim: 'rgba(254,249,195,0.75)', text: '#291c04' },
    512:  { hi: '#fca5a5', mid: '#ef4444', lo: '#b91c1c', edge: '#7f1d1d', rim: 'rgba(254,226,226,0.60)', text: '#ffffff' },
    1024: { hi: '#67e8f9', mid: '#06b6d4', lo: '#0e7490', edge: '#164e63', rim: 'rgba(207,250,254,0.65)', text: '#ffffff' },
    2048: { hi: '#bef264', mid: '#84cc16', lo: '#4d7c0f', edge: '#365314', rim: 'rgba(236,252,203,0.70)', text: '#1a2e05' },
    4096: { hi: '#fde68a', mid: '#d97706', lo: '#92400e', edge: '#451a03', rim: 'rgba(255,251,235,0.85)', text: '#ffffff' }
  };

  const THEMES = ['royal', 'desert', 'ivory'];
  const COSTS = { undo: 25, hammer: 40, shuffle: 50 };
  const STORAGE_KEY = 'hexa_chain_mobile_v2';
  const INTERSTITIAL_COOLDOWN_MS = 180000;

  let currentThemeIdx = 0;
  let currentLang = 'en';
  let reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cached CSS theme colors (refreshed ONLY on applyTheme, zero getComputedStyle in render!)
  let themeColors = {
    rim1: '#2b4759',
    rim2: '#12212c',
    well: '#09131a',
    sockFill: '#10202b',
    sockStroke: 'rgba(148,210,224,0.12)'
  };

  function isPowerOfTwo(v) {
    return Number.isInteger(v) && v >= 2 && v <= 1073741824 && (v & (v - 1)) === 0;
  }

  function formatNum(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  function getGemStyle(val) {
    const safeVal = isPowerOfTwo(val) ? val : 2;
    if (GEM_STYLES[safeVal]) return GEM_STYLES[safeVal];
    const keys = Object.keys(GEM_STYLES).map(Number);
    return GEM_STYLES[keys[Math.floor(Math.log2(safeVal)) % keys.length]];
  }

  function formatValue(val) {
    if (val >= 1000000) return (val / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (val >= 10000) return Math.floor(val / 1000) + 'K';
    return String(val);
  }

  const GRID_RADIUS = 2;
  const AXIAL_DIRS = [
    { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
    { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }
  ];

  const HEX_COORDS = [];
  for (let q = -GRID_RADIUS; q <= GRID_RADIUS; q++) {
    const r1 = Math.max(-GRID_RADIUS, -q - GRID_RADIUS);
    const r2 = Math.min(GRID_RADIUS, -q + GRID_RADIUS);
    for (let r = r1; r <= r2; r++) {
      HEX_COORDS.push({ q, r, key: `${q},${r}` });
    }
  }

  let state = {
    tiles: {},
    score: 0,
    displayScore: 0,
    best: 0,
    coins: 80,
    freeHammerReady: false,
    moves: 0,
    minSpawnPower: 1,
    maxTile: 8,
    roundsPlayed: 0,
    lastInterstitialTime: 0,
    history: null
  };

  let chain = [];
  let isDragging = false;
  let activePointerId = null;
  let pointerPos = { x: 0, y: 0 };
  let hammerMode = false;
  let particles = [];
  let shockwaves = [];
  let floatingTexts = [];
  let screenShake = 0;

  let rafId = null;
  let lastFrameTime = 0;

  const canvas = document.getElementById('board-canvas');
  const ctx = canvas.getContext('2d');
  const BOARD_ASPECT = 0.89;
  let canvasW = 360;
  let canvasH = Math.round(360 * BOARD_ASPECT);
  let hexRadius = 36;
  let centerX = 180;
  let centerY = canvasH / 2 - 1;

  function areNeighbors(a, b) {
    const dq = a.q - b.q;
    const dr = a.r - b.r;
    return AXIAL_DIRS.some((d) => d.q === dq && d.r === dr);
  }

  function hexToPixel(q, r) {
    return {
      x: hexRadius * Math.sqrt(3) * (q + r / 2) + centerX,
      y: hexRadius * 1.5 * r + centerY
    };
  }

  function resizeCanvas() {
    const parent = canvas.parentElement;
    const pRect = parent ? parent.getBoundingClientRect() : null;
    const cRect = canvas.getBoundingClientRect();
    let targetW = Math.floor(cRect.width);
    if (pRect && pRect.width > 0 && pRect.height > 0) {
      const availW = Math.max(0, pRect.width - 2);
      const availH = Math.max(0, pRect.height - 2);
      targetW = Math.floor(Math.min(availW, availH / BOARD_ASPECT));
    }
    const newW = Math.max(240, Math.min(680, targetW || 360));
    const newH = Math.round(newW * BOARD_ASPECT);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (newW === canvasW && newH === canvasH && canvas.width === Math.round(newW * dpr)) return;
    canvasW = newW;
    canvasH = newH;
    canvas.style.width = `${canvasW}px`;
    canvas.style.height = `${canvasH}px`;
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    centerX = canvasW / 2;
    centerY = canvasH / 2 - 1;
    hexRadius = canvasW / 9.65;
  }

  function randomSpawnValue() {
    const r = Math.random();
    const offset = r < 0.5 ? 0 : r < 0.82 ? 1 : 2;
    return Math.pow(2, state.minSpawnPower + offset);
  }

  function hasAnyValidMove() {
    for (const k of Object.keys(state.tiles)) {
      const a = state.tiles[k];
      if (!a || a.frozen) continue;
      for (const d of AXIAL_DIRS) {
        const b = state.tiles[`${a.q + d.q},${a.r + d.r}`];
        if (b && !b.frozen && b.val === a.val) return true;
      }
    }
    return false;
  }

  /**
   * Ensures at least one valid move exists WITHOUT overwriting frozen tiles
   * and WITHOUT ever downgrading a high-value gem.
   */
  function ensurePlayableBoard() {
    if (hasAnyValidMove()) return;

    let bestPair = null;
    let bestScore = Infinity;

    for (const k of Object.keys(state.tiles)) {
      const a = state.tiles[k];
      if (!a || a.frozen) continue;
      for (const d of AXIAL_DIRS) {
        const b = state.tiles[`${a.q + d.q},${a.r + d.r}`];
        if (!b || b.frozen) continue;
        // Prefer upgrading the smallest possible pair so board balance stays fair
        const pairCost = Math.max(a.val, b.val) + Math.min(a.val, b.val);
        if (pairCost < bestScore) {
          bestScore = pairCost;
          bestPair = [a, b];
        }
      }
    }

    // Extreme fallback: if every adjacent pair had at least one frozen tile, thaw the lowest pair
    if (!bestPair) {
      const a = state.tiles['0,0'];
      const b = state.tiles['1,0'];
      if (a && b) {
        a.frozen = false;
        b.frozen = false;
        bestPair = [a, b];
      }
    }

    if (bestPair) {
      const [a, b] = bestPair;
      const targetVal = Math.max(a.val, b.val);
      a.val = targetVal;
      b.val = targetVal;
      if (targetVal > state.maxTile) state.maxTile = targetVal;
    }
  }

  function syncBoardMaxTile() {
    let highest = 2;
    for (const k of Object.keys(state.tiles)) {
      const v = state.tiles[k].val;
      if (v > highest) highest = v;
    }
    if (highest > state.maxTile) state.maxTile = highest;
  }

  function checkGameOverAfterChange() {
    if (!hasAnyValidMove()) {
      setTimeout(() => {
        if (!hasAnyValidMove()) openGameOver();
      }, 380);
    }
  }

  const isEltnaMode = () => Boolean(window.Eltna?.active);
  let eltnaSubmittedThisRound = false;
  let eltnaSubmitting = false;

  function syncEltnaSubmitButton() {
    if (!isEltnaMode()) return;
    const btn = document.getElementById('btn-eltna-submit');
    if (!btn) return;
    if (eltnaSubmittedThisRound) {
      btn.textContent = 'تم الحفظ ✓';
      btn.disabled = true;
      btn.classList.add('is-saved');
    } else if (eltnaSubmitting) {
      btn.textContent = 'جاري الحفظ...';
      btn.disabled = true;
      btn.classList.remove('is-saved');
    } else {
      btn.textContent = 'حفظ النتيجة';
      btn.disabled = state.score <= 0;
      btn.classList.remove('is-saved');
    }
  }

  async function submitEltnaScore(manual = false) {
    if (!isEltnaMode() || eltnaSubmittedThisRound || eltnaSubmitting) return;
    if (manual && state.score <= 0) return;
    eltnaSubmitting = true;
    syncEltnaSubmitButton();
    const res = await window.Eltna.submit({
      score: state.score,
      level: state.maxTile,
      moves: state.moves
    });
    eltnaSubmitting = false;
    if (res && res.ok) {
      eltnaSubmittedThisRound = true;
      if (manual) showHint(I18N[currentLang].eltnaSaved);
    } else if (manual) {
      showHint(I18N[currentLang].eltnaFailed);
    }
    syncEltnaSubmitButton();
  }

  function initNewGame(keepEconomy = true) {
    const prevBest = state.best;
    const prevCoins = keepEconomy ? state.coins : 80;
    const prevFreeHammer = keepEconomy ? state.freeHammerReady : false;
    const prevRounds = state.roundsPlayed;
    const prevInter = state.lastInterstitialTime;

    state = {
      tiles: {},
      score: 0,
      displayScore: 0,
      best: prevBest,
      coins: prevCoins,
      freeHammerReady: prevFreeHammer,
      moves: 0,
      minSpawnPower: 1,
      maxTile: 8,
      roundsPlayed: prevRounds + 1,
      lastInterstitialTime: prevInter,
      history: null
    };

    HEX_COORDS.forEach(({ q, r, key }, i) => {
      state.tiles[key] = { q, r, key, val: randomSpawnValue(), frozen: false, scale: reducedMotion ? 1 : 0.15 + (i % 5) * 0.05 };
    });

    ensurePlayableBoard();
    syncBoardMaxTile();
    eltnaSubmittedThisRound = false;
    eltnaSubmitting = false;
    if (isEltnaMode()) window.Eltna.start();
    chain = [];
    isDragging = false;
    activePointerId = null;
    hammerMode = false;
    updateHammerUI();
    hideModal('modal-gameover');
    updateHUD();
    saveState();
  }

  function saveSnapshot() {
    const copy = {};
    Object.keys(state.tiles).forEach((k) => {
      const t = state.tiles[k];
      copy[k] = { q: t.q, r: t.r, key: t.key, val: t.val, frozen: t.frozen, scale: 1 };
    });
    state.history = {
      tiles: copy,
      score: state.score,
      // Only what this move itself earned/spent — ad rewards granted later stay untouched by Undo
      coinsDelta: 0,
      usedFreeHammer: false,
      moves: state.moves,
      minSpawnPower: state.minSpawnPower,
      maxTile: state.maxTile
    };
  }

  function canAddToChain(tile) {
    if (!tile || tile.frozen) return false;
    if (chain.length === 0) return true;
    const lastKey = chain[chain.length - 1];
    if (tile.key === lastKey || chain.includes(tile.key)) return false;
    const lastTile = state.tiles[lastKey];
    if (!areNeighbors(lastTile, tile)) return false;
    if (chain.length === 1) return tile.val === lastTile.val;
    return tile.val === lastTile.val || tile.val === lastTile.val * 2;
  }

  function computeChainResult(keys) {
    if (keys.length < 2) return 0;
    let sum = 0;
    for (const k of keys) sum += state.tiles[k].val;
    let p = 2;
    while (p < sum) p *= 2;
    return p;
  }

  function countFrozen() {
    return Object.values(state.tiles).filter((t) => t.frozen).length;
  }

  function checkTierRetirement() {
    let lastRetired = 0;
    while (state.maxTile >= Math.pow(2, state.minSpawnPower) * 128 && state.minSpawnPower < 20) {
      lastRetired = Math.pow(2, state.minSpawnPower);
      state.minSpawnPower += 1;
    }
    if (lastRetired > 0) {
      const newMin = Math.pow(2, state.minSpawnPower);
      Object.values(state.tiles).forEach((t) => {
        if (t.val < newMin) {
          t.val = newMin;
          t.scale = reducedMotion ? 1 : 1.28;
          const p = hexToPixel(t.q, t.r);
          spawnGemShards(p.x, p.y, '#fbbf24', 10);
        }
      });
      showHint(I18N[currentLang].hintRetired(lastRetired));
    }
  }

  function executeChain() {
    if (chain.length < 2) {
      chain = [];
      updateChainBadge();
      return;
    }

    saveSnapshot();
    const resultVal = computeChainResult(chain);
    const lastTile = state.tiles[chain[chain.length - 1]];
    const chainLen = chain.length;
    const lastPos = hexToPixel(lastTile.q, lastTile.r);

    const comboMult = chainLen >= 6 ? 2 : chainLen >= 4 ? 1.5 : 1;
    const gainedScore = Math.round(resultVal * chainLen * 0.5 * comboMult);
    state.score += gainedScore;
    if (state.score > state.best) state.best = state.score;

    let coinsEarned = chainLen >= 3 ? Math.min(12, chainLen - 1) : 0;
    if (resultVal > state.maxTile) {
      state.maxTile = resultVal;
      coinsEarned += 10;
    }

    let thawedCount = 0;
    const visitedThaw = new Set();
    for (const k of chain) {
      const t = state.tiles[k];
      for (const d of AXIAL_DIRS) {
        const nk = `${t.q + d.q},${t.r + d.r}`;
        const nb = state.tiles[nk];
        if (nb && nb.frozen && !visitedThaw.has(nk)) {
          visitedThaw.add(nk);
          nb.frozen = false;
          nb.scale = reducedMotion ? 1 : 1.25;
          thawedCount++;
          coinsEarned += 5;
          const np = hexToPixel(nb.q, nb.r);
          spawnGemShards(np.x, np.y, '#7dd3fc', 16);
          spawnShockwave(np.x, np.y, '#7dd3fc', hexRadius * 1.6);
          spawnFloatingText(np.x, np.y - 10, '+5 ✦', '#7dd3fc');
        }
      }
    }

    state.coins += coinsEarned;
    state.history.coinsDelta += coinsEarned;
    state.moves += 1;

    const shouldSpawnFrost = state.moves >= 8 && state.moves % 7 === 0;
    let frostPlaced = false;

    for (let i = 0; i < chain.length - 1; i++) {
      const t = state.tiles[chain[i]];
      const tp = hexToPixel(t.q, t.r);
      spawnGemShards(tp.x, tp.y, getGemStyle(t.val).hi, 8);
      t.val = randomSpawnValue();
      t.scale = reducedMotion ? 1 : 0.15;
      if (shouldSpawnFrost && !frostPlaced && countFrozen() < 2) {
        t.frozen = true;
        frostPlaced = true;
        showHint(I18N[currentLang].hintFrozen);
      } else {
        t.frozen = false;
      }
    }

    lastTile.val = resultVal;
    lastTile.scale = reducedMotion ? 1 : 1.32;

    const resStyle = getGemStyle(resultVal);
    window.HexaAudio.playMerge(chainLen);
    if (thawedCount > 0) window.HexaAudio.playIceShatter();
    spawnGemShards(lastPos.x, lastPos.y, resStyle.hi, Math.min(30, 12 + chainLen * 3));
    spawnShockwave(lastPos.x, lastPos.y, resStyle.hi, hexRadius * (1.7 + chainLen * 0.25));
    spawnFloatingText(lastPos.x, lastPos.y - 12, `+${gainedScore}`, resStyle.hi);

    if (chainLen >= 4) {
      spawnFloatingText(lastPos.x, lastPos.y - 38, I18N[currentLang].comboText(chainLen), '#fcd34d');
      if (!reducedMotion) screenShake = Math.min(7, chainLen * 1.1);
    }

    checkTierRetirement();
    chain = [];
    updateChainBadge();
    updateHUD();
    saveState();
    checkGameOverAfterChange();
  }

  function triggerRewarded(callback) {
    if (isEltnaMode()) {
      showHint(I18N[currentLang].eltnaNoAds);
      return;
    }
    window.HexaAds.showRewarded(
      I18N[currentLang],
      () => callback(),
      () => showHint(I18N[currentLang].adUnavailable),
      () => showHint(I18N[currentLang].adClosedEarly)
    );
  }

  function maybeShowInterstitial(afterFn) {
    if (isEltnaMode()) {
      afterFn();
      return;
    }
    const cooldownPassed = Date.now() - state.lastInterstitialTime >= INTERSTITIAL_COOLDOWN_MS;
    if (state.roundsPlayed >= 2 && cooldownPassed) {
      window.HexaAds.showInterstitial(I18N[currentLang], () => {
        state.lastInterstitialTime = Date.now();
        saveState();
        afterFn();
      });
    } else {
      afterFn();
    }
  }

  function useUndo() {
    if (!state.history) {
      showHint(I18N[currentLang].noUndo);
      return;
    }

    // Coins as they would be after reverting only this move's own earnings/spending
    const revertedCoins = () => Math.max(0, state.coins - (state.history?.coinsDelta || 0));

    const apply = (paidWithCoins) => {
      const snap = state.history;
      if (!snap) return;
      state.tiles = snap.tiles;
      state.score = snap.score;
      state.displayScore = state.score;
      // Revert only the undone move's coins; rewards earned after it (ads, +60) are kept
      state.coins = Math.max(0, revertedCoins() - (paidWithCoins ? COSTS.undo : 0));
      // Give back the free hammer only if the undone move consumed it
      if (snap.usedFreeHammer) state.freeHammerReady = true;
      state.moves = snap.moves;
      state.minSpawnPower = snap.minSpawnPower;
      state.maxTile = snap.maxTile;
      state.history = null;
      hammerMode = false;
      updateHammerUI();
      window.HexaAudio.playNote(2);
      updateHUD();
      saveState();
    };

    if (revertedCoins() >= COSTS.undo) {
      apply(true);
    } else {
      triggerRewarded(() => apply(false));
    }
  }

  function spendCoins(amount) {
    const spent = Math.min(state.coins, amount);
    state.coins -= spent;
    return spent;
  }

  function toggleHammer() {
    if (hammerMode) {
      hammerMode = false;
      updateHammerUI();
      return;
    }
    if (state.freeHammerReady || state.coins >= COSTS.hammer) {
      hammerMode = true;
      updateHammerUI();
    } else {
      // Grant a dedicated 1-use freeHammerReady token — NEVER raw coins!
      triggerRewarded(() => {
        state.freeHammerReady = true;
        hammerMode = true;
        updateHUD();
        updateHammerUI();
        saveState();
      });
    }
  }

  function applyHammerOn(tile) {
    saveSnapshot();
    if (state.freeHammerReady) {
      state.freeHammerReady = false;
      state.history.usedFreeHammer = true;
    } else {
      state.history.coinsDelta -= spendCoins(COSTS.hammer);
    }
    const p = hexToPixel(tile.q, tile.r);
    spawnGemShards(p.x, p.y, '#fb7185', 22);
    spawnShockwave(p.x, p.y, '#fb7185', hexRadius * 2);
    window.HexaAudio.playSmash();
    if (!reducedMotion) screenShake = 6;
    tile.frozen = false;
    tile.val = randomSpawnValue();
    tile.scale = reducedMotion ? 1 : 0.2;
    hammerMode = false;
    updateHammerUI();
    updateHUD();
    saveState();
    // Prevent soft-lock if smashing a tile leaves zero valid moves
    checkGameOverAfterChange();
  }

  function shuffleBoardTiles() {
    const keys = Object.keys(state.tiles);
    const vals = keys.map((k) => ({ val: state.tiles[k].val, frozen: state.tiles[k].frozen }));
    for (let i = vals.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [vals[i], vals[j]] = [vals[j], vals[i]];
    }
    keys.forEach((k, idx) => {
      state.tiles[k].val = vals[idx].val;
      state.tiles[k].frozen = vals[idx].frozen;
      state.tiles[k].scale = reducedMotion ? 1 : 0.35;
    });
  }

  function useShuffle() {
    const apply = (paidWithCoins) => {
      saveSnapshot();
      if (paidWithCoins) state.history.coinsDelta -= spendCoins(COSTS.shuffle);
      hammerMode = false;
      updateHammerUI();
      shuffleBoardTiles();
      ensurePlayableBoard();
      syncBoardMaxTile();
      spawnShockwave(centerX, centerY, '#34d399', canvasW * 0.45);
      window.HexaAudio.playMerge(3);
      updateHUD();
      saveState();
    };
    if (state.coins >= COSTS.shuffle) {
      apply(true);
    } else {
      triggerRewarded(() => apply(false));
    }
  }

  function reviveAfterGameOver() {
    triggerRewarded(() => {
      hideModal('modal-gameover');
      // Undo must never return the board to its Game Over state
      state.history = null;
      const minV = Math.min(...Object.values(state.tiles).map((t) => t.val));
      Object.values(state.tiles).forEach((t) => {
        t.frozen = false;
        if (t.val === minV) t.val = minV * 2;
      });
      // Actually shuffle board to match modal description
      shuffleBoardTiles();
      ensurePlayableBoard();
      syncBoardMaxTile();
      checkTierRetirement();
      spawnShockwave(centerX, centerY, '#fbbf24', canvasW * 0.48);
      window.HexaAudio.playMerge(5);
      updateHUD();
      saveState();
    });
  }

  function spawnGemShards(x, y, color, count) {
    if (reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const speed = 1.8 + Math.random() * 4.4;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 4.5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.25,
        color,
        alpha: 1,
        decay: 0.022 + Math.random() * 0.02
      });
    }
  }

  function spawnShockwave(x, y, color, maxR) {
    if (reducedMotion) return;
    shockwaves.push({ x, y, r: hexRadius * 0.4, maxR, color, alpha: 0.85 });
  }

  function spawnFloatingText(x, y, text, color) {
    floatingTexts.push({ x, y, text, color, alpha: 1, vy: -1.15, scale: 0.85 });
  }

  function getPointerCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? canvasW / rect.width : 1;
    const scaleY = rect.height > 0 ? canvasH / rect.height : 1;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function hitTestHex(px, py) {
    let bestTile = null;
    let bestDist = hexRadius * 0.88;
    for (const key in state.tiles) {
      const tile = state.tiles[key];
      const p = hexToPixel(tile.q, tile.r);
      const d = Math.hypot(px - p.x, py - p.y);
      if (d < bestDist) {
        bestDist = d;
        bestTile = tile;
      }
    }
    return bestTile;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (activePointerId !== null) return; // Ignore secondary multi-touch fingers
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    pointerPos = getPointerCanvasPos(e);
    const tile = hitTestHex(pointerPos.x, pointerPos.y);
    if (!tile) return;
    if (hammerMode) {
      applyHammerOn(tile);
      return;
    }
    if (tile.frozen) {
      showHint(I18N[currentLang].hintFrozen);
      return;
    }
    activePointerId = e.pointerId;
    isDragging = true;
    chain = [tile.key];
    window.HexaAudio.playNote(0);
    updateChainBadge();
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging || e.pointerId !== activePointerId) return;
    e.preventDefault();
    pointerPos = getPointerCanvasPos(e);
    const tile = hitTestHex(pointerPos.x, pointerPos.y);
    if (!tile) return;
    if (chain.length >= 2 && tile.key === chain[chain.length - 2]) {
      chain.pop();
      window.HexaAudio.playNote(Math.max(0, chain.length - 1));
      updateChainBadge();
      return;
    }
    if (canAddToChain(tile)) {
      chain.push(tile.key);
      window.HexaAudio.playNote(chain.length - 1);
      updateChainBadge();
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!isDragging || e.pointerId !== activePointerId) return;
    isDragging = false;
    activePointerId = null;
    executeChain();
  });

  window.addEventListener('pointercancel', (e) => {
    if (!isDragging || e.pointerId !== activePointerId) return;
    // Cancel active swipe cleanly on OS interruption without merging
    isDragging = false;
    activePointerId = null;
    chain = [];
    updateChainBadge();
  });

  function drawRoundedHex(x, y, radius, cornerRatio = 0.22, rotationDeg = -30) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 180) * (60 * i + rotationDeg);
      pts.push({ x: x + radius * Math.cos(ang), y: y + radius * Math.sin(ang) });
    }
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const prev = pts[(i + 5) % 6];
      const curr = pts[i];
      const next = pts[(i + 1) % 6];
      const sx = curr.x + (prev.x - curr.x) * cornerRatio;
      const sy = curr.y + (prev.y - curr.y) * cornerRatio;
      const ex = curr.x + (next.x - curr.x) * cornerRatio;
      const ey = curr.y + (next.y - curr.y) * cornerRatio;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
      ctx.quadraticCurveTo(curr.x, curr.y, ex, ey);
    }
    ctx.closePath();
  }

  function cacheThemeColors() {
    const style = getComputedStyle(document.getElementById('game-stage'));
    themeColors = {
      rim1: style.getPropertyValue('--board-rim-1').trim() || '#2b4759',
      rim2: style.getPropertyValue('--board-rim-2').trim() || '#12212c',
      well: style.getPropertyValue('--board-well').trim() || '#09131a',
      sockFill: style.getPropertyValue('--socket-fill').trim() || '#10202b',
      sockStroke: style.getPropertyValue('--socket-stroke').trim() || 'rgba(148,210,224,0.12)'
    };
  }

  function render(time) {
    if (document.hidden) {
      rafId = null;
      return;
    }

    const dt = lastFrameTime ? Math.min(2.5, Math.max(0.25, (time - lastFrameTime) / 16.667)) : 1;
    lastFrameTime = time;

    ctx.clearRect(0, 0, canvasW, canvasH);

    if (state.displayScore < state.score) {
      const diff = state.score - state.displayScore;
      const step = reducedMotion ? diff : Math.max(1, Math.ceil(diff * Math.min(1, 0.18 * dt)));
      state.displayScore = Math.min(state.score, state.displayScore + step);
      document.getElementById('val-score').textContent = formatNum(state.displayScore);
    }

    const { rim1, rim2, well, sockFill, sockStroke } = themeColors;

    ctx.save();
    if (!reducedMotion && screenShake > 0.2) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
      screenShake *= Math.pow(0.84, dt);
    } else {
      screenShake = 0;
    }

    const frameR = canvasW * 0.495;
    drawRoundedHex(centerX, centerY + 4, frameR, 0.14, 0);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fill();

    drawRoundedHex(centerX, centerY, frameR, 0.14, 0);
    const rimGrad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
    rimGrad.addColorStop(0, rim1);
    rimGrad.addColorStop(1, rim2);
    ctx.fillStyle = rimGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawRoundedHex(centerX, centerY, frameR * 0.948, 0.14, 0);
    ctx.fillStyle = well;
    ctx.fill();

    for (const { q, r } of HEX_COORDS) {
      const p = hexToPixel(q, r);
      drawRoundedHex(p.x, p.y + 1, hexRadius * 0.93, 0.22);
      ctx.fillStyle = sockFill;
      ctx.fill();
      ctx.strokeStyle = sockStroke;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    const pulse = 0.5 + 0.5 * Math.sin(time * 0.006);
    const validNextKeys = new Set();
    if (isDragging && chain.length > 0) {
      for (const k in state.tiles) {
        if (canAddToChain(state.tiles[k])) validNextKeys.add(k);
      }
    }

    const lerpRate = reducedMotion ? 1 : 1 - Math.pow(1 - 0.24, dt);

    for (const key in state.tiles) {
      const tile = state.tiles[key];
      const p = hexToPixel(tile.q, tile.r);
      const isSelected = chain.includes(key);
      const isCandidate = validNextKeys.has(key);

      tile.scale += ((isSelected ? 1.08 : 1.0) - tile.scale) * lerpRate;
      const r = hexRadius * 0.88 * tile.scale;
      const gStyle = getGemStyle(tile.val);
      const py = p.y + (isSelected ? -2.5 : 0);

      drawRoundedHex(p.x, py + 6.5, r * 0.98, 0.22);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fill();

      drawRoundedHex(p.x, py + 4.4, r, 0.22);
      ctx.fillStyle = gStyle.edge;
      ctx.fill();

      drawRoundedHex(p.x, py, r, 0.22);
      const bodyGrad = ctx.createLinearGradient(p.x - r * 0.5, py - r, p.x + r * 0.5, py + r);
      bodyGrad.addColorStop(0, gStyle.hi);
      bodyGrad.addColorStop(0.45, gStyle.mid);
      bodyGrad.addColorStop(1, gStyle.lo);
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      ctx.save();
      drawRoundedHex(p.x, py, r * 0.95, 0.22);
      ctx.clip();
      const glossGrad = ctx.createRadialGradient(p.x - r * 0.25, py - r * 0.58, r * 0.05, p.x, py - r * 0.35, r * 0.95);
      glossGrad.addColorStop(0, 'rgba(255,255,255,0.48)');
      glossGrad.addColorStop(0.55, 'rgba(255,255,255,0.10)');
      glossGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glossGrad;
      ctx.fillRect(p.x - r, py - r, r * 2, r * 1.15);

      if (tile.val >= 64) {
        drawRoundedHex(p.x, py, r * 0.68, 0.18);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      if (!reducedMotion && tile.val >= 128) {
        const sweep = ((time * 0.07 + tile.q * 40) % 240) - 120;
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = r * 0.26;
        ctx.beginPath();
        ctx.moveTo(p.x + sweep - r, py - r);
        ctx.lineTo(p.x + sweep + r * 0.4, py + r);
        ctx.stroke();
      }
      ctx.restore();

      drawRoundedHex(p.x, py, r * 0.97, 0.22);
      if (isSelected) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (hammerMode) {
        ctx.strokeStyle = `rgba(248,113,113,${0.55 + pulse * 0.45})`;
        ctx.lineWidth = 2.6;
        ctx.stroke();
      } else if (isCandidate) {
        ctx.strokeStyle = `rgba(255,255,255,${0.42 + pulse * 0.48})`;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      } else {
        ctx.strokeStyle = gStyle.rim;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      if (tile.frozen) {
        ctx.save();
        drawRoundedHex(p.x, py, r, 0.22);
        ctx.clip();
        const iceGrad = ctx.createLinearGradient(p.x - r, py - r, p.x + r, py + r);
        iceGrad.addColorStop(0, 'rgba(224,242,254,0.72)');
        iceGrad.addColorStop(0.5, 'rgba(125,211,252,0.44)');
        iceGrad.addColorStop(1, 'rgba(186,230,253,0.68)');
        ctx.fillStyle = iceGrad;
        ctx.fillRect(p.x - r, py - r, r * 2, r * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.x - r * 0.6, py - r * 0.9);
        ctx.lineTo(p.x - r * 0.1, py + r * 0.9);
        ctx.moveTo(p.x + r * 0.25, py - r * 0.9);
        ctx.lineTo(p.x + r * 0.65, py + r * 0.5);
        ctx.stroke();
        ctx.restore();
        drawRoundedHex(p.x, py, r * 0.98, 0.22);
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      const label = formatValue(tile.val);
      const fontSize = label.length >= 4 ? r * 0.54 : label.length === 3 ? r * 0.65 : r * 0.8;
      ctx.font = `900 ${Math.round(fontSize)}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillText(label, p.x, py + 2.4);
      ctx.fillStyle = gStyle.text;
      ctx.fillText(label, p.x, py + 0.5);

      if (tile.frozen) {
        const sx = p.x + r * 0.42;
        const sy = py - r * 0.42;
        const sr = r * 0.22;
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        for (let a = 0; a < 3; a++) {
          const ang = (Math.PI / 3) * a;
          ctx.beginPath();
          ctx.moveTo(sx - Math.cos(ang) * sr, sy - Math.sin(ang) * sr);
          ctx.lineTo(sx + Math.cos(ang) * sr, sy + Math.sin(ang) * sr);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    if (chain.length > 0) {
      const resultVal = chain.length >= 2 ? computeChainResult(chain) : state.tiles[chain[0]].val;
      const beamStyle = getGemStyle(resultVal);
      const pts = chain.map((k) => {
        const t = state.tiles[k];
        const p = hexToPixel(t.q, t.r);
        return { x: p.x, y: p.y - 2.5 };
      });
      if (isDragging) pts.push(pointerPos);

      if (pts.length >= 2) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const trace = () => {
          ctx.beginPath();
          pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        };
        trace();
        ctx.strokeStyle = beamStyle.hi;
        ctx.globalAlpha = 0.32;
        ctx.lineWidth = hexRadius * 0.42;
        ctx.stroke();
        trace();
        ctx.strokeStyle = beamStyle.mid;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = hexRadius * 0.19;
        ctx.stroke();
        trace();
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.92;
        ctx.lineWidth = hexRadius * 0.08;
        ctx.stroke();
        pts.slice(0, chain.length).forEach((pt) => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, hexRadius * 0.15, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
        });
        ctx.restore();
      }
    }

    const shockLerp = 1 - Math.pow(1 - 0.18, dt);
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * shockLerp;
      sw.alpha -= 0.042 * dt;
      if (sw.alpha <= 0) { shockwaves.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = sw.alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const dragPow = Math.pow(0.94, dt);
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= dragPow;
      pt.vy *= dragPow;
      pt.rot += pt.vrot * dt;
      pt.alpha -= pt.decay * dt;
      if (pt.alpha <= 0) { particles.splice(i, 1); continue; }
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.globalAlpha = pt.alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(0, -pt.size);
      ctx.lineTo(pt.size * 0.72, 0);
      ctx.lineTo(0, pt.size);
      ctx.lineTo(-pt.size * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.alpha -= 0.019 * dt;
      ft.scale += (1.05 - ft.scale) * lerpRate;
      if (ft.alpha <= 0) { floatingTexts.splice(i, 1); continue; }
      ctx.save();
      ctx.translate(ft.x, ft.y);
      ctx.scale(ft.scale, ft.scale);
      ctx.globalAlpha = ft.alpha;
      ctx.font = '900 17px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillText(ft.text, 0, 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();
    rafId = requestAnimationFrame(render);
  }

  function startRenderLoop() {
    if (rafId !== null || document.hidden) return;
    lastFrameTime = 0;
    rafId = requestAnimationFrame(render);
  }

  function stopRenderLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopRenderLoop();
    else startRenderLoop();
  });

  function setBoosterPrice(id, cost, t, hasFreeToken = false) {
    const el = document.getElementById(id);
    el.classList.remove('is-ad', 'is-token', 'is-locked');
    if (hasFreeToken) {
      el.textContent = t.tokenReady;
      el.classList.add('is-token');
    } else if (state.coins >= cost) {
      el.textContent = `✦ ${cost}`;
    } else if (isEltnaMode()) {
      el.textContent = `✦ ${cost}`;
      el.classList.add('is-locked');
    } else {
      el.textContent = t.adFree;
      el.classList.add('is-ad');
    }
  }

  function computeMilestoneProgress() {
    const nextGem = state.maxTile * 2;
    const vals = Object.values(state.tiles).map((t) => t.val).sort((a, b) => b - a);
    const topTwoSum = (vals[0] || 0) + (vals[1] || 0);
    return Math.min(96, Math.max(10, Math.round((topTwoSum / nextGem) * 100)));
  }

  function updateHUD() {
    const t = I18N[currentLang];
    document.getElementById('val-best').textContent = formatNum(state.best);
    document.getElementById('val-coins').textContent = formatNum(state.coins);
    if (state.displayScore >= state.score) {
      document.getElementById('val-score').textContent = formatNum(state.score);
    }

    const curGem = state.maxTile;
    const nextGem = curGem * 2;
    const curEl = document.getElementById('gem-cur');
    const nextEl = document.getElementById('gem-next');
    curEl.textContent = formatValue(curGem);
    curEl.style.background = getGemStyle(curGem).mid;
    nextEl.textContent = formatValue(nextGem);
    nextEl.style.background = getGemStyle(nextGem).mid;

    document.getElementById('milestone-fill').style.width = `${computeMilestoneProgress()}%`;

    setBoosterPrice('cost-undo', COSTS.undo, t, false);
    setBoosterPrice('cost-hammer', COSTS.hammer, t, state.freeHammerReady);
    setBoosterPrice('cost-shuffle', COSTS.shuffle, t, false);
    syncEltnaSubmitButton();
  }

  function updateChainBadge() {
    const badge = document.getElementById('chain-badge');
    const hint = document.getElementById('status-hint');
    if (chain.length >= 2) {
      const res = computeChainResult(chain);
      const st = getGemStyle(res);
      badge.classList.remove('hidden');
      hint.classList.add('hidden');
      badge.style.background = `linear-gradient(135deg, ${st.mid}, ${st.lo})`;
      document.getElementById('chain-count').textContent = `×${chain.length}`;
      document.getElementById('chain-result').textContent = formatValue(res);
    } else {
      badge.classList.add('hidden');
      hint.classList.remove('hidden');
    }
  }

  function updateHammerUI() {
    const btn = document.getElementById('btn-hammer');
    const banner = document.getElementById('hammer-banner');
    btn.classList.toggle('active-hammer', hammerMode);
    banner.classList.toggle('hidden', !hammerMode);
    if (hammerMode) banner.textContent = I18N[currentLang].hintHammer;
  }

  function syncSoundIcon() {
    const on = window.HexaAudio.isEnabled();
    document.getElementById('icon-sound-on').classList.toggle('hidden', !on);
    document.getElementById('icon-sound-off').classList.toggle('hidden', on);
  }

  let hintTimer = null;
  function showHint(msg) {
    const el = document.getElementById('status-hint');
    el.textContent = msg;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      el.textContent = I18N[currentLang].hintDefault;
    }, 3400);
  }

  let lastFocusedEl = null;
  function openGameOver() {
    const eltna = isEltnaMode();
    lastFocusedEl = document.activeElement;
    document.getElementById('go-score-val').textContent = formatNum(state.score);
    document.getElementById('go-max-val').textContent = formatValue(state.maxTile);
    document.getElementById('go-desc').textContent = eltna ? I18N[currentLang].goDescEltna : I18N[currentLang].goDesc;
    const reviveBtn = document.getElementById('btn-revive-ad');
    reviveBtn.classList.toggle('hidden', eltna);
    const modal = document.getElementById('modal-gameover');
    modal.classList.remove('hidden');
    (eltna ? document.getElementById('btn-play-again') : reviveBtn).focus();
    if (eltna) submitEltnaScore(false);
  }

  function hideModal(id) {
    const modal = document.getElementById(id);
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  // Matches --stage-bg-1 of each theme in style.css
  const THEME_BAR_COLORS = { royal: '#12232e', desert: '#2d1e18', ivory: '#f5f0e4' };

  function syncNativeStatusBar(themeName) {
    const color = THEME_BAR_COLORS[themeName] || THEME_BAR_COLORS.royal;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', color);
    try {
      const StatusBar = window.Capacitor?.Plugins?.StatusBar;
      if (!StatusBar) return;
      // LIGHT = dark icons (for the light ivory theme), DARK = light icons
      if (typeof StatusBar.setStyle === 'function') {
        Promise.resolve(StatusBar.setStyle({ style: themeName === 'ivory' ? 'LIGHT' : 'DARK' })).catch(() => {});
      }
      // Android only; iOS has no status bar background API
      if (window.Capacitor.getPlatform?.() === 'android' && typeof StatusBar.setBackgroundColor === 'function') {
        Promise.resolve(StatusBar.setBackgroundColor({ color })).catch(() => {});
      }
    } catch (_) {}
  }

  function applyTheme(idx, persist = true) {
    currentThemeIdx = ((idx % THEMES.length) + THEMES.length) % THEMES.length;
    const themeName = THEMES[currentThemeIdx];
    document.getElementById('game-stage').setAttribute('data-theme', themeName);
    cacheThemeColors();
    syncNativeStatusBar(themeName);
    if (persist) saveState();
  }

  function applyLanguage(lang) {
    currentLang = lang === 'ar' ? 'ar' : 'en';
    const t = I18N[currentLang];
    document.documentElement.dir = t.dir;
    document.documentElement.lang = currentLang;
    document.title = t.docTitle;

    document.getElementById('btn-lang').textContent = t.langBtn;
    document.getElementById('lbl-play-badge').textContent = t.playBadge;
    document.getElementById('lbl-score').textContent = t.score;
    document.getElementById('lbl-best').textContent = t.best;
    document.getElementById('status-hint').textContent = t.hintDefault;
    document.getElementById('lbl-undo').textContent = t.undo;
    document.getElementById('lbl-hammer').textContent = t.hammer;
    document.getElementById('lbl-shuffle').textContent = t.shuffle;
    document.getElementById('lbl-free-coins').textContent = t.freeCoins;
    document.getElementById('lbl-banner').textContent = t.banner;
    document.getElementById('go-title').textContent = t.goTitle;
    document.getElementById('go-desc').textContent = isEltnaMode() ? t.goDescEltna : t.goDesc;
    document.getElementById('go-score-lbl').textContent = t.goScore;
    document.getElementById('go-max-lbl').textContent = t.goMax;
    document.getElementById('lbl-revive').textContent = t.revive;
    document.getElementById('btn-play-again').textContent = t.playAgain;
    document.getElementById('ad-sim-title').textContent = t.adTitle;
    document.getElementById('ad-sim-sub').textContent = t.adSub;

    // Translate all accessible titles & aria-labels
    const setMeta = (id, text) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.setAttribute('aria-label', text);
      if (el.hasAttribute('title')) el.setAttribute('title', text);
    };
    setMeta('btn-coin-quick', t.aria.coinQuick);
    setMeta('btn-privacy', t.aria.privacy);
    setMeta('btn-theme', t.aria.theme);
    setMeta('btn-lang', t.aria.lang);
    setMeta('btn-sound', t.aria.sound);
    setMeta('btn-restart', t.aria.restart);
    setMeta('board-canvas', t.aria.board);
    setMeta('btn-undo', t.aria.undo);
    setMeta('btn-hammer', t.aria.hammer);
    setMeta('btn-shuffle', t.aria.shuffle);
    setMeta('btn-free-coins', t.aria.freeCoins);

    updateHUD();
    updateHammerUI();
  }

  function saveState() {
    if (isEltnaMode()) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        tiles: state.tiles,
        score: state.score,
        best: state.best,
        coins: state.coins,
        freeHammerReady: state.freeHammerReady,
        moves: state.moves,
        minSpawnPower: state.minSpawnPower,
        maxTile: state.maxTile,
        roundsPlayed: state.roundsPlayed,
        lastInterstitialTime: state.lastInterstitialTime,
        themeIdx: currentThemeIdx,
        lang: currentLang
      }));
    } catch (_) {}
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved || typeof saved !== 'object' || !saved.tiles || typeof saved.tiles !== 'object') {
        return false;
      }

      // Strict board integrity validation against corrupted localStorage
      const validatedTiles = {};
      for (const { q, r, key } of HEX_COORDS) {
        const raw = saved.tiles[key];
        if (!raw || typeof raw !== 'object' || !isPowerOfTwo(raw.val)) {
          return false;
        }
        validatedTiles[key] = {
          q,
          r,
          key,
          val: raw.val,
          frozen: Boolean(raw.frozen),
          scale: 1
        };
      }

      const validNum = (n, min = 0) => typeof n === 'number' && Number.isFinite(n) && n >= min;
      if (!validNum(saved.score) || !validNum(saved.best) || !validNum(saved.coins)) {
        return false;
      }

      // Restore language BEFORE applying theme (and never persist during hydration)
      if (saved.lang === 'ar' || saved.lang === 'en') {
        currentLang = saved.lang;
      }

      state.tiles = validatedTiles;
      state.score = Math.floor(saved.score);
      state.displayScore = state.score;
      state.best = Math.max(state.score, Math.floor(saved.best));
      state.coins = Math.floor(saved.coins);
      state.freeHammerReady = Boolean(saved.freeHammerReady);
      state.moves = validNum(saved.moves) ? Math.floor(saved.moves) : 0;
      state.minSpawnPower = validNum(saved.minSpawnPower, 1) && saved.minSpawnPower <= 20
        ? Math.floor(saved.minSpawnPower)
        : 1;
      state.maxTile = isPowerOfTwo(saved.maxTile) ? saved.maxTile : 8;
      state.roundsPlayed = validNum(saved.roundsPlayed, 1) ? Math.floor(saved.roundsPlayed) : 1;
      state.lastInterstitialTime = validNum(saved.lastInterstitialTime) ? saved.lastInterstitialTime : 0;
      state.history = null;

      syncBoardMaxTile();

      if (typeof saved.themeIdx === 'number' && Number.isInteger(saved.themeIdx)) {
        applyTheme(saved.themeIdx, false);
      } else {
        cacheThemeColors();
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  // Keyboard Accessibility: Escape & Tab focus trapping inside modals
  document.addEventListener('keydown', (e) => {
    const goModal = document.getElementById('modal-gameover');
    if (goModal && !goModal.classList.contains('hidden')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        hideModal('modal-gameover');
        return;
      }
      if (e.key === 'Tab') {
        const focusables = goModal.querySelectorAll('button:not(:disabled)');
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    } else if (e.key === 'Escape' && hammerMode) {
      hammerMode = false;
      updateHammerUI();
    }
  });

  // Android Hardware Back Button via @capacitor/app
  function setupAndroidBackButton() {
    const AppPlugin = window.Capacitor?.Plugins?.App;
    if (!AppPlugin || typeof AppPlugin.addListener !== 'function') return;
    AppPlugin.addListener('backButton', () => {
      if (window.HexaAds.isShowing()) return;
      const goModal = document.getElementById('modal-gameover');
      if (goModal && !goModal.classList.contains('hidden')) {
        hideModal('modal-gameover');
        return;
      }
      if (hammerMode) {
        hammerMode = false;
        updateHammerUI();
        return;
      }
      if (typeof AppPlugin.minimizeApp === 'function') {
        AppPlugin.minimizeApp().catch(() => AppPlugin.exitApp?.());
      } else {
        AppPlugin.exitApp?.();
      }
    });
  }

  const grantFreeCoins = () => {
    if (isEltnaMode()) return;
    triggerRewarded(() => {
      state.coins += 60;
      window.HexaAudio.playMerge(4);
      spawnFloatingText(centerX, centerY, '+60 ✦', '#fcd34d');
      updateHUD();
      saveState();
    });
  };

  function setupEltnaUI() {
    if (!isEltnaMode()) return;
    document.getElementById('game-stage').classList.add('eltna-mode');
    document.getElementById('eltna-banner').classList.remove('hidden');
    document.getElementById('btn-free-coins').classList.add('hidden');
    document.getElementById('banner-slot').classList.add('hidden');
    const coinQuick = document.getElementById('btn-coin-quick');
    coinQuick.disabled = true;
    coinQuick.removeAttribute('title');
    syncEltnaSubmitButton();
  }

  function loadPreferencesOnly() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved || typeof saved !== 'object') return;
      if (saved.lang === 'ar' || saved.lang === 'en') currentLang = saved.lang;
      if (typeof saved.themeIdx === 'number' && Number.isInteger(saved.themeIdx)) {
        applyTheme(saved.themeIdx, false);
      }
    } catch (_) {}
  }

  document.getElementById('btn-eltna-submit').addEventListener('click', () => submitEltnaScore(true));
  document.getElementById('btn-undo').addEventListener('click', useUndo);
  document.getElementById('btn-hammer').addEventListener('click', toggleHammer);
  document.getElementById('btn-shuffle').addEventListener('click', useShuffle);
  document.getElementById('btn-free-coins').addEventListener('click', grantFreeCoins);
  document.getElementById('btn-coin-quick').addEventListener('click', grantFreeCoins);
  document.getElementById('btn-revive-ad').addEventListener('click', reviveAfterGameOver);
  document.getElementById('btn-play-again').addEventListener('click', () => {
    hideModal('modal-gameover');
    maybeShowInterstitial(() => initNewGame(!isEltnaMode()));
  });
  document.getElementById('btn-restart').addEventListener('click', () => {
    maybeShowInterstitial(() => initNewGame(!isEltnaMode()));
  });
  document.getElementById('btn-sound').addEventListener('click', () => {
    window.HexaAudio.toggle();
    syncSoundIcon();
  });
  document.getElementById('btn-theme').addEventListener('click', () => {
    applyTheme(currentThemeIdx + 1, true);
    showHint(I18N[currentLang].hintTheme(I18N[currentLang].themes[THEMES[currentThemeIdx]]));
  });
  document.getElementById('btn-lang').addEventListener('click', () => {
    applyLanguage(currentLang === 'en' ? 'ar' : 'en');
    saveState();
  });
  document.getElementById('btn-privacy').addEventListener('click', () => {
    window.HexaAds.openPrivacyOptions();
  });
  window.addEventListener('resize', resizeCanvas);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', resizeCanvas);
  }

  // Boot
  setupEltnaUI();
  resizeCanvas();
  cacheThemeColors();
  syncSoundIcon();
  if (isEltnaMode()) {
    loadPreferencesOnly();
    initNewGame(false);
  } else if (!loadState()) {
    initNewGame(false);
  } else {
    updateHUD();
    checkGameOverAfterChange();
  }
  applyLanguage(currentLang);
  setupAndroidBackButton();
  window.HexaAds.init({
    onPrivacyRequirementChange: (required) => {
      document.getElementById('btn-privacy').classList.toggle('hidden', !required);
    },
    onBannerResize: () => resizeCanvas()
  });
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(resizeCanvas);
  }
  startRenderLoop();
})();
