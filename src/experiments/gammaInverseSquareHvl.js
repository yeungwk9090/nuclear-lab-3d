import * as THREE from 'three';
import {
  RAD_COLORS,
  clamp,
  samplePoisson,
  makeAnodizedMat,
  makeMetalMat,
  makeLeadMat,
  createRadioactiveSource,
  createGMTube,
  createDigitalMeter,
  createDynamicLine,
  createDashedLine,
  createDragHandle,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const AXIS_Y = 1.68;
const SOURCE_X = -4.8;
const CM_TO_WORLD = 0.112; // 10..80 cm => x = -3.68 .. +4.16
const ATTEN_TUBE_X = 3.85;
const STACK_CENTER_X = -0.55;

const K_INV_SQ = 140000; // C_corr = K / (d + d0)^2 (at d=25, d0=2.5 => ~185 cps)
const C0_ATTEN = 320;    // Unshielded gamma count rate (cps) in attenuation mode
const BG_CPS = 0.45;     // ~27 cpm realistic background

const SHIELD_MATERIALS = {
  lead: { name: 'Lead (Pb)', hvlMm: 12.0, color: 0x3c485c, roughness: 0.62, metalness: 0.72 },
  steel: { name: 'Steel (Fe)', hvlMm: 22.0, color: 0x7c8b9e, roughness: 0.36, metalness: 0.85 },
  concrete: { name: 'Concrete', hvlMm: 48.0, color: 0x9ca398, roughness: 0.9, metalness: 0.04 },
};

function computePhysics(p, bgEnabled) {
  const cBg = bgEnabled ? BG_CPS : 0;
  if (p.mode === 'inverseSquare') {
    const dEff = p.distanceCm + p.offsetD0Cm;
    const cCorr = K_INV_SQ / (dEff * dEff);
    const cObs = cCorr + cBg;
    const invSqrtC = 1 / Math.sqrt(Math.max(1e-6, cCorr));
    return { mode: 'inverseSquare', dEff, cCorr, cObs, cBg, invSqrtC };
  }
  const matInfo = SHIELD_MATERIALS[p.material] || SHIELD_MATERIALS.lead;
  const mu = Math.LN2 / matInfo.hvlMm; // mm^-1
  const cCorr = C0_ATTEN * Math.exp(-mu * p.thicknessMm);
  const cObs = cCorr + cBg;
  const lnC = Math.log(Math.max(1e-4, cCorr));
  return {
    mode: 'attenuation',
    matInfo,
    mu,
    hvlMm: matInfo.hvlMm,
    cCorr,
    cObs,
    cBg,
    lnC,
    transmissionPct: (cCorr / C0_ATTEN) * 100,
  };
}

function createMetricRail100Cm() {
  const group = new THREE.Group();
  const railLen = 96 * CM_TO_WORLD;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 128);
  ctx.strokeStyle = '#a78bfa';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 1020, 124);

  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#94a3b8';
  ctx.font = "700 24px 'JetBrains Mono', monospace";
  ctx.textAlign = 'center';
  for (let cm = 0; cm <= 90; cm += 2) {
    const x = 32 + (cm / 90) * (1024 - 64);
    const is10 = cm % 10 === 0;
    ctx.lineWidth = is10 ? 3 : 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, is10 ? 54 : 30);
    ctx.stroke();
    if (is10) ctx.fillText(`${cm}`, x, 92);
  }
  ctx.fillStyle = '#c4b5fd';
  ctx.font = "700 20px 'Inter', sans-serif";
  ctx.textAlign = 'right';
  ctx.fillText('cm', 1008, 112);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const sideMat = makeAnodizedMat(0x162033);
  const topMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.48, metalness: 0.25 });
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(railLen, 0.14, 0.92),
    [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
  );
  bar.position.set(SOURCE_X + 45 * CM_TO_WORLD, 0.07, 0);
  bar.receiveShadow = true;
  group.add(bar);

  const rodGeom = new THREE.CylinderGeometry(0.032, 0.032, railLen, 10);
  rodGeom.rotateZ(Math.PI / 2);
  const rodMat = makeMetalMat(0x94a3b8);
  for (const sz of [-0.54, 0.54]) {
    const rod = new THREE.Mesh(rodGeom, rodMat);
    rod.position.set(SOURCE_X + 45 * CM_TO_WORLD, 0.16, sz);
    group.add(rod);
  }
  return group;
}

