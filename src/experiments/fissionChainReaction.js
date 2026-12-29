/**
 * Experiment: Nuclear Fission & Chain Reaction
 *
 * 3D Apparatus: Cylindrical uranium fuel core lattice (glowing ²³⁵U + dull ²³⁸U),
 * translucent moderator baffles that thermalize fast neutrons, and vertically draggable
 * boron/cadmium control rods. Firing a thermal neutron triggers liquid-drop elongation,
 * fission into ¹⁴¹Ba + ⁹²Kr + 2–3 fast neutrons, and self-sustaining chain reactions.
 */
import * as THREE from 'three';
import {
  LAB_CONSTANTS,
  clamp,
  lerp,
  makeAnodizedMat,
  makeBrassMat,
  makeGlassMat,
  makeMetalMat,
  makeEmissiveMat,
  createDigitalMeter,
  createDragHandle,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const CORE_X = -0.9;
const CORE_Y = 2.45;
const CORE_HALF_H = 1.65;
const ROD_LEN = 2.9;
const ROD_BRIDGE_Y = ROD_LEN / 2 + 0.08;
const ROD_HANDLE_Y = ROD_BRIDGE_Y + 0.38;
const CORE_RADII = { small: 1.55, medium: 2.25, large: 2.85 };
const NON_LEAKAGE = { small: 0.62, medium: 0.86, large: 1.03 };

const MAX_NEUTRONS = 90;
const MAX_FISSIONS = 24;
const MAX_ABSORB_FLASHES = 12;
const ROD_Y_TOP = CORE_Y + 2.45; // 0% inserted (withdrawn above core)
const ROD_Y_BOT = CORE_Y + 0.05; // 100% inserted (deep in core)

function computeKeff(p) {
  const e = clamp(p.enrichmentPct / 100, 0.01, 0.95);
  // Fuel utilization factor saturating cleanly with ²³⁵U enrichment
  const fuelFactor = (2.06 * e) / (e + 0.065);
  // Fast fission cross-section is much smaller than thermal cross-section
  const modFactor = p.moderatorOn ? 1.0 : 0.42;
  // Geometric buckling / non-leakage probability
  const pNL = NON_LEAKAGE[p.coreSize] ?? 0.86;
  // Control rod neutron absorption factor
  const rodTrans = 1 - 0.68 * clamp(p.controlRodPct / 100, 0, 1);
  return fuelFactor * modFactor * pNL * rodTrans;
}

const state = {
  root: null,
  ui: null,
  params: null,
  labels: new Map(),

  vesselGroup: null,
  vesselCyl: null,
  vesselRings: [],
  moderatorGroup: null,
  controlRodAssembly: null,
  rodHandle: null,
  meter: null,

  fuelSites: [],        // { mesh, mat, basePos, radius2D, active, fissile, intact, fissionTimer, splitAxis }
  neutrons: [],         // pool of neutron spheres
  fissionEffects: [],   // pool of { ba, kr, shock, shockMat, active, t, origin, axis }
  absorbFlashes: [],    // pool of control-rod capture flash spheres

  sharedU235Mat: null,
  sharedU238Mat: null,
  sharedElongMat: null,
  sharedFastNMat: null,
  sharedThermalNMat: null,

  simTime: 0,
  totalFissions: 0,
  recentFissionTimes: [],
  history: [],          // { t, neutrons, rate }
  lastGraphSync: 0,
  autoFired: false,
};

function rebuildFuelAssignment() {
  if (!state.params) return;
  const maxR = CORE_RADII[state.params.coreSize] ?? 2.25;
  const enrichFrac = clamp(state.params.enrichmentPct / 100, 0.01, 0.95);

  // Deterministic pseudo-random shuffle so enrichment slider adds/removes ²³⁵U smoothly
  for (let i = 0; i < state.fuelSites.length; i++) {
    const s = state.fuelSites[i];
    const inCore = s.radius2D <= maxR - 0.25;
    s.active = inCore;
    s.fissile = s.hash < enrichFrac;
    if (!inCore) {
      s.mesh.visible = false;
    } else if (s.intact) {
      s.mesh.visible = true;
      s.mesh.scale.set(1, 1, 1);
      s.mesh.rotation.set(0, 0, 0);
      s.mesh.material = s.fissile ? state.sharedU235Mat : state.sharedU238Mat;
    }
  }

  // Scale translucent core vessel rings & glass cylinder
  const scaleXZ = maxR / CORE_RADII.medium;
  if (state.vesselGroup) {
    state.vesselGroup.scale.set(scaleXZ, 1, scaleXZ);
  }
}

function resetCoreState(fireOne = false) {
  state.simTime = 0;
  state.totalFissions = 0;
  state.recentFissionTimes.length = 0;
  state.history.length = 0;

  for (const s of state.fuelSites) {
    s.intact = true;
    s.fissionTimer = -1;
    s.mesh.scale.set(1, 1, 1);
    s.mesh.rotation.set(0, 0, 0);
  }
  for (const n of state.neutrons) {
    n.active = false;
    n.mesh.visible = false;
  }
  for (const fx of state.fissionEffects) {
    fx.active = false;
    fx.group.visible = false;
  }
  for (const af of state.absorbFlashes) {
    af.active = false;
    af.mesh.visible = false;
  }

  rebuildFuelAssignment();
  if (fireOne) spawnTriggerNeutron();
  pushGraphAndHUD();
}

function spawnNeutron(pos, vel, isFast = true) {
  for (let i = 0; i < state.neutrons.length; i++) {
    const n = state.neutrons[i];
    if (!n.active) {
      n.active = true;
      n.isFast = isFast;
      n.age = 0;
      n.pos.copy(pos);
      n.vel.copy(vel);
      n.mesh.position.copy(pos);
      n.mesh.material = isFast ? state.sharedFastNMat : state.sharedThermalNMat;
      n.mesh.scale.setScalar(isFast ? 1.15 : 0.92);
      n.mesh.visible = true;
      return n;
    }
  }
  return null;
}

function spawnTriggerNeutron() {
  // Aim toward an intact fissile ²³⁵U near the left-center of the core for guaranteed crisp reaction
  let targetPos = new THREE.Vector3(CORE_X, CORE_Y, 0);
  let bestScore = Infinity;
  for (const s of state.fuelSites) {
    if (s.active && s.intact && s.fissile) {
      const dist = Math.hypot(s.basePos.x - (CORE_X - 0.5), s.basePos.y - CORE_Y, s.basePos.z);
      if (dist < bestScore) {
        bestScore = dist;
        targetPos.copy(s.basePos);
      }
    }
  }
  const start = new THREE.Vector3(CORE_X - 4.35, CORE_Y, 0);
  const dir = new THREE.Vector3().subVectors(targetPos, start).normalize();
  spawnNeutron(start, dir.multiplyScalar(3.3), false);
  if (state.ui?.audio) state.ui.audio.playClick({ freq: 880, gain: 0.14 });
}

function spawnAbsorbFlash(pos) {
  for (const af of state.absorbFlashes) {
    if (!af.active) {
      af.active = true;
      af.t = 0;
      af.mesh.position.copy(pos);
      af.mesh.scale.setScalar(0.3);
      af.mat.opacity = 0.9;
      af.mesh.visible = true;
      return;
    }
  }
}

function triggerFissionSplit(site) {
  site.intact = false;
  site.fissionTimer = -1;
  site.mesh.visible = false;
  state.totalFissions += 1;
  state.recentFissionTimes.push(state.simTime);

  // Play fission energy pop
  if (state.ui?.audio) {
    state.ui.audio.playFissionPop({ pitch: 190 + Math.random() * 65, gain: 0.22 });
  }

  // Activate daughter & shockwave pool slot
  for (const fx of state.fissionEffects) {
    if (!fx.active) {
      fx.active = true;
      fx.t = 0;
      fx.origin.copy(site.basePos);
      fx.axis.copy(site.splitAxis);
      fx.group.position.copy(site.basePos);
      fx.ba.position.set(0, 0, 0);
      fx.kr.position.set(0, 0, 0);
      fx.shock.scale.setScalar(0.15);
      fx.shockMat.opacity = 0.95;
      fx.group.visible = true;
      break;
    }
  }

  // Spawn 2 or 3 fast neutrons (average ~2.43 per ²³⁵U fission, modulated gently by k_eff to avoid runaway freeze)
  const kEff = computeKeff(state.params);
  const activeCount = state.neutrons.reduce((acc, n) => acc + (n.active ? 1 : 0), 0);
  let yieldCount = Math.random() < 0.45 ? 3 : 2;
  if (activeCount > 52) yieldCount = kEff > 1.0 ? 2 : 1;
  if (activeCount > 74) yieldCount = 1;

  for (let k = 0; k < yieldCount; k++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 5.4 + Math.random() * 1.4; // Fast fission neutron (~2 MeV)
    const vel = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta) * speed,
      Math.cos(phi) * speed * 0.72,
      Math.sin(phi) * Math.sin(theta) * speed
    );
    const start = site.basePos.clone().addScaledVector(vel.clone().normalize(), 0.26);
    spawnNeutron(start, vel, true);
  }
}

