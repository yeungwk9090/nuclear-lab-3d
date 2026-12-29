import * as THREE from 'three';
import {
  RAD_COLORS,
  clamp,
  makeAnodizedMat,
  makeGlassMat,
  makeEmissiveMat,
  createDigitalMeter,
  setDynamicLabel,
  hideLabel,
} from '../utils/nuclearMath.js';

const LATTICE_NX = 10;
const LATTICE_NY = 5;
const LATTICE_NZ = 10;
const N0_ATOMS = LATTICE_NX * LATTICE_NY * LATTICE_NZ; // 500 nuclei per sample!
const MAX_TAU = 5.0;        // Run up to 5 half-lives of Sample A
const REAL_SEC_PER_HL = 5.5; // 1 half-life of Sample A = 5.5 s real time at 1x speed

const ISOTOPES = {
  Rn220: {
    name: 'Radon-220',
    symbol: '²²⁰Rn',
    daughter: '²¹⁶Po',
    halfLife: 55.6,
    unit: 's',
    mode: 'α',
    parentColor: RAD_COLORS.ALPHA,
    daughterColor: RAD_COLORS.SAFE,
  },
  Tc99m: {
    name: 'Technetium-99m',
    symbol: '⁹⁹ᵐTc',
    daughter: '⁹⁹Tc',
    halfLife: 6.0,
    unit: 'h',
    mode: 'γ',
    parentColor: RAD_COLORS.GAMMA,
    daughterColor: RAD_COLORS.SAFE,
  },
  I131: {
    name: 'Iodine-131',
    symbol: '¹³¹I',
    daughter: '¹³¹Xe',
    halfLife: 8.0,
    unit: 'd',
    mode: 'β⁻',
    parentColor: RAD_COLORS.BETA_MINUS,
    daughterColor: RAD_COLORS.SAFE,
  },
  Co60: {
    name: 'Cobalt-60',
    symbol: '⁶⁰Co',
    daughter: '⁶⁰Ni',
    halfLife: 5.27,
    unit: 'y',
    mode: 'β⁻',
    parentColor: 0xf59e0b,
    daughterColor: RAD_COLORS.SAFE,
  },
  custom: {
    name: 'Custom Isotope',
    symbol: 'X',
    daughter: 'Y',
    halfLife: 10,
    unit: 'u',
    mode: 'β⁻',
    parentColor: 0xfb7185,
    daughterColor: RAD_COLORS.SAFE,
  },
};

