import * as THREE from 'three';
import {
  LAB_CONSTANTS,
  PHYS,
  RAD_COLORS,
  clamp,
  lerp,
  samplePoisson,
  makeAnodizedMat,
  makeMetalMat,
  makeLeadMat,
  makeBrassMat,
  makeGlassMat,
  makeEmissiveMat,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const ICON_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <rect x="4" y="3" width="16" height="6" rx="1.5"/>
  <path d="M7 9v3M12 9v3M17 9v3"/>
  <ellipse cx="12" cy="18" rx="6" ry="3"/>
</svg>`;

const TRACERS = {
  Tc99m: {
    name: '⁹⁹ᵐTc (Technetium-99m)',
    tpH: 6.0,
    gammaKev: 140,
    organ: 'thyroid',
    organLabel: 'Thyroid / Diagnostic Uptake',
    emission: 'Pure γ (140 keV), no α/β',
    goldStandard: true,
    colorHex: 0x38bdf8,
  },
  I131: {
    name: '¹³¹I (Iodine-131)',
    tpH: 192.0,
    gammaKev: 364,
    organ: 'thyroid',
    organLabel: 'Thyroid Gland (Therapy + Scan)',
    emission: 'γ (364 keV) + β⁻ (high dose!)',
    goldStandard: false,
    colorHex: 0xf43f5e,
  },
  I123: {
    name: '¹²³I (Iodine-123)',
    tpH: 13.2,
    gammaKev: 159,
    organ: 'thyroid',
    organLabel: 'Thyroid Gland (Low-Dose Scan)',
    emission: 'Pure γ (159 keV, EC)',
    goldStandard: false,
    colorHex: 0xa78bfa,
  },
  Tl201: {
    name: '²⁰¹Tl (Thallium-201)',
    tpH: 73.0,
    gammaKev: 135,
    organ: 'heart',
    organLabel: 'Myocardium (Cardiac Perfusion)',
    emission: 'X/γ (70–167 keV, EC)',
    goldStandard: false,
    colorHex: 0x34d399,
  },
};

const A0_MBQ = 400; // Typical clinical diagnostic injection

// Live Scintigram accumulation buffer (fixed allocation, zero GC)
const GRID_W = 62;
const GRID_H = 44;
const scintGrid = new Float32Array(GRID_W * GRID_H);
let scintHits = 0;
let scintMax = 1;

let root = null;
let uiRef = null;
let params = {};
let labelMap = new Map();

let collimatorGroup = null;
let patientTableGroup = null;
let naiCrystalMat = null;
let pmtMats = [];
let thyroidOrgan = null;
let heartOrgan = null;
let organMats = [];
let gammaPhotons = [];
let crystalFlashes = [];
let pipDrawAccum = 0;
let spawnAccum = 0;

let liveState = {
  tpH: 6,
  tbH: 12,
  tEffH: 4,
  fracLeft: 1,
  actMbq: A0_MBQ,
  collimatorOn: true,
  tracerKey: 'Tc99m',
};

function clearScintigram() {
  scintGrid.fill(0);
  scintHits = 0;
  scintMax = 1;
}

/** Sample a normalized 2D point (u, v in [-1, 1]) inside the selected target organ. */
function sampleOrganPoint(organType) {
  if (organType === 'heart') {
    // Horseshoe/crescent left-ventricular myocardium with subtle ischemic perfusion notch
    const ang = Math.random() * Math.PI * 1.72 + 0.35;
    const rad = 0.28 + Math.random() * 0.16;
    return {
      u: -0.14 + Math.cos(ang) * rad,
      v: 0.04 + Math.sin(ang) * rad * 1.15,
    };
  }
  // Butterfly-shaped thyroid gland (two lobes + connecting isthmus, with a diagnostic "cold nodule" on right lobe)
  for (let attempt = 0; attempt < 8; attempt++) {
    const r = Math.random();
    let u, v;
    if (r < 0.45) {
      // Left lobe
      const a = Math.random() * Math.PI * 2;
      const rr = Math.sqrt(Math.random());
      u = -0.34 + Math.cos(a) * 0.18 * rr;
      v = Math.sin(a) * 0.42 * rr;
    } else if (r < 0.9) {
      // Right lobe
      const a = Math.random() * Math.PI * 2;
      const rr = Math.sqrt(Math.random());
      u = 0.34 + Math.cos(a) * 0.18 * rr;
      v = Math.sin(a) * 0.42 * rr;
    } else {
      // Central isthmus bridge
      u = (Math.random() - 0.5) * 0.44;
      v = 0.08 + (Math.random() - 0.5) * 0.14;
    }
    // Cold nodule defect at (0.35, -0.1) in right lobe (lower uptake!)
    if (Math.hypot(u - 0.35, v + 0.1) < 0.11 && Math.random() < 0.85) continue;
    return { u, v };
  }
  return { u: -0.3, v: 0 };
}

function depositScintHit(organType, collimatorOn) {
  const pt = sampleOrganPoint(organType);
  // Without parallel-hole lead collimator, oblique rays scatter wildly across the entire crystal!
  const blurSigma = collimatorOn ? 0.032 : 0.42;
  const u1 = Math.max(1e-6, Math.random());
  const u2 = Math.random();
  const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  const z1 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2);

  const uDet = pt.u + z0 * blurSigma;
  const vDet = pt.v + z1 * blurSigma;

  const gx = Math.floor(((uDet + 1) * 0.5) * GRID_W);
  const gy = Math.floor(((vDet + 1) * 0.5) * GRID_H);
  if (gx >= 0 && gx < GRID_W && gy >= 0 && gy < GRID_H) {
    const idx = gy * GRID_W + gx;
    scintGrid[idx] += 1;
    if (scintGrid[idx] > scintMax) scintMax = scintGrid[idx];
    scintHits += 1;
  }
}

function seedBaselineScintigram() {
  clearScintigram();
  const tr = TRACERS[liveState.tracerKey] || TRACERS.Tc99m;
  const seedCount = Math.round(90 + liveState.fracLeft * 280);
  for (let i = 0; i < seedCount; i++) {
    depositScintHit(tr.organ, liveState.collimatorOn);
  }
}

function heatColor(t) {
  // Clinical nuclear-medicine thermal/viridis-like palette (black -> deep indigo -> emerald -> amber -> white)
  const v = clamp(t, 0, 1);
  let r, g, b;
  if (v < 0.25) {
    const k = v / 0.25;
    r = Math.round(12 + k * 50);
    g = Math.round(10 + k * 35);
    b = Math.round(28 + k * 140);
  } else if (v < 0.55) {
    const k = (v - 0.25) / 0.3;
    r = Math.round(62 + k * 170);
    g = Math.round(45 + k * 85);
    b = Math.round(168 - k * 120);
  } else if (v < 0.85) {
    const k = (v - 0.55) / 0.3;
    r = Math.round(232 + k * 23);
    g = Math.round(130 + k * 110);
    b = Math.round(48 + k * 40);
  } else {
    const k = (v - 0.85) / 0.15;
    r = 255;
    g = Math.round(240 + k * 15);
    b = Math.round(88 + k * 167);
  }
  return `rgb(${r},${g},${b})`;
}

function drawScintigramPiP(ctx, w, h) {
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, w, h);

  const cw = w / GRID_W;
  const ch = h / GRID_H;
  const norm = Math.max(4, scintMax * 0.92);

  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      const val = scintGrid[y * GRID_W + x];
      if (val <= 0) continue;
      const t = Math.pow(clamp(val / norm, 0, 1), 0.78);
      ctx.fillStyle = heatColor(t);
      ctx.fillRect(x * cw, y * ch, cw + 0.6, ch + 0.6);
    }
  }

  // Subtle gamma camera field-of-view reticle
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.26)';
  ctx.lineWidth = 1;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  ctx.fillStyle = liveState.collimatorOn ? '#7dd3fc' : '#fca5a5';
  ctx.font = "600 10px 'JetBrains Mono', monospace";
  ctx.textAlign = 'left';
  ctx.fillText(liveState.collimatorOn ? 'Collimator: ON (Sharp)' : 'Collimator: OFF (Blurred!)', 10, 17);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`${scintHits} γ`, w - 10, 17);
}

function buildPatientTable() {
  const g = new THREE.Group();

  // Clinical imaging couch
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 1.4), makeAnodizedMat(0x1e293b));
  plinth.position.set(0, 0.325, 0);
  plinth.castShadow = true;
  const bed = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.22, 2.05), makeMetalMat(0x475569, 0.45, 0.5));
  bed.position.set(0, 0.76, 0);
  bed.receiveShadow = true;
  bed.castShadow = true;
  g.add(plinth, bed);

  // Translucent 3D patient torso & head lying supine
  const bodyMat = makeGlassMat({ color: 0x93c5fd, opacity: 0.22, transmission: 0.55 });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.66, 3.6, 24), bodyMat);
  torso.rotation.z = Math.PI / 2;
  torso.scale.set(0.65, 1, 1.15);
  torso.position.set(-0.2, 1.32, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), bodyMat);
  head.position.set(2.15, 1.38, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.55, 16), bodyMat);
  neck.rotation.z = Math.PI / 2;
  neck.position.set(1.55, 1.32, 0);
  g.add(torso, head, neck);

  // Glowing target organ 1: Butterfly Thyroid Gland positioned anatomically in the neck!
  organMats = [];
  const tMat = makeEmissiveMat(0x38bdf8, 1.35);
  organMats.push(tMat);
  thyroidOrgan = new THREE.Group();
  thyroidOrgan.position.set(1.55, 1.42, 0);
  for (const sz of [-0.26, 0.26]) {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), tMat);
    lobe.scale.set(1.3, 0.72, 0.85);
    lobe.position.set(0, 0, sz);
    thyroidOrgan.add(lobe);
  }
  const isthmus = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.42), tMat);
  thyroidOrgan.add(isthmus);
  g.add(thyroidOrgan);

  // Glowing target organ 2: Myocardium / Heart
  const hMat = makeEmissiveMat(0x34d399, 1.35);
  organMats.push(hMat);
  heartOrgan = new THREE.Group();
  heartOrgan.position.set(-0.25, 1.4, 0.22);
  const heartBody = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 16), hMat);
  heartBody.scale.set(1.25, 0.88, 0.95);
  heartOrgan.add(heartBody);
  g.add(heartOrgan);

  return g;
}

function buildGammaCameraHead() {
  const g = new THREE.Group();

  // Rear gantry C-arm column holding overhead camera head
  const col = new THREE.Mesh(new THREE.BoxGeometry(0.75, 4.9, 0.75), makeAnodizedMat(0x162033));
  col.position.set(0, 2.45, -2.15);
  col.castShadow = true;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.45, 2.5), makeAnodizedMat(0x1e293b));
  arm.position.set(0, 4.65, -1.05);
  g.add(col, arm);

  // Camera housing centered directly above target organ at (0, 3.6, 0)
  const head = new THREE.Group();
  head.position.set(0, 3.55, 0);
  g.add(head);

  // Outer open-front protective lead casing around camera head
  const leadMat = makeLeadMat(0x334155);
  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 2.2), leadMat);
  topPlate.position.y = 0.95;
  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.9, 0.22), leadMat);
  backPlate.position.set(0, 0.05, -1.02);
  const leftPlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.9, 2.2), leadMat);
  leftPlate.position.set(-1.5, 0.05, 0);
  const rightPlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.9, 2.2), leadMat);
  rightPlate.position.set(1.5, 0.05, 0);
  head.add(topPlate, backPlate, leftPlate, rightPlate);

  // 1. Parallel-Hole Lead Collimator at bottom of camera head (y = -0.68)
  collimatorGroup = new THREE.Group();
  collimatorGroup.position.y = -0.68;
  const septaMat = makeLeadMat(0x475569);
  for (let i = -5; i <= 5; i++) {
    const barX = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 1.82), septaMat);
    barX.position.x = i * 0.26;
    collimatorGroup.add(barX);
  }
  for (let j = -3; j <= 3; j++) {
    const barZ = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.36, 0.06), septaMat);
    barZ.position.z = j * 0.28;
    collimatorGroup.add(barZ);
  }
  head.add(collimatorGroup);

  // 2. Translucent glowing NaI(Tl) Scintillation Crystal slab (y = -0.25)
  naiCrystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.28,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.52,
  });
  const crystal = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.24, 1.82), naiCrystalMat);
  crystal.position.y = -0.22;
  head.add(crystal);

  // 3. Array of 4x3 Photomultiplier Tubes (PMTs) above crystal (y = +0.35)
  pmtMats = [];
  const pmtGeom = new THREE.CylinderGeometry(0.22, 0.22, 0.72, 16);
  const capGeom = new THREE.CylinderGeometry(0.23, 0.23, 0.12, 16);
  const brassMat = makeBrassMat();
  for (let ix = 0; ix < 4; ix++) {
    for (let iz = 0; iz < 3; iz++) {
      const x = (ix - 1.5) * 0.66;
      const z = (iz - 1) * 0.56;
      const pMat = new THREE.MeshStandardMaterial({
        color: 0x93c5fd,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.2,
        roughness: 0.2,
        metalness: 0.35,
      });
      const tube = new THREE.Mesh(pmtGeom, pMat);
      tube.position.set(x, 0.32, z);
      const cap = new THREE.Mesh(capGeom, brassMat);
      cap.position.set(x, 0.72, z);
      head.add(tube, cap);
      pmtMats.push({ mat: pMat, x, z, glow: 0 });
    }
  }

  // Reusable scintillation flash sprites inside the NaI crystal
  crystalFlashes = [];
  const flGeom = new THREE.SphereGeometry(0.13, 10, 10);
  for (let i = 0; i < 12; i++) {
    const fMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0,
      toneMapped: false,
    });
    const m = new THREE.Mesh(flGeom, fMat);
    m.position.set(0, -0.22, 0);
    head.add(m);
    crystalFlashes.push({ mesh: m, mat: fMat, life: 0 });
  }

  return g;
}

function updateGraphAndHUD() {
  if (!uiRef) return;
  const tr = TRACERS[liveState.tracerKey] || TRACERS.Tc99m;
  const { tpH, tbH, tEffH, fracLeft, actMbq, collimatorOn } = liveState;
  const tElapsed = clamp(Number(params.elapsedHours) || 0, 0, 48);

  const physPts = [];
  const bioPts = [];
  const effPts = [];
  for (let h = 0; h <= 48; h += 1) {
    physPts.push({ x: h, y: 100 * Math.pow(0.5, h / tpH) });
    bioPts.push({ x: h, y: 100 * Math.pow(0.5, h / tbH) });
    effPts.push({ x: h, y: 100 * Math.pow(0.5, h / tEffH) });
  }

  uiRef.setGraph({
    title: 'Organ Activity A(t) — Physical, Biological & Effective Decay',
    subtitle: `t_p = ${tpH} h · t_b = ${tbH} h  ⇒  t_eff = ${tEffH.toFixed(2)} h`,
    xLabel: 'Elapsed Time t (hours)',
    yLabel: 'Remaining Activity (%)',
    xMin: 0,
    xMax: 48,
    yMin: 0,
    yMax: 105,
    xTicks: 6,
    yTicks: 5,
    formatX: (v) => v.toFixed(0),
    formatY: (v) => v.toFixed(0),
    badgeText: `t_eff = ${tEffH.toFixed(2)} h (always shorter than both t_p & t_b!)`,
    guides: [
      { x: tEffH, label: `t_eff = ${tEffH.toFixed(1)} h`, color: 'rgba(250,204,21,0.85)', dash: [4, 3] },
      { y: 50, label: '50% Activity', color: 'rgba(148,163,184,0.55)', dash: [3, 3] },
    ],
    series: [
      { points: physPts, color: '#a78bfa', width: 1.6, dash: [4, 3] },
      { points: bioPts, color: '#34d399', width: 1.6, dash: [3, 3] },
      { points: effPts, color: '#38bdf8', width: 2.5, fill: 'rgba(56,189,248,0.12)' },
    ],
    currentPoint: { x: tElapsed, y: fracLeft * 100, color: '#facc15' },
  });

  const badge = !collimatorOn
    ? { text: 'Collimator OFF → Image Blurred!', tone: 'alert' }
    : tr.goldStandard
    ? { text: '⁹⁹ᵐTc Diagnostic Gold Standard', tone: 'good' }
    : liveState.tracerKey === 'I131'
    ? { text: '¹³¹I Emits β⁻ (High Internal Dose)', tone: 'warn' }
    : { text: tr.organLabel, tone: 'info' };

  uiRef.setHUD({
    formulaLatex: `\\frac{1}{t_{\\text{eff}}} = \\frac{1}{t_p} + \\frac{1}{t_b} \\;\\Rightarrow\\; t_{\\text{eff}} = ${tEffH.toFixed(2)}\\text{ h}`,
    metrics: [
      { label: 'Tracer', value: tr.name, tone: 'accent' },
      { label: 'Physical t_p', value: `${tpH.toFixed(1)} h`, tone: '' },
      { label: 'Biological t_b', value: `${tbH.toFixed(1)} h`, tone: 'emerald' },
      { label: 'Effective t_eff', value: `${tEffH.toFixed(2)} h`, tone: 'amber' },
      { label: `Activity (${tElapsed} h)`, value: `${actMbq.toFixed(0)} MBq (${(fracLeft * 100).toFixed(1)}%)`, tone: 'accent' },
      { label: 'Gamma Energy', value: uiRef.formatEnergy(tr.gammaKev / 1000, 3), tone: '' },
    ],
    badge,
    note: !collimatorOn
      ? 'Without the parallel-hole lead collimator, oblique γ rays from every part of the organ hit anywhere on the NaI(Tl) crystal — destroying spatial resolution!'
      : tr.goldStandard
      ? 'Why is ⁹⁹ᵐTc the clinical gold standard? Pure 140 keV γ rays easily escape the body to the gamma camera, its 6 h half-life avoids prolonged patient dose, and it emits zero α or β⁻ particles!'
      : `${tr.name}: ${tr.emission}. Notice effective half-life t_eff (${tEffH.toFixed(2)} h) is ALWAYS shorter than both physical t_p (${tpH} h) and biological clearance t_b (${tbH} h).`,
  });
}

export default {
  id: 'medicalTracerGammaCamera',
  title: 'Medical Tracers, Gamma Camera & Effective t½',
  shortTitle: 'Gamma Camera & Tracers',
  formulaPreview: '1/t_eff = 1/t_p + 1/t_b',
  hasAudio: true,
  iconSvg: ICON_SVG,
  description:
    'Visualize a nuclear medicine gamma camera with parallel-hole lead collimator, NaI(Tl) scintillation crystal, and photomultiplier tubes. Toggle the collimator OFF to see image blur and compare physical, biological, and effective half-lives.',
  cameraPreset: {
    pos3D: [2.2, 4.9, 11.4],
    target3D: [0.0, 2.35, 0],
    view2D: 'side',
    orthoHeight: 8.2,
    target2D: [0.0, 2.35, 0],
  },
  defaultParams: {
    tracer: 'Tc99m',
    bioHalfLifeH: 12,
    elapsedHours: 0,
    collimatorOn: true,
  },
  controls: [
    {
      type: 'segmented',
      key: 'tracer',
      label: 'Medical Radioisotope',
      options: [
        { value: 'Tc99m', label: '⁹⁹ᵐTc (6h)' },
        { value: 'I123', label: '¹²³I (13.2h)' },
        { value: 'Tl201', label: '²⁰¹Tl (73h)' },
        { value: 'I131', label: '¹³¹I (192h)' },
      ],
    },
    {
      type: 'range',
      key: 'bioHalfLifeH',
      label: 'Biological Half-Life t_b',
      min: 2,
      max: 72,
      step: 2,
      unit: 'h',
      decimals: 0,
      hint: 'Time for body metabolism & excretion to clear half the tracer.',
    },
    {
      type: 'range',
      key: 'elapsedHours',
      label: 'Time Since Injection',
      min: 0,
      max: 48,
      step: 1,
      unit: 'h',
      decimals: 0,
    },
    {
      type: 'toggle',
      key: 'collimatorOn',
      label: 'Lead Parallel-Hole Collimator',
      hint: 'Toggle OFF to see oblique γ rays blur the live scintigram immediately!',
    },
  ],

  init(parentGroup, ui) {
    uiRef = ui;
    labelMap = new Map();
    pipDrawAccum = 0;
    spawnAccum = 0;

    root = new THREE.Group();
    parentGroup.add(root);

    patientTableGroup = buildPatientTable();
    root.add(patientTableGroup);
    root.add(buildGammaCameraHead());

    // Pool of rising gamma photons from organ toward collimator & crystal
    gammaPhotons = [];
    const pGeom = new THREE.SphereGeometry(0.055, 8, 8);
    for (let i = 0; i < 32; i++) {
      const mat = makeEmissiveMat(RAD_COLORS.GAMMA, 1.5);
      const m = new THREE.Mesh(pGeom, mat);
      m.visible = false;
      root.add(m);
      gammaPhotons.push({
        mesh: m,
        mat,
        active: false,
        x: 0,
        y: 1.4,
        z: 0,
        vx: 0,
        vy: 3.5,
        vz: 0,
        oblique: false,
      });
    }

    clearScintigram();
  },

  update(nextParams) {
    if (!root) return;
    const prevKey = `${params.tracer}|${params.collimatorOn}|${params.elapsedHours}`;
    params = { ...nextParams };

    const tracerKey = params.tracer || 'Tc99m';
    const tr = TRACERS[tracerKey] || TRACERS.Tc99m;
    const tpH = tr.tpH;
    const tbH = clamp(Number(params.bioHalfLifeH) || 12, 2, 72);
    const tEffH = (tpH * tbH) / (tpH + tbH);
    const tElapsed = clamp(Number(params.elapsedHours) || 0, 0, 48);
    const fracLeft = Math.pow(0.5, tElapsed / tEffH);
    const actMbq = A0_MBQ * fracLeft;
    const collimatorOn = Boolean(params.collimatorOn);

    liveState = { tpH, tbH, tEffH, fracLeft, actMbq, collimatorOn, tracerKey };

    // Show appropriate target organ, slide motorized couch so target organ sits directly beneath camera head!
    thyroidOrgan.visible = tr.organ === 'thyroid';
    heartOrgan.visible = tr.organ === 'heart';
    if (patientTableGroup) {
      patientTableGroup.position.x = tr.organ === 'thyroid' ? -1.55 : 0.25;
    }
    for (const m of organMats) {
      m.color.setHex(tr.colorHex);
      m.emissive.setHex(tr.colorHex);
      m.emissiveIntensity = 0.2 + fracLeft * 1.45;
    }

    // Visually retract/fade lead collimator when OFF
    collimatorGroup.visible = collimatorOn;

    setDynamicLabel(labelMap, root, 'pmt', 'Photomultiplier Tubes (PMTs)', new THREE.Vector3(2.8, 4.15, 0), {
      fontSize: 20,
      color: '#93c5fd',
      scale: 0.0068,
    });
    setDynamicLabel(labelMap, root, 'nai', 'NaI(Tl) Scintillation Crystal', new THREE.Vector3(2.85, 3.35, 0), {
      fontSize: 20,
      color: '#38bdf8',
      scale: 0.0068,
    });
    setDynamicLabel(
      labelMap,
      root,
      'coll',
      collimatorOn ? 'Lead Parallel Collimator (ON)' : 'Lead Collimator REMOVED!',
      new THREE.Vector3(2.9, 2.75, 0),
      { fontSize: 20, color: collimatorOn ? '#facc15' : '#f87171', scale: 0.0068 }
    );
    setDynamicLabel(labelMap, root, 'organ', tr.organLabel, new THREE.Vector3(-2.6, 1.55, 0.9), {
      fontSize: 20,
      color: '#34d399',
      scale: 0.0068,
    });

    const nextKey = `${params.tracer}|${params.collimatorOn}|${params.elapsedHours}`;
    if (nextKey !== prevKey || scintHits === 0) {
      seedBaselineScintigram();
    }

    uiRef?.setImagePreview({
      title: 'Live Gamma Scintigram',
      badge: collimatorOn ? 'Collimated' : 'Uncollimated Blur',
      badgeTone: collimatorOn ? 'real' : 'virtual',
      caption: collimatorOn
        ? tr.organ === 'thyroid'
          ? 'Sharp butterfly thyroid lobes — cold nodule defect resolved on right lobe!'
          : 'Sharp myocardial perfusion crescent resolved by lead collimator.'
        : 'Oblique γ photons flood the crystal — organ contours vanish into blurred fog!',
      draw: drawScintigramPiP,
    });

    updateGraphAndHUD();
  },

  tick(elapsed, dt) {
    if (!root) return;
    const tr = TRACERS[liveState.tracerKey] || TRACERS.Tc99m;

    // Emit rising gamma photons proportional to remaining organ activity (exact Poisson per frame)
    const emitRate = 2.0 + liveState.fracLeft * 18.0;
    const nEmit = Math.min(4, samplePoisson(dt * emitRate));

    for (let e = 0; e < nEmit; e++) {
      const slot = gammaPhotons.find((p) => !p.active);
      if (!slot) break;
      const isOblique = Math.random() < 0.56;
      const pt = sampleOrganPoint(tr.organ);
      slot.active = true;
      slot.oblique = isOblique;
      slot.x = pt.u * 0.95;
      slot.y = 1.48;
      slot.z = pt.v * 0.65;
      slot.vx = isOblique ? (Math.random() - 0.5) * 3.1 : (Math.random() - 0.5) * 0.14;
      slot.vy = 3.2 + Math.random() * 0.6;
      slot.vz = isOblique ? (Math.random() - 0.5) * 2.1 : (Math.random() - 0.5) * 0.12;
      const hex = isOblique && liveState.collimatorOn ? RAD_COLORS.WARN : RAD_COLORS.GAMMA;
      slot.mat.color.setHex(hex);
      slot.mat.emissive.setHex(hex);
      slot.mesh.position.set(slot.x, slot.y, slot.z);
      slot.mesh.visible = true;
    }

    // Advance gamma photons & handle collimator blocking vs NaI(Tl) crystal scintillation
    for (const p of gammaPhotons) {
      if (!p.active) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);

      // Lead collimator plane at y = 2.88
      if (liveState.collimatorOn && p.oblique && p.y >= 2.86) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }

      // NaI(Tl) crystal slab at y = 3.33
      if (p.y >= 3.3) {
        p.active = false;
        p.mesh.visible = false;

        if (Math.abs(p.x) < 1.32 && Math.abs(p.z) < 0.88) {
          // Trigger crystal scintillation flash
          const fl = crystalFlashes.find((f) => f.life <= 0) || crystalFlashes[0];
          fl.life = 1.0;
          fl.mesh.position.set(p.x, -0.22, p.z);

          // Pulse nearest PMT
          for (const pmt of pmtMats) {
            const d = Math.hypot(pmt.x - p.x, pmt.z - p.z);
            if (d < 0.65) pmt.glow = Math.max(pmt.glow, 1.0 - d * 0.8);
          }

          depositScintHit(tr.organ, liveState.collimatorOn);
          uiRef?.audio?.playScintillation({ pitch: 1280 + tr.gammaKev * 1.4, gain: 0.11 });
        }
      }
    }

    // Decay crystal flashes & PMT glow
    for (const fl of crystalFlashes) {
      if (fl.life > 0) {
        fl.life = Math.max(0, fl.life - dt * 4.2);
        fl.mat.opacity = fl.life * 0.92;
        fl.mesh.scale.setScalar(0.5 + (1 - fl.life) * 0.9);
      } else {
        fl.mat.opacity = 0;
      }
    }
    for (const pmt of pmtMats) {
      pmt.glow = Math.max(0, pmt.glow - dt * 3.8);
      pmt.mat.emissiveIntensity = 0.18 + pmt.glow * 1.6;
    }

    // Refresh live PiP Scintigram at ~10 fps without rebuilding metadata
    pipDrawAccum += dt;
    if (pipDrawAccum >= 0.1) {
      pipDrawAccum = 0;
      uiRef?.setImagePreview({
        title: 'Live Gamma Scintigram',
        badge: liveState.collimatorOn ? 'Collimated' : 'Uncollimated Blur',
        badgeTone: liveState.collimatorOn ? 'real' : 'virtual',
        caption: liveState.collimatorOn
          ? tr.organ === 'thyroid'
            ? 'Sharp butterfly thyroid lobes — cold nodule defect resolved on right lobe!'
            : 'Sharp myocardial perfusion crescent resolved by lead collimator.'
          : 'Oblique γ photons flood the crystal — organ contours vanish into blurred fog!',
        draw: drawScintigramPiP,
      });
    }
  },

  dispose(parentGroup) {
    uiRef?.audio?.silence();
    uiRef?.setImagePreview?.(null);
    if (root) {
      parentGroup.remove(root);
      disposeObject3D(root);
      root = null;
    }
    labelMap.clear();
    pmtMats = [];
    organMats = [];
    gammaPhotons = [];
    crystalFlashes = [];
    collimatorGroup = null;
    patientTableGroup = null;
    thyroidOrgan = null;
    heartOrgan = null;
    uiRef = null;
  },
};
