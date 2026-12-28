/**
 * HexaAudio — Zero-asset procedural Web Audio + Capacitor Native Haptics.
 * Handles iOS 'interrupted' AudioContext recovery, safe Haptics promises,
 * and persistent mute state in localStorage.
 */
window.HexaAudio = (() => {
  const MUTE_KEY = 'hexa_chain_muted_v1';
  let ctx = null;
  let enabled = true;

  try {
    enabled = localStorage.getItem(MUTE_KEY) !== '1';
  } catch (_) {}

  const SCALE = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

  function triggerHaptic(style) {
    try {
      const Haptics = window.Capacitor?.Plugins?.Haptics;
      if (Haptics && typeof Haptics.impact === 'function') {
        Promise.resolve(Haptics.impact({ style })).catch(() => {});
      }
    } catch (_) {}
  }

  function ensureCtx() {
    if (!enabled) return null;
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      // Recover from both 'suspended' and iOS 'interrupted' (e.g. after AdMob video ads)
      if (ctx && ctx.state !== 'running') {
        Promise.resolve(ctx.resume()).catch(() => {});
      }
    } catch (_) {
      return null;
    }
    return ctx;
  }

  function playNote(stepIndex) {
    triggerHaptic('LIGHT');
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    const freq = SCALE[Math.min(stepIndex, SCALE.length - 1)];
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  function playMerge(chainLen) {
    triggerHaptic(chainLen >= 4 ? 'HEAVY' : 'MEDIUM');
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const base = SCALE[Math.min(chainLen + 1, SCALE.length - 3)];
    [base, base * 1.25, base * 1.5].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.028);
      gain.gain.setValueAtTime(0.001, now + i * 0.028);
      gain.gain.linearRampToValueAtTime(0.14, now + i * 0.028 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.028 + 0.28);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + i * 0.028);
      osc.stop(now + i * 0.028 + 0.3);
    });
  }

  function playIceShatter() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    [1500, 1980, 2450].forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.022);
      g.gain.setValueAtTime(0.08, now + i * 0.022);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.022 + 0.12);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now + i * 0.022);
      osc.stop(now + i * 0.022 + 0.14);
    });
  }

  function playSmash() {
    triggerHaptic('HEAVY');
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.18);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  return {
    playNote,
    playMerge,
    playIceShatter,
    playSmash,
    toggle() {
      enabled = !enabled;
      try { localStorage.setItem(MUTE_KEY, enabled ? '0' : '1'); } catch (_) {}
      return enabled;
    },
    isEnabled() {
      return enabled;
    }
  };
})();
