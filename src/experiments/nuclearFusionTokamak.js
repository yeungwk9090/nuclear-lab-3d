/**
 * Experiment: Nuclear Fusion, Coulomb Barrier & Tokamak
 *
 * Dual-mode 3D Apparatus:
 *  - Mode 'micro': Head-on nuclear collision stage demonstrating electrostatic Coulomb
 *    repulsion at low temperature vs quantum tunneling & exothermic fusion at 100–250 MK.
 *  - Mode 'tokamak': 3D toroidal magnetic confinement Tokamak with 12 D-shaped copper
 *    toroidal field coils, central solenoid, glowing plasma torus, helical B-field lines,
 *    and streaming plasma ions.
 */
import * as THREE from 'three';
import {
  LAB_CONSTANTS,
  PHYS,
  RAD_COLORS,
  clamp,
  lerp,
  makeAnodizedMat,
  makeCopperMat,
  makeGlassMat,
  makeMetalMat,
  makeEmissiveMat,
  createNucleusCluster,
  createDynamicLine,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const REACTIONS = {
  DT: {
    key: 'DT',
    label: '²H + ³H → ⁴He + n',
    latex: '^{2}_{1}\\text{H} + ^{3}_{1}\\text{H} \\rightarrow ^{4}_{2}\\text{He}\\,(3.5\\text{ MeV}) + ^{1}_{0}\\text{n}\\,(14.1\\text{ MeV})',
    z1: 1,
    z2: 1,
    a1: 2,
    a2: 3,
    p1: 1,
    n1: 1,
    p2: 1,
    n2: 2,
    heavyP: 2,
    heavyN: 2,
    heavyLabel: '⁴He (3.52 MeV)',
    lightIsProton: false,
    lightLabel: 'n (14.07 MeV)',
    qMeV: 17.59,
    keHeavyMeV: 3.52,
    keLightMeV: 14.07,
    rNucFm: 4.2,
    tunnelThresholdMK: 75,
    peakTempMK: 155,
    energyPerKgTJ: 339,
    note: 'Lowest ignition temperature & huge 17.6 MeV yield — primary fuel for ITER and commercial tokamaks!',
  },
  DD: {
    key: 'DD',
    label: '²H + ²H → ³He + n',
    latex: '^{2}_{1}\\text{H} + ^{2}_{1}\\text{H} \\rightarrow ^{3}_{2}\\text{He}\\,(0.82\\text{ MeV}) + ^{1}_{0}\\text{n}\\,(2.45\\text{ MeV})',
    z1: 1,
    z2: 1,
    a1: 2,
    a2: 2,
    p1: 1,
    n1: 1,
    p2: 1,
    n2: 1,
    heavyP: 2,
    heavyN: 1,
    heavyLabel: '³He (0.82 MeV)',
    lightIsProton: false,
    lightLabel: 'n (2.45 MeV)',
    qMeV: 3.27,
    keHeavyMeV: 0.82,
    keLightMeV: 2.45,
    rNucFm: 3.8,
    tunnelThresholdMK: 130,
    peakTempMK: 240,
    energyPerKgTJ: 79,
    note: 'Abundant deuterium fuel from seawater, but requires higher plasma temperature than D–T.',
  },
  DHe3: {
    key: 'DHe3',
    label: '²H + ³He → ⁴He + p',
    latex: '^{2}_{1}\\text{H} + ^{3}_{2}\\text{He} \\rightarrow ^{4}_{2}\\text{He}\\,(3.67\\text{ MeV}) + ^{1}_{1}\\text{p}\\,(14.68\\text{ MeV})',
    z1: 1,
    z2: 2,
    a1: 2,
    a2: 3,
    p1: 1,
    n1: 1,
    p2: 2,
    n2: 1,
    heavyP: 2,
    heavyN: 2,
    heavyLabel: '⁴He (3.67 MeV)',
    lightIsProton: true,
    lightLabel: 'p (14.68 MeV)',
    qMeV: 18.35,
    keHeavyMeV: 3.67,
    keLightMeV: 14.68,
    rNucFm: 4.2,
    tunnelThresholdMK: 175,
    peakTempMK: 250,
    energyPerKgTJ: 353,
    note: 'Aneutronic (no neutrons!) with 18.35 MeV yield, but Z₂ = 2 doubles the Coulomb barrier!',
  },
};

// Coulomb constant e² / (4πε₀) in MeV·fm = 1.439965 MeV·fm
const KE2_MEV_FM = 1.439965;

/** Exact Coulomb repulsion + short-range Woods-Saxon nuclear well U(r) in MeV. */
function potentialMeV(rFm, rx) {
  const r = Math.max(0.5, rFm);
  const coulomb = (rx.z1 * rx.z2 * KE2_MEV_FM) / Math.max(r, rx.rNucFm * 0.72);
  const wellDepth = -2.2; // Visual well depth in MeV (capped nicely so barrier peak stays readable)
  const nuclear = wellDepth / (1 + Math.exp((r - rx.rNucFm * 0.92) / 0.35));
  return coulomb + nuclear;
}

/** Parametric Gamow-peak fusion reactivity <σv>(T) in 10⁻²² m³/s (physically scaled). */
function reactivityVal(tempMK, rxKey) {
  const TkeV = Math.max(0.5, tempMK * 0.08617);
  if (rxKey === 'DT') {
    const val = 9.2 * Math.pow(TkeV / 13.5, -0.66) * Math.exp(-19.94 / Math.pow(TkeV, 1 / 3)) * 1850;
    return clamp(val, 0, 10);
  }
  if (rxKey === 'DD') {
    const val = 0.28 * Math.pow(TkeV / 20, -0.66) * Math.exp(-18.76 / Math.pow(TkeV, 1 / 3)) * 900;
    return clamp(val, 0, 10);
  }
  // D-³He: higher Gamow constant due to Z₁Z₂ = 2
  const val = 4.2 * Math.pow(TkeV / 35, -0.66) * Math.exp(-31.4 / Math.pow(TkeV, 1 / 3)) * 8500;
  return clamp(val, 0, 10);
}

const STAGE_Y = 2.45;
const TORUS_R = 2.65;
const MAX_PLASMA_IONS = 84;
const CYCLE_DUR = 3.8;

const state = {
  root: null,
  ui: null,
  params: null,
  labels: new Map(),

  microGroup: null,
  tokamakGroup: null,

  // Micro collision meshes
  nucA: null,
  nucB: null,
  prodHeavy: null,
  prodLight: null,
  barrierDome: null,
  flashSphere: null,
  shockRing: null,
  repelRing: null,
  activeReactionKey: '',
  cycleT: 0,
  fusionPlayedThisCycle: false,

  // Tokamak meshes
  plasmaTorus: null,
  plasmaMat: null,
  helicalLines: [],
  plasmaIons: [],
  plasmaSpark: null,
};

function rebuildMicroNuclei(rx) {
  if (!state.microGroup) return;
  for (const key of ['nucA', 'nucB', 'prodHeavy', 'prodLight']) {
    if (state[key]) {
      state.microGroup.remove(state[key]);
      disposeObject3D(state[key]);
      state[key] = null;
    }
  }

  state.nucA = createNucleusCluster({ protons: rx.p1, neutrons: rx.n1, nucleonRadius: 0.22, seed: 1 });
  state.nucB = createNucleusCluster({ protons: rx.p2, neutrons: rx.n2, nucleonRadius: 0.22, seed: 5 });
  state.prodHeavy = createNucleusCluster({ protons: rx.heavyP, neutrons: rx.heavyN, nucleonRadius: 0.21, seed: 9 });
  state.prodLight = createNucleusCluster({
    protons: rx.lightIsProton ? 1 : 0,
    neutrons: rx.lightIsProton ? 0 : 1,
    nucleonRadius: 0.19,
    seed: 13,
  });

  state.prodHeavy.visible = false;
  state.prodLight.visible = false;
  state.microGroup.add(state.nucA, state.nucB, state.prodHeavy, state.prodLight);
  state.activeReactionKey = rx.key;
}

function updateHelicalFieldLines(bFieldT) {
  const turns = 2 + Math.round(bFieldT * 0.45);
  const minorR = lerp(0.95, 0.72, clamp((bFieldT - 2) / 10, 0, 1));
  const segs = 140;

  for (let l = 0; l < state.helicalLines.length; l++) {
    const phase0 = (l * Math.PI * 2) / state.helicalLines.length;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const phi = (i / segs) * Math.PI * 2;
      const theta = phi * turns + phase0;
      const rRing = TORUS_R + minorR * Math.cos(theta);
      pts.push(
        new THREE.Vector3(
          rRing * Math.cos(phi),
          STAGE_Y + minorR * Math.sin(theta),
          rRing * Math.sin(phi)
        )
      );
    }
    state.helicalLines[l].setPoints(pts);
  }
}

