/**
 * HexaAudio — Zero-asset procedural Web Audio + Capacitor Native Haptics.
 */
window.HexaAudio = (() => {
  let ctx = null;
  let enabled = true;
  const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  function triggerHaptic(style) {
    try {
      const Haptics = window.Capacitor?.Plugins?.Haptics;
      if (Haptics) {
        Haptics.impact({ style });
      }
    } catch (_) {}
  }

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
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
    osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.012);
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
      osc.frequency.setValueAtTime(freq, now + i * 0.03);
      gain.gain.setValueAtTime(0.001, now + i * 0.03);
      gain.gain.linearRampToValueAtTime(0.14, now + i * 0.03 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.03 + 0.28);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + i * 0.03);
      osc.stop(now + i * 0.03 + 0.3);
    });
  }

  function playIceShatter() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    [1400, 1850, 2300].forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.025);
      g.gain.setValueAtTime(0.09, now + i * 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.025 + 0.12);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now + i * 0.025);
      osc.stop(now + i * 0.025 + 0.14);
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
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.18);
    g.gain.setValueAtTime(0.16, now);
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
    toggle() { enabled = !enabled; return enabled; },
    isEnabled() { return enabled; }
  };
})();
