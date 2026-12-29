import * as THREE from 'three';
import {
  LAB_CONSTANTS,
  PHYS,
  RAD_COLORS,
  clamp,
  lerp,
  makeAnodizedMat,
  makeMetalMat,
  makeLeadMat,
  makeCopperMat,
  makeGlassMat,
  makeEmissiveMat,
  createDigitalMeter,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const ICON_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <rect x="3" y="4" width="18" height="16" rx="2"/>
  <path d="M12 7v10M8.5 9.5h7M8.5 12h7M9.5 14.5h5"/>
</svg>`;

const TARGETS = {
  W: {
    name: 'Tungsten (W, Z=74)',
    Z: 74,
    ekKv: 69.5,
    kAlphaPm: 20.9,
    kBetaPm: 18.4,
    anodeColor: 0x94a3b8,
  },
  Mo: {
    name: 'Molybdenum (Mo, Z=42)',
    Z: 42,
    ekKv: 20.0,
    kAlphaPm: 71.1,
    kBetaPm: 63.2,
    anodeColor: 0xa8b5c8,
  },
};

const HC_OVER_E_KV_PM = ((PHYS.H_PLANCK * PHYS.C) / PHYS.E_CHARGE) * 1e9; // 1239.842 kV·pm

let root = null;
let uiRef = null;
let params = {};
let labelMap = new Map();

let filamentMat = null;
let anodeGroup = null;
let anodeDiscMat = null;
let fanBeamMat = null;
let detectorScreenMat = null;
let phantomGroups = {};
let armBoneMesh = null;
let electronPool = [];
let xrayPool = [];
let meter = null;

// Pre-seeded deterministic noise grid for radiograph quantum mottle (zero alloc in draw)
const MOTTLE_W = 62;
const MOTTLE_H = 44;
const mottleNoise = new Float32Array(MOTTLE_W * MOTTLE_H);
{
  let s = 1337;
  for (let i = 0; i < mottleNoise.length; i++) {
    s = (s * 16807) % 2147483647;
    mottleNoise[i] = (s / 2147483647) * 2 - 1;
  }
}

function calcAttenuation(tubeKv) {
  const eEff = Math.max(14, tubeKv * 0.45); // Effective polychromatic photon energy (keV)
  const r = 40 / eEff;
  const muSoft = 0.16 + 0.018 * Math.pow(r, 2.5); // cm^-1
  const muBone = 0.28 + 0.52 * Math.pow(r, 2.8); // cm^-1 (photoelectric ~ Z^3 / E^3)
  const muBarium = 0.42 + 1.95 * Math.pow(r, 2.75); // cm^-1 (Ba Z=56 radiopaque)
  const muLung = 0.045;
  return { eEff, muSoft, muBone, muBarium, muLung };
}

function computeSpectrumPoint(lambdaPm, tubeKv, filamentMa, targetKey) {
  const t = TARGETS[targetKey] || TARGETS.W;
  const lambdaMin = HC_OVER_E_KV_PM / tubeKv;
  if (lambdaPm <= lambdaMin) return 0;

  // Kramers bremsstrahlung continuum with realistic glass/Al low-energy filtration
  const ratio = lambdaPm / lambdaMin - 1;
  const filter = Math.exp(-Math.pow(lambdaPm / 78, 2.6));
  const brem = (t.Z / 74) * (filamentMa / 10) * 1900 * (ratio / (lambdaPm * lambdaPm)) * filter;

  // Characteristic K_alpha and K_beta spikes appear ONLY when eV > E_K
  let charPeak = 0;
  if (tubeKv > t.ekKv) {
    const overV = Math.pow((tubeKv - t.ekKv) / t.ekKv, 1.35);
    const scale = (filamentMa / 10) * Math.min(2.6, 0.75 + overV * 2.2);
    const dA = lambdaPm - t.kAlphaPm;
    const dB = lambdaPm - t.kBetaPm;
    charPeak += scale * 10.5 * Math.exp(-(dA * dA) / (2 * 0.85 * 0.85));
    charPeak += scale * 4.2 * Math.exp(-(dB * dB) / (2 * 0.75 * 0.75));
  }
  return brem + charPeak;
}

function drawRadiographPiP(ctx, w, h) {
  const kv = clamp(Number(params.tubeKv) || 80, 30, 140);
  const ma = clamp(Number(params.filamentMa) || 10, 2, 20);
  const boneCm = clamp(Number(params.boneThicknessCm) || 3.0, 1.0, 6.0);
  const part = params.phantomPart || 'armBone';
  const { muSoft, muBone, muBarium, muLung } = calcAttenuation(kv);

  // Beam exposure factor: higher kV & mA darken film (more photons hit detector)
  const doseFactor = (ma / 10) * Math.pow(kv / 75, 1.55);

  // Helper converting transmitted fraction T -> radiograph pixel brightness (0 = black exposed, 255 = bright white dense bone)
  const transToGray = (T) => {
    const exposure = T * doseFactor;
    // Film/digital detector Hurter-Driffield-like response
    const whiteness = 1 / (1 + Math.pow(exposure * 2.4, 1.08));
    return Math.round(clamp(whiteness * 255, 8, 252));
  };

  const bgVal = transToGray(1.0); // Unattenuated open X-ray beam -> dark black
  const softVal = transToGray(Math.exp(-muSoft * 6.5));
  const boneVal = transToGray(Math.exp(-muSoft * 3.5 - muBone * boneCm));
  const bariumVal = transToGray(Math.exp(-muSoft * 5.0 - muBarium * Math.max(1.2, boneCm * 0.55)));
  const lungVal = transToGray(Math.exp(-muSoft * 2.2 - muLung * 12.0));

  ctx.fillStyle = `rgb(${bgVal},${bgVal},${bgVal})`;
  ctx.fillRect(0, 0, w, h);

  // Subtle collimator frame vignette
  ctx.strokeStyle = 'rgba(200, 220, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  if (part === 'armBone') {
    // Soft tissue forearm silhouette
    ctx.fillStyle = `rgb(${softVal},${softVal},${softVal})`;
    ctx.beginPath();
    ctx.roundRect(14, h * 0.22, w - 28, h * 0.56, 26);
    ctx.fill();

    // Radius & Ulna bones scaled by boneThicknessCm
    const boneH = 12 + (boneCm / 6) * 20;
    const boneRgb = `rgb(${boneVal},${boneVal},${boneVal})`;
    const marrowVal = Math.round(lerp(softVal, boneVal, 0.65));

    // Upper bone (Radius)
    ctx.fillStyle = boneRgb;
    ctx.beginPath();
    ctx.roundRect(18, h * 0.34 - boneH * 0.45, w - 36, boneH, 8);
    ctx.fill();
    ctx.fillStyle = `rgb(${marrowVal},${marrowVal},${marrowVal})`;
    ctx.fillRect(28, h * 0.34 - boneH * 0.16, w - 56, boneH * 0.32);

    // Lower bone (Ulna) with a clear diagnostic hairline fracture gap!
    ctx.fillStyle = boneRgb;
    ctx.beginPath();
    ctx.roundRect(18, h * 0.64 - boneH * 0.42, w - 36, boneH * 0.88, 8);
    ctx.fill();
    // Fracture crack line (dark soft-tissue intensity cutting across bone)
    ctx.strokeStyle = `rgb(${softVal},${softVal},${softVal})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(w * 0.54, h * 0.64 - boneH * 0.48);
    ctx.lineTo(w * 0.5, h * 0.64 + boneH * 0.48);
    ctx.stroke();

    // Joint condyles on right
    ctx.fillStyle = boneRgb;
    ctx.beginPath();
    ctx.arc(w - 28, h * 0.36, boneH * 0.68, 0, Math.PI * 2);
    ctx.arc(w - 28, h * 0.62, boneH * 0.62, 0, Math.PI * 2);
    ctx.fill();
  } else if (part === 'chest') {
    // Thoracic soft-tissue torso
    ctx.fillStyle = `rgb(${softVal},${softVal},${softVal})`;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.52, w * 0.38, h * 0.43, 0, 0, Math.PI * 2);
    ctx.fill();

    // Air-filled dark lungs
    ctx.fillStyle = `rgb(${lungVal},${lungVal},${lungVal})`;
    ctx.beginPath();
    ctx.ellipse(w * 0.34, h * 0.52, w * 0.14, h * 0.3, -0.08, 0, Math.PI * 2);
    ctx.ellipse(w * 0.66, h * 0.52, w * 0.14, h * 0.3, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Heart shadow (dense soft tissue / blood)
    const heartVal = Math.round(lerp(softVal, boneVal, 0.35));
    ctx.fillStyle = `rgb(${heartVal},${heartVal},${heartVal})`;
    ctx.beginPath();
    ctx.ellipse(w * 0.56, h * 0.6, w * 0.11, h * 0.15, 0.22, 0, Math.PI * 2);
    ctx.fill();

    // Spine column + curved ribs
    ctx.fillStyle = `rgb(${boneVal},${boneVal},${boneVal})`;
    const spineW = 10 + boneCm * 2.2;
    ctx.fillRect(w * 0.5 - spineW / 2, h * 0.1, spineW, h * 0.8);

    ctx.strokeStyle = `rgba(${boneVal},${boneVal},${boneVal},0.85)`;
    ctx.lineWidth = 2.6 + boneCm * 0.55;
    for (let r = 0; r < 6; r++) {
      const y = h * (0.22 + r * 0.11);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, y);
      ctx.quadraticCurveTo(w * 0.25, y - 6, w * 0.18, y + 10);
      ctx.moveTo(w * 0.5, y);
      ctx.quadraticCurveTo(w * 0.75, y - 6, w * 0.82, y + 10);
      ctx.stroke();
    }
  } else {
    // Barium Meal GI Tract Contrast Radiograph
    ctx.fillStyle = `rgb(${softVal},${softVal},${softVal})`;
    ctx.beginPath();
    ctx.roundRect(22, 12, w - 44, h - 24, 24);
    ctx.fill();

    // Subtle lumbar spine behind abdomen
    const faintBone = Math.round(lerp(softVal, boneVal, 0.7));
    ctx.fillStyle = `rgb(${faintBone},${faintBone},${faintBone})`;
    ctx.fillRect(w * 0.5 - 10, 14, 20, h - 28);

    // High-Z BaSO4 coated stomach + duodenum winding bright white!
    ctx.strokeStyle = `rgb(${bariumVal},${bariumVal},${bariumVal})`;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14 + boneCm * 1.4;
    ctx.beginPath();
    ctx.moveTo(w * 0.42, 24);
    ctx.bezierCurveTo(w * 0.24, 52, w * 0.26, 108, w * 0.5, 104);
    ctx.bezierCurveTo(w * 0.76, 100, w * 0.78, 134, w * 0.46, 142);
    ctx.bezierCurveTo(w * 0.3, 146, w * 0.36, 162, w * 0.64, 158);
    ctx.stroke();
  }

  // Subtle quantum mottle grain (stronger at low filament mA)
  const grainAlpha = clamp(0.14 / Math.sqrt(ma / 4), 0.02, 0.16);
  const cw = w / MOTTLE_W;
  const ch = h / MOTTLE_H;
  for (let y = 0; y < MOTTLE_H; y++) {
    for (let x = 0; x < MOTTLE_W; x++) {
      const v = mottleNoise[y * MOTTLE_W + x];
      ctx.fillStyle = v > 0 ? `rgba(255,255,255,${grainAlpha * v})` : `rgba(0,0,0,${-grainAlpha * v})`;
      ctx.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
    }
  }

  // Diagnostic overlay corner stamp
  ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
  ctx.font = "600 10px 'JetBrains Mono', monospace";
  ctx.textAlign = 'left';
  ctx.fillText(`${kv} kV · ${ma} mA`, 10, 18);
  const contrastRatio = (boneVal - softVal) / 255;
  ctx.textAlign = 'right';
  ctx.fillText(`ΔC ${(Math.abs(contrastRatio) * 100).toFixed(0)}%`, w - 10, 18);
}

