/**
 * Hexa Chain — AAA 3D Gemstone Canvas Engine (Mobile + Capacitor AdMob/Haptics)
 */
(() => {
  const I18N = {
    ar: {
      dir: 'rtl',
      langBtn: 'EN',
      score: 'النقاط',
      best: 'القياسي',
      hintDefault: 'اسحب لربط الجواهر المتشابهة والتصاعد بها (2→2→4→8)',
      hintHammer: 'اضغط على أي جوهرة لتكسيرها الآن',
      hintFrozen: 'ادمج جواهر بجانب الخلية المتجمدة لكسر الجليد (+5✦)',
      hintRetired: (v) => `ترقية رائعة! تم تنظيف كل جواهر ${v} تلقائياً ✨`,
      hintTheme: (name) => `الثيم الحالي: ${name}`,
      undo: 'تراجع',
      hammer: 'مطرقة',
      shuffle: 'خلط',
      adFree: '▶ مجاناً',
      freeCoins: 'عملات مجانية بإعلان مكافأة',
      banner: 'مساحة البانر الذكي (320×50) — آمنة ومعزولة',
      goTitle: 'انتهت الحركات!',
      goDesc: 'شاهد إعلاناً قصيراً لخلط اللوحة ومسح أصغر الجواهر ومواصلة نفس الرقم القياسي!',
      goScore: 'نقاط الجولة',
      goMax: 'أعلى جوهرة',
      revive: 'استمر بالمجان (إعلان مكافأة)',
      playAgain: 'جولة جديدة',
      adTitle: 'معاينة إعلان Google AdMob',
      adSub: 'على Android و iOS عبر Capacitor يظهر هنا إعلان AdMob الحقيقي تلقائياً.',
      adWait: 'انتظر انتهاء الإعلان...',
      adClaim: 'استلام المكافأة والمتابعة ✓',
      adClose: 'إغلاق الإعلان ✓',
      statsTitle: 'محاكي عائد AdMob',
      statsNote: 'تتبع حي لنقاط الإعلانات في جلستك الحالية:',
      statsEst: 'تقدير 10,000 لاعب يومياً:',
      noUndo: 'لا توجد حركة سابقة للتراجع عنها',
      comboText: (n) => (n >= 6 ? 'أسطوري! ★' : n >= 4 ? 'مذهل! ⚡' : 'رائع! ✦'),
      themes: { royal: 'الجوهرة الملكية', desert: 'رمال الذهب', ivory: 'العاج الفاخر' }
    },
    en: {
      dir: 'ltr',
      langBtn: 'عربي',
      score: 'SCORE',
      best: 'BEST',
      hintDefault: 'Swipe to chain matching gems & level up (2→2→4→8)',
      hintHammer: 'Tap any gem on the board to shatter it',
      hintFrozen: 'Merge next to a frosted gem to break the ice (+5✦)',
      hintRetired: (v) => `Milestone! All ${v} gems upgraded & cleared ✨`,
      hintTheme: (name) => `Theme: ${name}`,
      undo: 'Undo',
      hammer: 'Hammer',
      shuffle: 'Shuffle',
      adFree: '▶ FREE',
      freeCoins: 'Free Coins via Rewarded Ad',
      banner: 'Adaptive AdMob Banner (320×50) — Safe Zone',
      goTitle: 'Out of Moves!',
      goDesc: 'Watch a short ad to shuffle the board, clear lowest gems, and keep your streak!',
      goScore: 'Round Score',
      goMax: 'Top Gem',
      revive: 'Revive Free (Rewarded Ad)',
      playAgain: 'New Round',
      adTitle: 'Google AdMob Preview',
      adSub: 'On Android & iOS via Capacitor, this launches native AdMob automatically.',
      adWait: 'Please wait...',
      adClaim: 'Claim Reward & Continue ✓',
      adClose: 'Close Ad ✓',
      statsTitle: 'AdMob Revenue Simulator',
      statsNote: 'Live tracking of ad placements triggered in this session:',
      statsEst: 'Est. at 10K daily players:',
      noUndo: 'No previous move to undo yet',
      comboText: (n) => (n >= 6 ? 'LEGENDARY! ★' : n >= 4 ? 'AWESOME! ⚡' : 'SWEET! ✦'),
      themes: { royal: 'Royal Obsidian', desert: 'Desert Gold', ivory: 'Ivory Ceramic' }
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
  let currentThemeIdx = 0;
  let currentLang = 'en';

  function getGemStyle(val) {
    if (GEM_STYLES[val]) return GEM_STYLES[val];
    const keys = Object.keys(GEM_STYLES).map(Number);
    return GEM_STYLES[keys[Math.floor(Math.log2(val)) % keys.length]];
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

  const COSTS = { undo: 25, hammer: 40, shuffle: 50 };
  const STORAGE_KEY = 'hexa_chain_mobile_v2';

  let state = {
    tiles: {},
    score: 0,
    displayScore: 0,
    best: 0,
    coins: 80,
    moves: 0,
    minSpawnPower: 1,
    maxTile: 8,
    roundsPlayed: 0,
    lastInterstitialTime: 0,
    adStats: { rewarded: 0, interstitial: 0 },
    history: null
  };

  let chain = [];
  let isDragging = false;
  let pointerPos = { x: 0, y: 0 };
  let hammerMode = false;
  let particles = [];
  let shockwaves = [];
  let floatingTexts = [];
  let screenShake = 0;

  const canvas = document.getElementById('board-canvas');
  const ctx = canvas.getContext('2d');
  let canvasSize = 360;
  let hexRadius = 36;
  let centerX = 180;
  let centerY = 180;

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
    let target = Math.floor(cRect.width);
    if (pRect && pRect.width > 0 && pRect.height > 0) {
      target = Math.floor(Math.min(pRect.width - 4, pRect.height - 4));
    }
    const newSize = Math.max(260, Math.min(680, target || 380));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (newSize === canvasSize && canvas.width === Math.round(newSize * dpr)) return;
    canvasSize = newSize;
    canvas.style.width = `${canvasSize}px`;
    canvas.style.height = `${canvasSize}px`;
    canvas.width = Math.round(canvasSize * dpr);
    canvas.height = Math.round(canvasSize * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    centerX = canvasSize / 2;
    centerY = canvasSize / 2;
    hexRadius = canvasSize / 9.7;
  }

  function randomSpawnValue() {
    const r = Math.random();
    const offset = r < 0.5 ? 0 : r < 0.82 ? 1 : 2;
    return Math.pow(2, state.minSpawnPower + offset);
  }

  function hasAnyValidMove() {
    for (const k of Object.keys(state.tiles)) {
      const a = state.tiles[k];
      if (a.frozen) continue;
      for (const d of AXIAL_DIRS) {
        const b = state.tiles[`${a.q + d.q},${a.r + d.r}`];
        if (b && !b.frozen && b.val === a.val) return true;
      }
    }
    return false;
  }

  function ensurePlayableStart() {
    if (!hasAnyValidMove()) {
      const a = state.tiles['0,0'];
      const b = state.tiles['1,0'];
      if (a && b) b.val = a.val;
    }
  }

  function initNewGame(keepEconomy = true) {
    const prevBest = state.best;
    const prevCoins = keepEconomy ? state.coins : 80;
    const prevRounds = state.roundsPlayed;
    const prevInter = state.lastInterstitialTime;
    const prevStats = { ...state.adStats };

    state = {
      tiles: {},
      score: 0,
      displayScore: 0,
      best: prevBest,
      coins: prevCoins,
      moves: 0,
      minSpawnPower: 1,
      maxTile: 8,
      roundsPlayed: prevRounds + 1,
      lastInterstitialTime: prevInter,
      adStats: prevStats,
      history: null
    };

    HEX_COORDS.forEach(({ q, r, key }, i) => {
      state.tiles[key] = { q, r, key, val: randomSpawnValue(), frozen: false, scale: 0.1 + (i % 5) * 0.05 };
    });

    ensurePlayableStart();
    chain = [];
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
    const minVal = Math.pow(2, state.minSpawnPower);
    if (state.maxTile >= minVal * 128) {
      state.minSpawnPower += 1;
      const newMin = Math.pow(2, state.minSpawnPower);
      Object.values(state.tiles).forEach((t) => {
        if (t.val < newMin) {
          t.val = newMin;
          t.scale = 1.3;
          const p = hexToPixel(t.q, t.r);
          spawnGemShards(p.x, p.y, '#fbbf24', 10);
        }
      });
      showHint(I18N[currentLang].hintRetired(minVal));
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
          nb.scale = 1.25;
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
    state.moves += 1;

    const shouldSpawnFrost = state.moves >= 8 && state.moves % 7 === 0;
    let frostPlaced = false;

    for (let i = 0; i < chain.length - 1; i++) {
      const t = state.tiles[chain[i]];
      const tp = hexToPixel(t.q, t.r);
      spawnGemShards(tp.x, tp.y, getGemStyle(t.val).hi, 8);
      t.val = randomSpawnValue();
      t.scale = 0.15;
      if (shouldSpawnFrost && !frostPlaced && countFrozen() < 2) {
        t.frozen = true;
        frostPlaced = true;
        showHint(I18N[currentLang].hintFrozen);
      } else {
        t.frozen = false;
      }
    }

    lastTile.val = resultVal;
    lastTile.scale = 1.32;

    const resStyle = getGemStyle(resultVal);
    window.HexaAudio.playMerge(chainLen);
    if (thawedCount > 0) window.HexaAudio.playIceShatter();
    spawnGemShards(lastPos.x, lastPos.y, resStyle.hi, Math.min(30, 12 + chainLen * 3));
    spawnShockwave(lastPos.x, lastPos.y, resStyle.hi, hexRadius * (1.7 + chainLen * 0.25));
    spawnFloatingText(lastPos.x, lastPos.y - 12, `+${gainedScore}`, resStyle.hi);

    if (chainLen >= 4) {
      spawnFloatingText(lastPos.x, lastPos.y - 38, I18N[currentLang].comboText(chainLen), '#fcd34d');
      screenShake = Math.min(7, chainLen * 1.1);
    }

    checkTierRetirement();
    chain = [];
    updateChainBadge();
    updateHUD();
    saveState();

    if (!hasAnyValidMove()) {
      setTimeout(() => {
        if (!hasAnyValidMove()) openGameOver();
      }, 440);
    }
  }

  function triggerRewarded(callback) {
    window.HexaAds.showRewarded(I18N[currentLang], () => {
      state.adStats.rewarded += 1;
      updateAdStatsUI();
      saveState();
      callback();
    });
  }

  function maybeShowInterstitial(afterFn) {
    const cooldownPassed = Date.now() - state.lastInterstitialTime >= 180000;
    if (state.roundsPlayed >= 2 && cooldownPassed) {
      window.HexaAds.showInterstitial(I18N[currentLang], () => {
        state.adStats.interstitial += 1;
        state.lastInterstitialTime = Date.now();
        updateAdStatsUI();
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
    const apply = () => {
      state.tiles = state.history.tiles;
      state.score = state.history.score;
      state.displayScore = state.score;
      state.moves = state.history.moves;
      state.minSpawnPower = state.history.minSpawnPower;
      state.maxTile = state.history.maxTile;
      state.history = null;
      window.HexaAudio.playNote(2);
      updateHUD();
      saveState();
    };
    if (state.coins >= COSTS.undo) {
      state.coins -= COSTS.undo;
      apply();
    } else {
      triggerRewarded(apply);
    }
  }

  function toggleHammer() {
    if (hammerMode) {
      hammerMode = false;
      updateHammerUI();
      return;
    }
    if (state.coins >= COSTS.hammer) {
      hammerMode = true;
      updateHammerUI();
    } else {
      triggerRewarded(() => {
        state.coins += COSTS.hammer;
        hammerMode = true;
        updateHUD();
        updateHammerUI();
      });
    }
  }

  function applyHammerOn(tile) {
    saveSnapshot();
    state.coins = Math.max(0, state.coins - COSTS.hammer);
    const p = hexToPixel(tile.q, tile.r);
    spawnGemShards(p.x, p.y, '#fb7185', 22);
    spawnShockwave(p.x, p.y, '#fb7185', hexRadius * 2);
    window.HexaAudio.playSmash();
    screenShake = 6;
    tile.frozen = false;
    tile.val = randomSpawnValue();
    tile.scale = 0.2;
    hammerMode = false;
    updateHammerUI();
    updateHUD();
    saveState();
  }

  function useShuffle() {
    const apply = () => {
      saveSnapshot();
      const keys = Object.keys(state.tiles);
      const vals = keys.map((k) => ({ val: state.tiles[k].val, frozen: state.tiles[k].frozen }));
      for (let i = vals.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [vals[i], vals[j]] = [vals[j], vals[i]];
      }
      keys.forEach((k, idx) => {
        state.tiles[k].val = vals[idx].val;
        state.tiles[k].frozen = vals[idx].frozen;
        state.tiles[k].scale = 0.35;
      });
      ensurePlayableStart();
      spawnShockwave(centerX, centerY, '#34d399', canvasSize * 0.45);
      window.HexaAudio.playMerge(3);
      updateHUD();
      saveState();
    };
    if (state.coins >= COSTS.shuffle) {
      state.coins -= COSTS.shuffle;
      apply();
    } else {
      triggerRewarded(apply);
    }
  }

  function reviveAfterGameOver() {
    triggerRewarded(() => {
      hideModal('modal-gameover');
      const minV = Math.min(...Object.values(state.tiles).map((t) => t.val));
      Object.values(state.tiles).forEach((t) => {
        t.frozen = false;
        if (t.val === minV) t.val = minV * 2;
        t.scale = 0.35;
      });
      ensurePlayableStart();
      spawnShockwave(centerX, centerY, '#fbbf24', canvasSize * 0.48);
      window.HexaAudio.playMerge(5);
      updateHUD();
      saveState();
    });
  }

  function spawnGemShards(x, y, color, count) {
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
    shockwaves.push({ x, y, r: hexRadius * 0.4, maxR, color, alpha: 0.85 });
  }

  function spawnFloatingText(x, y, text, color) {
    floatingTexts.push({ x, y, text, color, alpha: 1, vy: -1.15, scale: 0.8 });
  }

  function getPointerCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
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
    isDragging = true;
    chain = [tile.key];
    window.HexaAudio.playNote(0);
    updateChainBadge();
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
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

  const finishDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    executeChain();
  };
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);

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

  function getStageVar(name) {
    return getComputedStyle(document.getElementById('game-stage')).getPropertyValue(name).trim();
  }

  function render(time) {
    ctx.clearRect(0, 0, canvasSize, canvasSize);

    if (state.displayScore < state.score) {
      const diff = state.score - state.displayScore;
      state.displayScore += Math.max(1, Math.ceil(diff * 0.18));
      document.getElementById('val-score').textContent = state.displayScore.toLocaleString();
    }

    const rim1 = getStageVar('--board-rim-1') || '#2b4759';
    const rim2 = getStageVar('--board-rim-2') || '#12212c';
    const well = getStageVar('--board-well') || '#09131a';
    const sockFill = getStageVar('--socket-fill') || '#10202b';
    const sockStroke = getStageVar('--socket-stroke') || 'rgba(148,210,224,0.12)';

    ctx.save();
    if (screenShake > 0.2) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
      screenShake *= 0.84;
    } else {
      screenShake = 0;
    }

    const frameR = canvasSize * 0.492;
    drawRoundedHex(centerX, centerY + 4, frameR, 0.14, 0);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fill();

    drawRoundedHex(centerX, centerY, frameR, 0.14, 0);
    const rimGrad = ctx.createLinearGradient(0, 0, canvasSize, canvasSize);
    rimGrad.addColorStop(0, rim1);
    rimGrad.addColorStop(1, rim2);
    ctx.fillStyle = rimGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawRoundedHex(centerX, centerY, frameR * 0.945, 0.14, 0);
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

    for (const key in state.tiles) {
      const tile = state.tiles[key];
      const p = hexToPixel(tile.q, tile.r);
      const isSelected = chain.includes(key);
      const isCandidate = validNextKeys.has(key);

      tile.scale += ((isSelected ? 1.08 : 1.0) - tile.scale) * 0.24;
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
      if (tile.val >= 128) {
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

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.18;
      sw.alpha -= 0.042;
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

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx; pt.y += pt.vy;
      pt.vx *= 0.94; pt.vy *= 0.94;
      pt.rot += pt.vrot;
      pt.alpha -= pt.decay;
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
      ft.y += ft.vy;
      ft.alpha -= 0.019;
      ft.scale += (1.05 - ft.scale) * 0.2;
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
    requestAnimationFrame(render);
  }

  function setBoosterPrice(id, cost, t) {
    const el = document.getElementById(id);
    if (state.coins >= cost) {
      el.textContent = `✦ ${cost}`;
      el.classList.remove('is-ad');
    } else {
      el.textContent = t.adFree;
      el.classList.add('is-ad');
    }
  }

  function updateHUD() {
    const t = I18N[currentLang];
    document.getElementById('val-best').textContent = state.best.toLocaleString();
    document.getElementById('val-coins').textContent = state.coins.toLocaleString();
    if (state.displayScore >= state.score) {
      document.getElementById('val-score').textContent = state.score.toLocaleString();
    }

    const curGem = state.maxTile;
    const nextGem = curGem * 2;
    const curEl = document.getElementById('gem-cur');
    const nextEl = document.getElementById('gem-next');
    curEl.textContent = formatValue(curGem);
    curEl.style.background = getGemStyle(curGem).mid;
    nextEl.textContent = formatValue(nextGem);
    nextEl.style.background = getGemStyle(nextGem).mid;

    const progressPct = Math.min(96, Math.max(12, ((state.score % (nextGem * 6)) / (nextGem * 6)) * 100));
    document.getElementById('milestone-fill').style.width = progressPct + '%';

    setBoosterPrice('cost-undo', COSTS.undo, t);
    setBoosterPrice('cost-hammer', COSTS.hammer, t);
    setBoosterPrice('cost-shuffle', COSTS.shuffle, t);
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

  let hintTimer = null;
  function showHint(msg) {
    const el = document.getElementById('status-hint');
    el.textContent = msg;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      el.textContent = I18N[currentLang].hintDefault;
    }, 3400);
  }

  function openGameOver() {
    document.getElementById('go-score-val').textContent = state.score.toLocaleString();
    document.getElementById('go-max-val').textContent = formatValue(state.maxTile);
    document.getElementById('modal-gameover').classList.remove('hidden');
  }

  function hideModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  function updateAdStatsUI() {
    document.getElementById('stat-rewarded').textContent = state.adStats.rewarded;
    document.getElementById('stat-inter').textContent = state.adStats.interstitial;
  }

  function applyTheme(idx) {
    currentThemeIdx = idx % THEMES.length;
    document.getElementById('game-stage').setAttribute('data-theme', THEMES[currentThemeIdx]);
    saveState();
  }

  function applyLanguage(lang) {
    currentLang = lang;
    const t = I18N[lang];
    document.documentElement.dir = t.dir;
    document.documentElement.lang = lang;
    document.getElementById('btn-lang').textContent = t.langBtn;
    document.getElementById('lbl-score').textContent = t.score;
    document.getElementById('lbl-best').textContent = t.best;
    document.getElementById('status-hint').textContent = t.hintDefault;
    document.getElementById('lbl-undo').textContent = t.undo;
    document.getElementById('lbl-hammer').textContent = t.hammer;
    document.getElementById('lbl-shuffle').textContent = t.shuffle;
    document.getElementById('lbl-free-coins').textContent = t.freeCoins;
    document.getElementById('lbl-banner').textContent = t.banner;
    document.getElementById('go-title').textContent = t.goTitle;
    document.getElementById('go-desc').textContent = t.goDesc;
    document.getElementById('go-score-lbl').textContent = t.goScore;
    document.getElementById('go-max-lbl').textContent = t.goMax;
    document.getElementById('lbl-revive').textContent = t.revive;
    document.getElementById('btn-play-again').textContent = t.playAgain;
    document.getElementById('ad-sim-title').textContent = t.adTitle;
    document.getElementById('ad-sim-sub').textContent = t.adSub;
    document.getElementById('stats-title').textContent = t.statsTitle;
    document.getElementById('stats-note').textContent = t.statsNote;
    document.getElementById('stats-est-lbl').textContent = t.statsEst;
    updateHUD();
    updateHammerUI();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        tiles: state.tiles,
        score: state.score,
        best: state.best,
        coins: state.coins,
        moves: state.moves,
        minSpawnPower: state.minSpawnPower,
        maxTile: state.maxTile,
        roundsPlayed: state.roundsPlayed,
        adStats: state.adStats,
        themeIdx: currentThemeIdx,
        lang: currentLang
      }));
    } catch (_) {}
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved || !saved.tiles || Object.keys(saved.tiles).length !== HEX_COORDS.length) return false;
      state.tiles = saved.tiles;
      state.score = saved.score || 0;
      state.displayScore = state.score;
      state.best = saved.best || 0;
      state.coins = typeof saved.coins === 'number' ? saved.coins : 80;
      state.moves = saved.moves || 0;
      state.minSpawnPower = saved.minSpawnPower || 1;
      state.maxTile = saved.maxTile || 8;
      state.roundsPlayed = saved.roundsPlayed || 1;
      state.adStats = saved.adStats || { rewarded: 0, interstitial: 0 };
      if (typeof saved.themeIdx === 'number') applyTheme(saved.themeIdx);
      if (saved.lang === 'ar' || saved.lang === 'en') currentLang = saved.lang;
      return true;
    } catch (_) {
      return false;
    }
  }

  const grantFreeCoins = () => {
    triggerRewarded(() => {
      state.coins += 60;
      window.HexaAudio.playMerge(4);
      spawnFloatingText(centerX, centerY, '+60 ✦', '#fcd34d');
      updateHUD();
      saveState();
    });
  };

  document.getElementById('btn-undo').addEventListener('click', useUndo);
  document.getElementById('btn-hammer').addEventListener('click', toggleHammer);
  document.getElementById('btn-shuffle').addEventListener('click', useShuffle);
  document.getElementById('btn-free-coins').addEventListener('click', grantFreeCoins);
  document.getElementById('btn-coin-quick').addEventListener('click', grantFreeCoins);
  document.getElementById('btn-revive-ad').addEventListener('click', reviveAfterGameOver);
  document.getElementById('btn-play-again').addEventListener('click', () => {
    hideModal('modal-gameover');
    maybeShowInterstitial(() => initNewGame(true));
  });
  document.getElementById('btn-restart').addEventListener('click', () => {
    maybeShowInterstitial(() => initNewGame(true));
  });
  document.getElementById('btn-sound').addEventListener('click', () => {
    const on = window.HexaAudio.toggle();
    document.getElementById('icon-sound-on').classList.toggle('hidden', !on);
    document.getElementById('icon-sound-off').classList.toggle('hidden', on);
  });
  document.getElementById('btn-theme').addEventListener('click', () => {
    applyTheme(currentThemeIdx + 1);
    showHint(I18N[currentLang].hintTheme(I18N[currentLang].themes[THEMES[currentThemeIdx]]));
  });
  document.getElementById('btn-lang').addEventListener('click', () => {
    applyLanguage(currentLang === 'en' ? 'ar' : 'en');
    saveState();
  });
  document.getElementById('btn-ads-stats').addEventListener('click', () => {
    updateAdStatsUI();
    document.getElementById('modal-stats').classList.remove('hidden');
  });
  document.getElementById('btn-close-stats').addEventListener('click', () => hideModal('modal-stats'));
  window.addEventListener('resize', resizeCanvas);

  resizeCanvas();
  if (!loadState()) initNewGame(false);
  else {
    updateHUD();
    updateAdStatsUI();
  }
  applyLanguage(currentLang);
  window.HexaAds.init();
  requestAnimationFrame(render);
})();