function updateAudio(params) {
  if (!state.ui?.audio) return;
  if (params.viewMode === 'tokamak') {
    const tFrac = clamp((params.plasmaTempMK - 10) / 240, 0, 1);
    const bFrac = clamp((params.bFieldT - 2) / 10, 0, 1);
    state.ui.audio.setContinuous({ kind: 'plasma', intensity: 0.25 + tFrac * 0.45 + bFrac * 0.25 });
  } else {
    state.ui.audio.silence();
  }
}

function updateHUDAndGraph() {
  const { ui, params } = state;
  if (!ui || !params) return;

  const rx = REACTIONS[params.reaction] || REACTIONS.DT;
  const barrierMeV = (rx.z1 * rx.z2 * KE2_MEV_FM) / rx.rNucFm;
  // Mean thermal KE (3/2) k_B T in MeV
  const thermalKeMeV = (1.5 * PHYS.K_B * params.plasmaTempMK * 1e6) / PHYS.MEV_TO_J;
  const willFuse = params.plasmaTempMK >= rx.tunnelThresholdMK;
  const reactRate = reactivityVal(params.plasmaTempMK, rx.key);

  const badgeText =
    params.viewMode === 'tokamak'
      ? willFuse
        ? `Burning Plasma (${params.bFieldT.toFixed(1)} T)`
        : 'Heating Plasma (Sub-Ignition)'
      : willFuse
        ? 'Quantum Tunneling → FUSION!'
        : 'Coulomb Repulsion (Bounce)';
  const badgeTone = willFuse ? 'good' : 'warn';

  ui.setHUD({
    formulaLatex: rx.latex,
    formulaText: `${rx.label} + ${rx.qMeV.toFixed(2)} MeV`,
    badge: { text: badgeText, tone: badgeTone },
    metrics: [
      { label: 'Energy Yield Q', value: ui.formatEnergy(rx.qMeV, 2), tone: 'emerald' },
      { label: 'Coulomb Barrier U_B', value: ui.formatEnergy(barrierMeV, 3), tone: 'rose' },
      { label: 'Mean Thermal KE', value: ui.formatEnergy(thermalKeMeV, 4), tone: 'amber' },
      { label: 'Reactivity ⟨σv⟩', value: `${reactRate.toFixed(2)}×10⁻²²`, tone: 'accent' },
      { label: 'Energy / kg Fuel', value: `${rx.energyPerKgTJ} TJ/kg`, tone: 'emerald' },
    ],
    note: willFuse
      ? `At ${params.plasmaTempMK} MK, fast tail ions quantum-tunnel through the ${ui.formatEnergy(barrierMeV, 2)} barrier!`
      : `Mean thermal KE (${ui.formatEnergy(thermalKeMeV, 3)}) is far below the ${ui.formatEnergy(barrierMeV, 2)} Coulomb barrier — raise T above ${rx.tunnelThresholdMK} MK!`,
  });

  // Mode 1: Coulomb Barrier Potential U(r) vs r
  const potPts = [];
  for (let r = 0.8; r <= 24; r += 0.35) {
    potPts.push({ x: r, y: clamp(potentialMeV(r, rx), -2.0, 1.0) });
  }

  // Mode 2: Reactivity vs Plasma Temp T
  const dtPts = [];
  const ddPts = [];
  const dhePts = [];
  for (let T = 10; T <= 250; T += 5) {
    dtPts.push({ x: T, y: reactivityVal(T, 'DT') });
    ddPts.push({ x: T, y: reactivityVal(T, 'DD') });
    dhePts.push({ x: T, y: reactivityVal(T, 'DHe3') });
  }

  ui.setGraph({
    modes: [
      {
        tabLabel: 'Coulomb Barrier U(r)',
        title: `Nuclear Potential U(r) vs Separation (${rx.label})`,
        subtitle: 'Repulsive 1/r Coulomb hill plunges into attractive strong-force well at r ≈ 4 fm',
        xLabel: 'Nuclear Separation r (fm)',
        yLabel: 'Potential Energy U (MeV)',
        xMin: 0,
        xMax: 24,
        yMin: -1.6,
        yMax: 0.9,
        xTicks: 6,
        yTicks: 5,
        formatX: (v) => `${v.toFixed(0)}`,
        formatY: (v) => v.toFixed(2),
        badgeText: `Barrier U_B = ${barrierMeV.toFixed(3)} MeV · Thermal KE = ${(thermalKeMeV * 1000).toFixed(1)} keV`,
        guides: [
          { y: thermalKeMeV, color: '#38bdf8', dash: [4, 3], label: 'Thermal KE (3/2 kT)' },
          { y: Math.min(0.85, thermalKeMeV * 5), color: '#facc15', dash: [2, 3], label: 'Hot Maxwell Tail (5×kT)' },
          { x: rx.rNucFm, color: '#34d399', dash: [3, 3], label: 'Strong Force Range' },
        ],
        series: [{ color: '#fb7185', width: 2.2, points: potPts }],
        currentPoint: {
          x: clamp((rx.z1 * rx.z2 * KE2_MEV_FM) / Math.max(0.01, thermalKeMeV * 5), rx.rNucFm, 23),
          y: Math.min(0.85, thermalKeMeV * 5),
          color: willFuse ? '#34d399' : '#facc15',
        },
      },
      {
        tabLabel: 'Reactivity & Fuel Table',
        title: 'Fusion Reactivity ⟨σv⟩ vs Plasma Temperature',
        subtitle: 'Amber: D–T · Cyan: D–³He · Violet: D–D (units: 10⁻²² m³/s)',
        xLabel: 'Plasma Temperature T (MK)',
        yLabel: '⟨σv⟩ (10⁻²² m³/s)',
        xMin: 10,
        xMax: 250,
        yMin: 0,
        yMax: 10,
        xTicks: 6,
        yTicks: 5,
        formatX: (v) => `${Math.round(v)}`,
        formatY: (v) => v.toFixed(1),
        badgeText: `${params.reaction} @ ${params.plasmaTempMK} MK: ${reactRate.toFixed(2)}×10⁻²² m³/s`,
        guides: [{ x: 150, color: '#34d399', dash: [4, 3], label: 'ITER Target (~150 MK)' }],
        series: [
          { color: '#facc15', width: 2.2, fill: 'rgba(250,204,21,0.10)', points: dtPts },
          { color: '#38bdf8', width: 1.8, points: dhePts },
          { color: '#a78bfa', width: 1.7, points: ddPts },
        ],
        currentPoint: { x: params.plasmaTempMK, y: reactRate, color: '#facc15' },
        table: {
          title: 'Energy Released per kg of Fuel (Fusion vs Fission vs Coal)',
          headers: ['Energy Source', 'Energy / kg', 'Relative to Coal'],
          rows: [
            ['D–T Nuclear Fusion', { text: '339 TJ / kg', tone: 'emerald' }, '11,300,000 ×'],
            ['²³⁵U Nuclear Fission', { text: '82 TJ / kg', tone: 'amber' }, '2,730,000 ×'],
            ['Bituminous Coal', { text: '30 MJ / kg', tone: 'rose' }, '1 ×'],
          ],
        },
      },
    ],
  });
}

