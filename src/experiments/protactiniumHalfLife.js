import * as THREE from 'three';
import {
  RAD_COLORS,
  clamp,
  samplePoisson,
  makeAnodizedMat,
  makeMetalMat,
  makeLeadMat,
  makeGlassMat,
  makeEmissiveMat,
  createGMTube,
  createDigitalMeter,
  createTubeWire,
  drawTrefoil2D,
  setDynamicLabel,
} from '../utils/nuclearMath.js';

const C0_CPM = 260;     // Initial net 234m-Pa count rate (cpm) immediately after shaking
const BG_CPM = 26;      // Typical lab background count rate (cpm)
const SAMPLE_DT_S = 10; // Count-rate logging interval in simulated seconds
const MAX_SIM_T = 350;  // 5 half-lives at 70 s

function createBottleLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 120);

  drawTrefoil2D(ctx, 56, 64, 34, '#0f172a', '#fef08a');

  ctx.fillStyle = '#0f172a';
  ctx.font = "700 22px 'JetBrains Mono', monospace";
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('234m-Pa', 106, 44);
  ctx.font = "600 15px 'Inter', sans-serif";
  ctx.fillText('GENERATOR', 106, 72);
  ctx.font = "600 13px 'JetBrains Mono', monospace";
  ctx.fillText('t½ ≈ 70 s (β⁻)', 106, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function fitSlope(points) {
  if (points.length < 2) return null;
  let sx = 0;
  let sy = 0;
  for (const p of points) {
    sx += p.x;
    sy += p.y;
  }
  const mx = sx / points.length;
  const my = sy / points.length;
  let sxx = 0;
  let sxy = 0;
  for (const p of points) {
    const dx = p.x - mx;
    sxx += dx * dx;
    sxy += dx * (p.y - my);
  }
  if (sxx < 1e-9) return null;
  const m = sxy / sxx;
  return { m, c: my - m * mx };
}

let state = null;

function buildApparatus() {
  const root = new THREE.Group();

  // Heavy retort stand on left
  const standBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.16, 2.2),
    makeAnodizedMat(0x1e293b, 0.45, 0.72)
  );
  standBase.position.set(-3.1, 0.08, 0);
  standBase.receiveShadow = true;
  standBase.castShadow = true;

  const standRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 5.2, 16),
    makeMetalMat(0x94a3b8)
  );
  standRod.position.set(-4.05, 2.68, 0);
  standRod.castShadow = true;

  // Lower clamp holding bottle + upper bosshead
  const clampArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 1.35, 12),
    makeMetalMat(0x64748b)
  );
  clampArm.rotation.z = Math.PI / 2;
  clampArm.position.set(-3.4, 2.35, 0);
  const clampCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.055, 10, 28),
    makeAnodizedMat(0x334155)
  );
  clampCollar.rotation.x = Math.PI / 2;
  clampCollar.position.set(-2.65, 2.35, 0);
  root.add(standBase, standRod, clampArm, clampCollar);

  // Protactinium-234m Generator Bottle Group (pivot at center for 3D shake animation!)
  const bottleGroup = new THREE.Group();
  bottleGroup.position.set(-2.65, 2.05, 0);

  // Translucent plastic squeeze bottle body
  const bottleRadius = 0.62;
  const bottleHeight = 2.65;
  const bottleShell = new THREE.Mesh(
    new THREE.CylinderGeometry(bottleRadius, bottleRadius, bottleHeight, 32),
    makeGlassMat({ color: 0xe2f1ff, opacity: 0.28, transmission: 0.68, roughness: 0.14 })
  );
  bottleShell.castShadow = true;

  const bottleShoulder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, bottleRadius, 0.34, 28),
    makeGlassMat({ color: 0xe2f1ff, opacity: 0.32, transmission: 0.62, roughness: 0.14 })
  );
  bottleShoulder.position.y = bottleHeight / 2 + 0.17;

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.34, 24),
    makeAnodizedMat(0xbe123c, 0.42, 0.25)
  );
  cap.position.y = bottleHeight / 2 + 0.48;

  // Lower aqueous uranyl nitrate layer (yellow-green)
  const lowerMat = new THREE.MeshPhysicalMaterial({
    color: 0xa3e635,
    emissive: 0x4d7c0f,
    emissiveIntensity: 0.25,
    roughness: 0.15,
    metalness: 0.02,
    transparent: true,
    opacity: 0.78,
  });
  const lowerLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(bottleRadius * 0.93, bottleRadius * 0.93, 1.18, 28),
    lowerMat
  );
  lowerLayer.position.y = -0.68;

  // Upper organic solvent layer containing extracted Pa-234m (clear pale-amber + subtle blue β glow)
  const upperMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.52,
    roughness: 0.08,
    metalness: 0.02,
    transparent: true,
    opacity: 0.48,
  });
  const upperLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(bottleRadius * 0.93, bottleRadius * 0.93, 1.02, 28),
    upperMat
  );
  upperLayer.position.y = 0.44;

  // Meniscus interface ring between immiscible layers
  const meniscus = new THREE.Mesh(
    new THREE.TorusGeometry(bottleRadius * 0.92, 0.022, 10, 32),
    makeEmissiveMat(0xfef08a, 0.65)
  );
  meniscus.rotation.x = Math.PI / 2;
  meniscus.position.y = -0.08;

  // Swirling emulsion cloud mesh (visible briefly during/right after shaking)
  const mixMat = new THREE.MeshStandardMaterial({
    color: 0xd9f99d,
    emissive: 0x84cc16,
    emissiveIntensity: 0.4,
    roughness: 0.35,
    transparent: true,
    opacity: 0.0,
  });
  const mixCloud = new THREE.Mesh(
    new THREE.CylinderGeometry(bottleRadius * 0.94, bottleRadius * 0.94, 2.18, 24),
    mixMat
  );
  mixCloud.position.y = -0.14;

  // Warning sticker wrapped on front of lower section
  const stickerTex = createBottleLabelTexture();
  const sticker = new THREE.Mesh(
    new THREE.CylinderGeometry(bottleRadius + 0.015, bottleRadius + 0.015, 0.72, 24, 1, true, -0.75, 1.5),
    new THREE.MeshBasicMaterial({ map: stickerTex })
  );
  sticker.position.y = -0.68;

  bottleGroup.add(bottleShell, bottleShoulder, cap, lowerLayer, upperLayer, meniscus, mixCloud, sticker);
  root.add(bottleGroup);

  // Small lead shield baffle blocking β from lower aqueous uranyl nitrate layer
  const baffle = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.55, 1.3),
    makeLeadMat(0x3b475a)
  );
  baffle.position.set(-1.72, 0.92, 0);
  baffle.castShadow = true;
  root.add(baffle);

  // GM tube mounted horizontally aligned with the UPPER organic Pa-234m layer (y = 2.48)
  const gmTube = createGMTube({ length: 2.0, radius: 0.34, cutaway: false, mountHeight: 2.48 });
  gmTube.position.set(-0.35, 0, 0);
  root.add(gmTube);

  // Digital ratemeter (front-right) + live digital stopwatch (rear-right)
  const rateMeter = createDigitalMeter({
    title: 'GM Ratemeter',
    accent: '#38bdf8',
    width: 2.55,
    height: 1.48,
    depth: 0.8,
  });
  rateMeter.position.set(3.25, 0.02, 0.65);
  rateMeter.rotation.y = -0.18;
  root.add(rateMeter);

  const stopwatch = createDigitalMeter({
    title: 'Lab Stopwatch',
    accent: '#facc15',
    width: 2.35,
    height: 1.38,
    depth: 0.72,
  });
  stopwatch.position.set(3.45, 1.65, -0.75);
  stopwatch.rotation.y = -0.18;
  root.add(stopwatch);

  // Stand pedestal beneath stopwatch
  const swPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 1.65, 12),
    makeAnodizedMat(0x1e293b)
  );
  swPost.position.set(3.45, 0.82, -0.75);
  root.add(swPost);

  // Coaxial cable connecting GM tube rear BNC plug to ratemeter
  const cable = createTubeWire(
    [
      new THREE.Vector3(0.95, 2.48, 0),
      new THREE.Vector3(1.65, 2.25, 0.15),
      new THREE.Vector3(1.95, 0.95, 0.55),
      new THREE.Vector3(2.3, 0.72, 0.65),
    ],
    0.04,
    0x334155,
    24
  );
  root.add(cable);

  // Pool of fast β⁻ particle streaks moving from upper organic layer into GM window
  const betaParticles = [];
  const pGeom = new THREE.SphereGeometry(0.055, 8, 8);
  const pMat = new THREE.MeshBasicMaterial({ color: RAD_COLORS.BETA_MINUS, toneMapped: false });
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(pGeom, pMat);
    m.visible = false;
    root.add(m);
    betaParticles.push({
      mesh: m,
      active: false,
      t: 0,
      y0: 2.48,
      z0: 0,
    });
  }

  return {
    root,
    bottleGroup,
    upperMat,
    lowerMat,
    mixMat,
    gmTube,
    rateMeter,
    stopwatch,
    betaParticles,
  };
}