let root = null;
let ui = null;
let params = null;
let labelMap = new Map();

let gmCarriage = null;
let gmTube = null;
let dragHandle = null;
let counterMeter = null;
let coaxLine = null;
let beamCone = null;
let offsetGuideLine = null;

let stackGroup = null;
let platePool = [];
let plateMat = null;
let rayPool = [];
let absorbPool = [];

let pulseGlow = 0;
let detAccum = 0;
let recentClicks = 0;
let windowTimer = 0;
let smoothCps = 0;
let hudTimer = 0;
let lastMode = '';

function updateCoaxCable(tubeCarriageX) {
  if (!coaxLine) return;
  const p0 = new THREE.Vector3(tubeCarriageX + 1.25, AXIS_Y, 0);
  const p3 = new THREE.Vector3(4.5, 0.72, -2.0);
  const midX = (p0.x + p3.x) * 0.5;
  const sag = 0.65;
  const p1 = new THREE.Vector3(p0.x + 0.55, AXIS_Y - sag, -0.7);
  const p2 = new THREE.Vector3(midX + 0.4, 0.32, -1.7);
  const curve = new THREE.CubicBezierCurve3(p0, p1, p2, p3);
  coaxLine.setPoints(curve.getPoints(23));
}

function updateGraph(phys) {
  if (!ui || !params) return;

  if (params.mode === 'inverseSquare') {
    const invSqrtPts = [];
    const rawPts = [];
    for (let d = -6; d <= 84; d += 2) {
      if (d + params.offsetD0Cm >= 0) {
        const yLin = (d + params.offsetD0Cm) / Math.sqrt(K_INV_SQ);
        invSqrtPts.push({ x: d, y: yLin });
      }
      if (d >= 8) {
        const c = K_INV_SQ / Math.pow(d + params.offsetD0Cm, 2);
        rawPts.push({ x: d, y: Math.min(c, 1600) });
      }
    }

    const yMaxLin = Math.ceil(((85 + params.offsetD0Cm) / Math.sqrt(K_INV_SQ)) * 11) / 10;
    const rawPeak = Math.min(1600, Math.ceil((K_INV_SQ / Math.pow(10 + params.offsetD0Cm, 2)) / 100) * 100);

    ui.setGraph({
      modes: [
        {
          tabLabel: '1/√C vs d (Linear)',
          title: 'Linearized Inverse-Square Graph (1/√C_corr vs d)',
          subtitle: 'Record 3+ points (+ Point): x-intercept directly reveals −d₀!',
          xLabel: 'Measured Distance d (cm)',
          yLabel: '1 / √C_corr (cps⁻¹/²)',
          xMin: -6,
          xMax: 85,
          yMin: 0,
          yMax: Math.max(0.25, yMaxLin),
          xTicks: 5,
          yTicks: 5,
          formatX: (v) => `${Math.round(v)}`,
          formatY: (v) => v.toFixed(2),
          guides:
            params.offsetD0Cm > 0
              ? [{ x: -params.offsetD0Cm, color: 'rgba(244, 63, 94, 0.85)', label: `x-int = −${params.offsetD0Cm.toFixed(1)} cm` }]
              : [],
          series: [{ points: invSqrtPts, color: '#38bdf8', width: 2.2 }],
          currentPoint: { x: params.distanceCm, y: phys.invSqrtC, color: '#facc15' },
          badgeText: `x-intercept = −d₀ = −${params.offsetD0Cm.toFixed(1)} cm`,
        },
        {
          tabLabel: 'C_corr vs d (1/d²)',
          title: 'Inverse-Square Intensity Curve',
          subtitle: 'Gamma count rate falls rapidly as 1 / (d + d₀)²',
          xLabel: 'Measured Distance d (cm)',
          yLabel: 'Corrected Rate C_corr (cps)',
          xMin: 0,
          xMax: 85,
          yMin: 0,
          yMax: Math.max(400, rawPeak),
          xTicks: 5,
          yTicks: 5,
          formatX: (v) => `${Math.round(v)}`,
          formatY: (v) => `${Math.round(v)}`,
          series: [{ points: rawPts, color: '#a78bfa', width: 2.2, fill: 'rgba(167, 139, 250, 0.14)' }],
          currentPoint: { x: params.distanceCm, y: Math.min(phys.cCorr, Math.max(400, rawPeak)), color: '#facc15' },
          badgeText: `d=${params.distanceCm} cm · C_corr=${phys.cCorr.toFixed(1)} cps`,
        },
      ],
    });
  } else {
    const lnPts = [];
    const expPts = [];
    for (let x = 0; x <= 62; x += 2) {
      const c = C0_ATTEN * Math.exp(-phys.mu * x);
      lnPts.push({ x, y: Math.log(c) });
      expPts.push({ x, y: c });
    }
    const yMaxLn = Math.ceil(Math.log(C0_ATTEN) * 1.12);

    ui.setGraph({
      modes: [
        {
          tabLabel: 'ln(C) vs x (Linear)',
          title: `Linearized Gamma Attenuation — ${phys.matInfo.name}`,
          subtitle: 'Straight-line slope equals −μ (linear attenuation coefficient)',
          xLabel: 'Absorber Thickness x (mm)',
          yLabel: 'ln(C_corr)',
          xMin: 0,
          xMax: 62,
          yMin: 0,
          yMax: yMaxLn,
          xTicks: 6,
          yTicks: 5,
          formatX: (v) => `${Math.round(v)}`,
          formatY: (v) => v.toFixed(1),
          series: [{ points: lnPts, color: '#38bdf8', width: 2.2 }],
          currentPoint: { x: params.thicknessMm, y: phys.lnC, color: '#facc15' },
          badgeText: `Slope = −μ = −${phys.mu.toFixed(4)} mm⁻¹`,
        },
        {
          tabLabel: 'C vs x (HVL)',
          title: `Exponential Gamma Attenuation — ${phys.matInfo.name}`,
          subtitle: `Intensity halves every Half-Value Layer x₁/₂ = ln(2)/μ = ${phys.hvlMm.toFixed(1)} mm`,
          xLabel: 'Absorber Thickness x (mm)',
          yLabel: 'Corrected Rate C_corr (cps)',
          xMin: 0,
          xMax: 62,
          yMin: 0,
          yMax: 350,
          xTicks: 6,
          yTicks: 5,
          formatX: (v) => `${Math.round(v)}`,
          formatY: (v) => `${Math.round(v)}`,
          guides: [
            { x: phys.hvlMm, color: 'rgba(250, 204, 21, 0.85)', label: `HVL = ${phys.hvlMm.toFixed(0)} mm` },
            { y: C0_ATTEN * 0.5, color: 'rgba(52, 211, 153, 0.65)', dash: [3, 3], label: 'C₀ / 2' },
          ],
          series: [{ points: expPts, color: '#a78bfa', width: 2.2, fill: 'rgba(167, 139, 250, 0.14)' }],
          currentPoint: { x: params.thicknessMm, y: phys.cCorr, color: '#facc15' },
          badgeText: `x = ${params.thicknessMm} mm · ${(phys.transmissionPct).toFixed(1)}% trans.`,
        },
      ],
    });
  }
}