function buildXRayTube() {
  const g = new THREE.Group();
  g.position.set(-2.9, 2.3, 0);

  // Pedestal base
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 1.8), makeAnodizedMat(0x1e293b));
  base.position.y = -2.18;
  base.castShadow = true;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 1.05, 16), makeMetalMat(0x475569));
  neck.position.y = -1.55;
  g.add(base, neck);

  // Heavy cutaway lead protective housing around glass Coolidge tube
  const leadShield = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 3.2, 32, 1, true, Math.PI * 0.25, Math.PI * 1.48),
    makeLeadMat(0x374151)
  );
  leadShield.rotation.z = Math.PI / 2;
  leadShield.material.side = THREE.DoubleSide;
  g.add(leadShield);

  // Evacuated borosilicate glass envelope
  const glassBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 24, 20),
    makeGlassMat({ color: 0xcbeafe, opacity: 0.24, transmission: 0.72 })
  );
  glassBulb.scale.set(1.45, 0.96, 0.96);
  g.add(glassBulb);

  // Left Cathode stem + glowing tungsten filament coil (inside glass at x = -1.05)
  const cathodeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.85, 14), makeMetalMat(0x64748b));
  cathodeStem.rotation.z = Math.PI / 2;
  cathodeStem.position.set(-1.32, 0, 0);
  const focusCup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.28, 18), makeMetalMat(0x94a3b8));
  focusCup.rotation.z = Math.PI / 2;
  focusCup.position.set(-0.92, 0, 0);

  filamentMat = makeEmissiveMat(0xfb923c, 1.6);
  const filament = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 8, 18), filamentMat);
  filament.rotation.y = Math.PI / 2;
  filament.position.set(-0.82, 0, 0);
  g.add(cathodeStem, focusCup, filament);

  // Right Copper cooling stem + spinning angled Anode Target disc (at x = +0.55)
  const copperStem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.15, 16), makeCopperMat());
  copperStem.rotation.z = Math.PI / 2;
  copperStem.position.set(1.18, 0, 0);
  g.add(copperStem);

  anodeGroup = new THREE.Group();
  anodeGroup.position.set(0.42, 0, 0);
  anodeGroup.rotation.z = Math.PI / 4; // 45-degree beveled target deflecting X-rays forward (+X/+Y/exit)
  anodeDiscMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0xf97316,
    emissiveIntensity: 0.35,
    roughness: 0.26,
    metalness: 0.9,
  });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.16, 28), anodeDiscMat);
  const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.08), makeAnodizedMat(0x334155));
  anodeGroup.add(disc, spoke);
  g.add(anodeGroup);

  // Lead collimator exit window pointing right (+X) toward phantom!
  const coll = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, 0.9), makeLeadMat(0x273244));
  coll.position.set(1.52, -0.35, 0);
  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.44), makeAnodizedMat(0x090f1a));
  slit.position.set(1.52, -0.35, 0);
  g.add(coll, slit);

  return g;
}

