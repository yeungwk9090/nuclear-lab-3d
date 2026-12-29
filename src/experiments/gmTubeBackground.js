import * as THREE from 'three';
import {
  RAD_COLORS,
  clamp,
  samplePoisson,
  makeAnodizedMat,
  makeMetalMat,
  makeLeadMat,
  makeBrassMat,
  makeEmissiveMat,
  createGMTube,
  createRadioactiveSource,
  createDigitalMeter,
  createTubeWire,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const BG_PRESETS = {
  normal: { label: 'Normal Lab', cpm: 25 },
  granite: { label: 'Granite Area', cpm: 65 },
  highAlt: { label: 'High Altitude', cpm: 48 },
  leadVault: { label: 'Lead Vault', cpm: 4 },
};

const BG_BREAKDOWN = [
  { name: 'Radon Gas', pct: 50, color: '#facc15' },
  { name: 'Ground & Bldgs', pct: 15, color: '#fb923c' },
  { name: 'Cosmic Rays', pct: 12, color: '#38bdf8' },
  { name: 'Medical', pct: 12, color: '#a78bfa' },
  { name: 'Food & Drink', pct: 11, color: '#34d399' },
];

const TUBE_Y = 1.72;
const TUBE_X = -0.35;
const SOURCE_X = -4.35;

/** GM tube efficiency vs EHT voltage: 0 below 300V, ramp 300-380V, plateau 380-560V, discharge >600V. */
function gmEfficiency(v) {
  if (v < 300) return 0;
  if (v < 380) {
    const t = (v - 300) / 80;
    return 0.97 * (3 * t * t - 2 * t * t * t);
  }
  if (v <= 560) {
    return 0.97 + 0.0003 * (v - 380);
  }
  if (v <= 600) {
    return 1.024 + 0.004 * (v - 560);
  }
  const ex = v - 600;
  return 1.184 + 0.012 * ex + 0.00055 * ex * ex;
}

function getRegime(v) {
  if (v < 300) return { key: 'dead', label: 'Below Threshold (No Avalanche)', tone: 'warn' };
  if (v < 380) return { key: 'rising', label: 'Proportional / Rising Region', tone: 'info' };
  if (v <= 560) return { key: 'plateau', label: 'Geiger Plateau (Operating Zone)', tone: 'good' };
  if (v <= 600) return { key: 'knee', label: 'Upper Plateau Knee', tone: 'warn' };
  return { key: 'discharge', label: 'Continuous Discharge! (Tube Damage)', tone: 'alert' };
}

function computeRates(p, bgEnabled) {
  const bgPreset = BG_PRESETS[p.bgSource] || BG_PRESETS.normal;
  const bgCpmTrue = bgEnabled ? bgPreset.cpm : 0;
  const bgCpsTrue = bgCpmTrue / 60;
  const srcCpsTrue = p.sourcePresent ? p.trueRate : 0;
  const nTrueTotal = srcCpsTrue + bgCpsTrue;

  const eff = gmEfficiency(p.ehtVoltage);
  const spurious = p.ehtVoltage > 600 ? 0.09 * Math.pow(p.ehtVoltage - 600, 1.85) : 0;
  const tau = p.deadTimeUs * 1e-6;

  const nIdealTotal = nTrueTotal * eff + spurious;
  const nObsTotal = nIdealTotal / (1 + nIdealTotal * tau);

  const nIdealBg = bgCpsTrue * eff + spurious;
  const nObsBg = nIdealBg / (1 + nIdealBg * tau);
  const nCorr = Math.max(0, nObsTotal - nObsBg);

  const deadLossPct = nIdealTotal > 0.01 ? (1 - nObsTotal / nIdealTotal) * 100 : 0;

  return {
    bgPreset,
    bgCpmTrue,
    bgCpsTrue,
    srcCpsTrue,
    nTrueTotal,
    eff,
    spurious,
    tau,
    nIdealTotal,
    nObsTotal,
    nObsBg,
    nCorr,
    deadLossPct,
  };
}

let root = null;
let ui = null;
let params = null;
let labelMap = new Map();

let gmTube = null;
let sourceGroup = null;
let leadShutter = null;
let ehtMeter = null;
let counterMeter = null;
let ehtKnob = null;

// Pooled particles & ionization avalanches (no runtime allocations)
let rayPool = [];
let bgRayPool = [];
let ionPool = [];
let avalancheRings = [];

// Live scaler & oscilloscope ring buffer
let totalCounts = 0;
let scalerTime = 0;
let pulseGlow = 0;
let ledGlow = 0;
let detAccum = 0;
let smoothCps = 0;
let recentCountWindow = 0;
let windowTimer = 0;
let hudSyncTimer = 0;
let scopeBuffer = new Float32Array(120);
let scopeWriteAcc = 0;
let pendingScopePulse = 0;

function resetScalerState() {
  totalCounts = 0;
  scalerTime = 0;
  recentCountWindow = 0;
  windowTimer = 0;
  detAccum = 0;
}

function triggerAvalanche(isBg, isDischarge) {
  pulseGlow = Math.min(1.0, pulseGlow + (isDischarge ? 0.5 : 0.72));
  ledGlow = 2.4;
  pendingScopePulse = Math.max(pendingScopePulse, isDischarge ? 0.85 : 1.0);

  // Activate one avalanche ring along the central anode wire
  for (const r of avalancheRings) {
    if (!r.active) {
      r.active = true;
      r.age = 0;
      r.mesh.position.set(TUBE_X + (Math.random() - 0.5) * 2.1, TUBE_Y, 0);
      r.mesh.material.color.setHex(isDischarge ? 0xfb7185 : isBg ? 0x38bdf8 : 0xfacc15);
      r.mesh.visible = true;
      break;
    }
  }

  // Spawn 3 drifting positive-ion dots expanding radially to cathode
  let spawned = 0;
  const originX = TUBE_X + (Math.random() - 0.5) * 1.9;
  for (const ion of ionPool) {
    if (!ion.active) {
      const ang = Math.random() * Math.PI * 2;
      ion.active = true;
      ion.age = 0;
      ion.x = originX + (Math.random() - 0.5) * 0.2;
      ion.ang = ang;
      ion.r = 0.05;
      ion.speed = 0.9 + Math.random() * 0.6;
      ion.mesh.material.color.setHex(isDischarge ? 0xfb7185 : 0x7dd3fc);
      ion.mesh.visible = true;
      spawned += 1;
      if (spawned >= 3) break;
    }
  }
}

function drawPiP(ctx, w, h) {
  ctx.fillStyle = '#070d19';
  ctx.fillRect(0, 0, w, h);

  // Top section: Background Radiation Breakdown Pie + Legend
  const pieR = 30;
  const pieCx = 44;
  const pieCy = 46;
  let startA = -Math.PI / 2;
  for (const item of BG_BREAKDOWN) {
    const sweep = (item.pct / 100) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(pieCx, pieCy);
    ctx.arc(pieCx, pieCy, pieR, startA, startA + sweep);
    ctx.closePath();
    ctx.fillStyle = item.color;
    ctx.fill();
    startA += sweep;
  }
  ctx.fillStyle = '#070d19';
  ctx.beginPath();
  ctx.arc(pieCx, pieCy, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = "600 9.5px 'Inter', sans-serif";
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Natural & Artificial BG', 84, 14);

  ctx.font = "500 9px 'JetBrains Mono', monospace";
  BG_BREAKDOWN.forEach((item, idx) => {
    const y = 28 + idx * 13;
    ctx.fillStyle = item.color;
    ctx.fillRect(84, y - 3.5, 7, 7);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`${item.name}`, 95, y);
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.fillText(`${item.pct}%`, w - 8, y);
    ctx.textAlign = 'left';
  });

  // Divider
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(8, 96);
  ctx.lineTo(w - 8, 96);
  ctx.stroke();

  // Bottom section: Live Poisson GM Pulse Oscilloscope Trace
  ctx.fillStyle = '#040811';
  ctx.fillRect(8, 102, w - 16, 66);
  ctx.strokeStyle = 'rgba(56,189,248,0.28)';
  ctx.strokeRect(8, 102, w - 16, 66);

  // Graticule
  ctx.strokeStyle = 'rgba(148,163,184,0.12)';
  for (let gx = 1; gx < 6; gx++) {
    const x = 8 + (gx / 6) * (w - 16);
    ctx.beginPath();
    ctx.moveTo(x, 102);
    ctx.lineTo(x, 168);
    ctx.stroke();
  }
  const baseY = 118;
  ctx.beginPath();
  ctx.moveTo(8, baseY);
  ctx.lineTo(w - 8, baseY);
  ctx.stroke();

  // Oscilloscope trace (negative-going anode voltage drops)
  const regime = getRegime(params.ehtVoltage);
  ctx.strokeStyle = regime.key === 'discharge' ? '#fb7185' : '#34d399';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const n = scopeBuffer.length;
  for (let i = 0; i < n; i++) {
    const px = 10 + (i / (n - 1)) * (w - 20);
    const py = baseY + scopeBuffer[i] * 42;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = "600 8.5px 'JetBrains Mono', monospace";
  ctx.fillText('ANODE PULSE TRACE', 13, 110);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText(`τ=${params.deadTimeUs}µs`, w - 13, 110);
  ctx.textAlign = 'left';
}

function updateGraph(rates) {
  if (!ui || !params) return;
  const bgEnabled = ui.isBgEnabled();
  const tau = params.deadTimeUs * 1e-6;

  // Mode 1: Plateau curve (Count rate vs EHT Voltage)
  const plateauPts = [];
  let maxPlateauY = 40;
  for (let v = 200; v <= 700; v += 5) {
    const r = computeRates({ ...params, ehtVoltage: v }, bgEnabled);
    const y = Math.min(r.nObsTotal, 1400);
    plateauPts.push({ x: v, y });
    if (y > maxPlateauY) maxPlateauY = y;
  }
  const yMax1 = Math.max(50, Math.ceil((maxPlateauY * 1.15) / 50) * 50);

  // Mode 2: Dead-Time Saturation (Observed vs True count rate)
  const eff = gmEfficiency(params.ehtVoltage);
  const idealPts = [];
  const obsPts = [];
  const maxTrueX = 1000;
  for (let n = 0; n <= maxTrueX; n += 25) {
    const ne = n * eff;
    idealPts.push({ x: n, y: ne });
    obsPts.push({ x: n, y: ne / (1 + ne * tau) });
  }
  const yMax2 = Math.max(200, Math.ceil((maxTrueX * Math.max(1, eff) * 1.05) / 100) * 100);

  const regime = getRegime(params.ehtVoltage);
  ui.setGraph({
    modes: [
      {
        tabLabel: 'Plateau Curve',
        title: 'GM Tube Plateau Characteristic',
        subtitle: 'Observed count rate vs EHT anode voltage',
        xLabel: 'EHT Voltage V (V)',
        yLabel: 'Count Rate C (cps)',
        xMin: 200,
        xMax: 700,
        yMin: 0,
        yMax: yMax1,
        xTicks: 5,
        yTicks: 5,
        formatX: (v) => `${Math.round(v)}`,
        formatY: (v) => `${Math.round(v)}`,
        guides: [
          { x: 380, color: 'rgba(52, 211, 153, 0.7)', label: 'Plateau 380V' },
          { x: 560, color: 'rgba(52, 211, 153, 0.7)', label: '560V' },
          { x: 600, color: 'rgba(251, 113, 133, 0.75)', label: 'Discharge' },
        ],
        series: [{ points: plateauPts, color: '#facc15', width: 2.2 }],
        currentPoint: {
          x: params.ehtVoltage,
          y: Math.min(rates.nObsTotal, yMax1),
          color: regime.key === 'discharge' ? '#fb7185' : '#38bdf8',
        },
        badgeText: `V=${params.ehtVoltage}V · ${regime.key.toUpperCase()}`,
      },
      {
        tabLabel: 'Dead-Time Loss',
        title: 'Dead-Time Saturation Curve',
        subtitle: 'Non-paralyzable response n_obs = n / (1 + nτ)',
        xLabel: 'True Incident Rate n (cps)',
        yLabel: 'Observed Rate n_obs (cps)',
        xMin: 0,
        xMax: maxTrueX,
        yMin: 0,
        yMax: yMax2,
        xTicks: 5,
        yTicks: 5,
        formatX: (v) => `${Math.round(v)}`,
        formatY: (v) => `${Math.round(v)}`,
        series: [
          { points: idealPts, color: 'rgba(148, 163, 184, 0.65)', width: 1.5, dash: [5, 4] },
          { points: obsPts, color: '#38bdf8', width: 2.3 },
        ],
        currentPoint: {
          x: Math.min(rates.nTrueTotal, maxTrueX),
          y: Math.min(rates.nObsTotal, yMax2),
          color: '#facc15',
        },
        badgeText: `τ = ${params.deadTimeUs} µs · Loss ${rates.deadLossPct.toFixed(1)}%`,
      },
    ],
  });
}

function updateHUDAndMeters(rates) {
  if (!ui || !params) return;
  const regime = getRegime(params.ehtVoltage);
  const bgEnabled = ui.isBgEnabled();
  const cpmTotal = rates.nObsTotal * 60;
  const cpmBg = rates.nObsBg * 60;
  const cpmCorr = rates.nCorr * 60;

  ui.setHUD({
    formulaLatex: String.raw`C_{\text{corr}} = C_{\text{obs}} - C_{\text{bg}}, \quad n_{\text{obs}} = \frac{n}{1 + n\tau}`,
    formulaText: 'C_corr = C_obs - C_bg,  n_obs = n / (1 + n*tau)',
    badge: { text: regime.label, tone: regime.tone },
    metrics: [
      { label: 'Observed Rate C', value: `${rates.nObsTotal.toFixed(1)} cps (${Math.round(cpmTotal)} cpm)`, tone: 'amber' },
      { label: 'Background C_bg', value: bgEnabled ? `${rates.nObsBg.toFixed(2)} cps (${Math.round(cpmBg)} cpm)` : '0 (BG Off)', tone: 'accent' },
      { label: 'Corrected C_corr', value: `${rates.nCorr.toFixed(1)} cps (${Math.round(cpmCorr)} cpm)`, tone: 'emerald' },
      { label: 'Dead-Time Loss', value: `${rates.deadLossPct.toFixed(1)} %`, tone: rates.deadLossPct > 10 ? 'rose' : '' },
      { label: 'Scaler Total', value: `${totalCounts} cnt (${scalerTime.toFixed(1)} s)`, tone: '' },
    ],
    note:
      regime.key === 'plateau'
        ? 'Operating cleanly on the Geiger plateau: small EHT voltage drifts barely affect count rate.'
        : regime.key === 'discharge'
        ? 'Warning: above 600 V halogen quenching breaks down into continuous discharge!'
        : regime.key === 'dead'
        ? 'Below ~300 V threshold: electric field is too weak to trigger gas ionization avalanches.'
        : 'Adjust EHT into the 380–560 V plateau for stable, voltage-independent counting.',
  });

  if (ehtMeter) {
    ehtMeter.setReading(`${params.ehtVoltage} V`, regime.key === 'plateau' ? 'PLATEAU OK' : regime.key.toUpperCase(), (params.ehtVoltage - 200) / 500);
  }
  if (counterMeter) {
    const liveDisp = smoothCps > 0.1 || rates.nObsTotal < 0.05 ? smoothCps : rates.nObsTotal;
    counterMeter.setReading(`${liveDisp.toFixed(1)} cps`, `Σ ${totalCounts} cnt`, clamp(liveDisp / 400, 0, 1));
  }
}

export default {
  id: 'gmTubeBackground',
  title: 'GM Tube, Plateau & Background Radiation',
  shortTitle: 'GM Tube & Background',
  formulaPreview: 'C_corr = C − C_bg',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="14" height="8" rx="2"/><line x1="7" y1="12" x2="17" y2="12"/><path d="M17 12h4"/><path d="M5 5l2 3M10 4v4"/></svg>`,
  description:
    'Explore a cutaway Geiger-Müller tube, map its plateau voltage characteristic, observe dead-time saturation at high count rates, and subtract natural background radiation.',
  cameraPreset: {
    pos3D: [0.4, 5.4, 11.4],
    target3D: [0.2, 1.55, 0],
    view2D: 'side',
    orthoHeight: 6.8,
    target2D: [0.2, 1.55, 0],
  },
  defaultParams: {
    ehtVoltage: 450,
    sourcePresent: true,
    bgSource: 'normal',
    trueRate: 120,
    deadTimeUs: 200,
  },
  controls: [
    {
      key: 'ehtVoltage',
      type: 'range',
      label: 'EHT Supply Voltage (V)',
      min: 200,
      max: 700,
      step: 10,
      unit: 'V',
      hint: 'Plateau lies between 380 V and 560 V',
    },
    {
      key: 'sourcePresent',
      type: 'toggle',
      label: 'Radioactive Source Unshielded',
      hint: 'Close lead shutter to measure pure background C_bg',
    },
    {
      key: 'bgSource',
      type: 'segmented',
      label: 'Background Environment',
      options: [
        { value: 'normal', label: 'Normal (25)' },
        { value: 'granite', label: 'Granite (65)' },
        { value: 'highAlt', label: 'High Alt (48)' },
        { value: 'leadVault', label: 'Lead (4)' },
      ],
      hint: 'Typical background count rate in cpm',
    },
    {
      key: 'trueRate',
      type: 'range',
      label: 'True Source Rate (n)',
      min: 20,
      max: 600,
      step: 10,
      unit: 'cps',
    },
    {
      key: 'deadTimeUs',
      type: 'range',
      label: 'Tube Dead Time (τ)',
      min: 50,
      max: 400,
      step: 10,
      unit: 'µs',
      hint: 'Positive argon ion sheath temporarily blinds the tube',
    },
    {
      key: 'resetCounter',
      type: 'button',
      label: 'Reset Scaler Counter',
    },
  ],

  init(parentGroup, uiBridge) {
    ui = uiBridge;
    labelMap = new Map();
    root = new THREE.Group();
    parentGroup.add(root);

    resetScalerState();
    scopeBuffer.fill(0);
    pulseGlow = 0;
    ledGlow = 0;
    smoothCps = 0;

    // 1. Radioactive Source at left + retractable lead shutter
    sourceGroup = createRadioactiveSource({ label: 'Sr-90 / Co-60', color: RAD_COLORS.ENERGY, mountHeight: TUBE_Y });
    sourceGroup.position.set(SOURCE_X, 0, 0);
    root.add(sourceGroup);

    const shutterGroup = new THREE.Group();
    const shutterBase = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 1.35), makeAnodizedMat(0x1e293b));
    shutterBase.position.set(-3.15, 0.07, 0);
    root.add(shutterBase);

    leadShutter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.28, 1.05), makeLeadMat(0x3b475a));
    leadShutter.position.set(-3.15, 0.78, 0);
    leadShutter.castShadow = true;
    shutterGroup.add(leadShutter);
    root.add(shutterGroup);

    // 2. Cutaway GM Tube in center
    gmTube = createGMTube({ length: 3.15, radius: 0.56, cutaway: true, mountHeight: TUBE_Y });
    gmTube.position.set(TUBE_X, 0, 0);
    root.add(gmTube);

    // 3. EHT Power Supply (back-right) + rotary voltage dial
    ehtMeter = createDigitalMeter({
      title: 'EHT Supply',
      accent: '#38bdf8',
      width: 2.3,
      height: 1.42,
      depth: 0.82,
    });
    ehtMeter.position.set(3.8, 0, -1.35);
    ehtMeter.rotation.y = -0.22;
    root.add(ehtMeter);

    ehtKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 16), makeBrassMat());
    ehtKnob.rotation.x = Math.PI / 2;
    ehtKnob.position.set(-0.82, 0.28, 0.45);
    const knobTick = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.11, 0.04), makeEmissiveMat(0x38bdf8, 1.0));
    knobTick.position.set(0, 0.04, 0.08);
    ehtKnob.add(knobTick);
    ehtMeter.add(ehtKnob);

    // 4. Digital GM Scaler/Counter (front-right)
    counterMeter = createDigitalMeter({
      title: 'GM Counter',
      accent: '#facc15',
      width: 2.55,
      height: 1.5,
      depth: 0.84,
    });
    counterMeter.position.set(3.85, 0, 1.25);
    counterMeter.rotation.y = -0.26;
    root.add(counterMeter);

    // 5. Coaxial cables connecting GM tube BNC plug to EHT & Counter
    const bncOut = new THREE.Vector3(TUBE_X + 1.98, TUBE_Y, 0);
    const splitNode = new THREE.Vector3(2.25, 0.95, 0);
    const splitBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.28), makeMetalMat(0x64748b));
    splitBox.position.copy(splitNode);
    root.add(splitBox);

    root.add(
      createTubeWire(
        [bncOut, new THREE.Vector3(1.95, TUBE_Y - 0.12, 0), new THREE.Vector3(2.18, 1.32, 0), splitNode],
        0.042,
        0x1e293b,
        24
      )
    );
    root.add(
      createTubeWire(
        [splitNode, new THREE.Vector3(2.55, 0.55, -0.7), new THREE.Vector3(2.85, 0.65, -1.25)],
        0.034,
        0x38bdf8,
        22
      )
    );
    root.add(
      createTubeWire(
        [splitNode, new THREE.Vector3(2.6, 0.48, 0.72), new THREE.Vector3(2.8, 0.68, 1.18)],
        0.034,
        0xfacc15,
        22
      )
    );

    // 6. Pooled radiation particles (source rays + ambient cosmic/background rays)
    rayPool = [];
    const rayGeom = new THREE.SphereGeometry(0.065, 10, 10);
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: RAD_COLORS.BETA_MINUS, toneMapped: false });
      const mesh = new THREE.Mesh(rayGeom, mat);
      mesh.visible = false;
      root.add(mesh);
      rayPool.push({ mesh, active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
    }

    bgRayPool = [];
    const bgGeom = new THREE.SphereGeometry(0.055, 8, 8);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xa78bfa, toneMapped: false });
      const mesh = new THREE.Mesh(bgGeom, mat);
      mesh.visible = false;
      root.add(mesh);
      bgRayPool.push({ mesh, active: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), age: 0 });
    }

    // 7. Pooled ionization avalanche rings + positive Ar+ ion dots inside cutaway GM tube
    avalancheRings = [];
    const ringGeom = new THREE.TorusGeometry(0.14, 0.028, 8, 20);
    ringGeom.rotateY(Math.PI / 2);
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(ringGeom, mat);
      mesh.visible = false;
      root.add(mesh);
      avalancheRings.push({ mesh, active: false, age: 0 });
    }

    ionPool = [];
    const ionGeom = new THREE.SphereGeometry(0.04, 8, 8);
    for (let i = 0; i < 28; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.9,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(ionGeom, mat);
      mesh.visible = false;
      root.add(mesh);
      ionPool.push({ mesh, active: false, age: 0, x: 0, ang: 0, r: 0, speed: 1 });
    }

    // Static informative 3D labels
    setDynamicLabel(labelMap, root, 'mica', 'Mica Window', new THREE.Vector3(TUBE_X - 1.68, TUBE_Y + 0.92, 0), {
      color: '#bae6fd',
      fontSize: 24,
      scale: 0.0085,
    });
    setDynamicLabel(labelMap, root, 'anode', 'Anode Wire (+EHT) · Ar/Halogen Gas', new THREE.Vector3(TUBE_X + 0.1, TUBE_Y + 1.05, 0), {
      color: '#fde68a',
      fontSize: 24,
      scale: 0.0085,
    });
  },

  update(nextParams) {
    params = { ...nextParams };
    const rates = computeRates(params, ui.isBgEnabled());
    smoothCps = rates.nObsTotal;

    if (ehtKnob) {
      const frac = (params.ehtVoltage - 200) / 500;
      ehtKnob.rotation.z = -1.8 + frac * 3.6;
    }

    setDynamicLabel(
      labelMap,
      root,
      'source',
      params.sourcePresent ? 'Source (Open)' : 'Lead Shutter (Closed)',
      new THREE.Vector3(SOURCE_X + 0.25, TUBE_Y + 0.92, 0),
      { color: params.sourcePresent ? '#facc15' : '#94a3b8', fontSize: 24, scale: 0.0085 }
    );

    updateHUDAndMeters(rates);
    updateGraph(rates);
    ui.setImagePreview({
      title: 'Background Breakdown & Pulse Scope',
      badge: ui.isBgEnabled() ? `${rates.bgCpmTrue} cpm BG` : 'BG Off',
      badgeTone: ui.isBgEnabled() ? 'info' : '',
      caption: 'Radon accounts for ~50% of natural dose; pulses drop anode voltage briefly.',
      draw: drawPiP,
    });
  },

  onAction(key) {
    if (key === 'resetCounter') {
      resetScalerState();
      if (ui?.audio) ui.audio.playClick();
      if (params) updateHUDAndMeters(computeRates(params, ui.isBgEnabled()));
    }
  },

  tick(elapsed, dt) {
    if (!params || !root) return;
    const bgEnabled = ui.isBgEnabled();
    const rates = computeRates(params, bgEnabled);
    const regime = getRegime(params.ehtVoltage);

    // Smoothly animate lead shutter into or out of beam path
    if (leadShutter) {
      const targetY = params.sourcePresent ? 0.65 : TUBE_Y;
      leadShutter.position.y += (targetY - leadShutter.position.y) * Math.min(1, dt * 10);
    }

    // Poisson (or deterministic when BG off) count events
    scalerTime += dt;
    let clicksThisFrame = 0;
    if (rates.nObsTotal > 0) {
      if (bgEnabled) {
        clicksThisFrame = samplePoisson(rates.nObsTotal * dt);
      } else {
        detAccum += rates.nObsTotal * dt;
        clicksThisFrame = Math.floor(detAccum);
        detAccum -= clicksThisFrame;
      }
    }

    if (clicksThisFrame > 0) {
      totalCounts += clicksThisFrame;
      recentCountWindow += clicksThisFrame;
      const isDischarge = regime.key === 'discharge';
      const isBgOnly = !params.sourcePresent && !isDischarge;
      const visualBursts = Math.min(3, clicksThisFrame);
      for (let i = 0; i < visualBursts; i++) {
        triggerAvalanche(isBgOnly, isDischarge);
      }
      ui.audio.playGeigerClick({
        pitch: isDischarge ? 3200 : isBgOnly ? 2000 : 2450,
        gain: isDischarge ? 0.3 : 0.25,
      });
    }

    // Rolling rate window (~0.45 s) for authentic live counter jitter
    windowTimer += dt;
    if (windowTimer >= 0.45) {
      const instCps = recentCountWindow / windowTimer;
      smoothCps = bgEnabled ? smoothCps * 0.45 + instCps * 0.55 : rates.nObsTotal;
      recentCountWindow = 0;
      windowTimer = 0;
    }

    // Spawn visual source rays flying into mica window
    const visualSrcRate = params.sourcePresent ? clamp(params.trueRate * 0.12, 3, 24) : 0;
    if (visualSrcRate > 0 && Math.random() < visualSrcRate * dt) {
      for (const p of rayPool) {
        if (!p.active) {
          p.active = true;
          p.x = SOURCE_X + 0.65;
          p.y = TUBE_Y + (Math.random() - 0.5) * 0.16;
          p.z = (Math.random() - 0.5) * 0.16;
          p.vx = 7.5 + Math.random() * 2.0;
          p.vy = (Math.random() - 0.5) * 0.35;
          p.vz = (Math.random() - 0.5) * 0.35;
          p.mesh.position.set(p.x, p.y, p.z);
          p.mesh.material.color.setHex(Math.random() < 0.35 ? RAD_COLORS.GAMMA : RAD_COLORS.BETA_MINUS);
          p.mesh.visible = true;
          break;
        }
      }
    }

    const micaX = TUBE_X - 1.56;
    for (const p of rayPool) {
      if (!p.active) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);
      const blockedByShutter = !params.sourcePresent && p.x >= -3.32;
      if (blockedByShutter || p.x >= micaX + 0.4) {
        p.active = false;
        p.mesh.visible = false;
      }
    }

    // Spawn ambient background cosmic/ground rays from random directions
    const bgVisualRate = bgEnabled ? clamp(rates.bgCpmTrue * 0.08, 0.5, 5.5) : 0;
    if (bgVisualRate > 0 && Math.random() < bgVisualRate * dt) {
      for (const b of bgRayPool) {
        if (!b.active) {
          b.active = true;
          b.age = 0;
          const theta = Math.random() * Math.PI * 2;
          const start = new THREE.Vector3(
            TUBE_X + Math.cos(theta) * 2.8,
            TUBE_Y + 2.2 + Math.random() * 1.2,
            Math.sin(theta) * 2.2
          );
          const target = new THREE.Vector3(
            TUBE_X + (Math.random() - 0.5) * 2.2,
            TUBE_Y + (Math.random() - 0.5) * 0.4,
            (Math.random() - 0.5) * 0.35
          );
          b.pos.copy(start);
          b.vel.copy(target).sub(start).normalize().multiplyScalar(8.5);
          b.mesh.position.copy(start);
          b.mesh.visible = true;
          break;
        }
      }
    }
    for (const b of bgRayPool) {
      if (!b.active) continue;
      b.age += dt;
      b.pos.addScaledVector(b.vel, dt);
      b.mesh.position.copy(b.pos);
      if (b.age > 0.65 || b.pos.y < 0.1) {
        b.active = false;
        b.mesh.visible = false;
      }
    }

    // Update ionization avalanche rings & drifting Ar+ ions
    for (const r of avalancheRings) {
      if (!r.active) continue;
      r.age += dt;
      const t = r.age / 0.24;
      if (t >= 1) {
        r.active = false;
        r.mesh.visible = false;
      } else {
        const s = 0.4 + t * 3.1;
        r.mesh.scale.set(1, s, s);
        r.mesh.material.opacity = (1 - t) * 0.85;
      }
    }

    for (const ion of ionPool) {
      if (!ion.active) continue;
      ion.age += dt;
      ion.r += ion.speed * dt;
      if (ion.r >= 0.51 || ion.age > 0.55) {
        ion.active = false;
        ion.mesh.visible = false;
      } else {
        ion.mesh.position.set(ion.x, TUBE_Y + Math.cos(ion.ang) * ion.r, Math.sin(ion.ang) * ion.r);
        ion.mesh.material.opacity = clamp(1 - ion.r / 0.51, 0, 1);
      }
    }

    // Decay tube pulse glow & counter LED
    pulseGlow = Math.max(0, pulseGlow - dt * 4.5);
    ledGlow = Math.max(0.25, ledGlow - dt * 8.0);
    if (gmTube) {
      const col = regime.key === 'discharge' ? 0xfb7185 : 0x38bdf8;
      gmTube.setPulseGlow(regime.key === 'discharge' ? 0.42 + pulseGlow * 0.22 : pulseGlow * 0.55, col);
    }
    if (counterMeter) {
      counterMeter.flashLed(ledGlow, regime.key === 'discharge' ? 0xfb7185 : 0xfacc15);
    }

    // Advance pulse oscilloscope trace at ~60 Hz
    scopeWriteAcc += dt;
    while (scopeWriteAcc >= 1 / 60) {
      scopeWriteAcc -= 1 / 60;
      scopeBuffer.copyWithin(0, 1);
      const prev = scopeBuffer[scopeBuffer.length - 2];
      // Dead-time recovery exponential tail
      const decay = Math.exp(-1 / (2 + (params.deadTimeUs / 80)));
      const nextVal = Math.max(pendingScopePulse, prev * decay);
      scopeBuffer[scopeBuffer.length - 1] = nextVal;
      pendingScopePulse = 0;
    }

    // Refresh 3D meter & PiP smoothly (~10 Hz), and HUD scaler count (~2 Hz) to avoid KaTeX churn
    hudSyncTimer += dt;
    if (hudSyncTimer >= 0.1) {
      hudSyncTimer = 0;
      if (counterMeter) {
        const liveDisp = smoothCps > 0.1 || rates.nObsTotal < 0.05 ? smoothCps : rates.nObsTotal;
        counterMeter.setReading(`${liveDisp.toFixed(1)} cps`, `Σ ${totalCounts} cnt`, clamp(liveDisp / 400, 0, 1));
      }
      ui.setImagePreview({
        title: 'Background Breakdown & Pulse Scope',
        badge: ui.isBgEnabled() ? `${rates.bgCpmTrue} cpm BG` : 'BG Off',
        badgeTone: ui.isBgEnabled() ? 'info' : '',
        caption: 'Radon accounts for ~50% of natural dose; pulses drop anode voltage briefly.',
        draw: drawPiP,
      });
    }
    if (Math.floor((elapsed - dt) * 2) !== Math.floor(elapsed * 2)) {
      updateHUDAndMeters(rates);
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
    gmTube = null;
    sourceGroup = null;
    leadShutter = null;
    ehtMeter = null;
    counterMeter = null;
    ehtKnob = null;
    rayPool = [];
    bgRayPool = [];
    ionPool = [];
    avalancheRings = [];
  },
};