function getIsotopeSpec(params) {
  const base = ISOTOPES[params.isotopeA] || ISOTOPES.Rn220;
  if (params.isotopeA === 'custom') {
    return { ...base, halfLife: params.halfLifeA };
  }
  return base;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _flashColor = new THREE.Color(0xfef08a);
const _tmpOrigin = new THREE.Vector3();

function createCrystalSample(title, accentHex, parentHex) {
  const group = new THREE.Group();

  // Pedestal base
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.24, 4.2),
    makeAnodizedMat(0x162033, 0.42, 0.72)
  );
  base.position.y = 0.12;
  base.receiveShadow = true;
  base.castShadow = true;
  group.add(base);

  const glowTrim = new THREE.Mesh(
    new THREE.BoxGeometry(4.26, 0.06, 4.26),
    makeEmissiveMat(parentHex, 0.55)
  );
  glowTrim.position.y = 0.25;
  group.add(glowTrim);

  // Translucent glass containment showcase
  const glassBox = new THREE.Mesh(
    new THREE.BoxGeometry(3.85, 2.35, 3.85),
    makeGlassMat({ color: 0xcbe8ff, opacity: 0.16, transmission: 0.65 })
  );
  glassBox.position.y = 1.44;
  group.add(glassBox);

  // 500 instanced nucleus spheres arranged in 10 × 5 × 10 3D crystal lattice
  const geom = new THREE.SphereGeometry(0.115, 10, 8);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.28,
    metalness: 0.18,
  });
  const inst = new THREE.InstancedMesh(geom, mat, N0_ATOMS);
  const positions = [];
  let idx = 0;
  for (let iy = 0; iy < LATTICE_NY; iy++) {
    for (let iz = 0; iz < LATTICE_NZ; iz++) {
      for (let ix = 0; ix < LATTICE_NX; ix++) {
        const px = (ix - (LATTICE_NX - 1) / 2) * 0.34;
        const py = 0.62 + iy * 0.38;
        const pz = (iz - (LATTICE_NZ - 1) / 2) * 0.34;
        positions.push({ x: px, y: py, z: pz });
        _dummy.position.set(px, py, pz);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        inst.setMatrixAt(idx, _dummy.matrix);
        idx += 1;
      }
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  group.add(inst);

  // Digital counter in front of pedestal
  const meter = createDigitalMeter({
    title,
    accent: accentHex,
    width: 2.6,
    height: 1.25,
    depth: 0.62,
  });
  meter.position.set(0, 0.02, 2.65);
  group.add(meter);

  return {
    group,
    inst,
    glowTrim,
    meter,
    positions,
    decayTaus: new Float32Array(N0_ATOMS),
    decayedFlag: new Uint8Array(N0_ATOMS),
    flashLife: new Float32Array(N0_ATOMS),
    remaining: N0_ATOMS,
  };
}

let state = null;

function sampleExponentialDecayTimes(sample, ratioToA) {
  // Exact inverse-CDF sampling: tau_i = -(ratio / ln2) * ln(1 - U)
  for (let i = 0; i < N0_ATOMS; i++) {
    const u = Math.max(1e-6, 1 - Math.random());
    sample.decayTaus[i] = (-Math.log(u) / Math.LN2) * ratioToA;
    sample.decayedFlag[i] = 0;
    sample.flashLife[i] = 0;
  }
  sample.remaining = N0_ATOMS;
}

function spawnEmittedRay(worldOrigin, hexColor) {
  if (!state) return;
  const p = state.rays.find((r) => !r.active);
  if (!p) return;
  p.active = true;
  p.life = 0.55;
  p.pos.copy(worldOrigin);
  // Random outward unit direction (favoring upward/forward visibility)
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(clamp((Math.random() - 0.25) * 1.3, -1, 1));
  p.vel.set(
    Math.sin(phi) * Math.cos(theta) * 5.2,
    Math.abs(Math.cos(phi)) * 4.2 + 0.8,
    Math.sin(phi) * Math.sin(theta) * 5.2
  );
  p.mesh.material.color.setHex(hexColor);
  p.mesh.position.copy(p.pos);
  p.mesh.visible = true;
}

function updateSampleVisuals(sample, tau, dt, parentHex, daughterHex, emitColorHex) {
  let newlyDecayed = 0;
  let remaining = 0;

  for (let i = 0; i < N0_ATOMS; i++) {
    if (sample.decayedFlag[i] === 0 && sample.decayTaus[i] <= tau) {
      sample.decayedFlag[i] = 1;
      sample.flashLife[i] = 0.36;
      newlyDecayed += 1;
      if (newlyDecayed <= 3) {
        const pos = sample.positions[i];
        _tmpOrigin.set(
          sample.group.position.x + pos.x,
          sample.group.position.y + pos.y,
          sample.group.position.z + pos.z
        );
        spawnEmittedRay(_tmpOrigin, emitColorHex);
      }
    }

    if (sample.decayedFlag[i] === 0) {
      remaining += 1;
      _color.setHex(parentHex);
      _dummy.scale.setScalar(1.0);
    } else {
      if (sample.flashLife[i] > 0) {
        sample.flashLife[i] = Math.max(0, sample.flashLife[i] - dt);
        const f = sample.flashLife[i] / 0.36;
        _color.setHex(daughterHex).lerp(_flashColor, f);
        _dummy.scale.setScalar(1.0 + 0.45 * f);
      } else {
        _color.setHex(daughterHex);
        _dummy.scale.setScalar(0.84);
      }
    }
    const pos = sample.positions[i];
    _dummy.position.set(pos.x, pos.y, pos.z);
    _dummy.updateMatrix();
    sample.inst.setMatrixAt(i, _dummy.matrix);
    sample.inst.setColorAt(i, _color);
  }

  sample.remaining = remaining;
  sample.inst.instanceMatrix.needsUpdate = true;
  if (sample.inst.instanceColor) sample.inst.instanceColor.needsUpdate = true;
  return newlyDecayed;
}

function resetSamples() {
  if (!state) return;
  const { sampleA, sampleB, params } = state;
  state.tau = 0;
  state.history = [];
  state.nextHistTau = 0;
  sampleExponentialDecayTimes(sampleA, 1.0);
  sampleExponentialDecayTimes(sampleB, params.halfLifeRatio);
  for (const r of state.rays) {
    r.active = false;
    r.mesh.visible = false;
  }
  const iso = getIsotopeSpec(params);
  updateSampleVisuals(sampleA, 0, 0, iso.parentColor, iso.daughterColor, iso.parentColor);
  updateSampleVisuals(sampleB, 0, 0, 0x38bdf8, 0x14b8a6, 0x38bdf8);
  state.history.push({ tau: 0, nA: N0_ATOMS, nB: N0_ATOMS });
  state.nextHistTau = 0.15;
  updateReadoutsAndGraph();
}

function updateReadoutsAndGraph() {
  if (!state) return;
  const { params, ui, sampleA, sampleB, tau, labels, root, history } = state;
  const iso = getIsotopeSpec(params);
  const hlA = iso.halfLife;
  const hlB = hlA * params.halfLifeRatio;
  const lambdaA = Math.LN2 / hlA;
  const lambdaB = Math.LN2 / hlB;
  const realT = tau * hlA;

  // Theoretical instantaneous activities (normalized to A0,A = 1.00)
  const relActA = Math.exp(-Math.LN2 * tau);
  const relActB = (1 / params.halfLifeRatio) * Math.exp(-(Math.LN2 / params.halfLifeRatio) * tau);

  // Update 3D meters
  sampleA.meter.setReading(
    `N_A = ${sampleA.remaining}`,
    `A_A/A₀ = ${(relActA * 100).toFixed(0)}%`,
    sampleA.remaining / N0_ATOMS
  );
  sampleB.meter.setReading(
    `N_B = ${sampleB.remaining}`,
    `A_B/A₀A = ${(relActB * 100).toFixed(0)}%`,
    sampleB.remaining / N0_ATOMS
  );

  // 3D floating labels
  const xA = params.compareTwo ? -3.25 : 0;
  setDynamicLabel(
    labels,
    root,
    'lblA',
    `Sample A: ${iso.symbol} (t½ = ${hlA.toFixed(1)} ${iso.unit})`,
    new THREE.Vector3(xA, 3.15, 0),
    { color: '#fda4af', fontSize: 23, scale: 0.0082 }
  );
  if (params.compareTwo) {
    setDynamicLabel(
      labels,
      root,
      'lblB',
      `Sample B: t½ = ${hlB.toFixed(1)} ${iso.unit} (${params.halfLifeRatio.toFixed(2)}×)`,
      new THREE.Vector3(3.25, 3.15, 0),
      { color: '#7dd3fc', fontSize: 23, scale: 0.0082 }
    );
  } else {
    hideLabel(labels, 'lblB');
  }

  const ratioNote = params.compareTwo
    ? params.halfLifeRatio > 1
      ? `Equal N₀ = 500: Sample A has shorter t½ → larger λ → ${params.halfLifeRatio.toFixed(1)}× higher initial activity A₀!`
      : params.halfLifeRatio < 1
        ? `Equal N₀ = 500: Sample B has shorter t½ → ${(1 / params.halfLifeRatio).toFixed(1)}× higher initial activity A₀B, then decays faster & crosses below A_A!`
        : `Equal half-lives (t½B = t½A): both lattices decay at the same statistical rate.`
    : `Each sphere in the 3D crystal lattice decays independently with probability λ dt; green spheres are stable daughter nuclei (${iso.daughter}).`;

  ui.setHUD({
    formulaLatex: `N(t) = N_0 e^{-\\lambda t}, \\quad A(t) = \\lambda N(t) = A_0 e^{-\\lambda t}, \\quad \\lambda = \\frac{\\ln 2}{t_{1/2}}`,
    metrics: [
      { label: `Time (${iso.unit})`, value: `${realT.toFixed(1)} ${iso.unit} (${tau.toFixed(2)} t½)`, tone: 'accent' },
      { label: `Sample A (${iso.symbol})`, value: `${sampleA.remaining} / ${N0_ATOMS}`, tone: 'rose' },
      { label: `Decay Const λ_A`, value: `${lambdaA.toFixed(3)} ${iso.unit}⁻¹`, tone: 'amber' },
      params.compareTwo
        ? { label: `Sample B (A_B/A₀A)`, value: `${sampleB.remaining} · ${(relActB * 100).toFixed(0)}%`, tone: 'emerald' }
        : { label: `Daughter (${iso.daughter})`, value: `${N0_ATOMS - sampleA.remaining}`, tone: 'emerald' },
    ],
    badge: {
      text: params.compareTwo ? `A₀B / A₀A = ${(1 / params.halfLifeRatio).toFixed(2)}×` : `${iso.symbol} → ${iso.daughter} (${iso.mode})`,
      tone: 'info',
    },
    note: ratioNote,
  });

  // Graph Mode 1: Parent N(t) & Daughter N_D(t) vs tau (t / t½A)
  const curveNA = [];
  const curveNDA = [];
  const curveNB = [];
  const curveActA = [];
  const curveActB = [];
  const maxActY = Math.max(1.15, (1 / params.halfLifeRatio) * 1.12);

  for (let x = 0; x <= MAX_TAU + 0.01; x += 0.1) {
    const nA = N0_ATOMS * Math.pow(0.5, x);
    const nB = N0_ATOMS * Math.pow(0.5, x / params.halfLifeRatio);
    curveNA.push({ x, y: nA });
    curveNDA.push({ x, y: N0_ATOMS - nA });
    curveNB.push({ x, y: nB });
    curveActA.push({ x, y: Math.pow(0.5, x) });
    curveActB.push({ x, y: (1 / params.halfLifeRatio) * Math.pow(0.5, x / params.halfLifeRatio) });
  }

  const mcNA = history.map((h) => ({ x: h.tau, y: h.nA, color: '#fb7185', r: 2.5 }));
  const mcNB = params.compareTwo
    ? history.map((h) => ({ x: h.tau, y: h.nB, color: '#38bdf8', r: 2.3 }))
    : [];

  // Crossover time for activities when halfLifeRatio != 1
  const guidesAct = [];
  if (params.compareTwo && Math.abs(params.halfLifeRatio - 1) > 0.05) {
    const r = params.halfLifeRatio;
    const tCross = (Math.log(1 / r) / (Math.LN2 * (1 / r - 1)));
    if (tCross > 0 && tCross < MAX_TAU) {
      guidesAct.push({ x: tCross, color: '#facc15', label: `A_A = A_B at ${tCross.toFixed(2)} t½` });
    }
  }

  ui.setGraph({
    modes: [
      {
        tabLabel: 'N(t) & Daughter',
        title: `Parent N(t) & Daughter N_D(t) — ${iso.symbol}`,
        subtitle: params.compareTwo
          ? 'Rose: Sample A · Emerald: Daughter A · Sky dashed: Sample B'
          : 'Rose: Parent N(t) · Emerald: Daughter N_D(t) = N₀(1 − e⁻ˡᵗ)',
        xLabel: 'Time in Half-Lives (t / t½A)',
        yLabel: 'Number of Nuclei',
        xMin: 0,
        xMax: MAX_TAU,
        yMin: 0,
        yMax: N0_ATOMS + 25,
        xTicks: 5,
        yTicks: 5,
        formatX: (v) => `${v.toFixed(0)} t½`,
        formatY: (v) => String(Math.round(v)),
        series: [
          { points: curveNA, color: '#f43f5e', width: 2.2 },
          { points: curveNDA, color: '#34d399', width: 2.0 },
          ...(params.compareTwo ? [{ points: curveNB, color: '#38bdf8', width: 2.0, dash: [5, 4] }] : []),
        ],
        scatter: [...mcNA, ...mcNB],
        guides: [{ y: N0_ATOMS / 2, color: 'rgba(250, 204, 21, 0.65)', label: `N₀/2 = ${N0_ATOMS / 2}` }],
        currentPoint: { x: tau, y: sampleA.remaining, color: '#facc15' },
        badgeText: `N_A=${sampleA.remaining}, N_D=${N0_ATOMS - sampleA.remaining}`,
      },
      {
        tabLabel: 'Activity A(t)',
        title: 'Activity Comparison: A(t) = λN(t)',
        subtitle: 'Shorter half-life gives HIGHER initial activity A₀ = (ln 2 / t½) N₀',
        xLabel: 'Time in Half-Lives (t / t½A)',
        yLabel: 'Relative Activity A(t) / A₀A',
        xMin: 0,
        xMax: MAX_TAU,
        yMin: 0,
        yMax: maxActY,
        xTicks: 5,
        yTicks: 5,
        formatX: (v) => `${v.toFixed(0)} t½`,
        formatY: (v) => v.toFixed(2),
        series: [
          { points: curveActA, color: '#f43f5e', width: 2.3 },
          ...(params.compareTwo ? [{ points: curveActB, color: '#38bdf8', width: 2.2 }] : []),
        ],
        guides: guidesAct,
        currentPoint: { x: tau, y: relActA, color: '#facc15' },
        badgeText: params.compareTwo
          ? `A₀B / A₀A = ${(1 / params.halfLifeRatio).toFixed(2)}`
          : `A(t) = ${(relActA * 100).toFixed(1)}% A₀`,
      },
    ],
  });
}

export default {
  id: 'exponentialDecayActivity',
  title: 'Exponential Decay & Activity (A = λN)',
  shortTitle: 'Decay Law & Activity',
  formulaPreview: 'N = N₀e⁻ˡᵗ,  A = λN',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 19h16M4 19V5"/><path d="M5 6c2 8 6 11 14 12" stroke-width="2.1"/><path d="M5 18c2-8 6-11 14-12" stroke-dasharray="2.5 2.5" opacity="0.6"/></svg>`,
  description:
    'Watch 500 glowing parent nuclei in a 3D crystal lattice transmute stochastically into daughter atoms, and compare two equal-N₀ isotopes with different half-lives to master A = λN.',
  cameraPreset: {
    pos3D: [0.3, 6.8, 13.6],
    target3D: [0, 1.85, 0.3],
    view2D: 'side',
    orthoHeight: 8.8,
    target2D: [0, 1.85, 0.3],
  },
  defaultParams: {
    isotopeA: 'Rn220',
    halfLifeA: 10,
    compareTwo: true,
    halfLifeRatio: 2.0,
  },
  controls: [
    {
      key: 'isotopeA',
      label: 'Sample A Isotope',
      type: 'segmented',
      options: [
        { value: 'Rn220', label: '²²⁰Rn' },
        { value: 'Tc99m', label: '⁹⁹ᵐTc' },
        { value: 'I131', label: '¹³¹I' },
        { value: 'Co60', label: '⁶⁰Co' },
        { value: 'custom', label: 'Custom' },
      ],
    },
    {
      key: 'halfLifeA',
      label: 'Custom Half-Life t½A',
      type: 'range',
      min: 2,
      max: 30,
      step: 1,
      unit: 'u',
      enabledWhen: (p) => p.isotopeA === 'custom',
    },
    {
      key: 'compareTwo',
      label: 'Compare Two Samples (A vs B)',
      type: 'toggle',
      hint: 'Both start with equal N₀ = 500 nuclei so you can compare A = λN directly.',
    },
    {
      key: 'halfLifeRatio',
      label: 'Sample B Half-Life Ratio (t½B / t½A)',
      type: 'range',
      min: 0.25,
      max: 4.0,
      step: 0.25,
      decimals: 2,
      unit: '×',
      enabledWhen: (p) => Boolean(p.compareTwo),
    },
    {
      key: 'resetSample',
      label: 'Reset Crystal Samples (t = 0)',
      type: 'button',
    },
  ],

  init(parentGroup, ui) {
    const root = new THREE.Group();
    const sampleA = createCrystalSample('Sample A', '#fb7185', RAD_COLORS.ALPHA);
    const sampleB = createCrystalSample('Sample B', '#38bdf8', RAD_COLORS.BETA_MINUS);
    sampleA.group.position.set(-3.25, 0, 0);
    sampleB.group.position.set(3.25, 0, 0);
    root.add(sampleA.group, sampleB.group);

    // Pool of 36 emitted radiation sparks
    const rays = [];
    const rGeom = new THREE.SphereGeometry(0.065, 8, 8);
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(
        rGeom,
        new THREE.MeshBasicMaterial({ color: 0xfacc15, toneMapped: false })
      );
      m.visible = false;
      root.add(m);
      rays.push({
        mesh: m,
        active: false,
        life: 0,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
      });
    }

    parentGroup.add(root);

    state = {
      root,
      ui,
      sampleA,
      sampleB,
      rays,
      labels: new Map(),
      params: { ...this.defaultParams },
      tau: 0,
      history: [],
      nextHistTau: 0.15,
      hudAccum: 0,
    };
    resetSamples();
  },

  update(nextParams) {
    if (!state) return;
    const prev = state.params;
    const resetNeeded =
      nextParams.isotopeA !== prev.isotopeA ||
      nextParams.halfLifeA !== prev.halfLifeA ||
      nextParams.halfLifeRatio !== prev.halfLifeRatio;
    state.params = { ...nextParams };

    const iso = getIsotopeSpec(nextParams);
    state.sampleA.glowTrim.material.color.setHex(iso.parentColor);
    state.sampleA.glowTrim.material.emissive.setHex(iso.parentColor);

    state.sampleB.group.visible = Boolean(nextParams.compareTwo);
    state.sampleA.group.position.x = nextParams.compareTwo ? -3.25 : 0;

    if (resetNeeded) {
      resetSamples();
    } else {
      updateReadoutsAndGraph();
    }
  },

  onAction(actionKey) {
    if (!state || actionKey !== 'resetSample') return;
    state.ui.audio.playClick({ freq: 880, gain: 0.14 });
    resetSamples();
  },

  tick(elapsed, dt) {
    if (!state) return;
    const { sampleA, sampleB, params, ui, rays } = state;
    const iso = getIsotopeSpec(params);

    if (state.tau < MAX_TAU) {
      state.tau = Math.min(MAX_TAU, state.tau + dt / REAL_SEC_PER_HL);
    }

    const decA = updateSampleVisuals(sampleA, state.tau, dt, iso.parentColor, iso.daughterColor, iso.parentColor);
    const decB = params.compareTwo
      ? updateSampleVisuals(sampleB, state.tau, dt, 0x38bdf8, 0x14b8a6, 0x38bdf8)
      : 0;

    if (decA > 0 || decB > 0) {
      ui.audio.playGeigerClick({ gain: 0.2, pitch: decA > 0 ? 2350 : 2900 });
    }

    // Record history points for graph scatter
    if (state.tau >= state.nextHistTau) {
      state.history.push({ tau: state.tau, nA: sampleA.remaining, nB: sampleB.remaining });
      state.nextHistTau += 0.16;
    }

    // Update emitted radiation sparks
    for (const r of rays) {
      if (!r.active) continue;
      r.life -= dt;
      if (r.life <= 0) {
        r.active = false;
        r.mesh.visible = false;
      } else {
        r.pos.addScaledVector(r.vel, dt);
        r.mesh.position.copy(r.pos);
        r.mesh.scale.setScalar(clamp(r.life / 0.55, 0.2, 1.1));
      }
    }

    state.hudAccum += dt;
    if (state.hudAccum >= 0.22) {
      state.hudAccum = 0;
      updateReadoutsAndGraph();
    }
  },

  dispose() {
    if (state) {
      state.labels.clear();
      state.history.length = 0;
      state = null;
    }
  },
};