function syncControlRodPosition() {
  if (!state.controlRodAssembly || !state.params) return;
  const frac = clamp(state.params.controlRodPct / 100, 0, 1);
  state.controlRodAssembly.position.y = lerp(ROD_Y_TOP, ROD_Y_BOT, frac);
}

function pushGraphAndHUD() {
  const { ui, params } = state;
  if (!ui || !params) return;

  const kEff = computeKeff(params);
  const activeNeutrons = state.neutrons.reduce((acc, n) => acc + (n.active ? 1 : 0), 0);

  // Prune fissions older than 2s for live fission rate
  while (state.recentFissionTimes.length > 0 && state.simTime - state.recentFissionTimes[0] > 2.0) {
    state.recentFissionTimes.shift();
  }
  const fissionRate = state.recentFissionTimes.length / 2.0;

  let regime = 'Critical (Steady)';
  let tone = 'good';
  if (kEff < 0.94) {
    regime = 'Subcritical (k < 1)';
    tone = 'info';
  } else if (kEff > 1.06) {
    regime = 'Supercritical (k > 1)';
    tone = 'alert';
  }

  const totalEnergyMeV = state.totalFissions * 200; // ~200 MeV per U-235 fission

  ui.setHUD({
    formulaLatex: '^{235}_{92}\\text{U} + ^{1}_{0}\\text{n} \\rightarrow ^{141}_{56}\\text{Ba} + ^{92}_{36}\\text{Kr} + 3\\,^{1}_{0}\\text{n} + Q',
    formulaText: '²³⁵U + n → ¹⁴¹Ba + ⁹²Kr + 3n + 200 MeV',
    badge: { text: regime, tone },
    metrics: [
      { label: 'Factor k_eff', value: kEff.toFixed(2), tone: kEff > 1.06 ? 'rose' : kEff < 0.94 ? 'accent' : 'emerald' },
      { label: 'Active Neutrons', value: String(activeNeutrons), tone: 'accent' },
      { label: 'Fissions', value: String(state.totalFissions), tone: 'amber' },
      { label: 'Energy Released', value: ui.formatEnergy(totalEnergyMeV, 1), tone: 'emerald' },
      { label: 'Moderator', value: params.moderatorOn ? 'Thermal' : 'Fast Only', tone: params.moderatorOn ? 'emerald' : 'rose' },
    ],
    note: !params.moderatorOn
      ? 'Moderator OFF: fast neutrons (~2 MeV) rarely fission ²³⁵U — k_eff plunges unless heavily enriched!'
      : params.coreSize === 'small'
        ? 'Small core below critical mass: high surface-to-volume ratio causes excessive neutron leakage.'
        : 'Drag the golden handle above the reactor core to move the boron/cadmium control rods vertically!',
  });

  if (state.meter) {
    state.meter.setReading(
      `k = ${kEff.toFixed(2)}`,
      `n: ${activeNeutrons} · Fiss: ${state.totalFissions}`,
      clamp(kEff / 1.8, 0, 1)
    );
    state.meter.flashLed(
      fissionRate > 0.5 ? 2.2 : 0.3,
      kEff > 1.06 ? 0xef4444 : kEff >= 0.94 ? 0x34d399 : 0x38bdf8
    );
  }

  // Mode 1: Live Neutron Population & Fission Rate vs Time
  const tMax = Math.max(15, Math.ceil(state.simTime / 5) * 5);
  const tMin = Math.max(0, tMax - 25);
  const popPts = state.history
    .filter((h) => h.t >= tMin)
    .map((h) => ({ x: h.t, y: h.neutrons }));
  const ratePts = state.history
    .filter((h) => h.t >= tMin)
    .map((h) => ({ x: h.t, y: h.rate * 3.0 }));
  const maxYPop = Math.max(20, ...popPts.map((pt) => pt.y), ...ratePts.map((pt) => pt.y)) * 1.15;

  // Mode 2: k_eff vs Control Rod Insertion %
  const rodCurve = [];
  for (let pct = 0; pct <= 100; pct += 4) {
    rodCurve.push({ x: pct, y: computeKeff({ ...params, controlRodPct: pct }) });
  }
  const maxK = Math.max(1.8, ...rodCurve.map((pt) => pt.y) ) * 1.08;

  ui.setGraph({
    modes: [
      {
        tabLabel: 'Live Population',
        title: 'Neutron Population & Fission Rate vs Time',
        subtitle: 'Cyan: active neutrons · Amber: fission rate (×3 s⁻¹)',
        xLabel: 'Time t (s)',
        yLabel: 'Count / Scaled Rate',
        xMin: tMin,
        xMax: tMax,
        yMin: 0,
        yMax: maxYPop,
        xTicks: 5,
        yTicks: 4,
        formatX: (v) => `${v.toFixed(0)}s`,
        formatY: (v) => `${Math.round(v)}`,
        badgeText: `k_eff = ${kEff.toFixed(2)} · Total = ${state.totalFissions}`,
        series: [
          { color: '#38bdf8', width: 2.0, fill: 'rgba(56,189,248,0.12)', points: popPts },
          { color: '#fbbf24', width: 1.7, points: ratePts },
        ],
        currentPoint: { x: state.simTime, y: activeNeutrons, color: '#38bdf8' },
      },
      {
        tabLabel: 'k_eff vs Control Rods',
        title: 'Multiplication Factor k_eff vs Control Rod Insertion',
        subtitle: 'Critical steady chain reaction occurs where k_eff = 1.00',
        xLabel: 'Control Rod Insertion (%)',
        yLabel: 'k_eff',
        xMin: 0,
        xMax: 100,
        yMin: 0,
        yMax: maxK,
        xTicks: 5,
        yTicks: 5,
        formatX: (v) => `${Math.round(v)}%`,
        formatY: (v) => v.toFixed(2),
        badgeText: `Rod = ${params.controlRodPct}% → k_eff = ${kEff.toFixed(2)}`,
        guides: [
          { y: 1.0, color: '#34d399', dash: [5, 3], label: 'Critical k = 1.00' },
        ],
        series: [
          { color: '#facc15', width: 2.2, fill: 'rgba(250,204,21,0.10)', points: rodCurve },
        ],
        currentPoint: { x: params.controlRodPct, y: kEff, color: kEff > 1.06 ? '#fb7185' : '#34d399' },
      },
    ],
  });
}