function updateHUD(phys) {
  if (!ui || !params) return;

  if (phys.mode === 'inverseSquare') {
    ui.setHUD({
      formulaLatex: String.raw`C_{\text{corr}} = \frac{k}{(d + d_0)^2} \iff \frac{1}{\sqrt{C_{\text{corr}}}} = \frac{1}{\sqrt{k}}(d + d_0)`,
      formulaText: 'C_corr = k / (d + d_0)^2  <=>  1/sqrt(C_corr) = (d + d_0)/sqrt(k)',
      badge: { text: 'Inverse-Square Law · Drag GM Tube ↔', tone: 'info' },
      metrics: [
        { label: 'Rail Distance d', value: `${params.distanceCm} cm`, tone: 'amber' },
        { label: 'Offset d₀', value: `${params.offsetD0Cm.toFixed(1)} cm`, tone: 'rose' },
        { label: 'Corrected C_corr', value: `${phys.cCorr.toFixed(1)} cps`, tone: 'emerald' },
        { label: 'Observed C_obs', value: `${phys.cObs.toFixed(1)} cps`, tone: 'accent' },
        { label: '1 / √C_corr', value: `${phys.invSqrtC.toFixed(4)}`, tone: '' },
      ],
      note: 'Open Lab Graph and click + Point at several distances d to verify a straight line whose x-intercept equals −d₀!',
    });
  } else {
    ui.setHUD({
      formulaLatex: String.raw`I = I_0 e^{-\mu x}, \qquad x_{1/2} = \frac{\ln 2}{\mu} = ${phys.hvlMm.toFixed(1)}\text{ mm}`,
      formulaText: `I = I_0 exp(-mu x),  HVL = ln(2)/mu = ${phys.hvlMm.toFixed(1)} mm`,
      badge: { text: `${phys.matInfo.name} · HVL = ${phys.hvlMm.toFixed(0)} mm`, tone: 'good' },
      metrics: [
        { label: 'Thickness x', value: `${params.thicknessMm} mm`, tone: 'amber' },
        { label: 'Coeff. μ', value: `${phys.mu.toFixed(4)} mm⁻¹`, tone: 'accent' },
        { label: 'Half-Value Layer', value: `${phys.hvlMm.toFixed(1)} mm`, tone: 'emerald' },
        { label: 'Corrected C_corr', value: `${phys.cCorr.toFixed(1)} cps (${phys.transmissionPct.toFixed(1)}%)`, tone: '' },
        { label: 'ln(C_corr)', value: phys.lnC.toFixed(3), tone: '' },
      ],
      note: 'Each additional Half-Value Layer (x₁/₂) halves the transmitted γ intensity; dense high-Z Lead has the smallest HVL.',
    });
  }

  if (counterMeter) {
    const liveVal = ui.isBgEnabled() ? smoothCps : phys.cObs;
    counterMeter.setReading(`${liveVal.toFixed(1)} cps`, `C_bg ${phys.cBg.toFixed(2)}`, clamp(liveVal / 500, 0, 1));
  }
}

