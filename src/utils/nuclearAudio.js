/**
 * Classroom-safe Web Audio API procedural sound effects engine
 * for the Interactive 3D Radioactivity & Nuclear Physics Lab.
 *
 * - Muted by default until user clicks Audio toggle or presses M.
 * - Continuous specs:
 *     { kind: 'reactor', intensity: 0.6 }  (PWR turbine + coolant hum)
 *     { kind: 'plasma', intensity: 0.7 }   (Tokamak toroidal magnetic confinement hum)
 *     { kind: 'xray', intensity: 0.5 }     (Rotating anode whirr + HV hum)
 * - One-shot SFX:
 *     playGeigerClick(), playSpark(), playDiceRattle(), playScintillation(),
 *     playFissionPop(), playAlarmChirp(), playClick()
 */

export function createNuclearAudio() {
  let ctx = null;
  let masterGain = null;
  let noiseBuffer = null;
  let enabled = false;
  let activeVoices = [];
  let currentSpec = null;
  let currentKindKey = '';
  let activeRefs = null;
  let lastClickTime = 0;
  const listeners = new Set();

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);
    return ctx;
  }

  function getNoiseBuffer(audioCtx) {
    if (noiseBuffer && noiseBuffer.sampleRate === audioCtx.sampleRate) return noiseBuffer;
    const len = audioCtx.sampleRate * 2;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    noiseBuffer = buf;
    return buf;
  }

  function clearVoices() {
    if (!ctx) {
      activeVoices = [];
      activeRefs = null;
      currentKindKey = '';
      return;
    }
    const now = ctx.currentTime;
    for (const v of activeVoices) {
      try { v.stop(now); } catch {}
    }
    activeVoices = [];
    activeRefs = null;
    currentKindKey = '';
  }

  function applySpec(spec) {
    currentSpec = spec;
    if (!enabled || !spec) {
      clearVoices();
      return;
    }
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    masterGain.gain.setTargetAtTime(0.22, now, 0.04);

    const intensity = Math.max(0, Math.min(1, spec.intensity ?? 0.5));
    if (intensity <= 0.02) {
      clearVoices();
      return;
    }

    if (spec.kind === 'reactor' || spec.kind === 'plasma' || spec.kind === 'xray') {
      const baseFreq =
        spec.kind === 'plasma' ? 68 + intensity * 72 : spec.kind === 'xray' ? 140 + intensity * 90 : 88 + intensity * 85;
      const gVal = 0.05 + intensity * 0.16;
      if (currentKindKey === spec.kind && activeRefs) {
        activeRefs.gain.gain.setTargetAtTime(gVal, now, 0.08);
        activeRefs.o1.frequency.setTargetAtTime(baseFreq, now, 0.08);
        activeRefs.o2.frequency.setTargetAtTime(baseFreq * 1.5, now, 0.08);
        return;
      }
      clearVoices();
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.setTargetAtTime(gVal, now, 0.08);
      gain.connect(masterGain);

      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(spec.kind === 'plasma' ? 420 : 540, now);
      lp.connect(gain);

      const o1 = audioCtx.createOscillator();
      o1.type = spec.kind === 'plasma' ? 'sawtooth' : 'triangle';
      o1.frequency.setValueAtTime(baseFreq, now);
      const o2 = audioCtx.createOscillator();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(baseFreq * 1.5, now);
      const g2 = audioCtx.createGain();
      g2.gain.value = 0.3;

      o1.connect(lp);
      o2.connect(g2);
      g2.connect(lp);
      o1.start(now);
      o2.start(now);

      activeRefs = { o1, o2, gain };
      activeVoices.push({
        stop: (t) => {
          gain.gain.cancelScheduledValues(t);
          gain.gain.setTargetAtTime(0.0001, t, 0.03);
          o1.stop(t + 0.1);
          o2.stop(t + 0.1);
        },
      });
      currentKindKey = spec.kind;
    }
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    if (enabled) {
      ensureContext();
      if (currentSpec) applySpec(currentSpec);
    } else {
      if (ctx && masterGain) masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.02);
      clearVoices();
    }
    for (const cb of listeners) cb(enabled);
  }

  /** Crisp authentic Geiger-Müller counter click (rate-limited to avoid audio clipping). */
  function playGeigerClick({ gain = 0.28, pitch = 2400 } = {}) {
    if (!enabled) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain) return;
    const t0 = audioCtx.currentTime;
    if (t0 - lastClickTime < 0.018) return; // cap at ~55 audible clicks/s
    lastClickTime = t0;
    masterGain.gain.setTargetAtTime(0.26, t0, 0.01);

    const src = audioCtx.createBufferSource();
    src.buffer = getNoiseBuffer(audioCtx);
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(pitch + (Math.random() - 0.5) * 450, t0);
    bp.Q.setValueAtTime(2.6, t0);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.0085);

    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(t0, Math.random() * 1.5, 0.012);
  }

  /** High-voltage spark counter snap. */
  function playSpark({ gain = 0.3 } = {}) {
    if (!enabled) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain) return;
    const t0 = audioCtx.currentTime;
    if (t0 - lastClickTime < 0.028) return;
    lastClickTime = t0;
    masterGain.gain.setTargetAtTime(0.26, t0, 0.01);

    const src = audioCtx.createBufferSource();
    src.buffer = getNoiseBuffer(audioCtx);
    const hp = audioCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1800, t0);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.022);

    src.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    src.start(t0, Math.random() * 1.2, 0.028);
  }

  /** Wooden dice tray tumble rattle. */
  function playDiceRattle({ gain = 0.22 } = {}) {
    if (!enabled) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain) return;
    const t0 = audioCtx.currentTime;
    masterGain.gain.setTargetAtTime(0.25, t0, 0.01);
    for (let i = 0; i < 6; i++) {
      const dt = i * 0.032 + Math.random() * 0.016;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420 + Math.random() * 380, t0 + dt);
      osc.frequency.exponentialRampToValueAtTime(180, t0 + dt + 0.026);
      g.gain.setValueAtTime(gain * (1 - i * 0.11), t0 + dt);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.03);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t0 + dt);
      osc.stop(t0 + dt + 0.035);
    }
  }

  /** Soft scintillation / photon detection ping (Rutherford / PET / Gamma camera). */
  function playScintillation({ pitch = 1320, gain = 0.14 } = {}) {
    if (!enabled) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain) return;
    const t0 = audioCtx.currentTime;
    if (t0 - lastClickTime < 0.035) return;
    lastClickTime = t0;
    masterGain.gain.setTargetAtTime(0.24, t0, 0.01);

    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch + (Math.random() - 0.5) * 180, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t0);
    osc.stop(t0 + 0.075);
  }

  /** Nuclear fission / fusion energy release pop. */
  function playFissionPop({ pitch = 210, gain = 0.22 } = {}) {
    if (!enabled) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain) return;
    const t0 = audioCtx.currentTime;
    if (t0 - lastClickTime < 0.04) return;
    lastClickTime = t0;
    masterGain.gain.setTargetAtTime(0.25, t0, 0.01);

    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, t0);
    osc.frequency.exponentialRampToValueAtTime(58, t0 + 0.09);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.1);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t0);
    osc.stop(t0 + 0.11);
  }

  /** Smoke detector / dosimeter warning chirp. */
  function playAlarmChirp({ freq = 2850, gain = 0.16 } = {}) {
    if (!enabled) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain) return;
    const t0 = audioCtx.currentTime;
    if (t0 - lastClickTime < 0.22) return;
    lastClickTime = t0;
    masterGain.gain.setTargetAtTime(0.24, t0, 0.01);

    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t0);
    osc.stop(t0 + 0.12);
  }

  /** Generic UI click / shutter trigger. */
  function playClick({ freq = 960, gain = 0.16 } = {}) {
    if (!enabled) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain) return;
    const t0 = audioCtx.currentTime;
    masterGain.gain.setTargetAtTime(0.24, t0, 0.01);
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, t0 + 0.03);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.035);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t0);
    osc.stop(t0 + 0.04);
  }

  return {
    isEnabled: () => enabled,
    setEnabled,
    toggle: () => setEnabled(!enabled),
    onChange: (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    setContinuous: applySpec,
    silence: () => {
      currentSpec = null;
      clearVoices();
    },
    playGeigerClick,
    playSpark,
    playDiceRattle,
    playScintillation,
    playFissionPop,
    playAlarmChirp,
    playClick,
  };
}