function recordSamplePoint(simTime) {
  if (!state) return;
  const { params, ui, samples } = state;
  const lambda = Math.LN2 / params.trueHalfLifeS;
  const bg = ui.isBgEnabled() ? BG_CPM : 0;
  const meanCpm = C0_CPM * Math.exp(-lambda * simTime) + bg;

  let measuredCpm;
  if (ui.isBgEnabled()) {
    // Realistic Poisson count over a 10 s counting window converted back to cpm
    const meanCountsIn10s = (meanCpm / 60) * SAMPLE_DT_S;
    measuredCpm = samplePoisson(meanCountsIn10s) * (60 / SAMPLE_DT_S);
  } else {
    measuredCpm = meanCpm;
  }

  samples.push({
    t: simTime,
    rawCpm: measuredCpm,
    bgCpm: bg,
  });
}

function resetExperiment(withShake = true) {
  if (!state) return;
  state.simTime = 0;
  state.nextSampleT = 0;
  state.samples = [];
  state.shakeTimer = withShake ? 1.15 : 0;
  state.pulseGlow = 0;
  state.clickAccum = 0;
  state.hudAccum = 0;
  recordSamplePoint(0);
  state.nextSampleT = SAMPLE_DT_S;
  updateReadoutsAndGraph();
}

function updateReadoutsAndGraph(refreshGraph = true) {
  if (!state) return;
  const { params, ui, app, samples, simTime, labels } = state;
  const lambda = Math.LN2 / params.trueHalfLifeS;
  const bg = ui.isBgEnabled() ? BG_CPM : 0;
  const latest = samples[samples.length - 1] || { rawCpm: C0_CPM + bg, bgCpm: bg, t: 0 };
  const netCpm = Math.max(0, latest.rawCpm - bg);
  const instMeanCpm = C0_CPM * Math.exp(-lambda * simTime) + bg;

  // Build ln plot points depending on subtractBg toggle
  const lnRecorded = [];
  for (const s of samples) {
    const val = params.subtractBg ? s.rawCpm - s.bgCpm : s.rawCpm;
    if (val >= 2.0) {
      lnRecorded.push({ x: s.t, y: Math.log(val) });
    }
  }

  const fit = fitSlope(lnRecorded);
  const measLambda = fit && fit.m < -1e-4 ? -fit.m : null;
  const measHalfLife = measLambda ? Math.LN2 / measLambda : null;

  // Update 3D meters
  const dispCpm = Math.round(params.subtractBg ? netCpm : latest.rawCpm);
  app.rateMeter.setReading(
    `${dispCpm} cpm`,
    params.subtractBg ? `Net (BG=${bg})` : `Gross (Un-sub!)`,
    clamp(instMeanCpm / (C0_CPM + BG_CPM), 0, 1)
  );
  app.stopwatch.setReading(
    `${simTime.toFixed(1)} s`,
    measHalfLife ? `t½ ≈ ${measHalfLife.toFixed(1)} s` : `True t½ = ${params.trueHalfLifeS} s`,
    clamp(simTime / MAX_SIM_T, 0, 1)
  );

  // 3D labels
  setDynamicLabel(
    labels,
    app.root,
    'upper',
    'Organic Layer: ²³⁴ᵐPa (β⁻)',
    new THREE.Vector3(-2.65, 3.85, 0),
    { color: '#7dd3fc', fontSize: 22, scale: 0.0078 }
  );
  setDynamicLabel(
    labels,
    app.root,
    'lower',
    'Aqueous Layer: Uranyl Nitrate',
    new THREE.Vector3(-2.65, 0.52, 1.05),
    { color: '#bef264', fontSize: 21, scale: 0.0074 }
  );
  setDynamicLabel(
    labels,
    app.root,
    'gm',
    'GM Tube (Mica Window)',
    new THREE.Vector3(-0.35, 3.35, 0),
    { color: '#facc15', fontSize: 22, scale: 0.0078 }
  );

  const bgPitfall = !params.subtractBg && bg > 0;
  ui.setHUD({
    formulaLatex: params.subtractBg
      ? `\\ln(C - C_{\\text{bg}}) = \\ln C_0 - \\lambda t, \\quad t_{1/2} = \\frac{\\ln 2}{\\lambda}`
      : `\\ln C = \\ln(C_0 e^{-\\lambda t} + C_{\\text{bg}}) \\quad (\\text{Non-linear!})`,
    metrics: [
      { label: 'Elapsed Time t', value: `${simTime.toFixed(0)} s`, tone: 'accent' },
      { label: params.subtractBg ? 'Corrected C − C_bg' : 'Gross Count C', value: `${dispCpm} cpm`, tone: bgPitfall ? 'rose' : 'emerald' },
      { label: 'Background C_bg', value: `${bg} cpm`, tone: '' },
      { label: 'Measured t½', value: measHalfLife ? `${measHalfLife.toFixed(1)} s` : 'Collecting…', tone: bgPitfall ? 'rose' : 'amber' },
    ],
    badge: bgPitfall
      ? { text: 'Exam Pitfall: BG Not Subtracted!', tone: 'alert' }
      : { text: `True t½ = ${params.trueHalfLifeS} s · λ = ${lambda.toFixed(4)} s⁻¹`, tone: 'good' },
    note: bgPitfall
      ? 'Without subtracting C_bg, ln(C) curves upward at large t and gives a shallower slope → OVERESTIMATED half-life!'
      : 'Click "Shake Bottle" (or click the 3D bottle) to re-extract fresh ²³⁴ᵐPa into the upper organic layer and restart from t = 0.',
  });

  if (!refreshGraph) return;

  // Lab Graph (2 modes)
  const theoC = [];
  const theoLn = [];
  const lnMax = Math.ceil(Math.log(C0_CPM + BG_CPM) + 0.4);
  for (let t = 0; t <= MAX_SIM_T; t += 5) {
    const net = C0_CPM * Math.exp(-lambda * t);
    theoC.push({ x: t, y: net + bg });
    const lnVal = Math.log(Math.max(0.5, net));
    if (lnVal >= 0) theoLn.push({ x: t, y: lnVal });
  }

  const rawCurve = samples.map((s) => ({ x: s.t, y: s.rawCpm }));
  const fitLine = [];
  if (fit && lnRecorded.length >= 2) {
    fitLine.push({ x: 0, y: fit.c });
    fitLine.push({ x: MAX_SIM_T, y: fit.m * MAX_SIM_T + fit.c });
  }

  ui.setGraph({
    modes: [
      {
        tabLabel: 'C(t) vs t',
        title: 'Protactinium-234m Decay Curve',
        subtitle: `Gross count rate decaying exponentially toward C_bg = ${bg} cpm`,
        xLabel: 'Time t (s)',
        yLabel: 'Count Rate C (cpm)',
        xMin: 0,
        xMax: MAX_SIM_T,
        yMin: 0,
        yMax: 320,
        xTicks: 7,
        yTicks: 5,
        formatX: (v) => String(Math.round(v)),
        formatY: (v) => String(Math.round(v)),
        series: [
          { points: theoC, color: 'rgba(56, 189, 248, 0.55)', width: 1.8, dash: [5, 4] },
          ...(rawCurve.length >= 2 ? [{ points: rawCurve, color: '#facc15', width: 1.8 }] : []),
        ],
        scatter: rawCurve.map((p) => ({ x: p.x, y: p.y, color: '#facc15', r: 3.0 })),
        guides: bg > 0 ? [{ y: bg, color: '#f43f5e', label: `C_bg = ${bg} cpm` }] : [],
        currentPoint: { x: latest.t, y: latest.rawCpm, color: '#facc15' },
        badgeText: `t = ${simTime.toFixed(0)} s · C = ${Math.round(latest.rawCpm)} cpm`,
      },
      {
        tabLabel: params.subtractBg ? 'ln(C−C_bg) vs t' : 'ln(C) [Uncorrected]',
        title: params.subtractBg
          ? 'Linearized Plot: ln(C − C_bg) vs t'
          : 'Uncorrected ln(C) vs t (Upward Curvature!)',
        subtitle: params.subtractBg
          ? 'Straight line with gradient = −λ = −ln(2)/t½'
          : 'Forgetting to subtract background bends the tail upward and overestimates t½',
        xLabel: 'Time t (s)',
        yLabel: params.subtractBg ? 'ln(C − C_bg)' : 'ln(C)',
        xMin: 0,
        xMax: MAX_SIM_T,
        yMin: 1,
        yMax: lnMax,
        xTicks: 7,
        yTicks: 5,
        formatX: (v) => String(Math.round(v)),
        formatY: (v) => v.toFixed(1),
        series: [
          { points: theoLn, color: 'rgba(56, 189, 248, 0.55)', width: 1.8, dash: [5, 4] },
          ...(fitLine.length === 2
            ? [{ points: fitLine, color: bgPitfall ? '#f43f5e' : '#34d399', width: 2.0 }]
            : []),
        ],
        scatter: lnRecorded.map((p) => ({
          x: p.x,
          y: p.y,
          color: bgPitfall ? '#fb7185' : '#facc15',
          r: 3.2,
        })),
        currentPoint:
          lnRecorded.length > 0
            ? {
                x: lnRecorded[lnRecorded.length - 1].x,
                y: lnRecorded[lnRecorded.length - 1].y,
                color: '#facc15',
              }
            : null,
        badgeText: measHalfLife
          ? `Fit t½ = ${measHalfLife.toFixed(1)} s (True: ${params.trueHalfLifeS} s)`
          : `True slope −λ = ${(-lambda).toFixed(4)} s⁻¹`,
      },
    ],
  });
}