export default {
  id: 'gammaInverseSquareHvl',
  title: 'Inverse-Square Law & Gamma Attenuation (HVL)',
  shortTitle: 'Inverse-Square & γ HVL',
  formulaPreview: 'I ∝ 1/(d+d₀)²,  I = I₀e⁻ᵘˣ',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 12l16-6v12L3 12z" opacity="0.5"/><line x1="12" y1="6" x2="12" y2="18"/><circle cx="19" cy="12" r="2"/></svg>`,
  description:
    'Verify the gamma inverse-square law with a hidden systematic offset d₀ by dragging the GM tube along a metric rail, or switch to Attenuation Mode to stack Lead, Steel, or Concrete plates and measure Half-Value Layer (HVL).',
  cameraPreset: {
    pos3D: [0.4, 5.2, 11.8],
    target3D: [0, 1.55, 0],
    view2D: 'side',
    orthoHeight: 6.9,
    target2D: [0, 1.55, 0],
  },
  defaultParams: {
    mode: 'inverseSquare',
    distanceCm: 25,
    offsetD0Cm: 2.5,
    material: 'lead',
    thicknessMm: 12,
  },
  controls: [
    {
      key: 'mode',
      type: 'segmented',
      label: 'Experiment Mode',
      options: [
        { value: 'inverseSquare', label: 'Inverse-Square (1/d²)' },
        { value: 'attenuation', label: 'γ Attenuation (HVL)' },
      ],
    },
    {
      key: 'distanceCm',
      type: 'range',
      label: 'Rail Distance (d)',
      min: 10,
      max: 80,
      step: 1,
      unit: 'cm',
      enabledWhen: (p) => p.mode === 'inverseSquare',
      hint: 'Drag the glowing 3D GM tube handle or slide',
    },
    {
      key: 'offsetD0Cm',
      type: 'range',
      label: 'Hidden Offset (d₀)',
      min: 0,
      max: 5,
      step: 0.5,
      decimals: 1,
      unit: 'cm',
      enabledWhen: (p) => p.mode === 'inverseSquare',
      hint: 'Source-to-sensitive-volume systematic offset',
    },
    {
      key: 'material',
      type: 'segmented',
      label: 'Shielding Material',
      options: [
        { value: 'lead', label: 'Lead (Pb)' },
        { value: 'steel', label: 'Steel (Fe)' },
        { value: 'concrete', label: 'Concrete' },
      ],
      enabledWhen: (p) => p.mode === 'attenuation',
    },
    {
      key: 'thicknessMm',
      type: 'range',
      label: 'Shield Thickness (x)',
      min: 0,
      max: 60,
      step: 2,
      unit: 'mm',
      enabledWhen: (p) => p.mode === 'attenuation',
      hint: 'Stacks up to 10 absorber plates in the γ beam',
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
    lastMode = '';

    // 1. 100 cm Metric Optical-Style Rail
    root.add(createMetricRail100Cm());

    // 2. Fixed Shielded Gamma Source (Co-60) on Left
    const src = createRadioactiveSource({ label: 'γ (Co-60)', color: RAD_COLORS.GAMMA, mountHeight: AXIS_Y });
    src.position.set(SOURCE_X, 0, 0);
    root.add(src);

    // 3. Expanding Translucent Gamma Cone (shown in Inverse-Square mode)
    const coneGeom = new THREE.ConeGeometry(1.55, 1.0, 24, 1, true);
    coneGeom.rotateZ(Math.PI / 2); // Tip points -X, base opens +X
    coneGeom.translate(0.5, 0, 0);
    beamCone = new THREE.Mesh(
      coneGeom,
      new THREE.MeshBasicMaterial({
        color: RAD_COLORS.GAMMA,
        transparent: true,
        opacity: 0.085,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false,
      })
    );
    beamCone.position.set(SOURCE_X + 0.65, AXIS_Y, 0);
    root.add(beamCone);

    // Dashed systematic offset indicator d_0 inside source/window region
    offsetGuideLine = createDashedLine(
      new THREE.Vector3(SOURCE_X, AXIS_Y - 0.65, 0),
      new THREE.Vector3(SOURCE_X + 0.4, AXIS_Y - 0.65, 0),
      0xf43f5e,
      0.1,
      0.08,
      0.9
    );
    root.add(offsetGuideLine);

    // 4. Sliding / Draggable GM Tube Carriage
    gmCarriage = new THREE.Group();
    const sled = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.2, 1.25), makeAnodizedMat(0x273549));
    sled.position.y = 0.22;
    sled.castShadow = true;
    gmCarriage.add(sled);

    gmTube = createGMTube({ length: 1.9, radius: 0.36, cutaway: false, mountHeight: AXIS_Y - 0.22 });
    gmTube.position.set(0.95, 0.22, 0); // Mica window aligns with carriage local x = 0!
    gmCarriage.add(gmTube);

    dragHandle = createDragHandle(0xfacc15, 0.26);
    dragHandle.position.set(0.65, AXIS_Y + 0.85, 0);
    gmCarriage.add(dragHandle);
    root.add(gmCarriage);

    // 5. Digital GM Counter behind rail
    counterMeter = createDigitalMeter({
      title: 'GM Counter',
      accent: '#a78bfa',
      width: 2.35,
      height: 1.4,
      depth: 0.8,
    });
    counterMeter.position.set(4.55, 0, -2.25);
    counterMeter.rotation.y = -0.22;
    root.add(counterMeter);

    // Flexible dynamic coaxial line connecting moving GM tube to counter
    coaxLine = createDynamicLine(24, 0x94a3b8, 0.9);
    root.add(coaxLine);

    // 6. Attenuation Mode: 10-Plate Stacked Absorber Holder
    stackGroup = new THREE.Group();
    const stackTray = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.2, 1.55), makeAnodizedMat(0x1e293b));
    stackTray.position.set(STACK_CENTER_X, 0.22, 0);
    stackGroup.add(stackTray);

    plateMat = makeLeadMat(0x3c485c);
    platePool = [];
    const singlePlateGeom = new THREE.BoxGeometry(0.145, 1.65, 1.38);
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(singlePlateGeom, plateMat);
      m.position.set(STACK_CENTER_X - 0.85 + i * 0.185, AXIS_Y, 0);
      m.castShadow = true;
      m.visible = false;
      stackGroup.add(m);
      platePool.push(m);
    }
    stackGroup.visible = false;
    root.add(stackGroup);

    // 7. Pooled Gamma Photons + Attenuation Absorption Glints
    rayPool = [];
    const rayGeom = new THREE.SphereGeometry(0.068, 8, 8);
    for (let i = 0; i < 28; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: RAD_COLORS.GAMMA,
        transparent: true,
        opacity: 0.92,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(rayGeom, mat);
      mesh.scale.set(1.75, 0.55, 0.55);
      mesh.visible = false;
      root.add(mesh);
      rayPool.push({ mesh, active: false, x: 0, y: 0, z: 0, vx: 11.0, vy: 0, vz: 0, stopX: 4, absorbed: false, phase: 0 });
    }

    absorbPool = [];
    const glGeom = new THREE.RingGeometry(0.03, 0.13, 14);
    glGeom.rotateY(Math.PI / 2);
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xc4b5fd,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(glGeom, mat);
      mesh.visible = false;
      root.add(mesh);
      absorbPool.push({ mesh, active: false, age: 0 });
    }

    setDynamicLabel(labelMap, root, 'source', '⁶⁰Co γ Source', new THREE.Vector3(SOURCE_X, AXIS_Y + 0.95, 0), {
      color: '#c4b5fd',
      fontSize: 22,
      scale: 0.0085,
    });
  },

  update(nextParams) {
    params = { ...nextParams };
    const phys = computePhysics(params, ui.isBgEnabled());
    smoothCps = phys.cObs;

    const isInv = params.mode === 'inverseSquare';
    if (lastMode !== params.mode) {
      lastMode = params.mode;
      // Clear any leftover flying rays when switching modes
      for (const r of rayPool) {
        r.active = false;
        r.mesh.visible = false;
      }
    }

    const tubeWindowX = isInv ? SOURCE_X + params.distanceCm * CM_TO_WORLD : ATTEN_TUBE_X;
    if (gmCarriage) gmCarriage.position.x = tubeWindowX;
    if (dragHandle) dragHandle.visible = isInv;
    updateCoaxCable(tubeWindowX);

    if (beamCone) {
      beamCone.visible = isInv;
      const len = Math.max(0.5, tubeWindowX - (SOURCE_X + 0.65));
      beamCone.scale.set(len, 0.35 + len * 0.13, 0.35 + len * 0.13);
    }

    if (offsetGuideLine) {
      offsetGuideLine.visible = isInv && params.offsetD0Cm > 0;
      const d0World = params.offsetD0Cm * CM_TO_WORLD;
      offsetGuideLine.setEndpoints(
        new THREE.Vector3(SOURCE_X + 0.65 - d0World, AXIS_Y - 0.62, 0.45),
        new THREE.Vector3(SOURCE_X + 0.65, AXIS_Y - 0.62, 0.45)
      );
    }

    // Update stacked shielding plates in Attenuation mode
    if (stackGroup) {
      stackGroup.visible = !isInv;
      if (!isInv && plateMat) {
        const mInfo = phys.matInfo;
        plateMat.color.setHex(mInfo.color);
        plateMat.roughness = mInfo.roughness;
        plateMat.metalness = mInfo.metalness;
        const numPlates = Math.round((params.thicknessMm / 60) * 10);
        for (let i = 0; i < 10; i++) {
          platePool[i].visible = i < numPlates;
        }
      }
    }

    // Dynamic 3D Labels
    if (isInv) {
      setDynamicLabel(
        labelMap,
        root,
        'tubeLbl',
        `GM Tube · d = ${params.distanceCm} cm (Drag ↔)`,
        new THREE.Vector3(tubeWindowX + 0.65, AXIS_Y + 1.42, 0),
        { color: '#fde68a', fontSize: 22, scale: 0.0085 }
      );
      const stackLbl = labelMap.get('stackLbl');
      if (stackLbl) stackLbl.visible = false;
    } else {
      setDynamicLabel(
        labelMap,
        root,
        'tubeLbl',
        'GM Tube (Fixed)',
        new THREE.Vector3(tubeWindowX + 0.75, AXIS_Y + 0.95, 0),
        { color: '#fde68a', fontSize: 22, scale: 0.0085 }
      );
      setDynamicLabel(
        labelMap,
        root,
        'stackLbl',
        `${phys.matInfo.name}: ${params.thicknessMm} mm`,
        new THREE.Vector3(STACK_CENTER_X, AXIS_Y + 1.25, 0),
        { color: '#7dd3fc', fontSize: 22, scale: 0.0085 }
      );
    }

    updateHUD(phys);
    updateGraph(phys);
  },

  getDragHandles() {
    if (!dragHandle || !params || params.mode !== 'inverseSquare') return [];
    return [{ id: 'gmTube', object: dragHandle, axis: 'x', plane: 'xy', cursor: 'ew-resize' }];
  },

  onDrag(id, worldPos) {
    if (id !== 'gmTube' || !ui || !params || params.mode !== 'inverseSquare') return;
    const rawCm = (worldPos.x - 0.65 - SOURCE_X) / CM_TO_WORLD;
    const distanceCm = Math.round(clamp(rawCm, 10, 80));
    ui.setParams({ distanceCm });
  },

  tick(elapsed, dt) {
    if (!params || !root) return;
    const bgEnabled = ui.isBgEnabled();
    const phys = computePhysics(params, bgEnabled);
    const isInv = params.mode === 'inverseSquare';
    const tubeWindowX = isInv ? SOURCE_X + params.distanceCm * CM_TO_WORLD : ATTEN_TUBE_X;

    // Live Poisson Geiger clicks scaling with C_obs
    let clicks = 0;
    if (phys.cObs > 0) {
      if (bgEnabled) {
        clicks = samplePoisson(phys.cObs * dt);
      } else {
        detAccum += phys.cObs * dt;
        clicks = Math.floor(detAccum);
        detAccum -= clicks;
      }
    }
    if (clicks > 0) {
      recentClicks += clicks;
      pulseGlow = Math.min(1, pulseGlow + 0.62);
      ui.audio.playGeigerClick({ gain: 0.24, pitch: 2550 });
      if (counterMeter) counterMeter.flashLed(2.3, 0xa78bfa);
    }

    windowTimer += dt;
    if (windowTimer >= 0.45) {
      const inst = recentClicks / windowTimer;
      smoothCps = bgEnabled ? smoothCps * 0.45 + inst * 0.55 : phys.cObs;
      recentClicks = 0;
      windowTimer = 0;
    }

    // Spawn visual gamma photon packets
    if (Math.random() < 18 * dt) {
      for (const r of rayPool) {
        if (!r.active) {
          r.active = true;
          r.x = SOURCE_X + 0.65;
          r.y = AXIS_Y + (Math.random() - 0.5) * 0.14;
          r.z = (Math.random() - 0.5) * 0.14;
          r.vx = 10.5 + Math.random() * 1.5;
          r.phase = Math.random() * Math.PI * 2;
          if (isInv) {
            // Diverging gamma rays visually demonstrating 1/d^2 geometric spreading!
            const spread = 1.65;
            r.vy = (Math.random() - 0.5) * spread;
            r.vz = (Math.random() - 0.5) * spread;
            r.stopX = tubeWindowX + 1.4;
            r.absorbed = false;
          } else {
            r.vy = (Math.random() - 0.5) * 0.22;
            r.vz = (Math.random() - 0.5) * 0.22;
            const passes = Math.random() <= Math.exp(-phys.mu * params.thicknessMm);
            if (!passes && params.thicknessMm > 0) {
              const stackSpan = Math.max(0.12, (params.thicknessMm / 60) * 1.85);
              r.stopX = STACK_CENTER_X - 0.85 + Math.random() * stackSpan;
              r.absorbed = true;
            } else {
              r.stopX = tubeWindowX;
              r.absorbed = false;
            }
          }
          r.mesh.position.set(r.x, r.y, r.z);
          r.mesh.visible = true;
          break;
        }
      }
    }

    for (const r of rayPool) {
      if (!r.active) continue;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.z += r.vz * dt;
      const osc = Math.sin(elapsed * 24 + r.phase) * 0.06;
      r.mesh.position.set(r.x, r.y + osc, r.z);

      // In inverse-square mode, check if ray hits the GM tube aperture
      if (isInv && r.x >= tubeWindowX && Math.hypot(r.y - AXIS_Y, r.z) < 0.36) {
        pulseGlow = Math.min(1, pulseGlow + 0.3);
        r.active = false;
        r.mesh.visible = false;
        continue;
      }

      if (r.x >= r.stopX) {
        if (r.absorbed) {
          for (const g of absorbPool) {
            if (!g.active) {
              g.active = true;
              g.age = 0;
              g.mesh.position.set(r.stopX, r.y, r.z);
              g.mesh.visible = true;
              break;
            }
          }
        } else if (!isInv) {
          pulseGlow = Math.min(1, pulseGlow + 0.28);
        }
        r.active = false;
        r.mesh.visible = false;
      }
    }

    for (const g of absorbPool) {
      if (!g.active) continue;
      g.age += dt;
      const t = g.age / 0.18;
      if (t >= 1) {
        g.active = false;
        g.mesh.visible = false;
      } else {
        g.mesh.scale.setScalar(0.5 + t * 1.4);
        g.mesh.material.opacity = (1 - t) * 0.8;
      }
    }

    pulseGlow = Math.max(0, pulseGlow - dt * 4.5);
    if (gmTube) gmTube.setPulseGlow(pulseGlow * 0.55, RAD_COLORS.GAMMA);

    hudTimer += dt;
    if (hudTimer >= 0.15) {
      hudTimer = 0;
      if (counterMeter) {
        const liveVal = ui.isBgEnabled() ? smoothCps : phys.cObs;
        counterMeter.setReading(`${liveVal.toFixed(1)} cps`, `C_bg ${phys.cBg.toFixed(2)}`, clamp(liveVal / 500, 0, 1));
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
    gmCarriage = null;
    gmTube = null;
    dragHandle = null;
    counterMeter = null;
    coaxLine = null;
    beamCone = null;
    offsetGuideLine = null;
    stackGroup = null;
    platePool = [];
    plateMat = null;
    rayPool = [];
    absorbPool = [];
  },
};