function buildPhantoms() {
  const map = {};
  const tissueMat = makeGlassMat({ color: 0xfda4af, opacity: 0.26, transmission: 0.45 });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45, metalness: 0.08 });

  // 1. Arm & Bone Phantom
  const arm = new THREE.Group();
  const armShell = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 2.75, 24), tissueMat);
  armBoneMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 2.55, 18), boneMat);
  armBoneMesh.castShadow = true;
  const bone2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 2.45, 16), boneMat);
  bone2.position.set(0, 0, 0.36);
  arm.add(armShell, armBoneMesh, bone2);
  map.armBone = arm;

  // 2. Chest / Ribs Phantom
  const chest = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.95, 2.75, 24), tissueMat);
  torso.scale.set(0.65, 1, 1.15);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.55, 14), boneMat);
  spine.position.set(-0.22, 0, 0);
  chest.add(torso, spine);
  const lungMat = makeGlassMat({ color: 0x38bdf8, opacity: 0.22, transmission: 0.65 });
  for (const sz of [-0.46, 0.46]) {
    const lung = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), lungMat);
    lung.scale.set(0.7, 1.75, 0.82);
    lung.position.set(0.08, 0.05, sz);
    chest.add(lung);
  }
  for (let i = 0; i < 6; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.048, 8, 22, Math.PI * 1.45), boneMat);
    rib.rotation.x = Math.PI / 2;
    rib.rotation.z = -Math.PI * 0.22;
    rib.scale.set(0.72, 1.12, 1);
    rib.position.y = -0.85 + i * 0.34;
    chest.add(rib);
  }
  map.chest = chest;

  // 3. Barium GI Contrast Phantom
  const ba = new THREE.Group();
  const abd = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.7, 24), tissueMat);
  abd.scale.set(0.7, 1, 1.08);
  const baCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.05, -0.1),
    new THREE.Vector3(0.06, 0.45, -0.42),
    new THREE.Vector3(0.1, -0.1, 0.12),
    new THREE.Vector3(-0.04, -0.5, 0.45),
    new THREE.Vector3(0.04, -0.95, -0.18),
  ]);
  const baMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xbae6fd,
    emissiveIntensity: 0.48,
    roughness: 0.25,
    metalness: 0.35,
  });
  const giLumen = new THREE.Mesh(new THREE.TubeGeometry(baCurve, 32, 0.16, 12, false), baMat);
  ba.add(abd, giLumen);
  map.bariumGI = ba;

  return map;
}