export default {
  id: 'protactiniumHalfLife',
  title: 'Protactinium-234m Generator & Half-Life',
  shortTitle: 'Protactinium Half-Life',
  formulaPreview: 'ln(C − C_bg) = ln C₀ − λt',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 3h6v3l2 3v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9l2-3V3z"/><line x1="7" y1="14" x2="17" y2="14"/><path d="M18 10h3M18 12.5h2"/></svg>`,
  description:
    'Shake the translucent protactinium-234m generator bottle to separate short-lived ²³⁴ᵐPa (t½ ≈ 70 s) into the upper organic solvent, log GM counts, and toggle background subtraction to see its dramatic effect on ln(C) vs t.',
  cameraPreset: {
    pos3D: [0.8, 5.2, 11.4],
    target3D: [0.35, 2.0, 0],
    view2D: 'side',
    orthoHeight: 7.4,
    target2D: [0.35, 2.0, 0],
  },
  defaultParams: {
    timeAccel: 10,
    trueHalfLifeS: 70,
    subtractBg: true,
  },
  controls: [
    {
      key: 'shakeBottle',
      label: 'Shake Bottle & Restart (t = 0)',
      type: 'button',
      hint: 'Shakes the bottle, mixes & re-separates the layers, and starts a fresh decay run.',
    },
    {
      key: 'timeAccel',
      label: 'Clock Acceleration',
      type: 'range',
      min: 1,
      max: 20,
      step: 1,
      unit: '×',
      hint: 'At 10×, 4 half-lives (280 s) finish in 28 seconds of real time.',
    },
    {
      key: 'trueHalfLifeS',
      label: 'True Half-Life t½',
      type: 'range',
      min: 40,
      max: 100,
      step: 5,
      unit: 's',
    },
    {
      key: 'subtractBg',
      label: 'Subtract Background C_bg',
      type: 'toggle',
      hint: 'Turn OFF to demonstrate the classic exam error: upward-curving ln(C) & overestimated t½.',
    },
  ],

  init(parentGroup, ui) {
    const app = buildApparatus();
    parentGroup.add(app.root);

    state = {
      app,
      ui,
      labels: new Map(),
      params: { ...this.defaultParams },
      simTime: 0,
      nextSampleT: SAMPLE_DT_S,
      samples: [],
      shakeTimer: 0,
      pulseGlow: 0,
      clickAccum: 0,
      hudAccum: 0,
      lastBgEnabled: ui.isBgEnabled(),
    };
    resetExperiment(false);
  },

  update(nextParams) {
    if (!state) return;
    const halfLifeChanged = nextParams.trueHalfLifeS !== state.params.trueHalfLifeS;
    const bgToggled = state.ui.isBgEnabled() !== state.lastBgEnabled;
    state.lastBgEnabled = state.ui.isBgEnabled();
    state.params = { ...nextParams };

    if (halfLifeChanged || bgToggled) {
      resetExperiment(false);
    } else {
      updateReadoutsAndGraph();
    }
  },

  onAction(actionKey) {
    if (!state || actionKey !== 'shakeBottle') return;
    state.ui.audio.playClick({ freq: 720, gain: 0.16 });
    resetExperiment(true);
  },

  getClickTargets() {
    if (!state) return [];
    return [{ id: 'bottle', object: state.app.bottleGroup, cursor: 'pointer' }];
  },

  onClick(targetId) {
    if (!state || targetId !== 'bottle') return;
    state.ui.audio.playClick({ freq: 720, gain: 0.16 });
    resetExperiment(true);
  },

  tick(elapsed, dt) {
    if (!state) return;
    const { app, params, ui } = state;

    // 3D bottle shaking & emulsion settling animation
    if (state.shakeTimer > 0) {
      state.shakeTimer = Math.max(0, state.shakeTimer - dt);
      const frac = state.shakeTimer / 1.15;
      if (frac > 0.35) {
        const shakeAmp = (frac - 0.35) / 0.65;
        app.bottleGroup.rotation.z = Math.sin(elapsed * 32) * 0.38 * shakeAmp;
        app.bottleGroup.position.y = 2.05 + Math.sin(elapsed * 26) * 0.24 * shakeAmp;
        app.mixMat.opacity = 0.72 * shakeAmp;
      } else {
        // Settling separation
        app.bottleGroup.rotation.z *= 0.82;
        app.bottleGroup.position.y = 2.05;
        app.mixMat.opacity = (frac / 0.35) * 0.45;
      }
    } else {
      app.bottleGroup.rotation.z = 0;
      app.bottleGroup.position.y = 2.05;
      app.mixMat.opacity = 0;
    }

    // Advance simulated stopwatch clock
    if (state.simTime < MAX_SIM_T) {
      state.simTime = Math.min(MAX_SIM_T, state.simTime + dt * params.timeAccel);
    }

    let sampledNew = false;
    while (state.simTime >= state.nextSampleT && state.nextSampleT <= MAX_SIM_T) {
      recordSamplePoint(state.nextSampleT);
      state.nextSampleT += SAMPLE_DT_S;
      sampledNew = true;
    }

    // Decay-proportional shimmer in upper Pa-234m organic layer
    const lambda = Math.LN2 / params.trueHalfLifeS;
    const decayFrac = Math.exp(-lambda * state.simTime);
    app.upperMat.emissiveIntensity = 0.08 + 0.65 * decayFrac;

    // Live Geiger clicks + emitted β particles entering GM mica window
    const bg = ui.isBgEnabled() ? BG_CPM : 0;
    const currentCpm = C0_CPM * decayFrac + bg;
    const clickRateHz = clamp((currentCpm / 60) * Math.min(4.2, Math.sqrt(params.timeAccel)), 0.15, 22);
    state.clickAccum += dt * clickRateHz;
    while (state.clickAccum >= 1) {
      state.clickAccum -= 1;
      if (Math.random() < 0.85) {
        state.pulseGlow = 0.65;
        app.rateMeter.flashLed(2.0, RAD_COLORS.BETA_MINUS);
        ui.audio.playGeigerClick({ gain: 0.24, pitch: 2450 });
        // Spawn a visual β⁻ ray from upper organic layer to GM window
        const slot = app.betaParticles.find((p) => !p.active);
        if (slot) {
          slot.active = true;
          slot.t = 0;
          slot.y0 = 2.15 + Math.random() * 0.72;
          slot.z0 = (Math.random() - 0.5) * 0.42;
          slot.mesh.visible = true;
        }
      }
    }

    // Animate active β⁻ particles
    for (const p of app.betaParticles) {
      if (!p.active) continue;
      p.t += dt * 4.8;
      if (p.t >= 1) {
        p.active = false;
        p.mesh.visible = false;
      } else {
        p.mesh.position.set(
          -2.15 + p.t * 0.9,
          p.y0 + (2.48 - p.y0) * p.t,
          p.z0 * (1 - p.t)
        );
      }
    }

    state.pulseGlow = Math.max(0, state.pulseGlow - dt * 5.2);
    app.gmTube.setPulseGlow(state.pulseGlow, RAD_COLORS.BETA_MINUS);

    // Update stopwatch & HUD at ~3 Hz; refresh Lab Graph only when a new 10 s sample logs
    state.hudAccum += dt;
    if (sampledNew) {
      state.hudAccum = 0;
      updateReadoutsAndGraph(true);
    } else if (state.hudAccum >= 0.32) {
      state.hudAccum = 0;
      updateReadoutsAndGraph(false);
    }
  },

  dispose() {
    if (state) {
      state.labels.clear();
      state.samples.length = 0;
      state = null;
    }
  },
};
