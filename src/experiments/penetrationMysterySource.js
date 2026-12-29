import * as THREE from 'three';
import {
  RAD_COLORS,
  clamp,
  samplePoisson,
  makeAnodizedMat,
  makeMetalMat,
  makeAluminiumMat,
  makeLeadMat,
  createRadioactiveSource,
  createGMTube,
  createDigitalMeter,
  createTubeWire,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const AXIS_Y = 1.68;
const SOURCE_X = -4.65;
const PAPER_X = -2.15;
const AL_X = -0.35;
const PB_X = 1.65;
const TUBE_X = 4.25;
const MICA_X = TUBE_X - 0.95;

const MYSTERY_COMBOS = [
  { key: 'alpha', a: true, b: false, g: false, label: 'Pure α' },
  { key: 'beta', a: false, b: true, g: false, label: 'Pure β' },
  { key: 'gamma', a: false, b: false, g: true, label: 'Pure γ' },
  { key: 'alpha+beta', a: true, b: true, g: false, label: 'α + β' },
  { key: 'beta+gamma', a: false, b: true, g: true, label: 'β + γ' },
  { key: 'alpha+gamma', a: true, b: false, g: true, label: 'α + γ' },
  { key: 'alpha+beta+gamma', a: true, b: true, g: true, label: 'α + β + γ' },
];

const BASE_CPS = { alpha: 180, beta: 140, gamma: 110 };
const BG_CPS = 0.42; // ~25 cpm realistic background
const PB_HVL_MM = 12.0; // Lead HVL for ~1.2 MeV gamma

function getActiveComposition(sourceSelect, mysteryIndex) {
  if (sourceSelect === 'alpha') return { a: true, b: false, g: false, label: 'α (Am-241)' };
  if (sourceSelect === 'beta') return { a: false, b: true, g: false, label: 'β⁻ (Sr-90)' };
  if (sourceSelect === 'gamma') return { a: false, b: false, g: true, label: 'γ (Co-60)' };
  if (sourceSelect === 'mixedABG') return { a: true, b: true, g: true, label: 'α + β + γ' };
  return MYSTERY_COMBOS[mysteryIndex % MYSTERY_COMBOS.length];
}

function transmissionFactors(paperOn, alMm, pbMm) {
  const tAlpha = paperOn || alMm > 0 || pbMm > 0 ? 0 : 1.0;

  let tBeta = paperOn ? 0.98 : 1.0;
  if (alMm > 0) {
    // Exponential beta absorption with ~4–5 mm Al practical range
    tBeta *= alMm >= 5.0 ? Math.exp(-alMm * 1.9) : Math.exp(-alMm / 1.15);
    if (tBeta < 0.004) tBeta = 0;
  }
  if (pbMm > 0) tBeta = 0;

  // Gamma: passes paper, slight attenuation in Al, exponential attenuation in Lead (HVL 12 mm)
  const tGamma = Math.exp(-0.015 * alMm) * Math.pow(0.5, pbMm / PB_HVL_MM);

  return { tAlpha, tBeta, tGamma };
}

function computeCounts(p, mysteryIndex, bgEnabled) {
  const comp = getActiveComposition(p.sourceSelect, mysteryIndex);
  const tr = transmissionFactors(p.paperOn, p.alMm, p.pbMm);
  const cAlpha = comp.a ? BASE_CPS.alpha * tr.tAlpha : 0;
  const cBeta = comp.b ? BASE_CPS.beta * tr.tBeta : 0;
  const cGamma = comp.g ? BASE_CPS.gamma * tr.tGamma : 0;
  const cBg = bgEnabled ? BG_CPS : 0;
  const cCorr = cAlpha + cBeta + cGamma;
  const cObs = cCorr + cBg;
  return { comp, tr, cAlpha, cBeta, cGamma, cBg, cCorr, cObs };
}

let root = null;
let ui = null;
let params = null;
let labelMap = new Map();

let mysteryIndex = 3; // Starts on α+β until randomized
let sourceObj = null;
let gmTube = null;
let ratemeter = null;

let paperCarrier = null;
let alCarrier = null;
let alSlab = null;
let pbCarrier = null;
let pbSlab = null;

let rayPool = [];
let hitFlashPool = [];

let pulseGlow = 0;
let detAccum = 0;
let recentClicks = 0;
let windowTimer = 0;
let smoothCps = 0;
let hudTimer = 0;

function spawnHitFlash(x, y, z, colorHex) {
  for (const f of hitFlashPool) {
    if (!f.active) {
      f.active = true;
      f.age = 0;
      f.mesh.position.set(x, y, z);
      f.mesh.material.color.setHex(colorHex);
      f.mesh.scale.setScalar(0.5);
      f.mesh.visible = true;
      break;
    }
  }
}

function updateGraph(counts) {
  if (!ui || !params) return;
  const bgEnabled = ui.isBgEnabled();
  const cBg = bgEnabled ? BG_CPS : 0;

  // Standard 5 diagnostic absorber test stages (0..4)
  const stages = [
    { x: 0, name: 'None', paperOn: false, alMm: 0, pbMm: 0 },
    { x: 1, name: 'Paper', paperOn: true, alMm: 0, pbMm: 0 },
    { x: 2, name: '5mm Al', paperOn: true, alMm: 5, pbMm: 0 },
    { x: 3, name: '12mm Pb', paperOn: true, alMm: 5, pbMm: 12 },
    { x: 4, name: '36mm Pb', paperOn: true, alMm: 5, pbMm: 36 },
  ];

  // Build stepped profile curve + discrete scatter markers
  const stepPts = [];
  const scatterPts = [];
  let maxY = 60;
  const stageRows = [];
  for (let i = 0; i < stages.length; i++) {
    const st = stages[i];
    const r = computeCounts(
      { ...params, paperOn: st.paperOn, alMm: st.alMm, pbMm: st.pbMm },
      mysteryIndex,
      bgEnabled
    );
    if (r.cObs > maxY) maxY = r.cObs;
    stepPts.push({ x: i - 0.35, y: r.cObs });
    stepPts.push({ x: i + 0.35, y: r.cObs });
    scatterPts.push({ x: i, y: r.cObs, color: '#facc15', r: 4.5 });
    stageRows.push([
      st.name,
      `${r.cObs.toFixed(1)} cps`,
      `${Math.round(r.cObs * 60)} cpm`,
    ]);
  }

  // Approximate x-position representing current user absorber configuration
  let curX = 0;
  if (params.pbMm > 0) curX = 2.4 + clamp(params.pbMm / 40, 0, 1) * 1.7;
  else if (params.alMm > 0) curX = 1.2 + clamp(params.alMm / 10, 0, 1) * 1.1;
  else if (params.paperOn) curX = 1.0;

  const yMax = Math.ceil((maxY * 1.16) / 50) * 50;
  const labels = ['None', 'Paper', 'Al', '12Pb', '36Pb'];

  ui.setGraph({
    title: 'Count Rate vs Absorber Configuration',
    subtitle: 'Drop behind Paper ⇒ α · Drop behind Al ⇒ β · Remainder behind Al/Pb ⇒ γ',
    xLabel: 'Absorber Stage (0: None · 1: Paper · 2: Al · 3: 12mm Pb · 4: 36mm Pb)',
    yLabel: 'Count Rate C (cps)',
    xMin: -0.5,
    xMax: 4.5,
    yMin: 0,
    yMax,
    xTicks: 5,
    yTicks: 5,
    formatX: (v) => {
      const idx = Math.round(v);
      return idx >= 0 && idx < labels.length ? labels[idx] : '';
    },
    formatY: (v) => `${Math.round(v)}`,
    guides: bgEnabled
      ? [{ y: cBg, color: 'rgba(52, 211, 153, 0.85)', dash: [4, 3], label: `C_bg = ${cBg.toFixed(2)} cps` }]
      : [],
    series: [{ points: stepPts, color: '#38bdf8', width: 2.1, fill: 'rgba(56, 189, 248, 0.12)' }],
    scatter: scatterPts,
    currentPoint: {
      x: curX,
      y: counts.cObs,
      color: '#f43f5e',
    },
    badgeText: `Now: ${counts.cObs.toFixed(1)} cps (${Math.round(counts.cObs * 60)} cpm)`,
    table: {
      title: 'Standard Absorber Test Readings',
      headers: ['Absorber', 'Rate (cps)', 'Rate (cpm)'],
      rows: stageRows,
    },
  });
}

function updateHUD(counts) {
  if (!ui || !params) return;
  const isMystery = params.sourceSelect === 'mystery';
  const revealed = !isMystery || params.mysteryReveal;
  const displaySource = revealed ? counts.comp.label : 'Mystery Source (?)';

  const absDesc = [];
  if (params.paperOn) absDesc.push('Paper');
  if (params.alMm > 0) absDesc.push(`${params.alMm.toFixed(1)}mm Al`);
  if (params.pbMm > 0) absDesc.push(`${params.pbMm}mm Pb`);

  let badge = { text: revealed ? `Active: ${counts.comp.label}` : 'Mystery Challenge: Test Absorbers!', tone: isMystery && !revealed ? 'warn' : 'info' };
  if (counts.cCorr < 0.05) {
    badge = { text: ui.isBgEnabled() ? 'Only Background Remaining' : 'Beam Fully Blocked', tone: 'good' };
  }

  ui.setHUD({
    formulaLatex: String.raw`I_\gamma(x) = I_0 e^{-\mu x} = I_0 \left(\tfrac{1}{2}\right)^{x / x_{1/2}}, \quad C_{\text{obs}} = C_\alpha + C_\beta + C_\gamma + C_{\text{bg}}`,
    formulaText: 'I_gamma = I_0 * 2^(-x/HVL),  C_obs = C_alpha + C_beta + C_gamma + C_bg',
    badge,
    metrics: [
      { label: 'Source', value: displaySource, tone: isMystery && !revealed ? 'amber' : 'emerald' },
      { label: 'Observed Rate', value: `${counts.cObs.toFixed(1)} cps (${Math.round(counts.cObs * 60)} cpm)`, tone: 'amber' },
      { label: 'Background C_bg', value: ui.isBgEnabled() ? `${counts.cBg.toFixed(2)} cps` : '0 (BG Off)', tone: '' },
      { label: 'Absorbers', value: absDesc.length ? absDesc.join(' + ') : 'Air Only', tone: 'accent' },
      {
        label: 'Transmitted',
        value: revealed
          ? `α:${counts.cAlpha.toFixed(0)} · β:${counts.cBeta.toFixed(0)} · γ:${counts.cGamma.toFixed(0)}`
          : 'Hidden (Toggle Reveal)',
        tone: '',
      },
    ],
    note: isMystery && !revealed
      ? 'Insert Paper, Aluminium, and Lead one by one and watch how the count rate drops to deduce α, β, and/or γ!'
      : 'Paper stops α; ~5 mm Aluminium stops β; Lead exponentially attenuates γ (HVL ≈ 12 mm Pb), never reaching true zero.',
  });

  if (ratemeter) {
    const liveVal = ui.isBgEnabled() ? smoothCps : counts.cObs;
    ratemeter.setReading(`${liveVal.toFixed(1)} cps`, `${Math.round(liveVal * 60)} cpm`, clamp(liveVal / 430, 0, 1));
  }
}

export default {
  id: 'penetrationMysterySource',
  title: 'Penetrating Power & Mystery Source ID',
  shortTitle: 'Penetration & Mystery ID',
  formulaPreview: 'Paper (α) · Al (β) · Pb (γ)',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="2" y1="7" x2="8" y2="7"/><line x1="2" y1="12" x2="14" y2="12"/><line x1="2" y1="17" x2="21" y2="17"/><line x1="8" y1="4" x2="8" y2="20" stroke-width="1.4"/><line x1="14" y1="4" x2="14" y2="20" stroke-width="2.2"/><line x1="19" y1="4" x2="19" y2="20" stroke-width="3.2"/></svg>`,
  description:
    'Test alpha, beta, and gamma penetrating powers against paper, adjustable aluminium plates, and lead shielding—then identify a randomized Mystery Source from its GM count-rate drops.',
  cameraPreset: {
    pos3D: [0.3, 5.2, 11.4],
    target3D: [0, 1.55, 0],
    view2D: 'side',
    orthoHeight: 6.8,
    target2D: [0, 1.55, 0],
  },
  defaultParams: {
    sourceSelect: 'mixedABG',
    paperOn: false,
    alMm: 0,
    pbMm: 0,
    mysteryReveal: false,
  },
  controls: [
    {
      key: 'sourceSelect',
      type: 'segmented',
      label: 'Radiation Source',
      options: [
        { value: 'alpha', label: 'α' },
        { value: 'beta', label: 'β' },
        { value: 'gamma', label: 'γ' },
        { value: 'mixedABG', label: 'α+β+γ' },
        { value: 'mystery', label: 'Mystery ?' },
      ],
    },
    {
      key: 'paperOn',
      type: 'toggle',
      label: 'Insert Paper Sheet',
      hint: 'Stops 100% of α; lets ~98% β and 100% γ pass',
    },
    {
      key: 'alMm',
      type: 'range',
      label: 'Aluminium Plate',
      min: 0,
      max: 10,
      step: 0.5,
      decimals: 1,
      unit: 'mm',
      hint: 'Stops β completely by ~4–5 mm Al',
    },
    {
      key: 'pbMm',
      type: 'range',
      label: 'Lead Shield',
      min: 0,
      max: 40,
      step: 2,
      unit: 'mm',
      hint: 'Halves γ every HVL ≈ 12 mm Pb',
    },
    {
      key: 'mysteryReveal',
      type: 'toggle',
      label: 'Reveal Mystery Composition',
      enabledWhen: (p) => p.sourceSelect === 'mystery',
    },
    {
      key: 'newMystery',
      type: 'button',
      label: 'New Mystery Source',
      enabledWhen: (p) => p.sourceSelect === 'mystery',
      hint: 'Randomizes hidden combination of α, β, and/or γ',
    },
  ],

  init(parentGroup, uiBridge) {
    ui = uiBridge;
    labelMap = new Map();
    root = new THREE.Group();
    parentGroup.add(root);

    pulseGlow = 0;
    detAccum = 0;
    recentClicks = 0;
    windowTimer = 0;
    smoothCps = 0;

    // 1. Optical-style Nuclear Bench Rail
    const rail = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.16, 1.05), makeAnodizedMat(0x162033));
    rail.position.set(-0.2, 0.08, 0);
    rail.receiveShadow = true;
    root.add(rail);

    const slotBar = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.04, 0.16), makeMetalMat(0x64748b));
    slotBar.position.set(-0.2, 0.17, 0);
    root.add(slotBar);

    // 2. Shielded Source Holder on Left
    sourceObj = createRadioactiveSource({ label: 'α+β+γ', color: RAD_COLORS.ENERGY, mountHeight: AXIS_Y });
    sourceObj.position.set(SOURCE_X, 0, 0);
    root.add(sourceObj);

    // 3. Three Sliding Absorber Racks along Beam Path
    // Rack A: Paper Sheet (x = PAPER_X)
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 1.3), makeAnodizedMat(0x1e293b));
    pBase.position.set(PAPER_X, 0.22, 0);
    root.add(pBase);

    paperCarrier = new THREE.Group();
    const paperSheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 1.55, 1.25),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0.0 })
    );
    paperSheet.position.y = AXIS_Y;
    const paperFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 1.32), makeAnodizedMat(0x475569));
    paperFrame.position.y = AXIS_Y + 0.8;
    paperCarrier.add(paperSheet, paperFrame);
    paperCarrier.position.set(PAPER_X, 0, -2.4);
    root.add(paperCarrier);

    // Rack B: Aluminium Plate (x = AL_X)
    const alBase = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.18, 1.35), makeAnodizedMat(0x1e293b));
    alBase.position.set(AL_X, 0.22, 0);
    root.add(alBase);

    alCarrier = new THREE.Group();
    alSlab = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.62, 1.32), makeAluminiumMat(0xdbe4ef));
    alSlab.position.y = AXIS_Y;
    alSlab.castShadow = true;
    alCarrier.add(alSlab);
    alCarrier.position.set(AL_X, 0, -2.4);
    root.add(alCarrier);

    // Rack C: Lead Shield Block (x = PB_X)
    const pbBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 1.45), makeAnodizedMat(0x1e293b));
    pbBase.position.set(PB_X, 0.22, 0);
    root.add(pbBase);

    pbCarrier = new THREE.Group();
    pbSlab = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.68, 1.38), makeLeadMat(0x3a4659));
    pbSlab.position.y = AXIS_Y;
    pbSlab.castShadow = true;
    pbCarrier.add(pbSlab);
    pbCarrier.position.set(PB_X, 0, -2.4);
    root.add(pbCarrier);

    // 4. GM Tube & Live Digital Ratemeter on Right
    gmTube = createGMTube({ length: 1.9, radius: 0.36, cutaway: false, mountHeight: AXIS_Y });
    gmTube.position.set(TUBE_X, 0, 0);
    root.add(gmTube);

    ratemeter = createDigitalMeter({
      title: 'GM Ratemeter',
      accent: '#facc15',
      width: 2.35,
      height: 1.4,
      depth: 0.8,
    });
    ratemeter.position.set(4.55, 0, 1.95);
    ratemeter.rotation.y = -0.35;
    root.add(ratemeter);

    root.add(
      createTubeWire(
        [
          new THREE.Vector3(TUBE_X + 1.3, AXIS_Y, 0),
          new THREE.Vector3(5.6, 1.0, 0.7),
          new THREE.Vector3(5.2, 0.72, 1.65),
        ],
        0.036,
        0x334155,
        24
      )
    );

    // 5. Pooled Radiation Rays (α crimson spheres, β sky-blue fast bolts, γ violet waves)
    rayPool = [];
    const sphereGeom = new THREE.SphereGeometry(0.085, 10, 10);
    for (let i = 0; i < 36; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: RAD_COLORS.ALPHA,
        transparent: true,
        opacity: 0.95,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(sphereGeom, mat);
      mesh.visible = false;
      root.add(mesh);
      rayPool.push({
        mesh,
        active: false,
        kind: 'alpha',
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        stopX: MICA_X,
        reachesTube: true,
        phase: 0,
      });
    }

    // 6. Pooled Surface Absorption Flashes
    hitFlashPool = [];
    const flashGeom = new THREE.RingGeometry(0.04, 0.14, 16);
    flashGeom.rotateY(Math.PI / 2);
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(flashGeom, mat);
      mesh.visible = false;
      root.add(mesh);
      hitFlashPool.push({ mesh, active: false, age: 0 });
    }

    setDynamicLabel(labelMap, root, 'gm', 'GM Tube', new THREE.Vector3(TUBE_X, AXIS_Y + 0.92, 0), {
      color: '#fde68a',
      fontSize: 22,
      scale: 0.0085,
    });
  },

  update(nextParams) {
    params = { ...nextParams };
    const counts = computeCounts(params, mysteryIndex, ui.isBgEnabled());
    smoothCps = counts.cObs;

    // Update source pellet color & label
    const isMystery = params.sourceSelect === 'mystery';
    const revealed = !isMystery || params.mysteryReveal;
    const pelletCol =
      isMystery && !revealed
        ? 0xfacc15
        : params.sourceSelect === 'alpha'
        ? RAD_COLORS.ALPHA
        : params.sourceSelect === 'beta'
        ? RAD_COLORS.BETA_MINUS
        : params.sourceSelect === 'gamma'
        ? RAD_COLORS.GAMMA
        : RAD_COLORS.ENERGY;
    if (sourceObj) sourceObj.setSourceColor(pelletCol);

    setDynamicLabel(
      labelMap,
      root,
      'src',
      revealed ? counts.comp.label : 'Mystery (?)',
      new THREE.Vector3(SOURCE_X, AXIS_Y + 0.95, 0),
      { color: isMystery && !revealed ? '#fde68a' : '#f8fafc', fontSize: 23, scale: 0.0085 }
    );

    // Update Aluminium & Lead slab visual thicknesses
    if (alSlab) {
      const w = Math.max(0.06, (params.alMm / 10) * 0.48);
      alSlab.scale.x = w;
    }
    if (pbSlab) {
      const w = Math.max(0.08, (params.pbMm / 40) * 0.92);
      pbSlab.scale.x = w;
    }

    setDynamicLabel(
      labelMap,
      root,
      'paperLbl',
      params.paperOn ? 'Paper (IN)' : 'Paper (Out)',
      new THREE.Vector3(PAPER_X, AXIS_Y + 1.12, params.paperOn ? 0 : -1.5),
      { color: params.paperOn ? '#f8fafc' : '#64748b', fontSize: 20, scale: 0.008 }
    );
    setDynamicLabel(
      labelMap,
      root,
      'alLbl',
      params.alMm > 0 ? `Al ${params.alMm.toFixed(1)} mm` : 'Al (0 mm)',
      new THREE.Vector3(AL_X, AXIS_Y + 1.12, params.alMm > 0 ? 0 : -1.5),
      { color: params.alMm > 0 ? '#bae6fd' : '#64748b', fontSize: 20, scale: 0.008 }
    );
    setDynamicLabel(
      labelMap,
      root,
      'pbLbl',
      params.pbMm > 0 ? `Pb ${params.pbMm} mm` : 'Pb (0 mm)',
      new THREE.Vector3(PB_X, AXIS_Y + 1.12, params.pbMm > 0 ? 0 : -1.5),
      { color: params.pbMm > 0 ? '#c4b5fd' : '#64748b', fontSize: 20, scale: 0.008 }
    );

    updateHUD(counts);
    updateGraph(counts);
  },

  onAction(key) {
    if (key === 'newMystery') {
      let nextIdx = Math.floor(Math.random() * MYSTERY_COMBOS.length);
      if (nextIdx === mysteryIndex) nextIdx = (nextIdx + 1) % MYSTERY_COMBOS.length;
      mysteryIndex = nextIdx;
      if (ui?.audio) ui.audio.playClick({ freq: 1120 });
      ui.setParams({ mysteryReveal: false });
    }
  },

  tick(elapsed, dt) {
    if (!params || !root) return;
    const bgEnabled = ui.isBgEnabled();
    const counts = computeCounts(params, mysteryIndex, bgEnabled);

    // Smoothly slide absorber carriers into/out of beam axis (z = 0 vs parked at z = -2.2)
    const slideSpeed = Math.min(1, dt * 10);
    if (paperCarrier) {
      paperCarrier.position.z += ((params.paperOn ? 0 : -2.2) - paperCarrier.position.z) * slideSpeed;
    }
    if (alCarrier) {
      alCarrier.position.z += ((params.alMm > 0 ? 0 : -2.2) - alCarrier.position.z) * slideSpeed;
    }
    if (pbCarrier) {
      pbCarrier.position.z += ((params.pbMm > 0 ? 0 : -2.2) - pbCarrier.position.z) * slideSpeed;
    }

    // Live Geiger clicks matching observed count rate
    let clicks = 0;
    if (counts.cObs > 0) {
      if (bgEnabled) {
        clicks = samplePoisson(counts.cObs * dt);
      } else {
        detAccum += counts.cObs * dt;
        clicks = Math.floor(detAccum);
        detAccum -= clicks;
      }
    }
    if (clicks > 0) {
      recentClicks += clicks;
      pulseGlow = Math.min(1, pulseGlow + 0.65);
      ui.audio.playGeigerClick({ gain: 0.24 });
      if (ratemeter) ratemeter.flashLed(2.3, 0xfacc15);
    }

    windowTimer += dt;
    if (windowTimer >= 0.45) {
      const inst = recentClicks / windowTimer;
      smoothCps = bgEnabled ? smoothCps * 0.45 + inst * 0.55 : counts.cObs;
      recentClicks = 0;
      windowTimer = 0;
    }

    // Spawn animated α, β, γ visual rays from source
    const activeTypes = [];
    if (counts.comp.a) activeTypes.push('alpha');
    if (counts.comp.b) activeTypes.push('beta');
    if (counts.comp.g) activeTypes.push('gamma');

    const hideIdentity = params.sourceSelect === 'mystery' && !params.mysteryReveal;

    if (activeTypes.length > 0 && Math.random() < (10 + activeTypes.length * 6) * dt) {
      for (const r of rayPool) {
        if (!r.active) {
          const kind = activeTypes[Math.floor(Math.random() * activeTypes.length)];
          r.active = true;
          r.kind = kind;
          r.x = SOURCE_X + 0.65;
          r.y = AXIS_Y + (kind === 'alpha' ? 0.24 : kind === 'beta' ? 0 : -0.24) + (Math.random() - 0.5) * 0.12;
          r.z = (Math.random() - 0.5) * 0.18;
          r.phase = Math.random() * Math.PI * 2;

          // Determine where this particle stops based on physical transmission
          let stopX = MICA_X;
          let reachesTube = true;
          if (kind === 'alpha') {
            r.vx = 5.4;
            if (params.paperOn) { stopX = PAPER_X - 0.04; reachesTube = false; }
            else if (params.alMm > 0) { stopX = AL_X - 0.22; reachesTube = false; }
            else if (params.pbMm > 0) { stopX = PB_X - 0.42; reachesTube = false; }
          } else if (kind === 'beta') {
            r.vx = 8.4;
            if (params.paperOn && Math.random() > 0.98) {
              stopX = PAPER_X; reachesTube = false;
            } else if (params.alMm > 0 && Math.random() > (params.alMm >= 5 ? 0 : Math.exp(-params.alMm / 1.15))) {
              stopX = AL_X + (Math.random() - 0.5) * 0.2; reachesTube = false;
            } else if (params.pbMm > 0) {
              stopX = PB_X - 0.35; reachesTube = false;
            }
          } else {
            r.vx = 11.2;
            if (params.alMm > 0 && Math.random() > Math.exp(-0.015 * params.alMm)) {
              stopX = AL_X; reachesTube = false;
            } else if (params.pbMm > 0 && Math.random() > Math.pow(0.5, params.pbMm / PB_HVL_MM)) {
              stopX = PB_X + (Math.random() - 0.5) * 0.45; reachesTube = false;
            }
          }

          r.stopX = stopX;
          r.reachesTube = reachesTube;

          // If unrevealed mystery mode, render rays in neutral amber so student deduces from counts/absorbers!
          const col = hideIdentity
            ? 0xfacc15
            : kind === 'alpha'
            ? RAD_COLORS.ALPHA
            : kind === 'beta'
            ? RAD_COLORS.BETA_MINUS
            : RAD_COLORS.GAMMA;
          r.mesh.material.color.setHex(col);
          if (hideIdentity) {
            r.mesh.scale.set(0.95, 0.95, 0.95);
          } else if (kind === 'alpha') {
            r.mesh.scale.set(1.25, 1.25, 1.25);
          } else if (kind === 'beta') {
            r.mesh.scale.set(1.4, 0.65, 0.65);
          } else {
            r.mesh.scale.set(1.7, 0.48, 0.48);
          }
          r.mesh.position.set(r.x, r.y, r.z);
          r.mesh.visible = true;
          break;
        }
      }
    }

    // Move particles
    for (const r of rayPool) {
      if (!r.active) continue;
      r.x += r.vx * dt;
      const yWave = r.kind === 'gamma' && !hideIdentity ? Math.sin(elapsed * 22 + r.phase) * 0.1 : 0;
      r.mesh.position.set(r.x, r.y + yWave, r.z);
      if (r.x >= r.stopX) {
        if (!r.reachesTube) {
          spawnHitFlash(r.stopX, r.y, r.z, r.mesh.material.color.getHex());
        } else {
          pulseGlow = Math.min(1, pulseGlow + 0.35);
        }
        r.active = false;
        r.mesh.visible = false;
      }
    }

    // Update surface absorption flashes
    for (const f of hitFlashPool) {
      if (!f.active) continue;
      f.age += dt;
      const t = f.age / 0.18;
      if (t >= 1) {
        f.active = false;
        f.mesh.visible = false;
      } else {
        f.mesh.scale.setScalar(0.5 + t * 1.4);
        f.mesh.material.opacity = (1 - t) * 0.85;
      }
    }

    pulseGlow = Math.max(0, pulseGlow - dt * 4.5);
    if (gmTube) gmTube.setPulseGlow(pulseGlow * 0.55, 0xfacc15);

    hudTimer += dt;
    if (hudTimer >= 0.15) {
      hudTimer = 0;
      if (ratemeter) {
        const liveVal = ui.isBgEnabled() ? smoothCps : counts.cObs;
        ratemeter.setReading(`${liveVal.toFixed(1)} cps`, `${Math.round(liveVal * 60)} cpm`, clamp(liveVal / 430, 0, 1));
      }
    }
  },

  dispose(parentGroup) {
    if (root) {
      parentGroup.remove(root);
      disposeObject3D(root);
    }
    root = null;
    ui = null;
    params = null;
    labelMap = new Map();
    sourceObj = null;
    gmTube = null;
    ratemeter = null;
    paperCarrier = null;
    alCarrier = null;
    alSlab = null;
    pbCarrier = null;
    pbSlab = null;
    rayPool = [];
    hitFlashPool = [];
  },
};
