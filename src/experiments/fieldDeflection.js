import * as THREE from 'three';
import {
  RAD_COLORS,
  clamp,
  makeAnodizedMat,
  makeMetalMat,
  makeLeadMat,
  makeBrassMat,
  makeGlassMat,
  makeEmissiveMat,
  createArrow3D,
  createDynamicLine,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const AXIS_Y = 2.25;
const EMIT_X = -4.95;
const FIELD_X0 = -3.3;
const FIELD_X1 = 2.1;
const FIELD_LEN = FIELD_X1 - FIELD_X0;
const SCREEN_X = 5.1;
const PLATE_HALF_GAP = 1.82; // Plates at y = AXIS_Y ± 1.82
const SCREEN_HALF_H = 2.0;   // Screen spans ±10 cm vertically -> 0.20 world units per cm

// Visual curvature constants tuned so α shows crisp slight deflection & β shows dramatic opposite deflection
// Real rigidity ratio (p/|q|)_α / (p/|q|)_β ≈ 80; here scaled smoothly (~5.5:1) so both remain clear on screen.
const K_E_ALPHA = 0.0115;
const K_E_BETA = 0.064;
const K_B_ALPHA = 0.036;
const K_B_BETA = 0.21;

/**
 * Trace particle trajectory from EMIT_X through field [FIELD_X0, FIELD_X1] to SCREEN_X.
 * chargeSign: +1 for α & β+, -1 for β-, 0 for γ
 * magScale: deflection strength multiplier (varies across β energy spectrum!)
 */
function traceTrajectory(fieldType, fieldStrengthPct, chargeSign, kBase, energyScale = 1.0) {
  const f = fieldStrengthPct / 100; // -1..+1
  const pts = [];
  const N = 72;
  let hitScreen = true;
  let clippedAtPlate = false;
  let screenY = AXIS_Y;
  let forceMidPt = null;
  let forceDir = new THREE.Vector3(0, 0, 0);

  if (chargeSign === 0 || Math.abs(f) < 0.005) {
    for (let i = 0; i <= N; i++) {
      const x = EMIT_X + (i / N) * (SCREEN_X - EMIT_X);
      pts.push(new THREE.Vector3(x, AXIS_Y, 0));
    }
    return { pts, screenY: AXIS_Y, deflCm: 0, hitScreen: true, clippedAtPlate: false, forceMidPt: null, forceDir };
  }

  // Direction sign conventions:
  // Electric: f > 0 => Top plate (+), Bottom plate (-), E points DOWN (-y) => +q deflects DOWN (-y), -q UP (+y).
  // Magnetic: f > 0 => B points INTO screen (-z, ⊗). v = +x => v x B = +y => +q deflects UP (+y), -q DOWN (-y).
  const dirSign = fieldType === 'electric' ? -chargeSign * Math.sign(f) : chargeSign * Math.sign(f);
  const absF = Math.abs(f);

  const yMinLim = AXIS_Y - PLATE_HALF_GAP + 0.08;
  const yMaxLim = AXIS_Y + PLATE_HALF_GAP - 0.08;

  if (fieldType === 'electric') {
    // Parabolic acceleration a_y = dirSign * kBase * absF / energyScale inside [FIELD_X0, FIELD_X1]
    const acc = (dirSign * kBase * absF) / Math.max(0.35, energyScale);
    let yExit = AXIS_Y;
    let slopeExit = 0;

    for (let i = 0; i <= N; i++) {
      const x = EMIT_X + (i / N) * (SCREEN_X - EMIT_X);
      let y = AXIS_Y;
      if (x <= FIELD_X0) {
        y = AXIS_Y;
      } else if (x <= FIELD_X1) {
        const dx = x - FIELD_X0;
        y = AXIS_Y + 0.5 * acc * dx * dx;
        if (x >= FIELD_X0 + FIELD_LEN * 0.42 && !forceMidPt) {
          forceMidPt = new THREE.Vector3(x, y, 0);
          forceDir.set(0, dirSign, 0);
        }
        if (y <= yMinLim || y >= yMaxLim) {
          y = clamp(y, yMinLim, yMaxLim);
          pts.push(new THREE.Vector3(x, y, 0));
          clippedAtPlate = true;
          hitScreen = false;
          screenY = y;
          break;
        }
        yExit = y;
        slopeExit = acc * dx;
      } else {
        const dx = x - FIELD_X1;
        y = yExit + slopeExit * dx;
        if (Math.abs(y - AXIS_Y) > SCREEN_HALF_H) {
          const yClamped = AXIS_Y + Math.sign(y - AXIS_Y) * SCREEN_HALF_H;
          pts.push(new THREE.Vector3(x, yClamped, 0));
          hitScreen = false;
          screenY = yClamped;
          break;
        }
      }
      pts.push(new THREE.Vector3(x, y, 0));
      screenY = y;
    }
  } else {
    // Magnetic field: circular arc of radius R = energyScale / (kBase * absF) inside [FIELD_X0, FIELD_X1]!
    const kappa = (kBase * absF) / Math.max(0.35, energyScale);
    const R = 1 / Math.max(1e-4, kappa);
    const cy = AXIS_Y + dirSign * R;

    let xExit = FIELD_X1;
    let yExit = AXIS_Y;
    let slopeExit = 0;

    // Step along arc length cleanly inside field so tight curves curl smoothly!
    const preSteps = 10;
    for (let i = 0; i <= preSteps; i++) {
      pts.push(new THREE.Vector3(EMIT_X + (i / preSteps) * (FIELD_X0 - EMIT_X), AXIS_Y, 0));
    }

    const fieldSteps = 44;
    let exitedField = false;
    const maxArc = Math.min(FIELD_LEN * 1.4, R * 1.38);
    for (let i = 1; i <= fieldSteps; i++) {
      const s = (i / fieldSteps) * maxArc;
      const theta = s / R;
      const x = FIELD_X0 + R * Math.sin(theta);
      const y = cy - dirSign * R * Math.cos(theta);

      if (x >= FIELD_X1) {
        const sinTh = clamp(FIELD_LEN / R, -0.999, 0.999);
        const thExit = Math.asin(sinTh);
        xExit = FIELD_X1;
        yExit = cy - dirSign * R * Math.cos(thExit);
        slopeExit = dirSign * Math.tan(thExit);
        if (yExit <= yMinLim || yExit >= yMaxLim) {
          yExit = clamp(yExit, yMinLim, yMaxLim);
          pts.push(new THREE.Vector3(xExit, yExit, 0));
          clippedAtPlate = true;
          hitScreen = false;
          screenY = yExit;
          break;
        }
        pts.push(new THREE.Vector3(xExit, yExit, 0));
        exitedField = true;
        break;
      }

      if ((x >= FIELD_X0 + FIELD_LEN * 0.42 || i === Math.round(fieldSteps * 0.35)) && !forceMidPt) {
        forceMidPt = new THREE.Vector3(x, y, 0);
        // Strictly centripetal perpendicular to velocity!
        forceDir.set(-Math.sin(theta), dirSign * Math.cos(theta), 0).normalize();
      }

      if (y <= yMinLim || y >= yMaxLim) {
        const yc = clamp(y, yMinLim, yMaxLim);
        pts.push(new THREE.Vector3(x, yc, 0));
        clippedAtPlate = true;
        hitScreen = false;
        screenY = yc;
        break;
      }
      pts.push(new THREE.Vector3(x, y, 0));
      screenY = y;
    }

    if (exitedField && !clippedAtPlate) {
      const postSteps = 18;
      for (let i = 1; i <= postSteps; i++) {
        const x = xExit + (i / postSteps) * (SCREEN_X - xExit);
        const y = yExit + slopeExit * (x - xExit);
        if (Math.abs(y - AXIS_Y) > SCREEN_HALF_H) {
          const yc = AXIS_Y + Math.sign(y - AXIS_Y) * SCREEN_HALF_H;
          pts.push(new THREE.Vector3(x, yc, 0));
          hitScreen = false;
          screenY = yc;
          break;
        }
        pts.push(new THREE.Vector3(x, y, 0));
        screenY = y;
      }
    }
  }

  const deflCm = (screenY - AXIS_Y) / 0.2;
  return { pts, screenY, deflCm, hitScreen, clippedAtPlate, forceMidPt, forceDir };
}

function createFieldSymbolTexture(symbol, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(64, 64, 46, 0, Math.PI * 2);
  ctx.stroke();

  if (symbol === 'cross') {
    ctx.beginPath();
    ctx.moveTo(34, 34);
    ctx.lineTo(94, 94);
    ctx.moveTo(94, 34);
    ctx.lineTo(34, 94);
    ctx.stroke();
  } else {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(64, 64, 15, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createScreenRulerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#091420';
  ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 504);

  // Horizontal deflection grid (-10 cm to +10 cm)
  ctx.font = "600 18px 'JetBrains Mono', monospace";
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let cm = -10; cm <= 10; cm += 2) {
    const y = 256 - (cm / 10) * 240;
    ctx.strokeStyle = cm === 0 ? 'rgba(250, 204, 21, 0.55)' : 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = cm === 0 ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(12, y);
    ctx.lineTo(244, y);
    ctx.stroke();
    ctx.fillStyle = cm === 0 ? '#fde68a' : '#64748b';
    ctx.fillText(cm > 0 ? `+${cm}` : `${cm}`, 16, y - 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let root = null;
let ui = null;
let params = null;
let labelMap = new Map();

let electricGroup = null;
let magneticGroup = null;
let topPlateTrimMat = null;
let botPlateTrimMat = null;
let eArrows = [];
let bFrontMat = null;
let bBackMat = null;
let bCrossTex = null;
let bDotTex = null;
let bSymbolMeshes = [];

let alphaLine = null;
let gammaLine = null;
let positronLine = null;
let betaFanLines = []; // 5 lines for β continuous energy spectrum

let spotAlpha = null;
let spotGamma = null;
let spotPositron = null;
let spotBetaMain = null;
let betaStreakMesh = null;

let forceArrowAlpha = null;
let forceArrowBeta = null;
let forceArrowPositron = null;

let cachedTrajs = null;
let particlePool = [];

function sampleCurvePoint(pts, t01, out) {
  if (!pts || pts.length === 0) return out.set(EMIT_X, AXIS_Y, 0);
  if (pts.length === 1) return out.copy(pts[0]);
  const f = clamp(t01, 0, 1) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(f));
  const frac = f - i;
  out.lerpVectors(pts[i], pts[i + 1], frac);
  return out;
}

function updateGraph() {
  if (!ui || !params) return;
  const ft = params.fieldType;
  const alphaPts = [];
  const betaPts = [];
  const gammaPts = [];
  const posPts = [];

  for (let s = -100; s <= 100; s += 5) {
    const tA = traceTrajectory(ft, s, +1, ft === 'electric' ? K_E_ALPHA : K_B_ALPHA, 1.0);
    const tB = traceTrajectory(ft, s, -1, ft === 'electric' ? K_E_BETA : K_B_BETA, 1.0);
    alphaPts.push({ x: s, y: tA.deflCm });
    betaPts.push({ x: s, y: tB.deflCm });
    gammaPts.push({ x: s, y: 0 });
    if (params.showPositron) {
      const tP = traceTrajectory(ft, s, +1, ft === 'electric' ? K_E_BETA : K_B_BETA, 1.0);
      posPts.push({ x: s, y: tP.deflCm });
    }
  }

  const series = [
    { points: alphaPts, color: '#f43f5e', width: 2.2 },
    { points: betaPts, color: '#38bdf8', width: 2.2 },
    { points: gammaPts, color: '#a78bfa', width: 1.6, dash: [4, 3] },
  ];
  if (params.showPositron) {
    series.push({ points: posPts, color: '#22d3ee', width: 1.8, dash: [6, 3] });
  }

  const curBeta = cachedTrajs?.betaMid?.deflCm ?? 0;

  ui.setGraph({
    title: `Screen Deflection vs ${ft === 'electric' ? 'Electric' : 'Magnetic'} Field Strength`,
    subtitle: 'β⁻ deflects far more strongly than α and in the opposite direction; γ is undeflected',
    xLabel: `${ft === 'electric' ? 'E-Field' : 'B-Field'} Strength (%)`,
    yLabel: 'Screen Deflection y (cm)',
    xMin: -100,
    xMax: 100,
    yMin: -10.5,
    yMax: 10.5,
    xTicks: 4,
    yTicks: 4,
    formatX: (v) => `${v > 0 ? '+' : ''}${Math.round(v)}%`,
    formatY: (v) => `${v > 0 ? '+' : ''}${v.toFixed(0)}`,
    guides: [{ x: params.fieldStrength, color: 'rgba(250, 204, 21, 0.7)', label: `Now ${params.fieldStrength}%` }],
    series,
    currentPoint: { x: params.fieldStrength, y: curBeta, color: '#38bdf8' },
    badgeText: ft === 'electric' ? 'Parabolic (F = qE)' : 'Circular Arc (r = mv/|q|B)',
    table: {
      title: 'Particle Mass, Charge & Deflection Comparison',
      headers: ['Ray', 'Charge q', 'Mass m', 'Deflection'],
      rows: [
        [{ text: 'α (⁴He²⁺)', tone: 'rose' }, '+2e', '4.00 u', 'Small (heavy)'],
        [{ text: 'β⁻ (e⁻)', tone: 'accent' }, '−1e', '0.00055 u', 'Large, opposite'],
        [{ text: 'γ (photon)', tone: '' }, '0', '0', 'None (straight)'],
        ...(params.showPositron
          ? [[{ text: 'β⁺ (e⁺)', tone: 'emerald' }, '+1e', '0.00055 u', 'Large, mirrors β⁻']]
          : []),
      ],
    },
  });
}

function updateHUD() {
  if (!ui || !params || !cachedTrajs) return;
  const ft = params.fieldType;
  const s = params.fieldStrength;
  const aCm = cachedTrajs.alpha.deflCm;
  const bCm = cachedTrajs.betaMid.deflCm;

  const polarityTxt =
    Math.abs(s) < 1
      ? 'Field OFF (All Straight)'
      : ft === 'electric'
      ? s > 0
        ? 'E Downward (Top +, Bot −)'
        : 'E Upward (Top −, Bot +)'
      : s > 0
      ? 'B Into Screen (⊗)'
      : 'B Out of Screen (⊙)';

  ui.setHUD({
    formulaLatex:
      ft === 'electric'
        ? String.raw`\mathbf{F}_E = q\mathbf{E}, \quad y = \frac{qE}{2mv^2}x^2`
        : String.raw`\mathbf{F}_B = q\mathbf{v}\times\mathbf{B}, \quad r = \frac{mv}{|q|B}`,
    formulaText: ft === 'electric' ? 'F = qE, y = (qE / 2mv^2) x^2' : 'F = q v x B, r = mv / |q|B',
    badge: { text: polarityTxt, tone: Math.abs(s) < 1 ? 'warn' : 'info' },
    metrics: [
      { label: 'α Deflection', value: `${aCm >= 0 ? '+' : ''}${aCm.toFixed(1)} cm`, tone: 'rose' },
      { label: 'β⁻ Median Defl.', value: cachedTrajs.betaMid.clippedAtPlate ? 'Hits Plate!' : `${bCm >= 0 ? '+' : ''}${bCm.toFixed(1)} cm`, tone: 'accent' },
      { label: 'γ Deflection', value: '0.0 cm (Uncharged)', tone: '' },
      { label: 'β Spectrum', value: params.betaSpread ? 'Continuous fan-out' : 'Monoenergetic', tone: 'amber' },
    ],
    note:
      ft === 'electric'
        ? 'Even though α has 2× the charge of β⁻, α is ~7300× heavier—so β⁻ curves much more strongly toward the positive plate.'
        : 'Apply Fleming’s Left-Hand Rule: β⁻ carries negative charge, so its conventional current runs opposite to its velocity!',
  });
}

export default {
  id: 'fieldDeflection',
  title: 'Deflection of α, β & γ in E and B Fields',
  shortTitle: 'E & B Field Deflection',
  formulaPreview: 'F = qE,  r = mv / |q|B',
  hasAudio: false,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="3" y1="12" x2="21" y2="12"/><path d="M3 12h5c4 0 8-2 13-7"/><path d="M3 12h5c4 0 9 1 13 3"/></svg>`,
  description:
    'Compare how α (+2e), β⁻ (−e), optional β⁺ (+e), and γ (0) beams deflect in uniform electric (E) and magnetic (B) fields, including continuous β energy-spectrum fan-out on the detector screen.',
  cameraPreset: {
    pos3D: [0.3, 4.4, 12.6],
    target3D: [0.1, 2.25, 0],
    view2D: 'side',
    orthoHeight: 7.0,
    target2D: [0.1, 2.25, 0],
  },
  defaultParams: {
    fieldType: 'electric',
    fieldStrength: 60,
    showPositron: false,
    betaSpread: true,
    showForceArrows: true,
  },
  controls: [
    {
      key: 'fieldType',
      type: 'segmented',
      label: 'Deflecting Field',
      options: [
        { value: 'electric', label: 'Electric (E)' },
        { value: 'magnetic', label: 'Magnetic (B)' },
      ],
    },
    {
      key: 'fieldStrength',
      type: 'range',
      label: 'Field Strength & Polarity',
      min: -100,
      max: 100,
      step: 5,
      unit: '%',
      hint: 'Negative values invert plate polarity or reverse B direction',
    },
    {
      key: 'showPositron',
      type: 'toggle',
      label: 'Include Positron (β⁺)',
      hint: 'Same mass as β⁻ with opposite charge (+e)',
    },
    {
      key: 'betaSpread',
      type: 'toggle',
      label: 'β Continuous Energy Spectrum',
      hint: 'Fast β⁻ deflects less than slow β⁻, smearing a streak on screen',
    },
    {
      key: 'showForceArrows',
      type: 'toggle',
      label: 'Show Force Vectors (F)',
    },
  ],

  init(parentGroup, uiBridge) {
    ui = uiBridge;
    labelMap = new Map();
    root = new THREE.Group();
    parentGroup.add(root);

    // 1. Heavy Lead Collimator Block on Left
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 1.6), makeAnodizedMat(0x162033));
    colBase.position.set(-5.7, 0.675, 0);
    const leadBlock = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.85, 1.45), makeLeadMat(0x3a4659));
    leadBlock.position.set(-5.7, AXIS_Y, 0);
    leadBlock.castShadow = true;
    const slitNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.35, 16), makeBrassMat());
    slitNozzle.rotation.z = Math.PI / 2;
    slitNozzle.position.set(-4.95, AXIS_Y, 0);
    const hazStripe = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.2, 1.48), makeEmissiveMat(0xfacc15, 0.4));
    hazStripe.position.set(-5.7, AXIS_Y + 0.62, 0);
    root.add(colBase, leadBlock, slitNozzle, hazStripe);

    // 2. Electric Parallel Capacitor Plates Group
    electricGroup = new THREE.Group();
    const plateGeom = new THREE.BoxGeometry(FIELD_LEN, 0.16, 2.25);
    const plateMat = makeMetalMat(0x94a3b8, 0.25, 0.88);
    const topPlate = new THREE.Mesh(plateGeom, plateMat);
    topPlate.position.set((FIELD_X0 + FIELD_X1) * 0.5, AXIS_Y + PLATE_HALF_GAP, 0);
    const botPlate = new THREE.Mesh(plateGeom, plateMat);
    botPlate.position.set((FIELD_X0 + FIELD_X1) * 0.5, AXIS_Y - PLATE_HALF_GAP, 0);

    topPlateTrimMat = makeEmissiveMat(0xf43f5e, 0.85);
    botPlateTrimMat = makeEmissiveMat(0x38bdf8, 0.85);
    const trimGeom = new THREE.BoxGeometry(FIELD_LEN + 0.04, 0.06, 0.08);
    const topTrim = new THREE.Mesh(trimGeom, topPlateTrimMat);
    topTrim.position.set((FIELD_X0 + FIELD_X1) * 0.5, AXIS_Y + PLATE_HALF_GAP, 1.14);
    const botTrim = new THREE.Mesh(trimGeom, botPlateTrimMat);
    botTrim.position.set((FIELD_X0 + FIELD_X1) * 0.5, AXIS_Y - PLATE_HALF_GAP, 1.14);

    // Insulated support columns
    const colGeom = new THREE.CylinderGeometry(0.08, 0.1, AXIS_Y - PLATE_HALF_GAP, 12);
    const colMat = makeAnodizedMat(0x1e293b);
    for (const px of [FIELD_X0 + 0.6, FIELD_X1 - 0.6]) {
      const c = new THREE.Mesh(colGeom, colMat);
      c.position.set(px, (AXIS_Y - PLATE_HALF_GAP) * 0.5, 0);
      electricGroup.add(c);
    }

    // E-field vertical arrows pool
    eArrows = [];
    for (let i = 0; i < 6; i++) {
      const x = FIELD_X0 + 0.55 + (i / 5) * (FIELD_LEN - 1.1);
      const arr = createArrow3D(0xfacc15, 0.025, 0.075, 0.22);
      arr.userData.xPos = x;
      electricGroup.add(arr);
      eArrows.push(arr);
    }

    electricGroup.add(topPlate, botPlate, topTrim, botTrim);
    root.add(electricGroup);

    // 3. Magnetic Field Poles & ⊗ / ⊙ Symbols Group
    magneticGroup = new THREE.Group();
    const poleGeom = new THREE.BoxGeometry(FIELD_LEN, PLATE_HALF_GAP * 2.05, 0.28);
    bBackMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.42, metalness: 0.45 });
    bFrontMat = makeGlassMat({ color: 0x38bdf8, opacity: 0.16, transmission: 0.72 });

    const backPole = new THREE.Mesh(poleGeom, bBackMat);
    backPole.position.set((FIELD_X0 + FIELD_X1) * 0.5, AXIS_Y, -1.25);
    const frontPole = new THREE.Mesh(poleGeom, bFrontMat);
    frontPole.position.set((FIELD_X0 + FIELD_X1) * 0.5, AXIS_Y, 1.25);

    // Open yoke rail connecting poles along bottom so beam stays 100% visible
    const yoke = new THREE.Mesh(new THREE.BoxGeometry(FIELD_LEN, 0.24, 2.75), makeAnodizedMat(0x1e293b));
    yoke.position.set((FIELD_X0 + FIELD_X1) * 0.5, 0.12, 0);

    bCrossTex = createFieldSymbolTexture('cross', '#38bdf8');
    bDotTex = createFieldSymbolTexture('dot', '#f43f5e');
    bSymbolMeshes = [];
    const symGeom = new THREE.PlaneGeometry(0.42, 0.42);
    for (let ix = 0; ix < 5; ix++) {
      for (let iy = 0; iy < 3; iy++) {
        const mat = new THREE.MeshBasicMaterial({
          map: bCrossTex,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          toneMapped: false,
        });
        const m = new THREE.Mesh(symGeom, mat);
        m.position.set(
          FIELD_X0 + 0.6 + (ix / 4) * (FIELD_LEN - 1.2),
          AXIS_Y - 1.15 + iy * 1.15,
          -0.65
        );
        magneticGroup.add(m);
        bSymbolMeshes.push(m);
      }
    }

    magneticGroup.add(backPole, frontPole, yoke);
    magneticGroup.visible = false;
    root.add(magneticGroup);

    // 4. Right Detector Screen (ZnS / Photographic Plate)
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, SCREEN_HALF_H * 2 + 0.3, 2.2), makeAnodizedMat(0x162033));
    screenFrame.position.set(SCREEN_X + 0.14, AXIS_Y, 0);
    const screenFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.0, SCREEN_HALF_H * 2),
      new THREE.MeshBasicMaterial({ map: createScreenRulerTexture() })
    );
    screenFace.rotation.y = -Math.PI / 2;
    screenFace.position.set(SCREEN_X + 0.02, AXIS_Y, 0);
    root.add(screenFrame, screenFace);

    // Impact glow spots on screen
    const spotGeom = new THREE.CircleGeometry(0.11, 20);
    spotGeom.rotateY(-Math.PI / 2);
    spotAlpha = new THREE.Mesh(spotGeom, new THREE.MeshBasicMaterial({ color: RAD_COLORS.ALPHA, toneMapped: false }));
    spotGamma = new THREE.Mesh(spotGeom, new THREE.MeshBasicMaterial({ color: RAD_COLORS.GAMMA, toneMapped: false }));
    spotBetaMain = new THREE.Mesh(spotGeom, new THREE.MeshBasicMaterial({ color: RAD_COLORS.BETA_MINUS, toneMapped: false }));
    spotPositron = new THREE.Mesh(spotGeom, new THREE.MeshBasicMaterial({ color: RAD_COLORS.BETA_PLUS, toneMapped: false }));
    for (const sp of [spotAlpha, spotGamma, spotBetaMain, spotPositron]) {
      sp.position.set(SCREEN_X - 0.01, AXIS_Y, 0);
      root.add(sp);
    }

    // Continuous β energy spectrum vertical streak on screen
    betaStreakMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 1.0),
      new THREE.MeshBasicMaterial({
        color: RAD_COLORS.BETA_MINUS,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        toneMapped: false,
      })
    );
    betaStreakMesh.rotation.y = -Math.PI / 2;
    betaStreakMesh.position.set(SCREEN_X - 0.015, AXIS_Y, 0);
    betaStreakMesh.visible = false;
    root.add(betaStreakMesh);

    // 5. Dynamic Trajectory Lines
    alphaLine = createDynamicLine(90, RAD_COLORS.ALPHA, 0.96);
    gammaLine = createDynamicLine(90, RAD_COLORS.GAMMA, 0.85);
    positronLine = createDynamicLine(90, RAD_COLORS.BETA_PLUS, 0.9);
    root.add(alphaLine, gammaLine, positronLine);

    betaFanLines = [];
    for (let i = 0; i < 5; i++) {
      const opacity = i === 2 ? 0.95 : 0.42;
      const ln = createDynamicLine(90, RAD_COLORS.BETA_MINUS, opacity);
      root.add(ln);
      betaFanLines.push(ln);
    }

    // 6. Force Vectors
    forceArrowAlpha = createArrow3D(RAD_COLORS.ALPHA, 0.032, 0.095, 0.25);
    forceArrowBeta = createArrow3D(RAD_COLORS.BETA_MINUS, 0.032, 0.095, 0.25);
    forceArrowPositron = createArrow3D(RAD_COLORS.BETA_PLUS, 0.03, 0.09, 0.24);
    root.add(forceArrowAlpha, forceArrowBeta, forceArrowPositron);

    // 7. Pooled Animated Particles traveling along trajectories
    particlePool = [];
    const pGeom = new THREE.SphereGeometry(0.078, 10, 10);
    const defs = [
      ...Array.from({ length: 6 }, (_, i) => ({ kind: 'alpha', phase: i / 6, color: RAD_COLORS.ALPHA, scale: 1.25, speed: 0.36 })),
      ...Array.from({ length: 10 }, (_, i) => ({ kind: 'beta', phase: i / 10, fanIdx: i % 5, color: RAD_COLORS.BETA_MINUS, scale: 0.72, speed: 0.66 })),
      ...Array.from({ length: 6 }, (_, i) => ({ kind: 'gamma', phase: i / 6, color: RAD_COLORS.GAMMA, scale: 0.62, speed: 0.85 })),
      ...Array.from({ length: 5 }, (_, i) => ({ kind: 'positron', phase: i / 5, color: RAD_COLORS.BETA_PLUS, scale: 0.72, speed: 0.66 })),
    ];
    for (const d of defs) {
      const mat = new THREE.MeshBasicMaterial({ color: d.color, toneMapped: false });
      const mesh = new THREE.Mesh(pGeom, mat);
      mesh.scale.setScalar(d.scale);
      root.add(mesh);
      particlePool.push({ ...d, mesh, t: d.phase });
    }

    setDynamicLabel(labelMap, root, 'collimator', 'Lead Collimator', new THREE.Vector3(-5.7, AXIS_Y + 1.38, 0), {
      color: '#fde68a',
      fontSize: 22,
      scale: 0.0085,
    });
    setDynamicLabel(labelMap, root, 'screen', 'ZnS Detector Screen', new THREE.Vector3(SCREEN_X, AXIS_Y + 2.38, 0), {
      color: '#6ee7b7',
      fontSize: 22,
      scale: 0.0085,
    });
  },

  update(nextParams) {
    params = { ...nextParams };
    const ft = params.fieldType;
    const s = params.fieldStrength;
    const absS = Math.abs(s) / 100;

    if (electricGroup) electricGroup.visible = ft === 'electric';
    if (magneticGroup) magneticGroup.visible = ft === 'magnetic';

    // Update Electric Plates & E-field Arrows
    if (ft === 'electric') {
      const topPos = s >= 0;
      if (topPlateTrimMat && botPlateTrimMat) {
        const colTop = absS < 0.01 ? 0x64748b : topPos ? 0xf43f5e : 0x38bdf8;
        const colBot = absS < 0.01 ? 0x64748b : topPos ? 0x38bdf8 : 0xf43f5e;
        topPlateTrimMat.color.setHex(colTop);
        topPlateTrimMat.emissive.setHex(colTop);
        botPlateTrimMat.color.setHex(colBot);
        botPlateTrimMat.emissive.setHex(colBot);
      }
      const dirY = topPos ? -1 : 1;
      for (const arr of eArrows) {
        if (absS < 0.02) {
          arr.visible = false;
        } else {
          const half = 0.45 + absS * 0.95;
          const x = arr.userData.xPos;
          arr.setEndpoints(
            new THREE.Vector3(x, AXIS_Y - dirY * half, -0.55),
            new THREE.Vector3(x, AXIS_Y + dirY * half, -0.55),
            0.35 + absS * 0.55,
            0xfacc15
          );
        }
      }
      setDynamicLabel(
        labelMap,
        root,
        'fieldTop',
        absS < 0.01 ? 'Plate (0 V)' : topPos ? '+ Positive Plate' : '− Negative Plate',
        new THREE.Vector3((FIELD_X0 + FIELD_X1) * 0.5, AXIS_Y + PLATE_HALF_GAP + 0.45, 0),
        { color: absS < 0.01 ? '#94a3b8' : topPos ? '#fda4af' : '#7dd3fc', fontSize: 22, scale: 0.0085 }
      );
      setDynamicLabel(
        labelMap,
        root,
        'fieldBot',
        absS < 0.01 ? 'Plate (0 V)' : topPos ? '− Negative Plate' : '+ Positive Plate',
        new THREE.Vector3((FIELD_X0 + FIELD_X1) * 0.5, AXIS_Y - PLATE_HALF_GAP - 0.35, 0),
        { color: absS < 0.01 ? '#94a3b8' : topPos ? '#7dd3fc' : '#fda4af', fontSize: 22, scale: 0.0085 }
      );
    } else {
      const intoScreen = s >= 0;
      if (bBackMat && bFrontMat) {
        bBackMat.color.setHex(intoScreen ? 0x3b82f6 : 0xef4444);
        bFrontMat.color.setHex(intoScreen ? 0xef4444 : 0x3b82f6);
      }
      for (const m of bSymbolMeshes) {
        m.visible = absS >= 0.02;
        m.material.map = intoScreen ? bCrossTex : bDotTex;
        m.material.opacity = 0.25 + absS * 0.65;
        m.material.needsUpdate = true;
      }
      setDynamicLabel(
        labelMap,
        root,
        'fieldTop',
        absS < 0.01 ? 'B = 0 (Off)' : intoScreen ? 'B-Field Into Page (⊗)' : 'B-Field Out of Page (⊙)',
        new THREE.Vector3((FIELD_X0 + FIELD_X1) * 0.5, AXIS_Y + PLATE_HALF_GAP + 0.45, 0),
        { color: intoScreen ? '#7dd3fc' : '#fda4af', fontSize: 22, scale: 0.0085 }
      );
      const botLbl = labelMap.get('fieldBot');
      if (botLbl) botLbl.visible = false;
    }

    // Compute exact trajectories
    const kA = ft === 'electric' ? K_E_ALPHA : K_B_ALPHA;
    const kB = ft === 'electric' ? K_E_BETA : K_B_BETA;
    const alphaT = traceTrajectory(ft, s, +1, kA, 1.0);
    const gammaT = traceTrajectory(ft, s, 0, 0, 1.0);
    const positronT = traceTrajectory(ft, s, +1, kB, 1.0);

    // Beta continuous spectrum: 5 energy bands [0.68, 0.82, 1.0, 1.24, 1.55]
    const energyScales = [0.68, 0.82, 1.0, 1.24, 1.55];
    const betaFan = energyScales.map((es) => traceTrajectory(ft, s, -1, kB, es));
    const betaMid = betaFan[2];

    cachedTrajs = { alpha: alphaT, gamma: gammaT, positron: positronT, betaFan, betaMid };

    alphaLine.setPoints(alphaT.pts);
    gammaLine.setPoints(gammaT.pts);
    positronLine.visible = params.showPositron;
    if (params.showPositron) positronLine.setPoints(positronT.pts);

    for (let i = 0; i < 5; i++) {
      const show = params.betaSpread ? true : i === 2;
      betaFanLines[i].visible = show;
      if (show) betaFanLines[i].setPoints(betaFan[i].pts);
    }

    // Position screen impact spots & continuous β streak
    spotAlpha.visible = alphaT.hitScreen;
    spotAlpha.position.set(SCREEN_X - 0.01, alphaT.screenY, 0);

    spotGamma.visible = true;
    spotGamma.position.set(SCREEN_X - 0.01, AXIS_Y, 0);

    spotPositron.visible = params.showPositron && positronT.hitScreen;
    spotPositron.position.set(SCREEN_X - 0.01, positronT.screenY, 0);

    spotBetaMain.visible = !params.betaSpread && betaMid.hitScreen;
    spotBetaMain.position.set(SCREEN_X - 0.01, betaMid.screenY, 0);

    if (params.betaSpread && absS >= 0.02) {
      const ys = betaFan.filter((t) => t.hitScreen).map((t) => t.screenY);
      if (ys.length >= 2) {
        const yLo = Math.min(...ys);
        const yHi = Math.max(...ys);
        const h = Math.max(0.16, yHi - yLo + 0.14);
        betaStreakMesh.visible = true;
        betaStreakMesh.scale.y = h;
        betaStreakMesh.position.set(SCREEN_X - 0.015, (yLo + yHi) * 0.5, 0);
      } else {
        betaStreakMesh.visible = false;
      }
    } else {
      betaStreakMesh.visible = false;
      if (params.betaSpread && absS < 0.02) {
        spotBetaMain.visible = true;
        spotBetaMain.position.set(SCREEN_X - 0.01, AXIS_Y, 0);
      }
    }

    // Dynamic Beam Labels near screen
    setDynamicLabel(labelMap, root, 'lblA', 'α (+2e)', new THREE.Vector3(SCREEN_X - 0.72, alphaT.screenY + 0.25, 0.2), {
      color: '#fda4af',
      fontSize: 22,
      scale: 0.0085,
    });
    setDynamicLabel(labelMap, root, 'lblG', 'γ (0)', new THREE.Vector3(SCREEN_X - 0.72, AXIS_Y + 0.22, 0.2), {
      color: '#c4b5fd',
      fontSize: 22,
      scale: 0.0085,
    });
    const bEnd = betaMid.pts[betaMid.pts.length - 1] || new THREE.Vector3(SCREEN_X, AXIS_Y, 0);
    setDynamicLabel(labelMap, root, 'lblB', 'β⁻ (−e)', new THREE.Vector3(bEnd.x - 0.75, bEnd.y + 0.26, 0.2), {
      color: '#7dd3fc',
      fontSize: 22,
      scale: 0.0085,
    });
    if (params.showPositron) {
      const pEnd = positronT.pts[positronT.pts.length - 1] || new THREE.Vector3(SCREEN_X, AXIS_Y, 0);
      setDynamicLabel(labelMap, root, 'lblP', 'β⁺ (+e)', new THREE.Vector3(pEnd.x - 0.75, pEnd.y - 0.28, 0.2), {
        color: '#67e8f9',
        fontSize: 22,
        scale: 0.0085,
      });
    } else {
      const lp = labelMap.get('lblP');
      if (lp) lp.visible = false;
    }

    // Force Vectors
    const showF = params.showForceArrows && absS >= 0.04;
    if (showF && alphaT.forceMidPt) {
      forceArrowAlpha.setVector(alphaT.forceMidPt, alphaT.forceDir, 0.55 + absS * 0.4, 0.95, RAD_COLORS.ALPHA);
    } else {
      forceArrowAlpha.visible = false;
    }
    if (showF && betaMid.forceMidPt) {
      forceArrowBeta.setVector(betaMid.forceMidPt, betaMid.forceDir, 0.65 + absS * 0.55, 0.95, RAD_COLORS.BETA_MINUS);
    } else {
      forceArrowBeta.visible = false;
    }
    if (showF && params.showPositron && positronT.forceMidPt) {
      forceArrowPositron.setVector(positronT.forceMidPt, positronT.forceDir, 0.6 + absS * 0.5, 0.9, RAD_COLORS.BETA_PLUS);
    } else {
      forceArrowPositron.visible = false;
    }

    updateHUD();
    updateGraph();
  },

  tick(elapsed, dt) {
    if (!params || !cachedTrajs) return;
    for (const p of particlePool) {
      if (p.kind === 'positron' && !params.showPositron) {
        p.mesh.visible = false;
        continue;
      }
      p.mesh.visible = true;
      p.t = (p.t + p.speed * dt) % 1.0;

      let pts;
      if (p.kind === 'alpha') pts = cachedTrajs.alpha.pts;
      else if (p.kind === 'gamma') pts = cachedTrajs.gamma.pts;
      else if (p.kind === 'positron') pts = cachedTrajs.positron.pts;
      else pts = params.betaSpread ? cachedTrajs.betaFan[p.fanIdx].pts : cachedTrajs.betaMid.pts;

      sampleCurvePoint(pts, p.t, p.mesh.position);
    }
  },

  dispose(parentGroup) {
    if (root) {
      parentGroup.remove(root);
      disposeObject3D(root);
    }
    if (bCrossTex) bCrossTex.dispose();
    if (bDotTex) bDotTex.dispose();
    root = null;
    ui = null;
    params = null;
    labelMap = new Map();
    electricGroup = null;
    magneticGroup = null;
    topPlateTrimMat = null;
    botPlateTrimMat = null;
    eArrows = [];
    bFrontMat = null;
    bBackMat = null;
    bCrossTex = null;
    bDotTex = null;
    bSymbolMeshes = [];
    alphaLine = null;
    gammaLine = null;
    positronLine = null;
    betaFanLines = [];
    spotAlpha = null;
    spotGamma = null;
    spotPositron = null;
    spotBetaMain = null;
    betaStreakMesh = null;
    forceArrowAlpha = null;
    forceArrowBeta = null;
    forceArrowPositron = null;
    cachedTrajs = null;
    particlePool = [];
  },
};