export default {
  id: 'nuclearFusionTokamak',
  title: 'Nuclear Fusion, Coulomb Barrier & Tokamak',
  shortTitle: 'Fusion & Tokamak',
  formulaPreview: '²H + ³H → ⁴He + n + 17.6 MeV',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="12" rx="9" ry="5"/><ellipse cx="12" cy="12" rx="4" ry="2"/><path d="M7 7.5c2 3 8 6 10 9"/></svg>`,
  description:
    'Switch between a microscopic D+T Coulomb barrier collision stage and a 3D toroidal Tokamak with 12 copper field coils and swirling plasma ions to explore ignition temperatures and magnetic confinement.',
  cameraPreset: {
    pos3D: [0.6, 5.8, 14.2],
    target3D: [0, 2.45, 0],
    view2D: 'side',
    orthoHeight: 9.0,
    target2D: [0, 2.45, 0],
  },
  defaultParams: {
    viewMode: 'micro',
    plasmaTempMK: 120,
    bFieldT: 6.0,
    reaction: 'DT',
  },
  controls: [
    {
      key: 'viewMode',
      type: 'segmented',
      label: 'Apparatus Mode',
      options: [
        { value: 'micro', label: 'Micro Collision' },
        { value: 'tokamak', label: '3D Tokamak' },
      ],
      hint: 'Compare microscopic barrier tunneling against macroscopic toroidal confinement.',
    },
    {
      key: 'plasmaTempMK',
      type: 'range',
      label: 'Plasma Temperature T',
      min: 10,
      max: 250,
      step: 5,
      unit: 'MK',
      hint: 'Raise above ~75 MK (D–T) to tunnel through the Coulomb barrier!',
    },
    {
      key: 'bFieldT',
      type: 'range',
      label: 'Toroidal B-Field',
      min: 2,
      max: 12,
      step: 0.5,
      unit: 'T',
      decimals: 1,
      enabledWhen: (p) => p.viewMode === 'tokamak',
      hint: 'Stronger magnetic field tightens plasma confinement & helical pitch.',
    },
    {
      key: 'reaction',
      type: 'segmented',
      label: 'Fusion Reaction',
      options: [
        { value: 'DT', label: 'D + T' },
        { value: 'DD', label: 'D + D' },
        { value: 'DHe3', label: 'D + ³He' },
      ],
      hint: 'D+T: 17.6 MeV · D+D: 3.27 MeV · D+³He: 18.3 MeV (higher Z barrier).',
    },
    {
      key: 'triggerCollision',
      type: 'button',
      label: 'Trigger Collision',
      enabledWhen: (p) => p.viewMode === 'micro',
      hint: 'Immediately fires a fresh head-on pair of nuclei into the barrier.',
    },
  ],

  init(parentGroup, ui) {
    state.ui = ui;
    state.labels = new Map();
    state.helicalLines = [];
    state.plasmaIons = [];
    state.activeReactionKey = '';
    state.cycleT = 0;
    state.fusionPlayedThisCycle = false;

    const root = new THREE.Group();
    root.position.y = LAB_CONSTANTS.TABLE_Y;
    state.root = root;

    // ─── MODE 1: MICROSCOPIC COLLISION STAGE ─────────────────────────
    const microGroup = new THREE.Group();
    state.microGroup = microGroup;

    // Left & right accelerator rings on stands
    for (const sx of [-1, 1]) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 1.3), makeAnodizedMat(0x162033));
      base.position.set(sx * 4.5, 0.12, 0);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, STAGE_Y - 0.8, 12), makeMetalMat(0x64748b));
      post.position.set(sx * 4.5, (STAGE_Y - 0.8) / 2 + 0.12, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.085, 14, 32), makeCopperMat());
      ring.rotation.y = Math.PI / 2;
      ring.position.set(sx * 4.5, STAGE_Y, 0);
      const innerGlow = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.03, 10, 28),
        makeEmissiveMat(0x38bdf8, 0.9)
      );
      innerGlow.rotation.y = Math.PI / 2;
      innerGlow.position.set(sx * 4.5, STAGE_Y, 0);
      microGroup.add(base, post, ring, innerGlow);
    }

    // Translucent vacuum collision tube
    const vacTube = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 8.8, 28, 1, true),
      makeGlassMat({ color: 0xbae6fd, opacity: 0.14, transmission: 0.65 })
    );
    vacTube.rotation.z = Math.PI / 2;
    vacTube.position.set(0, STAGE_Y, 0);
    microGroup.add(vacTube);

    // Glowing electrostatic Coulomb barrier shell at center
    const barrierDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 24, 18),
      new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.18,
        wireframe: true,
      })
    );
    barrierDome.position.set(0, STAGE_Y, 0);
    microGroup.add(barrierDome);
    state.barrierDome = barrierDome;

    // Fusion flash sphere + shockwave ring + repulsion bounce ring
    const flashSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 20, 16),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    flashSphere.position.set(0, STAGE_Y, 0);
    const shockRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.8, 0.055, 10, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    shockRing.position.set(0, STAGE_Y, 0);
    const repelRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.65, 0.045, 10, 28),
      new THREE.MeshBasicMaterial({
        color: 0xfb7185,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    repelRing.rotation.y = Math.PI / 2;
    repelRing.position.set(0, STAGE_Y, 0);
    microGroup.add(flashSphere, shockRing, repelRing);
    state.flashSphere = flashSphere;
    state.shockRing = shockRing;
    state.repelRing = repelRing;
    root.add(microGroup);

    // ─── MODE 2: 3D TOROIDAL TOKAMAK CHAMBER ─────────────────────────
    const tokamakGroup = new THREE.Group();
    tokamakGroup.visible = false;
    state.tokamakGroup = tokamakGroup;

    // Heavy circular cryostat pedestal
    const cryoBase = new THREE.Mesh(
      new THREE.CylinderGeometry(4.1, 4.4, 0.42, 40),
      makeAnodizedMat(0x131d31, 0.48, 0.72)
    );
    cryoBase.position.y = 0.21;
    cryoBase.receiveShadow = true;
    tokamakGroup.add(cryoBase);

    // Central solenoid magnetic column
    const solenoid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.88, 3.7, 28),
      makeAnodizedMat(0x1e293b, 0.35, 0.85)
    );
    solenoid.position.y = STAGE_Y;
    solenoid.castShadow = true;
    tokamakGroup.add(solenoid);

    const solCoilMat = makeCopperMat(0xd97742);
    for (let k = -3; k <= 3; k++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.08, 10, 28), solCoilMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = STAGE_Y + k * 0.42;
      tokamakGroup.add(band);
    }

    // 12 D-shaped Copper Toroidal Field (TF) Coils arranged radially
    const dShapePts = [
      new THREE.Vector3(1.15, -1.55, 0),
      new THREE.Vector3(1.15, 1.55, 0),
      new THREE.Vector3(2.45, 1.65, 0),
      new THREE.Vector3(3.95, 1.05, 0),
      new THREE.Vector3(4.15, 0, 0),
      new THREE.Vector3(3.95, -1.05, 0),
      new THREE.Vector3(2.45, -1.65, 0),
      new THREE.Vector3(1.15, -1.55, 0),
    ];
    const dCurve = new THREE.CatmullRomCurve3(dShapePts, true, 'catmullrom', 0.25);
    const tfGeom = new THREE.TubeGeometry(dCurve, 44, 0.13, 10, true);
    const tfMat = makeCopperMat(0xd97742);

    for (let i = 0; i < 12; i++) {
      const coil = new THREE.Mesh(tfGeom, tfMat);
      coil.position.y = STAGE_Y;
      coil.rotation.y = (i / 12) * Math.PI * 2;
      coil.castShadow = true;
      tokamakGroup.add(coil);
    }

    // Upper & lower Poloidal Field (PF) horizontal superconducting rings
    const pfMat = makeMetalMat(0x475569, 0.32, 0.85);
    for (const dy of [-1.85, 1.85]) {
      const pf = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.12, 12, 48), pfMat);
      pf.rotation.x = Math.PI / 2;
      pf.position.y = STAGE_Y + dy;
      tokamakGroup.add(pf);
    }

    // Translucent glowing plasma torus
    const plasmaMat = new THREE.MeshBasicMaterial({
      color: 0xe879f9,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const plasmaTorus = new THREE.Mesh(new THREE.TorusGeometry(TORUS_R, 0.82, 22, 64), plasmaMat);
    plasmaTorus.rotation.x = Math.PI / 2;
    plasmaTorus.position.y = STAGE_Y;
    tokamakGroup.add(plasmaTorus);
    state.plasmaTorus = plasmaTorus;
    state.plasmaMat = plasmaMat;

    // 3 Helical magnetic field lines
    const lineColors = [0x38bdf8, 0x22d3ee, 0xfacc15];
    for (let l = 0; l < 3; l++) {
      const dl = createDynamicLine(150, lineColors[l], 0.78);
      tokamakGroup.add(dl);
      state.helicalLines.push(dl);
    }

    // Pre-allocated streaming plasma ions inside torus
    const ionGeom = new THREE.SphereGeometry(0.068, 8, 8);
    const dIonMat = makeEmissiveMat(0x38bdf8, 1.4);
    const tIonMat = makeEmissiveMat(0xf472b6, 1.4);
    for (let i = 0; i < MAX_PLASMA_IONS; i++) {
      const mesh = new THREE.Mesh(ionGeom, i % 2 === 0 ? dIonMat : tIonMat);
      tokamakGroup.add(mesh);
      state.plasmaIons.push({
        mesh,
        phi0: (i / MAX_PLASMA_IONS) * Math.PI * 2,
        theta0: (i * 1.9) % (Math.PI * 2),
        rFrac: 0.25 + ((i * 0.618) % 0.68),
        speedMult: 0.8 + ((i * 0.37) % 0.45),
      });
    }

    // Occasional bright fusion sparkle inside plasma
    const spark = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    tokamakGroup.add(spark);
    state.plasmaSpark = spark;

    root.add(tokamakGroup);
    parentGroup.add(root);
  },

  update(nextParams) {
    state.params = { ...nextParams };
    const rx = REACTIONS[state.params.reaction] || REACTIONS.DT;

    const isTokamak = state.params.viewMode === 'tokamak';
    if (state.microGroup) state.microGroup.visible = !isTokamak;
    if (state.tokamakGroup) state.tokamakGroup.visible = isTokamak;

    if (state.activeReactionKey !== rx.key) {
      rebuildMicroNuclei(rx);
      state.cycleT = 0;
      state.fusionPlayedThisCycle = false;
    }

    // Update Tokamak plasma tint & helical B-field lines
    if (state.plasmaMat) {
      const tNorm = clamp((state.params.plasmaTempMK - 10) / 240, 0, 1);
      const col = new THREE.Color(0xc026d3).lerp(new THREE.Color(0x67e8f9), tNorm);
      state.plasmaMat.color.copy(col);
      state.plasmaMat.opacity = 0.22 + tNorm * 0.26;
    }
    if (state.plasmaTorus) {
      const minorScale = lerp(1.08, 0.82, clamp((state.params.bFieldT - 2) / 10, 0, 1));
      state.plasmaTorus.scale.set(1, 1, minorScale);
    }
    updateHelicalFieldLines(state.params.bFieldT);

    // 3D labels for active mode
    setDynamicLabel(
      state.labels,
      state.microGroup,
      'microTitle',
      `${rx.label} (+${state.ui.formatEnergy(rx.qMeV, 2)})`,
      new THREE.Vector3(0, STAGE_Y + 2.05, 0),
      { color: '#fde047', borderColor: 'rgba(250, 204, 21, 0.5)', fontSize: 25 }
    );
    setDynamicLabel(
      state.labels,
      state.microGroup,
      'barrierLbl',
      state.params.plasmaTempMK >= rx.tunnelThresholdMK ? 'Tunneling → Fusion!' : 'Coulomb Barrier Repulsion',
      new THREE.Vector3(0, STAGE_Y - 1.65, 0),
      {
        color: state.params.plasmaTempMK >= rx.tunnelThresholdMK ? '#34d399' : '#fb7185',
        fontSize: 22,
      }
    );
    setDynamicLabel(
      state.labels,
      state.tokamakGroup,
      'tokamakLbl',
      `Tokamak Plasma · ${state.params.plasmaTempMK} MK · B = ${state.params.bFieldT.toFixed(1)} T`,
      new THREE.Vector3(0, STAGE_Y + 2.45, 0),
      { color: '#67e8f9', borderColor: 'rgba(56, 189, 248, 0.5)', fontSize: 24 }
    );

    updateAudio(state.params);
    updateHUDAndGraph();
  },

  onAudioEnabled(params) {
    if (params) updateAudio(params);
  },

  onAction(actionKey) {
    if (actionKey === 'triggerCollision') {
      state.cycleT = 0;
      state.fusionPlayedThisCycle = false;
      if (state.ui?.audio) state.ui.audio.playClick({ freq: 820, gain: 0.14 });
    }
  },

  tick(elapsed, dt) {
    if (!state.params) return;
    const rx = REACTIONS[state.params.reaction] || REACTIONS.DT;

    if (state.params.viewMode === 'micro') {
      // Microscopic head-on collision animation
      const speedMult = 0.75 + Math.sqrt(state.params.plasmaTempMK / 120) * 0.55;
      state.cycleT += dt * speedMult;
      if (state.cycleT >= CYCLE_DUR) {
        state.cycleT = 0;
        state.fusionPlayedThisCycle = false;
      }

      const willFuse = state.params.plasmaTempMK >= rx.tunnelThresholdMK;
      const impactT = 1.55;

      if (state.barrierDome) {
        state.barrierDome.rotation.y = elapsed * 0.55;
        state.barrierDome.rotation.x = elapsed * 0.25;
        state.barrierDome.scale.setScalar(rx.z2 === 2 ? 1.18 : 0.95);
      }

      if (state.cycleT < impactT) {
        // Approach phase
        const u = clamp(state.cycleT / impactT, 0, 1);
        const minGap = willFuse ? 0.12 : lerp(1.55, 0.55, clamp(state.params.plasmaTempMK / rx.tunnelThresholdMK, 0, 1));
        // Decelerate against Coulomb hill if bouncing
        const ease = willFuse ? u * u : 1 - Math.pow(1 - u, 1.8);
        const xDist = lerp(4.0, minGap, ease);

        state.nucA.visible = true;
        state.nucB.visible = true;
        state.prodHeavy.visible = false;
        state.prodLight.visible = false;
        state.nucA.position.set(-xDist, STAGE_Y, 0);
        state.nucB.position.set(xDist, STAGE_Y, 0);
        state.nucA.rotation.y = elapsed * 2.1;
        state.nucB.rotation.y = -elapsed * 2.1;

        state.flashSphere.material.opacity = 0;
        state.shockRing.material.opacity = 0;
        state.repelRing.material.opacity = !willFuse && u > 0.72 ? (u - 0.72) * 2.6 : 0;
        state.repelRing.scale.setScalar(0.75 + (1 - u) * 0.4);
      } else {
        const post = state.cycleT - impactT;
        const postFrac = clamp(post / (CYCLE_DUR - impactT), 0, 1);

        if (willFuse) {
          if (!state.fusionPlayedThisCycle) {
            state.fusionPlayedThisCycle = true;
            if (state.ui?.audio) state.ui.audio.playFissionPop({ pitch: 330, gain: 0.24 });
          }
          state.nucA.visible = false;
          state.nucB.visible = false;
          state.prodHeavy.visible = true;
          state.prodLight.visible = true;
          state.repelRing.material.opacity = 0;

          // Recoil velocities obey momentum conservation: lighter particle moves ~4× faster!
          const massRatio = (rx.heavyP + rx.heavyN) / 1.0;
          const vLight = 2.25;
          const vHeavy = vLight / massRatio;
          const dirAngle = 0.24;
          state.prodLight.position.set(
            Math.cos(dirAngle) * vLight * post,
            STAGE_Y + Math.sin(dirAngle) * vLight * post,
            0
          );
          state.prodHeavy.position.set(
            -Math.cos(dirAngle) * vHeavy * post,
            STAGE_Y - Math.sin(dirAngle) * vHeavy * post,
            0
          );
          state.prodHeavy.rotation.y = elapsed * 3.0;

          // Golden-white fusion flash & shockwave ring
          const flashFade = Math.max(0, 1 - post / 0.55);
          state.flashSphere.scale.setScalar(0.5 + (1 - flashFade) * 1.9);
          state.flashSphere.material.opacity = flashFade * 0.9;

          const shockFade = Math.max(0, 1 - post / 1.0);
          state.shockRing.scale.setScalar(0.35 + (1 - shockFade) * 3.2);
          state.shockRing.rotation.x = post * 2.5;
          state.shockRing.rotation.y = post * 1.8;
          state.shockRing.material.opacity = shockFade * 0.85;
        } else {
          // Elastic Coulomb bounce apart
          const minGap = lerp(1.55, 0.55, clamp(state.params.plasmaTempMK / rx.tunnelThresholdMK, 0, 1));
          const xDist = lerp(minGap, 4.1, Math.pow(postFrac, 0.78));
          state.nucA.visible = true;
          state.nucB.visible = true;
          state.prodHeavy.visible = false;
          state.prodLight.visible = false;
          state.nucA.position.set(-xDist, STAGE_Y, 0);
          state.nucB.position.set(xDist, STAGE_Y, 0);
          state.flashSphere.material.opacity = 0;
          state.shockRing.material.opacity = 0;
          state.repelRing.material.opacity = Math.max(0, 1 - post / 0.45) * 0.85;
          state.repelRing.scale.setScalar(0.8 + post * 1.6);
        }
      }
    } else {
      // Tokamak swirling plasma ions & fusion flashes
      const ionOmega = (0.8 + Math.sqrt(state.params.plasmaTempMK / 80) * 1.45);
      const qPitch = 2.0 + state.params.bFieldT * 0.42;
      const minorMax = lerp(0.85, 0.62, clamp((state.params.bFieldT - 2) / 10, 0, 1));

      for (let i = 0; i < state.plasmaIons.length; i++) {
        const ion = state.plasmaIons[i];
        const phi = ion.phi0 + elapsed * ionOmega * ion.speedMult;
        const theta = ion.theta0 + phi * qPitch;
        const rLocal = minorMax * ion.rFrac;
        const ringR = TORUS_R + rLocal * Math.cos(theta);
        ion.mesh.position.set(
          ringR * Math.cos(phi),
          STAGE_Y + rLocal * Math.sin(theta),
          ringR * Math.sin(phi)
        );
      }

      if (state.plasmaSpark) {
        const reactStrength = clamp(reactivityVal(state.params.plasmaTempMK, rx.key) / 6.0, 0, 1);
        const pulse = Math.pow(Math.max(0, Math.sin(elapsed * 9.5)), 6);
        const sPhi = (elapsed * 3.7) % (Math.PI * 2);
        state.plasmaSpark.position.set(
          TORUS_R * Math.cos(sPhi),
          STAGE_Y + Math.sin(elapsed * 7.1) * 0.3,
          TORUS_R * Math.sin(sPhi)
        );
        state.plasmaSpark.scale.setScalar(0.4 + pulse * 1.6);
        state.plasmaSpark.material.opacity = reactStrength * pulse * 0.9;
      }
    }
  },

  dispose(parentGroup) {
    if (state.ui?.audio) state.ui.audio.silence();
    if (state.root) {
      parentGroup.remove(state.root);
      disposeObject3D(state.root);
    }
    state.root = null;
    state.labels.clear();
    state.helicalLines = [];
    state.plasmaIons = [];
    state.nucA = null;
    state.nucB = null;
    state.prodHeavy = null;
    state.prodLight = null;
  },
};