export default {
  id: 'fissionChainReaction',
  title: 'Nuclear Fission & Chain Reaction',
  shortTitle: 'Fission Chain Reaction',
  formulaPreview: '²³⁵U + n → Ba + Kr + 3n + Q',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="12" r="3"/><circle cx="17" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="M10 10.5L14.5 8"/><path d="M10 13.5L14.5 16"/><line x1="2" y1="12" x2="4" y2="12"/></svg>`,
  description:
    'Trigger induced fission in a 3D ²³⁵U/²³⁸U core lattice. Slow fast neutrons with moderator baffles and drag the boron/cadmium control rods vertically to steer k_eff between subcritical, critical, and supercritical regimes.',
  cameraPreset: {
    pos3D: [0.8, 6.4, 16.0],
    target3D: [0, 3.0, 0],
    view2D: 'side',
    orthoHeight: 10.4,
    target2D: [0, 3.0, 0],
  },
  defaultParams: {
    enrichmentPct: 25,
    controlRodPct: 40,
    moderatorOn: true,
    coreSize: 'medium',
  },
  controls: [
    {
      key: 'enrichmentPct',
      type: 'range',
      label: '²³⁵U Enrichment',
      min: 1,
      max: 90,
      step: 1,
      unit: '%',
      hint: 'Natural U is 0.7% ²³⁵U; reactor fuel ~3–5%; HEU >20%.',
    },
    {
      key: 'controlRodPct',
      type: 'range',
      label: 'Control Rod Insertion',
      min: 0,
      max: 100,
      step: 5,
      unit: '%',
      hint: 'Also draggable directly in 3D via the golden top handle!',
    },
    {
      key: 'moderatorOn',
      type: 'toggle',
      label: 'Moderator (H₂O / Graphite)',
      hint: 'Slows fast ~2 MeV neutrons to thermal speeds for high ²³⁵U capture.',
    },
    {
      key: 'coreSize',
      type: 'segmented',
      label: 'Fuel Core Size',
      options: [
        { value: 'small', label: 'Small' },
        { value: 'medium', label: 'Medium' },
        { value: 'large', label: 'Large' },
      ],
      hint: 'Small cores lose too many neutrons through the surface (subcritical mass).',
    },
    {
      key: 'fireNeutron',
      type: 'button',
      label: 'Fire Thermal Neutron',
      hint: 'Injects a slow neutron from the left beamline into the fuel lattice.',
    },
    {
      key: 'resetCore',
      type: 'button',
      label: 'Reset Fuel Core',
      hint: 'Replenishes all split ²³⁵U fuel nuclei and clears population history.',
    },
  ],

  init(parentGroup, ui) {
    state.ui = ui;
    state.labels = new Map();
    state.fuelSites = [];
    state.neutrons = [];
    state.fissionEffects = [];
    state.absorbFlashes = [];
    state.history = [];
    state.recentFissionTimes = [];
    state.simTime = 0;
    state.totalFissions = 0;
    state.lastGraphSync = 0;
    state.autoFired = false;

    const root = new THREE.Group();
    root.position.y = LAB_CONSTANTS.TABLE_Y;
    state.root = root;

    // Shared materials
    state.sharedU235Mat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.25,
    });
    state.sharedU238Mat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      emissive: 0x1e293b,
      emissiveIntensity: 0.15,
      roughness: 0.48,
      metalness: 0.45,
    });
    state.sharedElongMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.45,
      roughness: 0.18,
      metalness: 0.1,
    });
    state.sharedFastNMat = makeEmissiveMat(0xf97316, 1.5, 0.2);
    state.sharedThermalNMat = makeEmissiveMat(0x38bdf8, 1.4, 0.2);

    // ─── Pedestal & Cylindrical Core Vessel ──────────────────────────
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.9, 0.42, 32),
      makeAnodizedMat(0x162033, 0.45, 0.72)
    );
    pedestal.position.set(CORE_X, 0.21, 0);
    pedestal.receiveShadow = true;
    pedestal.castShadow = true;
    root.add(pedestal);

    const vesselGroup = new THREE.Group();
    vesselGroup.position.set(CORE_X, CORE_Y, 0);
    state.vesselGroup = vesselGroup;

    const vesselCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(CORE_RADII.medium, CORE_RADII.medium, CORE_HALF_H * 2, 36, 1, true),
      makeGlassMat({ color: 0xbae6fd, opacity: 0.18, transmission: 0.65 })
    );
    vesselGroup.add(vesselCyl);
    state.vesselCyl = vesselCyl;

    const ringMat = makeMetalMat(0x64748b, 0.3, 0.85);
    for (const ry of [-CORE_HALF_H, 0, CORE_HALF_H]) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(CORE_RADII.medium, 0.065, 12, 40), ringMat);
      r.rotation.x = Math.PI / 2;
      r.position.y = ry;
      vesselGroup.add(r);
      state.vesselRings.push(r);
    }
    root.add(vesselGroup);

    // ─── Moderator Baffles (Water / Graphite) ────────────────────────
    const moderatorGroup = new THREE.Group();
    moderatorGroup.position.set(CORE_X, CORE_Y, 0);
    const modMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.24,
      roughness: 0.12,
      metalness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const bafflePositions = [-1.15, 0, 1.15];
    for (const bx of bafflePositions) {
      const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.12, CORE_HALF_H * 1.85, 3.2), modMat);
      baffle.position.set(bx, 0, 0);
      moderatorGroup.add(baffle);
    }
    state.moderatorGroup = moderatorGroup;
    root.add(moderatorGroup);

    // ─── 3D Fuel Core Lattice (75 sites across 3 vertical layers) ────
    const fuelGeom = new THREE.SphereGeometry(0.21, 16, 14);
    const rings = [
      { r: 0, count: 1 },
      { r: 0.88, count: 6 },
      { r: 1.68, count: 10 },
      { r: 2.38, count: 12 },
    ];
    const yLayers = [-1.1, 0, 1.1];
    let siteIdx = 0;

    for (let ly = 0; ly < yLayers.length; ly++) {
      const yVal = CORE_Y + yLayers[ly];
      for (const ring of rings) {
        for (let j = 0; j < ring.count; j++) {
          const ang = (j / ring.count) * Math.PI * 2 + ly * 0.42;
          const x = CORE_X + Math.cos(ang) * ring.r;
          const z = Math.sin(ang) * ring.r;
          const mesh = new THREE.Mesh(fuelGeom, state.sharedU235Mat);
          mesh.position.set(x, yVal, z);
          mesh.castShadow = true;
          root.add(mesh);

          // Deterministic well-distributed hash in [0, 1)
          const hash = ((siteIdx * 0.61803398875) % 1 + 1) % 1;
          state.fuelSites.push({
            mesh,
            basePos: new THREE.Vector3(x, yVal, z),
            radius2D: ring.r,
            hash,
            active: true,
            fissile: true,
            intact: true,
            fissionTimer: -1,
            splitAxis: new THREE.Vector3(1, 0, 0),
          });
          siteIdx++;
        }
      }
    }

    // ─── Draggable Boron / Cadmium Control Rods ──────────────────────
    const rodAssembly = new THREE.Group();
    rodAssembly.position.set(CORE_X, ROD_Y_TOP, 0);
    state.controlRodAssembly = rodAssembly;

    const rodMat = makeAnodizedMat(0x1e293b, 0.35, 0.82);
    const capMat = makeEmissiveMat(0xfacc15, 0.5, 0.3);
    const rodXs = [-0.62, 0.0, 0.62];
    const rodZs = [0.45, -0.55, 0.45];

    for (let i = 0; i < 3; i++) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, ROD_LEN, 14), rodMat);
      rod.position.set(rodXs[i], 0, rodZs[i]);
      rod.castShadow = true;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 14), capMat);
      cap.position.set(rodXs[i], ROD_LEN / 2, rodZs[i]);
      rodAssembly.add(rod, cap);
    }

    // Cross-bridge joining the 3 control rods
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 1.35), makeMetalMat(0x475569));
    bridge.position.set(0, ROD_BRIDGE_Y, 0.08);
    rodAssembly.add(bridge);

    const rodHandle = createDragHandle(0xfacc15, 0.28);
    rodHandle.position.set(0, ROD_HANDLE_Y, 0.08);
    rodAssembly.add(rodHandle);
    state.rodHandle = rodHandle;
    root.add(rodAssembly);

    // ─── Left Thermal Neutron Emitter Gun ────────────────────────────
    const gunBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.9), makeAnodizedMat(0x1e293b));
    gunBase.position.set(CORE_X - 4.8, 0.11, 0);
    const gunPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, CORE_Y - 0.2, 12), makeMetalMat(0x94a3b8));
    gunPost.position.set(CORE_X - 4.8, CORE_Y / 2, 0);
    const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.15, 18), makeBrassMat());
    gunBarrel.rotation.z = Math.PI / 2;
    gunBarrel.position.set(CORE_X - 4.75, CORE_Y, 0);
    const gunTip = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 10, 20), makeEmissiveMat(0x38bdf8, 1.1));
    gunTip.rotation.y = Math.PI / 2;
    gunTip.position.set(CORE_X - 4.18, CORE_Y, 0);
    root.add(gunBase, gunPost, gunBarrel, gunTip);

    // ─── Pre-Allocated Neutron Pool ──────────────────────────────────
    const nGeom = new THREE.SphereGeometry(0.095, 10, 10);
    for (let i = 0; i < MAX_NEUTRONS; i++) {
      const m = new THREE.Mesh(nGeom, state.sharedFastNMat);
      m.visible = false;
      root.add(m);
      state.neutrons.push({
        mesh: m,
        active: false,
        isFast: true,
        age: 0,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
      });
    }

    // ─── Pre-Allocated Fission Daughter & Shockwave Pool ─────────────
    const baGeom = new THREE.SphereGeometry(0.16, 12, 10);
    const krGeom = new THREE.SphereGeometry(0.135, 12, 10);
    const baMat = makeEmissiveMat(0xfb923c, 0.95);
    const krMat = makeEmissiveMat(0xa78bfa, 0.95);
    const shockGeom = new THREE.TorusGeometry(0.5, 0.045, 10, 24);

    for (let i = 0; i < MAX_FISSIONS; i++) {
      const grp = new THREE.Group();
      grp.visible = false;
      const ba = new THREE.Mesh(baGeom, baMat);
      const kr = new THREE.Mesh(krGeom, krMat);
      const shockMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const shock = new THREE.Mesh(shockGeom, shockMat);
      grp.add(ba, kr, shock);
      root.add(grp);
      state.fissionEffects.push({
        group: grp,
        ba,
        kr,
        shock,
        shockMat,
        active: false,
        t: 0,
        origin: new THREE.Vector3(),
        axis: new THREE.Vector3(1, 0, 0),
      });
    }

    // ─── Pre-Allocated Control Rod Absorption Flashes ────────────────
    const afGeom = new THREE.SphereGeometry(0.2, 10, 10);
    for (let i = 0; i < MAX_ABSORB_FLASHES; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(afGeom, mat);
      mesh.visible = false;
      root.add(mesh);
      state.absorbFlashes.push({ mesh, mat, active: false, t: 0 });
    }

    // ─── Digital Reactor Core Monitor ────────────────────────────────
    const meter = createDigitalMeter({
      title: 'Chain Reaction Monitor',
      accent: '#34d399',
      width: 2.75,
      height: 1.5,
      depth: 0.78,
    });
    meter.position.set(4.95, 0, 0.9);
    meter.rotation.y = -0.35;
    root.add(meter);
    state.meter = meter;

    setDynamicLabel(
      state.labels,
      root,
      'gunLbl',
      'Thermal n Source',
      new THREE.Vector3(CORE_X - 4.75, CORE_Y + 0.72, 0),
      { color: '#7dd3fc', fontSize: 22 }
    );
    setDynamicLabel(
      state.labels,
      rodAssembly,
      'rodLbl',
      'Control Rods (Drag ↕)',
      new THREE.Vector3(0, ROD_HANDLE_Y + 0.55, 0.08),
      { color: '#fde047', borderColor: 'rgba(250, 204, 21, 0.55)', fontSize: 22 }
    );

    parentGroup.add(root);
  },

  update(nextParams) {
    const prevCoreSize = state.params?.coreSize;
    const prevEnrich = state.params?.enrichmentPct;
    state.params = { ...nextParams };

    syncControlRodPosition();
    if (state.moderatorGroup) {
      state.moderatorGroup.visible = Boolean(state.params.moderatorOn);
    }
    if (prevCoreSize !== state.params.coreSize || prevEnrich !== state.params.enrichmentPct) {
      rebuildFuelAssignment();
    }

    setDynamicLabel(
      state.labels,
      state.root,
      'modLbl',
      state.params.moderatorOn ? 'Moderator ON (Slows Fast n)' : 'Moderator OFF (Fast n Only)',
      new THREE.Vector3(CORE_X, CORE_Y - CORE_HALF_H - 0.35, 1.9),
      { color: state.params.moderatorOn ? '#38bdf8' : '#fb7185', fontSize: 22 }
    );

    pushGraphAndHUD();
  },

  onAction(actionKey) {
    if (actionKey === 'fireNeutron') {
      spawnTriggerNeutron();
    } else if (actionKey === 'resetCore') {
      resetCoreState(true);
    }
  },

  getDragHandles() {
    if (!state.rodHandle) return [];
    return [{ id: 'controlRods', object: state.rodHandle, plane: 'xy', axis: 'y', cursor: 'ns-resize' }];
  },

  onDrag(id, worldPos) {
    if (id !== 'controlRods' || !state.ui) return;
    const targetAssemblyY = worldPos.y - ROD_HANDLE_Y;
    const frac = clamp((ROD_Y_TOP - targetAssemblyY) / (ROD_Y_TOP - ROD_Y_BOT), 0, 1);
    const pct = Math.round((frac * 100) / 5) * 5;
    if (pct !== state.params?.controlRodPct) {
      state.ui.setParams({ controlRodPct: pct });
    }
  },

  tick(elapsed, dt) {
    if (!state.params) return;

    // Auto-launch an opening thermal neutron 0.55 s after load so the chain reaction comes alive
    if (!state.autoFired && elapsed > 0.55) {
      state.autoFired = true;
      spawnTriggerNeutron();
    }

    state.simTime += dt;
    const kEff = computeKeff(state.params);
    const coreR = CORE_RADII[state.params.coreSize] ?? 2.25;
    const rodFrac = clamp(state.params.controlRodPct / 100, 0, 1);
    const rodTipY = lerp(ROD_Y_TOP, ROD_Y_BOT, rodFrac) - ROD_LEN / 2;

    // 1. Update fuel sites undergoing liquid-drop elongation before splitting
    for (let i = 0; i < state.fuelSites.length; i++) {
      const s = state.fuelSites[i];
      if (!s.active || !s.intact) continue;
      if (s.fissionTimer >= 0) {
        s.fissionTimer += dt;
        const p = clamp(s.fissionTimer / 0.34, 0, 1);
        const stretch = 1 + p * 1.25;
        const pinch = 1 - p * 0.38;
        s.mesh.scale.set(stretch, pinch, pinch);
        if (s.fissionTimer >= 0.34) {
          triggerFissionSplit(s);
        }
      }
    }

    // Replenish spent fuel sites gently if >70% depleted and reaction still ongoing so demo stays lively
    let intactFissile = 0;
    let totalFissile = 0;
    for (const s of state.fuelSites) {
      if (s.active && s.fissile) {
        totalFissile++;
        if (s.intact) intactFissile++;
      }
    }
    if (totalFissile > 0 && intactFissile / totalFissile < 0.25) {
      for (const s of state.fuelSites) {
        if (s.active && s.fissile && !s.intact && Math.random() < dt * 0.9) {
          s.intact = true;
          s.fissionTimer = -1;
          s.mesh.scale.set(1, 1, 1);
          s.mesh.material = state.sharedU235Mat;
          s.mesh.visible = true;
        }
      }
    }

    // 2. Step all active neutrons
    for (let i = 0; i < state.neutrons.length; i++) {
      const n = state.neutrons[i];
      if (!n.active) continue;
      n.age += dt;
      n.pos.addScaledVector(n.vel, dt);
      n.mesh.position.copy(n.pos);

      const dx = n.pos.x - CORE_X;
      const dy = n.pos.y - CORE_Y;
      const dz = n.pos.z;
      const radXZ = Math.hypot(dx, dz);

      // Escape / leakage outside bounding box
      if (n.age > 5.5 || Math.abs(dx) > 6.5 || Math.abs(dy) > 3.6 || Math.abs(dz) > 4.6) {
        n.active = false;
        n.mesh.visible = false;
        continue;
      }

      // Inside core checks
      if (radXZ <= coreR && Math.abs(dy) <= CORE_HALF_H) {
        // Moderator thermalization when passing through baffle planes
        if (state.params.moderatorOn && n.isFast && n.age > 0.14) {
          if (Math.abs(dx) < 0.14 || Math.abs(Math.abs(dx) - 1.15) < 0.14) {
            n.isFast = false;
            n.vel.multiplyScalar(0.56);
            n.mesh.material = state.sharedThermalNMat;
            n.mesh.scale.setScalar(0.92);
          }
        }

        // Control rod capture check
        if (rodFrac > 0.02 && n.pos.y >= rodTipY && n.age > 0.1) {
          const nearRod =
            (Math.hypot(dx + 0.62, dz - 0.45) < 0.24) ||
            (Math.hypot(dx, dz + 0.55) < 0.24) ||
            (Math.hypot(dx - 0.62, dz - 0.45) < 0.24);
          if (nearRod && Math.random() < 0.55 + 0.4 * rodFrac) {
            n.active = false;
            n.mesh.visible = false;
            spawnAbsorbFlash(n.pos);
            continue;
          }
        }

        // Nucleus interaction check
        if (n.age > 0.08) {
          for (let j = 0; j < state.fuelSites.length; j++) {
            const s = state.fuelSites[j];
            if (!s.active || !s.intact || s.fissionTimer >= 0) continue;
            if (n.pos.distanceToSquared(s.basePos) < 0.11) {
              if (s.fissile) {
                // Capture probability depends strongly on whether neutron is thermal vs fast, and k_eff
                const baseProb = n.isFast ? 0.14 : 0.72;
                const prob = clamp(baseProb * (0.45 + 0.55 * kEff), 0.05, 0.96);
                if (Math.random() < prob) {
                  n.active = false;
                  n.mesh.visible = false;
                  s.fissionTimer = 0;
                  s.splitAxis.set(Math.random() - 0.5, (Math.random() - 0.5) * 0.6, Math.random() - 0.5).normalize();
                  s.mesh.material = state.sharedElongMat;
                  s.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), s.splitAxis);
                  break;
                }
              } else {
                // ²³⁸U radiative capture removes stray neutrons without fission
                if (Math.random() < 0.26) {
                  n.active = false;
                  n.mesh.visible = false;
                  break;
                }
              }
            }
          }
        }
      }
    }

    // 3. Animate recoiling fission daughters (¹⁴¹Ba + ⁹²Kr) & energy shockwaves
    for (const fx of state.fissionEffects) {
      if (!fx.active) continue;
      fx.t += dt;
      const p = fx.t / 0.95;
      if (p >= 1) {
        fx.active = false;
        fx.group.visible = false;
        continue;
      }
      const dist = p * 1.45;
      fx.ba.position.copy(fx.axis).multiplyScalar(dist * 0.78);
      fx.kr.position.copy(fx.axis).multiplyScalar(-dist * 1.18);
      fx.ba.scale.setScalar(1 - p * 0.65);
      fx.kr.scale.setScalar(1 - p * 0.65);
      fx.shock.scale.setScalar(0.2 + p * 2.4);
      fx.shock.rotation.x = p * 2.0;
      fx.shock.rotation.y = p * 1.6;
      fx.shockMat.opacity = (1 - p) * 0.85;
    }

    // 4. Animate control-rod absorption flashes
    for (const af of state.absorbFlashes) {
      if (!af.active) continue;
      af.t += dt;
      const p = af.t / 0.32;
      if (p >= 1) {
        af.active = false;
        af.mesh.visible = false;
        continue;
      }
      af.mesh.scale.setScalar(0.4 + p * 1.4);
      af.mat.opacity = (1 - p) * 0.85;
    }

    // 5. Periodic history sample & HUD/graph update (~5 Hz)
    if (state.simTime - state.lastGraphSync >= 0.2) {
      state.lastGraphSync = state.simTime;
      const activeNeutrons = state.neutrons.reduce((acc, n) => acc + (n.active ? 1 : 0), 0);
      while (state.recentFissionTimes.length > 0 && state.simTime - state.recentFissionTimes[0] > 2.0) {
        state.recentFissionTimes.shift();
      }
      state.history.push({
        t: state.simTime,
        neutrons: activeNeutrons,
        rate: state.recentFissionTimes.length / 2.0,
      });
      if (state.history.length > 160) state.history.shift();
      pushGraphAndHUD();
    }
  },

  dispose(parentGroup) {
    if (state.ui?.audio) state.ui.audio.silence();
    if (state.root) {
      parentGroup.remove(state.root);
      disposeObject3D(state.root);
    }
    if (state.sharedU235Mat) state.sharedU235Mat.dispose();
    if (state.sharedU238Mat) state.sharedU238Mat.dispose();
    if (state.sharedElongMat) state.sharedElongMat.dispose();
    if (state.sharedFastNMat) state.sharedFastNMat.dispose();
    if (state.sharedThermalNMat) state.sharedThermalNMat.dispose();
    state.root = null;
    state.labels.clear();
    state.fuelSites = [];
    state.neutrons = [];
    state.fissionEffects = [];
    state.absorbFlashes = [];
    state.history = [];
    state.recentFissionTimes = [];
  },
};