export default {
  id: 'xrayRadiography',
  title: 'X-Ray Tube, Spectrum & Medical Radiography',
  shortTitle: 'X-Ray & Radiography',
  formulaPreview: 'λ_min = hc / eV,  I = I₀e⁻ᵘˣ',
  hasAudio: true,
  iconSvg: ICON_SVG,
  description:
    'Operate a cutaway Coolidge X-ray tube: adjust tube kV and filament mA to shift the minimum wavelength cutoff λ_min = hc/eV, trigger characteristic K_α/K_β spikes, and observe real-time bone & barium radiographic contrast.',
  cameraPreset: {
    pos3D: [1.0, 5.1, 13.0],
    target3D: [0.4, 2.1, 0],
    view2D: 'side',
    orthoHeight: 8.6,
    target2D: [0.4, 2.1, 0],
  },
  defaultParams: {
    tubeKv: 80,
    filamentMa: 10,
    targetMetal: 'W',
    phantomPart: 'armBone',
    boneThicknessCm: 3.0,
  },
  controls: [
    {
      type: 'range',
      key: 'tubeKv',
      label: 'Accelerating Voltage',
      min: 30,
      max: 140,
      step: 5,
      unit: 'kV',
      decimals: 0,
      hint: 'Sets max photon energy eV, cutoff λ_min = hc/eV, and beam penetration.',
    },
    {
      type: 'range',
      key: 'filamentMa',
      label: 'Filament Tube Current',
      min: 2,
      max: 20,
      step: 1,
      unit: 'mA',
      decimals: 0,
      hint: 'Scales electron rate & X-ray intensity without shifting λ_min.',
    },
    {
      type: 'segmented',
      key: 'targetMetal',
      label: 'Anode Target Metal',
      options: [
        { value: 'W', label: 'Tungsten (W)' },
        { value: 'Mo', label: 'Molybdenum (Mo)' },
      ],
      hint: 'W K-edge = 69.5 keV; Mo K-edge = 20.0 keV (mammography).',
    },
    {
      type: 'segmented',
      key: 'phantomPart',
      label: 'Medical Phantom',
      options: [
        { value: 'armBone', label: 'Arm & Bone' },
        { value: 'chest', label: 'Chest / Ribs' },
        { value: 'bariumGI', label: 'Barium GI' },
      ],
    },
    {
      type: 'range',
      key: 'boneThicknessCm',
      label: 'Bone / Contrast Thickness',
      min: 1.0,
      max: 6.0,
      step: 0.5,
      unit: 'cm',
      decimals: 1,
    },
  ],

  init(parentGroup, ui) {
    uiRef = ui;
    labelMap = new Map();

    root = new THREE.Group();
    parentGroup.add(root);

    // 1. Cutaway Coolidge X-Ray Tube on left
    root.add(buildXRayTube());

    // 2. Medical Phantom Stage at x = 1.65
    const stageBase = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.24, 24), makeAnodizedMat(0x1e293b));
    stageBase.position.set(1.65, 0.12, 0);
    const stagePost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.55, 14), makeMetalMat(0x64748b));
    stagePost.position.set(1.65, 0.52, 0);
    root.add(stageBase, stagePost);

    const phantomMount = new THREE.Group();
    phantomMount.position.set(1.65, 2.0, 0);
    root.add(phantomMount);

    phantomGroups = buildPhantoms();
    for (const grp of Object.values(phantomGroups)) {
      grp.visible = false;
      phantomMount.add(grp);
    }

    // 3. X-Ray Fan Beam Cone connecting tube exit (-1.3) to detector (+4.5)
    fanBeamMat = new THREE.MeshBasicMaterial({
      color: RAD_COLORS.XRAY,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const fanCone = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 1.38, 5.75, 24, 1, true), fanBeamMat);
    fanCone.rotation.z = Math.PI / 2;
    fanCone.position.set(1.55, 2.0, 0);
    root.add(fanCone);

    // 4. Digital Flat-Panel Detector at x = 4.65
    const detFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.25, 2.65), makeAnodizedMat(0x1e293b));
    detFrame.position.set(4.65, 2.0, 0);
    detFrame.castShadow = true;
    const detStand = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 1.8), makeAnodizedMat(0x0f172a));
    detStand.position.set(4.65, 0.11, 0);
    const detNeck = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.35, 0.6), makeMetalMat(0x475569));
    detNeck.position.set(4.65, 0.32, 0);

    detectorScreenMat = makeEmissiveMat(0x38bdf8, 0.45, 0.3);
    const detPhosphor = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.9), detectorScreenMat);
    detPhosphor.rotation.y = -Math.PI / 2;
    detPhosphor.position.set(4.5, 2.0, 0);
    root.add(detFrame, detStand, detNeck, detPhosphor);

    // HV Generator Readout Box
    meter = createDigitalMeter({ title: 'X-Ray HV Generator', accent: '#60a5fa', width: 2.4, height: 1.32 });
    meter.position.set(-4.7, LAB_CONSTANTS.TABLE_Y, 2.1);
    meter.rotation.y = 0.28;
    root.add(meter);

    // Electron beam particle pool inside Coolidge tube (-3.72 -> -2.48)
    electronPool = [];
    const eGeom = new THREE.SphereGeometry(0.045, 8, 8);
    const eMat = makeEmissiveMat(0x38bdf8, 1.5);
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(eGeom, eMat);
      m.userData = { phase: i / 16, yOff: ((i % 3) - 1) * 0.05 };
      root.add(m);
      electronPool.push(m);
    }

    // X-ray photon stream from anode (-1.35) through phantom (+1.65) to detector (+4.45)
    xrayPool = [];
    const xGeom = new THREE.BoxGeometry(0.32, 0.036, 0.036);
    const xMat = makeEmissiveMat(0x93c5fd, 1.4);
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(xGeom, xMat);
      m.userData = {
        phase: i / 24,
        angleY: ((i % 7) - 3) * 0.095,
        angleZ: ((Math.floor(i / 7) % 4) - 1.5) * 0.1,
        hitsDense: i % 3 === 0,
      };
      root.add(m);
      xrayPool.push(m);
    }
  },

  update(nextParams) {
    if (!root) return;
    params = { ...nextParams };

    const kv = clamp(Number(params.tubeKv) || 80, 30, 140);
    const ma = clamp(Number(params.filamentMa) || 10, 2, 20);
    const targetKey = params.targetMetal || 'W';
    const target = TARGETS[targetKey] || TARGETS.W;
    const part = params.phantomPart || 'armBone';
    const boneCm = clamp(Number(params.boneThicknessCm) || 3.0, 1.0, 6.0);

    const lambdaMinPm = HC_OVER_E_KV_PM / kv;
    const eMaxMeV = kv / 1000;
    const powerW = kv * ma; // kV * mA = Watts
    const hasChar = kv > target.ekKv;

    const { muSoft, muBone, muBarium } = calcAttenuation(kv);
    const transSoft = Math.exp(-muSoft * 6.5);
    const transBone = Math.exp(-muSoft * 3.5 - muBone * boneCm);
    const transBarium = Math.exp(-muSoft * 5.0 - muBarium * Math.max(1.2, boneCm * 0.55));
    const boneContrast = transSoft / Math.max(1e-4, transBone);

    // Update 3D apparatus visuals
    for (const [k, grp] of Object.entries(phantomGroups)) grp.visible = k === part;
    if (armBoneMesh) {
      const boneScale = 0.65 + (boneCm / 6.0) * 0.9;
      armBoneMesh.scale.set(boneScale, 1, boneScale);
    }

    filamentMat.emissiveIntensity = 0.7 + (ma / 20) * 1.9;
    anodeDiscMat.color.setHex(target.anodeColor);
    anodeDiscMat.emissiveIntensity = 0.12 + clamp(powerW / 2800, 0, 1) * 1.35;
    fanBeamMat.opacity = 0.08 + (ma / 20) * 0.14 + (kv / 140) * 0.08;
    detectorScreenMat.emissiveIntensity = 0.25 + clamp(transSoft * (ma / 12) * (kv / 90), 0, 1.1);

    meter.setReading(
      `${kv} kV · ${ma} mA`,
      `λ_min = ${lambdaMinPm.toFixed(1)} pm`,
      clamp(powerW / 2800, 0, 1)
    );

    setDynamicLabel(labelMap, root, 'tube', `Coolidge X-Ray Tube (${targetKey})`, new THREE.Vector3(-2.9, 3.85, 0), {
      fontSize: 22,
      color: '#93c5fd',
      scale: 0.0072,
    });
    setDynamicLabel(
      labelMap,
      root,
      'phantom',
      part === 'armBone' ? 'Forearm Bone Phantom' : part === 'chest' ? 'Thoracic Chest Phantom' : 'Barium (BaSO₄) GI Phantom',
      new THREE.Vector3(1.65, 3.8, 0),
      { fontSize: 21, color: '#fda4af', scale: 0.0072 }
    );
    setDynamicLabel(labelMap, root, 'det', 'Flat-Panel Detector', new THREE.Vector3(4.65, 3.9, 0), {
      fontSize: 21,
      color: '#38bdf8',
      scale: 0.0072,
    });

    // Continuous rotating-anode hum scaled to tube power
    uiRef?.audio?.setContinuous({
      kind: 'xray',
      intensity: clamp(0.18 + (powerW / 2800) * 0.62, 0.15, 0.8),
    });

    // Live PiP Medical Radiograph
    uiRef?.setImagePreview({
      title: 'Live Medical X-Ray Radiograph',
      badge: kv <= 65 ? 'High Contrast' : kv >= 110 ? 'High Penetration' : 'Diagnostic',
      badgeTone: kv <= 65 ? 'real' : kv >= 110 ? 'virtual' : 'infinity',
      caption:
        part === 'bariumGI'
          ? `BaSO₄ (Z=56) absorbs ${((1 - transBarium) * 100).toFixed(0)}% of X-rays — glowing white lumen!`
          : `Bone absorbs ${((1 - transBone) * 100).toFixed(0)}% vs soft tissue ${((1 - transSoft) * 100).toFixed(0)}% (contrast ${boneContrast.toFixed(1)}×).`,
      draw: drawRadiographPiP,
    });

    // Lab Graph: X-Ray Intensity Spectrum vs Wavelength (pm)
    const specPts = [];
    let peakY = 1;
    let peakX = lambdaMinPm * 1.5;
    const maxLam = 110;
    for (let i = 0; i <= 220; i++) {
      const lam = (i / 220) * maxLam;
      const y = computeSpectrumPoint(lam, kv, ma, targetKey);
      specPts.push({ x: lam, y });
      if (y > peakY) {
        peakY = y;
        peakX = lam;
      }
    }
    const yMax = Math.max(8, Math.ceil((peakY * 1.15) / 2) * 2);

    const guides = [
      {
        x: lambdaMinPm,
        label: `λ_min=${lambdaMinPm.toFixed(1)} pm`,
        color: 'rgba(250,204,21,0.9)',
        dash: [4, 3],
      },
    ];
    if (hasChar) {
      guides.push({
        x: target.kAlphaPm,
        label: `K_α (${target.kAlphaPm} pm)`,
        color: 'rgba(244,63,94,0.85)',
        dash: [2, 3],
      });
    }

    uiRef?.setGraph({
      title: `X-Ray Emission Spectrum (${target.name})`,
      subtitle: hasChar
        ? `K_α & K_β characteristic lines EXCITED (eV = ${kv} keV > E_K = ${target.ekKv} keV)`
        : `Bremsstrahlung only — raise kV above ${target.ekKv} kV to excite ${targetKey} K-lines`,
      xLabel: 'Wavelength λ (pm)',
      yLabel: 'Relative Intensity',
      xMin: 0,
      xMax: maxLam,
      yMin: 0,
      yMax,
      xTicks: 5,
      yTicks: 4,
      formatX: (v) => v.toFixed(0),
      formatY: (v) => v.toFixed(0),
      badgeText: `λ_min = ${lambdaMinPm.toFixed(1)} pm · Power = ${powerW} W`,
      guides,
      series: [{ points: specPts, color: '#60a5fa', width: 2.2, fill: 'rgba(96,165,250,0.16)' }],
      currentPoint: { x: peakX, y: peakY, color: '#facc15' },
    });

    uiRef?.setHUD({
      formulaLatex: `\\lambda_{\\min} = \\frac{hc}{eV} = ${lambdaMinPm.toFixed(1)}\\text{ pm}, \\quad I = I_0 e^{-\\mu x}`,
      metrics: [
        { label: 'Cutoff λ_min', value: `${lambdaMinPm.toFixed(1)} pm`, tone: 'amber' },
        { label: 'Max Photon E', value: uiRef.formatEnergy(eMaxMeV, 3), tone: 'accent' },
        { label: 'Char. K-Lines', value: hasChar ? `${targetKey} K_α/K_β ON` : `Below ${target.ekKv} kV`, tone: hasChar ? 'emerald' : '' },
        { label: 'Bone μ / Soft μ', value: `${muBone.toFixed(2)} / ${muSoft.toFixed(2)} cm⁻¹`, tone: 'accent' },
        { label: 'Bone Transmission', value: `${(transBone * 100).toFixed(1)} %`, tone: transBone < 0.2 ? 'emerald' : 'amber' },
        { label: 'Tube Power (VI)', value: `${powerW} W`, tone: powerW > 2000 ? 'rose' : '' },
      ],
      badge: hasChar
        ? { text: `${targetKey} Characteristic Peaks Active`, tone: 'good' }
        : { text: 'Continuous Bremsstrahlung Only', tone: 'info' },
      note:
        kv <= 60
          ? 'Low kV enhances photoelectric absorption (μ ∝ Z³/E³), giving crisp high bone-to-tissue contrast at lower penetration.'
          : kv >= 115
          ? 'High kV shifts λ_min shorter (more penetrating hard X-rays) — good for thick chest tissue, though bone contrast softens.'
          : 'Increasing mA boosts intensity across all wavelengths without shifting λ_min; only kV changes λ_min = hc / eV!',
    });
  },

  tick(elapsed, dt) {
    if (!root) return;
    const kv = clamp(Number(params.tubeKv) || 80, 30, 140);
    const ma = clamp(Number(params.filamentMa) || 10, 2, 20);
    const boneCm = clamp(Number(params.boneThicknessCm) || 3.0, 1.0, 6.0);
    const { muSoft, muBone } = calcAttenuation(kv);
    const transBone = Math.exp(-muSoft * 3.5 - muBone * boneCm);

    // Rotate tungsten/molybdenum anode target continuously
    if (anodeGroup) anodeGroup.rotation.y += dt * (4.5 + (kv / 140) * 4.5);

    // Animate accelerating electrons from cathode (-3.72) to anode (-2.48)
    const eSpeed = 1.6 + (kv / 140) * 2.2;
    const activeE = Math.max(4, Math.round((ma / 20) * electronPool.length));
    for (let i = 0; i < electronPool.length; i++) {
      const m = electronPool[i];
      m.visible = i < activeE;
      if (!m.visible) continue;
      const t = (elapsed * eSpeed + m.userData.phase) % 1;
      // Accelerating motion ~ t^2
      const x = lerp(-3.72, -2.52, t * t);
      m.position.set(x, 2.3 + m.userData.yOff * (1 - t * 0.5), 0);
    }

    // Animate X-ray photons fanning through phantom toward flat-panel detector
    const xSpeed = 1.45;
    for (let i = 0; i < xrayPool.length; i++) {
      const m = xrayPool[i];
      const t = (elapsed * xSpeed + m.userData.phase) % 1;
      const dist = t * 5.75;
      const x = -1.3 + dist;
      const absorbedInBone = m.userData.hitsDense && i / xrayPool.length > transBone * 1.15;
      if (absorbedInBone && x > 1.72) {
        m.visible = false;
      } else {
        m.visible = true;
        const y = 2.0 + m.userData.angleY * dist;
        const z = m.userData.angleZ * dist;
        m.position.set(x, y, z);
      }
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
    phantomGroups = {};
    electronPool = [];
    xrayPool = [];
    anodeGroup = null;
    armBoneMesh = null;
    meter = null;
    uiRef = null;
  },
};
