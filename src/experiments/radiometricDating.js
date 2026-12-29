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
  makeWoodMat,
  makeGlassMat,
  makeEmissiveMat,
  createDigitalMeter,
  createGMTube,
  createTubeWire,
  createArrow3D,
  setDynamicLabel,
  hideLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const ICON_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="9"/>
  <polyline points="12 7 12 12 15.5 14"/>
  <path d="M5 3L3 5M19 3l2 2"/>
</svg>`;

const C14_HALF_LIFE_YR = 5730;
const C14_SPECIFIC_A0 = 15.3; // cpm per gram of living carbon
const LOW_BG_CPM = 1.8; // Lead-shielded low-background museum counter

const METHODS = {
  C14: {
    label: '¹⁴C → ¹⁴N (β⁻)',
    halfLifeLabel: '5,730 yr',
    tHalf: C14_HALF_LIFE_YR,
    unit: 'yr',
    parentSym: '¹⁴C',
    daughterSym: '¹⁴N',
  },
  UPb: {
    label: '²³⁸U → ²⁰⁶Pb (8α + 6β⁻)',
    halfLifeLabel: '4.47 Gyr',
    tHalfMyr: 4468,
    unit: 'Myr',
    parentSym: '²³⁸U',
    daughterSym: '²⁰⁶Pb',
  },
  KAr: {
    label: '⁴⁰K → ⁴⁰Ar (EC / β⁺)',
    halfLifeLabel: '1.25 Gyr',
    tHalfMyr: 1248,
    unit: 'Myr',
    parentSym: '⁴⁰K',
    daughterSym: '⁴⁰Ar',
  },
};

const C14_PRESETS = {
  living: { ageYr: 0, name: 'Living Oak Wood', artifact: 'living' },
  scroll: { ageYr: 2200, name: 'Dead Sea Linen Scroll', artifact: 'scroll' },
  mammoth: { ageYr: 14500, name: 'Woolly Mammoth Bone', artifact: 'mammoth' },
  ancient: { ageYr: 42000, name: 'Ancient Ship Plank', artifact: 'plank' },
  custom: { ageYr: null, name: 'Ancient Ship Plank (Custom)', artifact: 'plank' },
};

let root = null;
let uiRef = null;
let params = {};
let lastPreset = null;
let lastMethod = null;
let syncingPreset = false;

let gmTube = null;
let meter = null;
let sampleHolder = null;
let artifacts = {};
let cosmicGroup = null;
let rockAtomGroup = null;
let rockAtoms = [];
let decayParticles = [];
let cosmicParticles = [];
let labelMap = new Map();

let clickAccum = 0;
let pulseGlow = 0;
let displayCpm = 0;
let meterRefreshAccum = 0;
let liveState = {
  isC14: true,
  ageVal: 5730,
  sampleCpm: 38.25,
  bgCpm: LOW_BG_CPM,
  totalCpm: 40.05,
  a0Cpm: 76.5,
  fracRemaining: 0.5,
  ndNpRatio: 0,
  nearLimit: false,
};

function makeScrollTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d6be8a';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = 'rgba(120, 82, 36, 0.18)';
  for (let i = 0; i < 16; i++) {
    ctx.fillRect(0, i * 8, 256, 2);
  }
  ctx.strokeStyle = 'rgba(58, 36, 16, 0.65)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 6; row++) {
    const y = 20 + row * 17;
    ctx.beginPath();
    for (let x = 20; x < 236; x += 12) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + 7, y + ((x + row * 7) % 3) - 1);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGraniteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#4b5563';
  ctx.fillRect(0, 0, 256, 256);
  const specks = ['#94a3b8', '#1f2937', '#cbd5e1', '#d97706', '#a78bfa'];
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 620; i++) {
    ctx.fillStyle = specks[Math.floor(rand() * specks.length)];
    const r = 1.5 + rand() * 4.5;
    ctx.beginPath();
    ctx.arc(rand() * 256, rand() * 256, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildArtifacts() {
  const map = {};

  // 1. Living Wood Sample (cut oak log disc with rings + small green shoot)
  const living = new THREE.Group();
  const log = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.64, 0.42, 24),
    makeWoodMat(0x9a6430, 0.72)
  );
  log.position.y = 0.21;
  log.castShadow = true;
  const ringTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.43, 24),
    makeWoodMat(0xdcb47a, 0.65)
  );
  ringTop.position.y = 0.21;
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x065f46,
    emissiveIntensity: 0.25,
    roughness: 0.45,
  });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.36, 8), leafMat);
  stem.position.set(0.32, 0.5, 0.14);
  stem.rotation.z = -0.35;
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), leafMat);
  leaf.scale.set(1.4, 0.35, 0.75);
  leaf.position.set(0.45, 0.64, 0.14);
  leaf.rotation.z = -0.3;
  living.add(log, ringTop, stem, leaf);
  map.living = living;

  // 2. Dead Sea Linen Scroll (rolled parchment on wooden spindles)
  const scroll = new THREE.Group();
  const scrollTex = makeScrollTexture();
  const sheet = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.06, 0.72),
    new THREE.MeshStandardMaterial({ map: scrollTex, roughness: 0.78, metalness: 0.02 })
  );
  sheet.position.y = 0.18;
  sheet.castShadow = true;
  const rollMat = new THREE.MeshStandardMaterial({ color: 0xcab07b, roughness: 0.76 });
  const spindleMat = makeWoodMat(0x5c3a1e, 0.65);
  for (const sx of [-0.62, 0.62]) {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.74, 18), rollMat);
    roll.rotation.x = Math.PI / 2;
    roll.position.set(sx, 0.2, 0);
    roll.castShadow = true;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.96, 12), spindleMat);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(sx, 0.2, 0);
    scroll.add(roll, rod);
  }
  scroll.add(sheet);
  map.scroll = scroll;

  // 3. Woolly Mammoth Bone (sculpted ivory femur)
  const mammoth = new THREE.Group();
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.55, metalness: 0.06 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.32, 16), boneMat);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.y = 0.28;
  shaft.castShadow = true;
  mammoth.add(shaft);
  for (const sx of [-0.68, 0.68]) {
    for (const sz of [-0.13, 0.13]) {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), boneMat);
      knob.position.set(sx, 0.28, sz);
      knob.castShadow = true;
      mammoth.add(knob);
    }
  }
  map.mammoth = mammoth;

  // 4. Ancient Wooden Ship Plank (weathered dark oak hull timber with iron studs)
  const plank = new THREE.Group();
  const timber = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.24, 0.78),
    makeWoodMat(0x5b3e24, 0.84)
  );
  timber.position.y = 0.14;
  timber.castShadow = true;
  const bevel = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.06, 0.72),
    makeWoodMat(0x472f1a, 0.88)
  );
  bevel.position.y = 0.27;
  const nailMat = makeMetalMat(0x64748b, 0.6, 0.75);
  for (const sx of [-0.55, 0.55]) {
    for (const sz of [-0.22, 0.22]) {
      const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 10), nailMat);
      nail.position.set(sx, 0.31, sz);
      plank.add(nail);
    }
  }
  plank.add(timber, bevel);
  map.plank = plank;

  // 5. Volcanic Granite Rock (for U-Pb & K-Ar radiometric dating)
  const rock = new THREE.Group();
  const graniteTex = makeGraniteTexture();
  const rockMat = new THREE.MeshStandardMaterial({
    map: graniteTex,
    roughness: 0.72,
    metalness: 0.14,
  });
  const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), rockMat);
  boulder.scale.set(1.25, 0.72, 0.96);
  boulder.position.y = 0.38;
  boulder.castShadow = true;
  rock.add(boulder);

  // Embedded zircon / feldspar mineral crystals
  const zirconMat = makeEmissiveMat(0xa78bfa, 0.75, 0.2);
  const coords = [
    [-0.36, 0.56, 0.22],
    [0.24, 0.62, -0.16],
    [0.42, 0.45, 0.28],
    [-0.12, 0.68, 0.06],
  ];
  for (const [cx, cy, cz] of coords) {
    const cry = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), zirconMat);
    cry.position.set(cx, cy, cz);
    cry.rotation.set(cx * 2, cy * 3, cz * 2);
    rock.add(cry);
  }
  map.rock = rock;

  return map;
}

function buildLeadCastle() {
  const g = new THREE.Group();
  const leadMat = makeLeadMat(0x3a4659);
  const trimMat = makeEmissiveMat(0xfacc15, 0.22, 0.4);

  // Heavy lead base plate
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 2.8), leadMat);
  base.position.y = 0.14;
  base.receiveShadow = true;
  base.castShadow = true;
  g.add(base);

  // Left, right, and rear heavy lead walls (open front cutaway so students see specimen!)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.5, 2.8), leadMat);
  leftWall.position.set(-1.49, 1.53, 0);
  leftWall.castShadow = true;

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.5, 2.8), leadMat);
  rightWall.position.set(1.49, 1.53, 0);
  rightWall.castShadow = true;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 0.42), leadMat);
  backWall.position.set(0, 1.53, -1.19);
  backWall.castShadow = true;

  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.34, 2.8), leadMat);
  roof.position.set(0, 2.95, 0);
  roof.castShadow = true;

  // Front yellow radiation shielding trim strips
  const frontTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 0.06), trimMat);
  frontTrimL.position.set(-1.28, 1.53, 1.39);
  const frontTrimR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 0.06), trimMat);
  frontTrimR.position.set(1.28, 1.53, 1.39);

  // Brass specimen tray pedestal inside the castle
  const trayBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.22, 28), makeAnodizedMat(0x1e293b));
  trayBase.position.y = 0.39;
  const trayRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.04, 10, 28), makeBrassMat());
  trayRing.rotation.x = Math.PI / 2;
  trayRing.position.y = 0.51;

  g.add(leftWall, rightWall, backWall, roof, frontTrimL, frontTrimR, trayBase, trayRing);
  return g;
}

function buildCosmicIndicator() {
  const g = new THREE.Group();
  g.position.set(-1.6, 4.9, -0.4);

  // Translucent upper atmosphere curved band
  const band = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.42, 1.4),
    makeGlassMat({ color: 0x38bdf8, opacity: 0.16, transmission: 0.4 })
  );
  g.add(band);

  // Cosmic ray incoming arrow
  const rayArrow = createArrow3D(0xfacc15, 0.032, 0.11, 0.26);
  rayArrow.setEndpoints(new THREE.Vector3(-2.8, 0.95, 0), new THREE.Vector3(-1.3, 0.15, 0), 0.9, 0xfacc15);
  g.add(rayArrow);

  // N-14 -> C-14 reaction nodes
  const n14 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), makeEmissiveMat(0x60a5fa, 0.65));
  n14.position.set(-1.05, 0.05, 0);
  const reactArrow = createArrow3D(0x34d399, 0.028, 0.09, 0.22);
  reactArrow.setEndpoints(new THREE.Vector3(-0.75, 0.05, 0), new THREE.Vector3(0.45, 0.05, 0), 0.85, 0x34d399);
  const c14 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), makeEmissiveMat(0xfacc15, 0.95));
  c14.position.set(0.85, 0.05, 0);
  g.add(n14, reactArrow, c14);

  // Animated drifting C-14 CO2 indicators
  cosmicParticles = [];
  const pGeom = new THREE.SphereGeometry(0.055, 8, 8);
  const pMat = makeEmissiveMat(0x34d399, 1.1);
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(pGeom, pMat);
    m.userData.phase = i / 12;
    m.userData.xBase = -2.2 + (i % 6) * 0.88;
    m.userData.zBase = (Math.floor(i / 6) - 0.5) * 0.5;
    g.add(m);
    cosmicParticles.push(m);
  }
  return g;
}

function buildRockAtomDisplay() {
  const g = new THREE.Group();
  g.position.set(3.4, 3.0, -0.4);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.7, 0.26),
    makeAnodizedMat(0x0f172a, 0.4, 0.6)
  );
  g.add(frame);

  rockAtoms = [];
  const atomGeom = new THREE.SphereGeometry(0.09, 10, 10);
  const cols = 8;
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const mat = makeEmissiveMat(0xa78bfa, 0.85);
      const sphere = new THREE.Mesh(atomGeom, mat);
      sphere.position.set((c - (cols - 1) / 2) * 0.27, ((rows - 1) / 2 - r) * 0.27, 0.18);
      g.add(sphere);
      rockAtoms.push({ mesh: sphere, mat, threshold: (r * cols + c + 0.5) / (rows * cols) });
    }
  }
  return g;
}

function computePhysics(p) {
  const methodKey = p.datingMethod || 'C14';
  const massG = clamp(Number(p.sampleMassG) || 5, 1, 20);
  const bgOn = uiRef ? uiRef.isBgEnabled() : true;
  const bgCpm = bgOn ? LOW_BG_CPM : 0;

  if (methodKey === 'C14') {
    const ageYr = clamp(Number(p.sampleAge) || 0, 0, 60000);
    const lambda = PHYS.LN2 / C14_HALF_LIFE_YR;
    const a0Cpm = C14_SPECIFIC_A0 * massG;
    const fracRemaining = Math.exp(-lambda * ageYr);
    const sampleCpm = a0Cpm * fracRemaining;
    const totalCpm = sampleCpm + bgCpm;
    const snr = bgCpm > 0 ? sampleCpm / bgCpm : Infinity;
    const nearLimit = ageYr >= 45000 || (bgCpm > 0 && sampleCpm < 0.85 * bgCpm);
    const halfLives = ageYr / C14_HALF_LIFE_YR;
    const computedAge = sampleCpm > 1e-6 ? (C14_HALF_LIFE_YR / PHYS.LN2) * Math.log(a0Cpm / sampleCpm) : ageYr;

    return {
      isC14: true,
      methodKey,
      ageVal: ageYr,
      computedAge,
      halfLives,
      massG,
      a0Cpm,
      sampleCpm,
      bgCpm,
      totalCpm,
      fracRemaining,
      snr,
      ndNpRatio: fracRemaining > 1e-9 ? 1 / fracRemaining - 1 : 999,
      nearLimit,
    };
  }

  // Rock radiometric dating (U-Pb or K-Ar)
  const mInfo = METHODS[methodKey] || METHODS.UPb;
  const ageMyr = clamp(Number(p.rockAgeMyr) ?? 1200, 0, 4500);
  const lambdaMyr = PHYS.LN2 / mInfo.tHalfMyr;
  const fracRemaining = Math.exp(-lambdaMyr * ageMyr);
  const ndNpRatio = Math.exp(lambdaMyr * ageMyr) - 1;
  const halfLives = ageMyr / mInfo.tHalfMyr;
  const rockActivityCpm = 8 + massG * 1.4 * fracRemaining;

  return {
    isC14: false,
    methodKey,
    ageVal: ageMyr,
    ageGyr: ageMyr / 1000,
    tHalfMyr: mInfo.tHalfMyr,
    halfLives,
    massG,
    a0Cpm: 8 + massG * 1.4,
    sampleCpm: rockActivityCpm,
    bgCpm,
    totalCpm: rockActivityCpm + bgCpm,
    fracRemaining,
    ndNpRatio,
    nearLimit: false,
  };
}

function updateGraph(st) {
  if (!uiRef) return;
  if (st.isC14) {
    const pts = [];
    const maxKyr = 60;
    const lambdaKyr = PHYS.LN2 / (C14_HALF_LIFE_YR / 1000);
    for (let i = 0; i <= 120; i++) {
      const kyr = (i / 120) * maxKyr;
      pts.push({ x: kyr, y: st.a0Cpm * Math.exp(-lambdaKyr * kyr) });
    }
    const yMax = Math.max(20, Math.ceil(st.a0Cpm * 1.12 / 10) * 10);
    const guides = [
      { x: 5.73, label: '1 t½', color: 'rgba(56,189,248,0.65)', dash: [3, 3] },
      { x: 50, label: '¹⁴C Limit (~50 kyr)', color: 'rgba(239,68,68,0.8)', dash: [4, 3] },
    ];
    if (st.bgCpm > 0) {
      guides.push({
        y: st.bgCpm,
        label: `BG Floor (${st.bgCpm.toFixed(1)} cpm)`,
        color: 'rgba(251,191,36,0.85)',
        dash: [4, 3],
      });
    }
    const bgBandPts =
      st.bgCpm > 0
        ? [
            { x: 0, y: st.bgCpm },
            { x: maxKyr, y: st.bgCpm },
          ]
        : [];
    const series = [
      {
        points: pts,
        color: '#38bdf8',
        width: 2.2,
        fill: 'rgba(56, 189, 248, 0.12)',
      },
    ];
    if (bgBandPts.length) {
      series.push({
        points: bgBandPts,
        color: 'rgba(251, 191, 36, 0.65)',
        width: 1.4,
        dash: [4, 3],
        fill: 'rgba(251, 191, 36, 0.14)',
      });
    }
    uiRef.setGraph({
      title: 'Remaining ¹⁴C Activity vs Age',
      subtitle: `t½ = 5,730 yr · m = ${st.massG.toFixed(0)} g · A₀ = ${st.a0Cpm.toFixed(1)} cpm`,
      xLabel: 'Sample Age (kyr)',
      yLabel: 'Activity A (cpm)',
      xMin: 0,
      xMax: maxKyr,
      yMin: 0,
      yMax,
      xTicks: 6,
      yTicks: 5,
      formatX: (v) => `${v.toFixed(0)}`,
      formatY: (v) => `${v.toFixed(0)}`,
      badgeText: st.nearLimit
        ? 'Signal buried in background (>45 kyr)!'
        : `A = ${st.sampleCpm.toFixed(2)} cpm (${(st.fracRemaining * 100).toFixed(1)}%)`,
      guides,
      series,
      currentPoint: {
        x: st.ageVal / 1000,
        y: st.sampleCpm,
        color: st.nearLimit ? '#ef4444' : '#facc15',
      },
    });
  } else {
    const mInfo = METHODS[st.methodKey];
    const maxGyr = 4.5;
    const tHalfGyr = mInfo.tHalfMyr / 1000;
    const lambdaGyr = PHYS.LN2 / tHalfGyr;
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const gyr = (i / 120) * maxGyr;
      pts.push({ x: gyr, y: Math.exp(lambdaGyr * gyr) - 1 });
    }
    const maxRatio = Math.exp(lambdaGyr * maxGyr) - 1;
    const yMax = Math.max(1.5, Math.ceil(maxRatio * 1.12 * 2) / 2);
    uiRef.setGraph({
      title: `Daughter / Parent Ratio (${mInfo.daughterSym}/${mInfo.parentSym}) vs Rock Age`,
      subtitle: `${mInfo.label} · t½ = ${mInfo.halfLifeLabel}`,
      xLabel: 'Rock Age (Gyr)',
      yLabel: `Ratio N_D / N_P`,
      xMin: 0,
      xMax: maxGyr,
      yMin: 0,
      yMax,
      xTicks: 5,
      yTicks: 5,
      formatX: (v) => `${v.toFixed(1)}`,
      formatY: (v) => `${v.toFixed(1)}`,
      badgeText: `N_D / N_P = ${st.ndNpRatio.toFixed(3)} at ${st.ageGyr.toFixed(2)} Gyr`,
      guides: [
        { x: tHalfGyr, label: `t½ = ${tHalfGyr.toFixed(2)} Gyr`, color: 'rgba(167,139,250,0.8)', dash: [4, 3] },
        { y: 1.0, label: 'N_D = N_P (50%)', color: 'rgba(52,211,153,0.7)', dash: [3, 3] },
      ],
      series: [
        {
          points: pts,
          color: '#a78bfa',
          width: 2.2,
          fill: 'rgba(167, 139, 250, 0.14)',
        },
      ],
      currentPoint: {
        x: st.ageGyr,
        y: st.ndNpRatio,
        color: '#facc15',
      },
    });
  }
}

function updateHUD(st) {
  if (!uiRef) return;
  if (st.isC14) {
    const presetInfo = C14_PRESETS[params.samplePreset] || C14_PRESETS.custom;
    const badge = st.nearLimit
      ? { text: 'Near ¹⁴C Limit (>45 kyr)', tone: 'alert' }
      : st.ageVal === 0
      ? { text: 'Modern Equilibrium (100%)', tone: 'good' }
      : { text: presetInfo.name, tone: 'info' };

    const note = st.nearLimit
      ? `Remaining ¹⁴C (${st.sampleCpm.toFixed(2)} cpm) is comparable to or below the lead-shielded background (${st.bgCpm.toFixed(1)} cpm). Beyond ~50,000 yr, ¹⁴C vanishes into noise — this is why ¹⁴C CANNOT date 66 Myr dinosaur fossils (use ²³⁸U–²⁰⁶Pb or ⁴⁰K–⁴⁰Ar instead)!`
      : `Living organisms replenish ¹⁴C at 15.3 cpm/g from cosmic-ray neutron capture on ¹⁴N. Upon death, uptake stops and ¹⁴C decays exponentially (t½ = 5,730 yr).`;

    uiRef.setHUD({
      formulaLatex: `t = \\frac{t_{1/2}}{\\ln 2}\\ln\\!\\left(\\frac{A_0}{A}\\right), \\quad A(t) = A_0 e^{-\\lambda t}`,
      metrics: [
        { label: 'Sample Age t', value: `${Math.round(st.ageVal).toLocaleString()} yr`, tone: 'amber' },
        { label: 'Net ¹⁴C Activity', value: `${st.sampleCpm.toFixed(2)} cpm`, tone: st.nearLimit ? 'rose' : 'accent' },
        { label: 'Initial A₀', value: `${st.a0Cpm.toFixed(1)} cpm`, tone: 'emerald' },
        { label: 'Remaining ¹⁴C', value: `${(st.fracRemaining * 100).toFixed(2)} %`, tone: st.nearLimit ? 'rose' : 'accent' },
        { label: 'Half-Lives (t / t½)', value: `${st.halfLives.toFixed(2)}`, tone: '' },
        { label: 'Counter + BG', value: `${st.totalCpm.toFixed(2)} cpm`, tone: '' },
      ],
      badge,
      note,
    });
  } else {
    const mInfo = METHODS[st.methodKey];
    uiRef.setHUD({
      formulaLatex: `\\frac{N_D}{N_P} = e^{\\lambda t} - 1, \\quad t = \\frac{t_{1/2}}{\\ln 2}\\ln\\!\\left(1 + \\frac{N_D}{N_P}\\right)`,
      metrics: [
        { label: 'Rock Age t', value: `${(st.ageVal / 1000).toFixed(3)} Gyr`, tone: 'amber' },
        { label: 'Isotope Clock', value: mInfo.label, tone: 'accent' },
        { label: `${mInfo.daughterSym} / ${mInfo.parentSym}`, value: st.ndNpRatio.toFixed(3), tone: 'emerald' },
        { label: `Parent ${mInfo.parentSym} Left`, value: `${(st.fracRemaining * 100).toFixed(1)} %`, tone: 'accent' },
        { label: 'Half-Life t½', value: mInfo.halfLifeLabel, tone: '' },
        { label: 'Half-Lives Elapsed', value: `${st.halfLives.toFixed(2)}`, tone: '' },
      ],
      badge: { text: 'Geological Rock Clock', tone: 'good' },
      note: `Long-lived isotopes (${mInfo.parentSym}, t½ = ${mInfo.halfLifeLabel}) measure volcanic rocks, zircon crystals, and dinosaur-era strata millions to billions of years old — far beyond the ~50,000 yr limit of ¹⁴C.`,
    });
  }
}

export default {
  id: 'radiometricDating',
  title: 'Radiocarbon (¹⁴C) & Radiometric Dating',
  shortTitle: 'Carbon-14 & Rock Dating',
  formulaPreview: 't = (t½ / ln 2) ln(A₀ / A)',
  hasAudio: true,
  iconSvg: ICON_SVG,
  description:
    'Measure residual ¹⁴C activity of archaeological artifacts inside a low-background lead-shielded counter to see the ~50,000 yr dating limit, then switch to ²³⁸U–²⁰⁶Pb or ⁴⁰K–⁴⁰Ar to date ancient volcanic rocks.',
  cameraPreset: {
    pos3D: [1.8, 5.4, 12.2],
    target3D: [0.4, 2.0, 0],
    view2D: 'side',
    orthoHeight: 8.6,
    target2D: [0.4, 2.2, 0],
  },
  defaultParams: {
    datingMethod: 'C14',
    samplePreset: 'custom',
    sampleAge: 5730,
    rockAgeMyr: 1250,
    sampleMassG: 5,
  },
  controls: [
    {
      type: 'segmented',
      key: 'datingMethod',
      label: 'Radiometric Method',
      options: [
        { value: 'C14', label: '¹⁴C (5.7 kyr)' },
        { value: 'UPb', label: 'U–Pb (4.47 Gyr)' },
        { value: 'KAr', label: 'K–Ar (1.25 Gyr)' },
      ],
      hint: 'Switch between organic radiocarbon dating and geological rock clocks.',
    },
    {
      type: 'segmented',
      key: 'samplePreset',
      label: 'Specimen Preset',
      options: [
        { value: 'living', label: 'Living' },
        { value: 'scroll', label: 'Scroll' },
        { value: 'mammoth', label: 'Mammoth' },
        { value: 'ancient', label: '42 kyr' },
        { value: 'custom', label: 'Custom' },
      ],
      enabledWhen: (p) => p.datingMethod === 'C14',
    },
    {
      type: 'range',
      key: 'sampleAge',
      label: 'Organic Sample Age',
      min: 0,
      max: 60000,
      step: 100,
      unit: 'yr',
      decimals: 0,
      enabledWhen: (p) => p.datingMethod === 'C14',
      hint: 'Try > 45,000 yr to see ¹⁴C fall beneath the background noise floor!',
    },
    {
      type: 'range',
      key: 'rockAgeMyr',
      label: 'Volcanic Rock Age',
      min: 0,
      max: 4500,
      step: 50,
      unit: 'Myr',
      decimals: 0,
      enabledWhen: (p) => p.datingMethod !== 'C14',
      hint: 'Dates igneous layers from 66 Myr (dinosaurs) to 4.5 Gyr (Earth age).',
    },
    {
      type: 'range',
      key: 'sampleMassG',
      label: 'Carbon / Sample Mass',
      min: 1,
      max: 20,
      step: 1,
      unit: 'g',
      decimals: 0,
      hint: 'Living carbon activity scales as A₀ = 15.3 cpm/g.',
    },
  ],

  init(parentGroup, ui) {
    uiRef = ui;
    labelMap = new Map();
    lastPreset = null;
    lastMethod = null;
    syncingPreset = false;
    clickAccum = 0;
    pulseGlow = 0;
    displayCpm = 40;
    meterRefreshAccum = 0;

    root = new THREE.Group();
    parentGroup.add(root);

    // Lead-shielded low-background counting castle on left-center
    const castle = buildLeadCastle();
    castle.position.set(-1.6, LAB_CONSTANTS.TABLE_Y, 0);
    root.add(castle);

    // Specimen holder inside castle
    sampleHolder = new THREE.Group();
    sampleHolder.position.set(-1.6, 0.51, 0);
    root.add(sampleHolder);

    artifacts = buildArtifacts();
    for (const obj of Object.values(artifacts)) {
      obj.visible = false;
      sampleHolder.add(obj);
    }

    // Vertically mounted GM tube pointing straight DOWN at the artifact through the castle roof
    gmTube = createGMTube({ length: 1.55, radius: 0.3, cutaway: true, mountHeight: 0 });
    gmTube.rotation.z = Math.PI / 2; // window (-X) now points downward (-Y)
    gmTube.position.set(-1.6, 2.38, 0);
    root.add(gmTube);

    // Digital Low-Background Scaler / Counter on right
    meter = createDigitalMeter({
      title: 'Low-BG Counter',
      accent: '#facc15',
      width: 2.7,
      height: 1.58,
      depth: 0.85,
    });
    meter.position.set(3.4, LAB_CONSTANTS.TABLE_Y, 0.2);
    meter.rotation.y = -0.18;
    root.add(meter);

    // Coaxial cable connecting GM tube top BNC plug to counter
    const cable = createTubeWire(
      [
        new THREE.Vector3(-1.6, 3.45, 0),
        new THREE.Vector3(-1.3, 3.85, -0.3),
        new THREE.Vector3(0.9, 3.2, -0.55),
        new THREE.Vector3(2.3, 1.4, -0.15),
        new THREE.Vector3(2.7, 0.8, 0.05),
      ],
      0.036,
      0x64748b,
      36
    );
    root.add(cable);

    // Subtle atmospheric cosmic-ray C-14 production indicator
    cosmicGroup = buildCosmicIndicator();
    root.add(cosmicGroup);

    // Parent:Daughter mineral lattice display for rock dating
    rockAtomGroup = buildRockAtomDisplay();
    rockAtomGroup.visible = false;
    root.add(rockAtomGroup);

    // Pool of rising decay particles from artifact to GM window
    decayParticles = [];
    const pGeom = new THREE.SphereGeometry(0.055, 8, 8);
    for (let i = 0; i < 24; i++) {
      const mat = makeEmissiveMat(RAD_COLORS.BETA_MINUS, 1.4);
      const m = new THREE.Mesh(pGeom, mat);
      m.visible = false;
      root.add(m);
      decayParticles.push({
        mesh: m,
        mat,
        active: false,
        x: -1.6,
        y: 0.8,
        z: 0,
        vx: 0,
        vy: 2.4,
        vz: 0,
      });
    }

    ui.setImagePreview(null);
  },

  update(nextParams) {
    if (!root) return;
    const prevPreset = lastPreset;
    const prevMethod = lastMethod;
    params = { ...nextParams };

    // Synchronize preset selection -> sampleAge smoothly without recursion
    if (!syncingPreset && params.datingMethod === 'C14') {
      if (params.samplePreset !== prevPreset && params.samplePreset !== 'custom') {
        const presetAge = C14_PRESETS[params.samplePreset]?.ageYr;
        if (presetAge !== null && presetAge !== undefined && params.sampleAge !== presetAge) {
          lastPreset = params.samplePreset;
          lastMethod = params.datingMethod;
          syncingPreset = true;
          uiRef?.setParams({ sampleAge: presetAge });
          syncingPreset = false;
          return;
        }
      } else if (prevMethod === 'C14' && params.samplePreset !== 'custom') {
        const expectedAge = C14_PRESETS[params.samplePreset]?.ageYr;
        if (expectedAge !== null && expectedAge !== undefined && Math.abs(params.sampleAge - expectedAge) > 1) {
          lastPreset = 'custom';
          lastMethod = params.datingMethod;
          syncingPreset = true;
          uiRef?.setParams({ samplePreset: 'custom' });
          syncingPreset = false;
          return;
        }
      }
    }

    lastPreset = params.samplePreset;
    lastMethod = params.datingMethod;

    liveState = computePhysics(params);

    // Select active 3D artifact and scale gently with sample mass
    const massScale = 0.78 + ((liveState.massG - 1) / 19) * 0.42;
    sampleHolder.scale.setScalar(massScale);

    for (const obj of Object.values(artifacts)) obj.visible = false;
    if (liveState.isC14) {
      const artKey = C14_PRESETS[params.samplePreset]?.artifact || 'plank';
      if (artifacts[artKey]) artifacts[artKey].visible = true;
      cosmicGroup.visible = true;
      rockAtomGroup.visible = false;
      setDynamicLabel(
        labelMap,
        root,
        'cosmic',
        'Cosmic Ray n + ¹⁴N → ¹⁴C + p (Atmospheric Equilibrium)',
        new THREE.Vector3(-1.6, 5.55, -0.4),
        { fontSize: 22, color: '#7dd3fc', scale: 0.0072 }
      );
      hideLabel(labelMap, 'rockGrid');
    } else {
      artifacts.rock.visible = true;
      cosmicGroup.visible = false;
      rockAtomGroup.visible = true;
      hideLabel(labelMap, 'cosmic');

      // Color rock mineral crystal lattice according to Parent vs Daughter ratio
      const pColor = params.datingMethod === 'UPb' ? 0xa78bfa : 0x38bdf8;
      const dColor = params.datingMethod === 'UPb' ? 0x34d399 : 0xfbbf24;
      for (const a of rockAtoms) {
        const isParent = a.threshold <= liveState.fracRemaining;
        a.mat.color.setHex(isParent ? pColor : dColor);
        a.mat.emissive.setHex(isParent ? pColor : dColor);
      }
      const mInfo = METHODS[params.datingMethod];
      setDynamicLabel(
        labelMap,
        root,
        'rockGrid',
        `${mInfo.parentSym} (${(liveState.fracRemaining * 100).toFixed(0)}%)  →  ${mInfo.daughterSym} (${((1 - liveState.fracRemaining) * 100).toFixed(0)}%)`,
        new THREE.Vector3(3.4, 4.18, -0.4),
        { fontSize: 22, color: '#e2e8f0', scale: 0.0074 }
      );
    }

    setDynamicLabel(
      labelMap,
      root,
      'castle',
      'Lead-Shielded Low-BG Castle',
      new THREE.Vector3(-1.6, 3.65, 1.25),
      { fontSize: 22, color: '#facc15', scale: 0.0072 }
    );

    const artifactName = liveState.isC14
      ? (C14_PRESETS[params.samplePreset]?.name || 'Custom Organic Sample')
      : 'Volcanic Granite (Zircon)';
    setDynamicLabel(
      labelMap,
      root,
      'specimen',
      artifactName,
      new THREE.Vector3(-1.6, 0.12, 1.55),
      { fontSize: 22, color: '#cbd5e1', scale: 0.0072 }
    );

    displayCpm = liveState.totalCpm;
    if (liveState.isC14) {
      meter.setReading(
        `${liveState.totalCpm.toFixed(1)} cpm`,
        liveState.nearLimit ? 'NEAR BG LIMIT!' : `Age ${Math.round(liveState.ageVal).toLocaleString()} yr`,
        clamp(liveState.sampleCpm / Math.max(1, liveState.a0Cpm), 0, 1)
      );
    } else {
      meter.setReading(
        `D/P = ${liveState.ndNpRatio.toFixed(2)}`,
        `Age ${(liveState.ageVal / 1000).toFixed(2)} Gyr`,
        clamp(1 - liveState.fracRemaining, 0, 1)
      );
    }

    updateHUD(liveState);
    updateGraph(liveState);
  },

  tick(elapsed, dt) {
    if (!root) return;

    // Gentle specimen breathing/highlighting and cosmic C-14 drift
    if (cosmicGroup && cosmicGroup.visible) {
      for (const p of cosmicParticles) {
        const t = (elapsed * 0.22 + p.userData.phase) % 1;
        p.position.set(
          p.userData.xBase + Math.sin(elapsed * 1.4 + p.userData.phase * 6) * 0.12,
          0.15 - t * 1.65,
          p.userData.zBase
        );
        const s = Math.sin(t * Math.PI);
        p.scale.setScalar(0.4 + s * 0.8);
      }
    }

    // Spawn stochastic decay emissions scaled to live count rate (exact Poisson per step)
    const ratePerSec = clamp(liveState.totalCpm / 12, 0.25, 22);
    const events = Math.min(3, samplePoisson(dt * ratePerSec));

    for (let e = 0; e < events; e++) {
      const slot = decayParticles.find((d) => !d.active);
      if (slot) {
        slot.active = true;
        slot.x = -1.6 + (Math.random() - 0.5) * 0.7;
        slot.y = 0.75 + Math.random() * 0.15;
        slot.z = (Math.random() - 0.5) * 0.45;
        slot.vx = (Math.random() - 0.5) * 0.35;
        slot.vy = 2.6 + Math.random() * 1.0;
        slot.vz = (Math.random() - 0.5) * 0.25;
        const hex = liveState.isC14 ? RAD_COLORS.BETA_MINUS : RAD_COLORS.GAMMA;
        slot.mat.color.setHex(hex);
        slot.mat.emissive.setHex(hex);
        slot.mesh.position.set(slot.x, slot.y, slot.z);
        slot.mesh.visible = true;
      }
      pulseGlow = 1.0;
      uiRef?.audio?.playGeigerClick({ gain: 0.22, pitch: liveState.isC14 ? 2350 : 1950 });
    }

    // Advance active decay particles upward into GM mica window
    for (const p of decayParticles) {
      if (!p.active) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);
      if (p.y >= 1.66) {
        p.active = false;
        p.mesh.visible = false;
      }
    }

    // Decay GM tube pulse halo & counter LED
    pulseGlow = Math.max(0, pulseGlow - dt * 5.2);
    gmTube.setPulseGlow(pulseGlow * 0.55, liveState.isC14 ? RAD_COLORS.BETA_MINUS : RAD_COLORS.GAMMA);
    meter.flashLed(
      0.25 + pulseGlow * 2.1,
      liveState.nearLimit ? RAD_COLORS.DANGER : RAD_COLORS.ENERGY
    );

    // Realistic gentle Poisson readout jitter on the bench meter (C14 mode)
    meterRefreshAccum += dt;
    if (meterRefreshAccum >= 0.65 && liveState.isC14) {
      meterRefreshAccum = 0;
      const jitter = uiRef?.isBgEnabled()
        ? (samplePoisson(Math.max(1, liveState.totalCpm * 0.5)) / 0.5 - liveState.totalCpm) * 0.25
        : 0;
      displayCpm = Math.max(0, liveState.totalCpm + jitter);
      meter.setReading(
        `${displayCpm.toFixed(1)} cpm`,
        liveState.nearLimit ? 'NEAR BG LIMIT!' : `Age ${Math.round(liveState.ageVal).toLocaleString()} yr`,
        clamp(liveState.sampleCpm / Math.max(1, liveState.a0Cpm), 0, 1)
      );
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
    artifacts = {};
    decayParticles = [];
    cosmicParticles = [];
    rockAtoms = [];
    gmTube = null;
    meter = null;
    sampleHolder = null;
    cosmicGroup = null;
    rockAtomGroup = null;
    uiRef = null;
  },
};
