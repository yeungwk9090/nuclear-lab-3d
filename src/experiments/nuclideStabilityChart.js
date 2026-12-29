import * as THREE from 'three';
import {
  RAD_COLORS,
  clamp,
  makeAnodizedMat,
  makeMetalMat,
  makeEmissiveMat,
  createNucleusCluster,
  createArrow3D,
  createDashedLine,
  createDynamicLine,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const ELEMENTS = [
  '',
  'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne',
  'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca',
  'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn',
  'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr',
  'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn',
  'Sb', 'Te', 'I', 'Xe', 'Cs', 'Ba', 'La', 'Ce', 'Pr', 'Nd',
  'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb',
  'Lu', 'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg',
  'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn', 'Fr', 'Ra', 'Ac', 'Th',
  'Pa', 'U',
];

const PRESETS = {
  C14: { Z: 6, N: 8 },
  He4: { Z: 2, N: 2 },
  Fe56: { Z: 26, N: 30 },
  Na22: { Z: 11, N: 11 },
  U238: { Z: 92, N: 146 },
};

// Explicit well-known nuclides for classroom-accurate HKDSE/A-Level answers
const EXACT_STABLE = new Set([
  '1:0', '1:1', '2:1', '2:2', '3:3', '3:4', '4:5', '5:5', '5:6',
  '6:6', '6:7', '7:7', '7:8', '8:8', '8:9', '8:10', '9:10',
  '10:10', '10:11', '10:12', '11:12', '12:12', '26:30', '82:124', '82:125', '82:126',
]);
const EXACT_MODES = {
  '1:2': 'betaMinus',  // Tritium H-3
  '6:8': 'betaMinus',  // Carbon-14
  '11:11': 'betaPlus', // Sodium-22 (classic positron emitter)
  '15:15': 'betaPlus', // P-30
  '9:9': 'betaPlus',   // F-18 (PET isotope)
  '27:33': 'betaMinus', // Co-60
  '53:78': 'betaMinus', // I-131
  '92:146': 'alpha',   // U-238
  '92:143': 'alpha',   // U-235
  '90:142': 'alpha',   // Th-232
  '90:144': 'betaMinus', // Th-234
  '91:143': 'betaMinus', // Pa-234
};

function beltCenterN(Z) {
  if (Z <= 1) return 0.5;
  return Z + 0.0065 * Z * Z;
}

function classifyNuclide(Z, N) {
  const key = `${Z}:${N}`;
  if (EXACT_MODES[key]) return EXACT_MODES[key];
  if (EXACT_STABLE.has(key)) return 'stable';

  const nStab = beltCenterN(Z);
  if (Z > 82) {
    // Very neutron-rich heavy isotopes undergo β-, otherwise α decay
    if (N > nStab + 3.5) return 'betaMinus';
    if (N < nStab - 7.5 && Z > 1) return 'betaPlus';
    return 'alpha';
  }

  const halfWidth = 0.85 + 0.032 * Z;
  if (N > nStab + halfWidth) return 'betaMinus';
  if (N < nStab - halfWidth && Z > 1) return 'betaPlus';
  // Odd-odd light/medium nuclides above N-14 tend to be β unstable
  if (Z > 7 && Z % 2 === 1 && N % 2 === 1) {
    return N >= nStab ? 'betaMinus' : 'betaPlus';
  }
  return 'stable';
}

function getSymbol(Z) {
  return ELEMENTS[clamp(Math.round(Z), 1, 92)] || 'X';
}

function getDecayInfo(Z, N) {
  const mode = classifyNuclide(Z, N);
  const A = Z + N;
  const sym = getSymbol(Z);

  if (mode === 'alpha' && Z >= 3 && N >= 2) {
    const dZ = Z - 2;
    const dN = N - 2;
    const dA = dZ + dN;
    const dSym = getSymbol(dZ);
    return {
      mode,
      label: 'α Emitter (Heavy Nucleus)',
      badgeTone: 'alert',
      daughterZ: dZ,
      daughterN: dN,
      latex: `{}^{${A}}_{${Z}}\\text{${sym}} \\longrightarrow {}^{${dA}}_{${dZ}}\\text{${dSym}} + {}^{4}_{2}\\text{He}`,
      color: RAD_COLORS.ALPHA,
    };
  }
  if (mode === 'betaMinus' && N >= 1 && Z < 92) {
    const dZ = Z + 1;
    const dN = N - 1;
    const dSym = getSymbol(dZ);
    return {
      mode,
      label: 'β⁻ Emitter (Neutron-Rich)',
      badgeTone: 'info',
      daughterZ: dZ,
      daughterN: dN,
      latex: `{}^{${A}}_{${Z}}\\text{${sym}} \\longrightarrow {}^{${A}}_{${dZ}}\\text{${dSym}} + {}^{0}_{-1}e + \\bar{\\nu}_e`,
      color: RAD_COLORS.BETA_MINUS,
    };
  }
  if (mode === 'betaPlus' && Z > 1 && N < 146) {
    const dZ = Z - 1;
    const dN = N + 1;
    const dSym = getSymbol(dZ);
    return {
      mode,
      label: 'β⁺ Emitter (Proton-Rich)',
      badgeTone: 'warn',
      daughterZ: dZ,
      daughterN: dN,
      latex: `{}^{${A}}_{${Z}}\\text{${sym}} \\longrightarrow {}^{${A}}_{${dZ}}\\text{${dSym}} + {}^{0}_{+1}e + \\nu_e`,
      color: RAD_COLORS.BETA_PLUS,
    };
  }
  return {
    mode: 'gamma',
    label: 'Stable Belt (γ De-excitation Only)',
    badgeTone: 'good',
    daughterZ: Z,
    daughterN: N,
    latex: `{}^{${A}}_{${Z}}\\text{${sym}}^* \\longrightarrow {}^{${A}}_{${Z}}\\text{${sym}} + \\gamma \\quad (\\text{Stable})`,
    color: RAD_COLORS.GAMMA,
  };
}

// Coordinate transform for the right-side 3D N–Z Chart board
const BOARD_CX = 2.65;
const BOARD_CY = 2.55;
const BOARD_CZ = -0.35;
const BOARD_W = 6.2;
const BOARD_H = 4.65;

function znToBoardLocal(Z, N) {
  const x = -BOARD_W * 0.45 + (clamp(Z, 0, 94) / 94) * (BOARD_W * 0.9);
  const y = -BOARD_H * 0.44 + (clamp(N, 0, 150) / 150) * (BOARD_H * 0.88);
  return { x, y };
}

let state = null;

function buildNucleusStage() {
  const group = new THREE.Group();
  group.position.set(-4.05, 0, 0.25);

  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.95, 0.28, 36),
    makeAnodizedMat(0x1e293b, 0.4, 0.72)
  );
  ped.position.y = 0.14;
  ped.receiveShadow = true;
  group.add(ped);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.68, 0.04, 10, 48),
    makeEmissiveMat(0x38bdf8, 0.55)
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.29;
  group.add(ring);

  // Dynamic nucleus holder
  const nucleusHolder = new THREE.Group();
  nucleusHolder.position.set(0, 2.45, 0);
  group.add(nucleusHolder);

  // Short-range Strong Nuclear Force rings hugging nucleus
  const strongGroup = new THREE.Group();
  strongGroup.position.set(0, 2.45, 0);
  const strongMat = new THREE.MeshBasicMaterial({
    color: RAD_COLORS.SAFE,
    transparent: true,
    opacity: 0.45,
    toneMapped: false,
  });
  for (let i = 0; i < 3; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.024, 8, 40), strongMat);
    t.rotation.set(i * 1.05, i * 0.78, 0);
    strongGroup.add(t);
  }
  group.add(strongGroup);

  // Long-range Electrostatic Coulomb repulsion outward arrows
  const coulombArrows = [];
  const dirs = [
    new THREE.Vector3(1, 0.35, 0.2).normalize(),
    new THREE.Vector3(-1, 0.35, 0.2).normalize(),
    new THREE.Vector3(0.25, 1, 0.2).normalize(),
    new THREE.Vector3(-0.25, -1, 0.2).normalize(),
    new THREE.Vector3(0.65, -0.65, 0.4).normalize(),
    new THREE.Vector3(-0.65, -0.65, 0.4).normalize(),
  ];
  for (const d of dirs) {
    const arr = createArrow3D(RAD_COLORS.PROTON, 0.028, 0.085, 0.22);
    group.add(arr);
    coulombArrows.push({ arr, dir: d });
  }

  // Emitted decay particle visuals (reused without allocation!)
  const alphaEmitter = createNucleusCluster({ protons: 2, neutrons: 2, nucleonRadius: 0.11, seed: 7 });
  alphaEmitter.visible = false;
  group.add(alphaEmitter);

  const betaMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 14, 12),
    makeEmissiveMat(RAD_COLORS.BETA_MINUS, 1.4)
  );
  betaMesh.visible = false;
  group.add(betaMesh);

  const gammaWave = createDynamicLine(48, RAD_COLORS.GAMMA, 0.95);
  gammaWave.visible = false;
  group.add(gammaWave);

  return {
    group,
    nucleusHolder,
    strongGroup,
    coulombArrows,
    alphaEmitter,
    betaMesh,
    gammaWave,
    builtKey: '',
  };
}

function buildChartBoard() {
  const group = new THREE.Group();
  group.position.set(BOARD_CX, BOARD_CY, BOARD_CZ);
  group.rotation.y = -0.14;

  // Anodized stand & support frame
  const standBase = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.2, 1.35),
    makeAnodizedMat(0x162033)
  );
  standBase.position.set(0, -BOARD_CY + 0.1, 0);
  standBase.receiveShadow = true;
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 12), makeMetalMat(0x64748b));
  postL.position.set(-1.35, -BOARD_CY + 0.68, 0);
  const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 12), makeMetalMat(0x64748b));
  postR.position.set(1.35, -BOARD_CY + 0.68, 0);
  group.add(standBase, postL, postR);

  // Backplate
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(BOARD_W + 0.24, BOARD_H + 0.24, 0.18),
    makeAnodizedMat(0x0f172a, 0.5, 0.65)
  );
  frame.position.z = -0.1;
  frame.castShadow = true;
  group.add(frame);

  // Build raised 3D nuclide tiles via InstancedMesh across the stability valley
  const tiles = [];
  for (let z = 2; z <= 92; z += 2) {
    const center = beltCenterN(z);
    const nLo = Math.max(0, Math.round((center - 18) / 3) * 3);
    const nHi = Math.min(148, Math.round((center + 18) / 3) * 3);
    for (let n = nLo; n <= nHi; n += 3) {
      const mode = classifyNuclide(z, n);
      tiles.push({ z, n, mode });
    }
  }

  const tileGeom = new THREE.BoxGeometry(0.115, 0.085, 0.12);
  const tileMat = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.22 });
  const tileInst = new THREE.InstancedMesh(tileGeom, tileMat, tiles.length);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  tiles.forEach((t, idx) => {
    const pos = znToBoardLocal(t.z, t.n);
    const depthScale = t.mode === 'stable' ? 1.55 : 0.72;
    dummy.position.set(pos.x, pos.y, depthScale * 0.06);
    dummy.scale.set(1, 1, depthScale);
    dummy.updateMatrix();
    tileInst.setMatrixAt(idx, dummy.matrix);

    if (t.mode === 'stable') color.setHex(0x10b981);
    else if (t.mode === 'betaMinus') color.setHex(0x38bdf8);
    else if (t.mode === 'betaPlus') color.setHex(0x22d3ee);
    else color.setHex(0xf43f5e);
    tileInst.setColorAt(idx, color);
  });
  tileInst.instanceMatrix.needsUpdate = true;
  if (tileInst.instanceColor) tileInst.instanceColor.needsUpdate = true;
  group.add(tileInst);

  // N = Z dashed reference line
  const pNZ0 = znToBoardLocal(0, 0);
  const pNZ1 = znToBoardLocal(92, 92);
  const nzLine = createDashedLine(
    new THREE.Vector3(pNZ0.x, pNZ0.y, 0.16),
    new THREE.Vector3(pNZ1.x, pNZ1.y, 0.16),
    0xfef08a,
    0.15,
    0.11,
    0.85
  );
  group.add(nzLine);

  // Glowing pulsing beacon on selected (Z, N)
  const beaconGroup = new THREE.Group();
  const beaconCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 14),
    makeEmissiveMat(0xfacc15, 1.5, 0.15)
  );
  const beaconRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.025, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.9, toneMapped: false })
  );
  beaconGroup.add(beaconCore, beaconRing);
  beaconGroup.position.z = 0.24;
  group.add(beaconGroup);

  // Decay trajectory trail line on the 3D board
  const trailLine = createDynamicLine(32, 0xfacc15, 0.92);
  group.add(trailLine);

  return { group, beaconGroup, beaconRing, trailLine };
}

function updateNucleusAndBoard() {
  if (!state) return;
  const { params, stage, board, labels, root, ui, trail } = state;
  const Z = clamp(Math.round(params.protonsZ), 1, 92);
  const N = clamp(Math.round(params.neutronsN), 0, 146);
  const A = Z + N;
  const sym = getSymbol(Z);
  const decay = getDecayInfo(Z, N);

  // Rebuild 3D nucleus only when (Z, N) changes
  const nucKey = `${Z}:${N}`;
  if (stage.builtKey !== nucKey) {
    while (stage.nucleusHolder.children.length > 0) {
      const c = stage.nucleusHolder.children[0];
      stage.nucleusHolder.remove(c);
      disposeObject3D(c);
    }
    const nucRadius = A <= 6 ? 0.22 : A <= 24 ? 0.18 : A <= 70 ? 0.16 : 0.145;
    const cluster = createNucleusCluster({ protons: Z, neutrons: N, nucleonRadius: nucRadius, seed: Z * 3 + N });
    stage.nucleusHolder.add(cluster);
    stage.builtKey = nucKey;
  }

  // Scale strong-force rings and Coulomb arrows
  const visualR = clamp(0.42 + 0.19 * Math.cbrt(Math.min(64, A)), 0.55, 1.25);
  stage.strongGroup.scale.setScalar(visualR * 1.02);

  const coulombStrength = clamp((Z * Z) / (Math.max(1, Math.cbrt(A)) * 1200), 0.12, 1.0);
  const center = new THREE.Vector3(0, 2.45, 0);
  const pStart = new THREE.Vector3();
  const pEnd = new THREE.Vector3();
  for (const item of stage.coulombArrows) {
    pStart.copy(center).addScaledVector(item.dir, visualR * 1.06);
    pEnd.copy(center).addScaledVector(item.dir, visualR * 1.06 + 0.25 + coulombStrength * 0.75);
    item.arr.setEndpoints(pStart, pEnd, 0.35 + coulombStrength * 0.6, RAD_COLORS.PROTON);
  }

  // Position beacon on 3D N–Z chart
  const bPos = znToBoardLocal(Z, N);
  board.beaconGroup.position.set(bPos.x, bPos.y, 0.24);

  // Update 3D trail line
  const trailPts = trail.map((pt) => {
    const bp = znToBoardLocal(pt.Z, pt.N);
    return new THREE.Vector3(bp.x, bp.y, 0.2);
  });
  board.trailLine.setPoints(trailPts);

  // 3D Labels
  setDynamicLabel(
    labels,
    root,
    'nuclide',
    `${A}${sym}  (Z=${Z}, N=${N})`,
    new THREE.Vector3(-4.05, 4.35, 0.25),
    { color: '#f8fafc', fontSize: 26, scale: 0.009 }
  );
  setDynamicLabel(
    labels,
    root,
    'forces',
    Z > 20 ? 'Strong Force vs High Coulomb Repulsion' : 'Short-Range Strong Force Binds Nucleons',
    new THREE.Vector3(-4.05, 0.65, 1.4),
    { color: Z > 82 ? '#fda4af' : '#6ee7b7', fontSize: 21, scale: 0.0076 }
  );
  setDynamicLabel(
    labels,
    root,
    'chartTitle',
    '3D N–Z Chart of Nuclides',
    new THREE.Vector3(BOARD_CX, BOARD_CY + BOARD_H * 0.5 + 0.42, BOARD_CZ),
    { color: '#7dd3fc', fontSize: 25, scale: 0.0086 }
  );

  // HUD readout
  const ratio = Z > 0 ? N / Z : 0;
  ui.setHUD({
    formulaLatex: decay.latex,
    metrics: [
      { label: 'Nuclide', value: `${A}-${sym} (Z=${Z}, N=${N})`, tone: 'accent' },
      { label: 'Mass Number A', value: String(A), tone: '' },
      { label: 'N / Z Ratio', value: ratio.toFixed(2), tone: ratio > 1.5 ? 'amber' : 'emerald' },
      { label: 'Decay Mode', value: decay.mode === 'gamma' ? 'Stable (γ)' : decay.mode === 'alpha' ? 'α Decay' : decay.mode === 'betaMinus' ? 'β⁻ Decay' : 'β⁺ Decay', tone: decay.mode === 'gamma' ? 'emerald' : 'rose' },
    ],
    badge: { text: decay.label, tone: decay.badgeTone },
    note:
      Z > 82
        ? 'Above Z = 82 (Pb), long-range proton repulsion overcomes short-range strong force — α emission reduces both Z and N.'
        : decay.mode === 'betaMinus'
          ? 'Above stability belt (too many neutrons): a neutron converts to a proton + e⁻ + ν̄_e, shifting down-right toward stability.'
          : decay.mode === 'betaPlus'
            ? 'Below stability belt (too many protons): a proton converts to a neutron + e⁺ + ν_e, shifting up-left toward stability.'
            : 'Inside the Belt of Stability! Click "Trigger Decay" to emit a γ photon without changing Z or N.',
  });

  // Lab Graph: 2D Segrè N vs Z stability plot
  const nzLinePts = [
    { x: 0, y: 0 },
    { x: 92, y: 92 },
  ];
  const beltPts = [];
  const beltHi = [];
  const beltLo = [];
  for (let z = 1; z <= 82; z += 2) {
    const c = beltCenterN(z);
    const hw = 0.85 + 0.032 * z;
    beltPts.push({ x: z, y: c });
    beltHi.push({ x: z, y: c + hw });
    beltLo.push({ x: z, y: Math.max(0, c - hw) });
  }
  const trailGraphPts = trail.map((pt) => ({ x: pt.Z, y: pt.N }));

  ui.setGraph({
    title: 'N–Z Chart of Nuclides (Segrè Stability Plot)',
    subtitle: 'Stable nuclei bend above N = Z as extra neutrons dilute proton repulsion',
    xLabel: 'Proton Number Z',
    yLabel: 'Neutron Number N',
    xMin: 0,
    xMax: 96,
    yMin: 0,
    yMax: 152,
    xTicks: 6,
    yTicks: 5,
    formatX: (v) => String(Math.round(v)),
    formatY: (v) => String(Math.round(v)),
    series: [
      { points: nzLinePts, color: 'rgba(250, 204, 21, 0.55)', width: 1.4, dash: [5, 4] },
      { points: beltHi, color: 'rgba(52, 211, 153, 0.35)', width: 1.1 },
      { points: beltLo, color: 'rgba(52, 211, 153, 0.35)', width: 1.1 },
      { points: beltPts, color: '#10b981', width: 2.6 },
      ...(trailGraphPts.length >= 2
        ? [{ points: trailGraphPts, color: '#facc15', width: 2.0 }]
        : []),
    ],
    scatter: trailGraphPts.map((p, i) => ({
      x: p.x,
      y: p.y,
      color: i === trailGraphPts.length - 1 ? '#facc15' : '#fb7185',
      r: i === trailGraphPts.length - 1 ? 4.2 : 2.8,
    })),
    guides: [{ x: 82, color: 'rgba(244, 63, 94, 0.7)', label: 'Z = 82 (Pb limit)' }],
    currentPoint: { x: Z, y: N, color: '#facc15' },
    badgeText: `${A}${sym} · N/Z = ${ratio.toFixed(2)}`,
  });
}

export default {
  id: 'nuclideStabilityChart',
  title: 'Nuclear Stability, Isotopes & N–Z Chart',
  shortTitle: 'Nuclides & N–Z Chart',
  formulaPreview: 'ᴬ_Z X → ᴬ⁻⁴_{Z-2}Y + ⁴₂He',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20L20 20M4 20L4 4"/><path d="M5 19L18 6" stroke-dasharray="2.5 2.5" opacity="0.55"/><path d="M5 19C9 15 13 10 18 4.5" stroke-width="2.2"/><circle cx="13" cy="10" r="2.2" fill="currentColor"/></svg>`,
  description:
    'Assemble protons and neutrons in 3D alongside a raised N–Z Chart of Nuclides, inspect strong vs Coulomb forces, and trigger α, β⁻, β⁺, or γ transitions with balanced nuclear equations.',
  cameraPreset: {
    pos3D: [0.4, 7.2, 13.8],
    target3D: [0.2, 2.35, 0],
    view2D: 'side',
    orthoHeight: 9.2,
    target2D: [0.2, 2.35, 0],
  },
  defaultParams: {
    protonsZ: 6,
    neutronsN: 8,
    presetNuclide: 'C14',
  },
  controls: [
    {
      key: 'presetNuclide',
      label: 'Famous Nuclide Presets',
      type: 'segmented',
      options: [
        { value: 'C14', label: '¹⁴C' },
        { value: 'He4', label: '⁴He' },
        { value: 'Fe56', label: '⁵⁶Fe' },
        { value: 'Na22', label: '²²Na' },
        { value: 'U238', label: '²³⁸U' },
      ],
    },
    {
      key: 'protonsZ',
      label: 'Protons Z',
      type: 'range',
      min: 1,
      max: 92,
      step: 1,
    },
    {
      key: 'neutronsN',
      label: 'Neutrons N',
      type: 'range',
      min: 0,
      max: 146,
      step: 1,
    },
    {
      key: 'triggerDecay',
      label: 'Trigger Radioactive Decay',
      type: 'button',
      hint: 'Emits α, β⁻, β⁺, or γ from the 3D nucleus and steps (Z, N) to the daughter.',
    },
  ],

  init(parentGroup, ui) {
    const root = new THREE.Group();
    const stage = buildNucleusStage();
    const board = buildChartBoard();
    root.add(stage.group, board.group);
    parentGroup.add(root);

    state = {
      root,
      stage,
      board,
      ui,
      params: { ...this.defaultParams },
      lastPreset: this.defaultParams.presetNuclide,
      labels: new Map(),
      trail: [{ Z: 6, N: 8 }],
      emission: { active: false, mode: 'betaMinus', progress: 0 },
    };
  },

  update(nextParams) {
    if (!state) return;

    // If user clicked a new preset button, jump Z and N to that preset
    if (nextParams.presetNuclide !== state.lastPreset) {
      state.lastPreset = nextParams.presetNuclide;
      const preset = PRESETS[nextParams.presetNuclide];
      if (preset && (preset.Z !== nextParams.protonsZ || preset.N !== nextParams.neutronsN)) {
        state.trail = [{ Z: preset.Z, N: preset.N }];
        state.ui.setParams({ protonsZ: preset.Z, neutronsN: preset.N });
        return;
      }
    }

    const prevZ = state.params.protonsZ;
    const prevN = state.params.neutronsN;
    state.params = { ...nextParams };

    // Keep decay trail fresh if user jumped far via sliders
    if (Math.abs(nextParams.protonsZ - prevZ) > 3 || Math.abs(nextParams.neutronsN - prevN) > 4) {
      state.trail = [{ Z: nextParams.protonsZ, N: nextParams.neutronsN }];
    } else if (nextParams.protonsZ !== prevZ || nextParams.neutronsN !== prevN) {
      const last = state.trail[state.trail.length - 1];
      if (!last || last.Z !== nextParams.protonsZ || last.N !== nextParams.neutronsN) {
        state.trail.push({ Z: nextParams.protonsZ, N: nextParams.neutronsN });
        if (state.trail.length > 24) state.trail.shift();
      }
    }

    updateNucleusAndBoard();
  },

  onAction(actionKey) {
    if (!state || actionKey !== 'triggerDecay') return;
    const { params, ui, stage } = state;
    const decay = getDecayInfo(params.protonsZ, params.neutronsN);

    // Launch 3D emitted particle animation
    state.emission = { active: true, mode: decay.mode, progress: 0 };
    stage.alphaEmitter.visible = decay.mode === 'alpha';
    stage.betaMesh.visible = decay.mode === 'betaMinus' || decay.mode === 'betaPlus';
    if (stage.betaMesh.visible) {
      stage.betaMesh.material.color.setHex(decay.color);
      stage.betaMesh.material.emissive.setHex(decay.color);
    }
    stage.gammaWave.visible = decay.mode === 'gamma';

    ui.audio.playScintillation({
      pitch: decay.mode === 'alpha' ? 680 : decay.mode === 'gamma' ? 1680 : 1240,
      gain: 0.16,
    });

    if (decay.daughterZ !== params.protonsZ || decay.daughterN !== params.neutronsN) {
      ui.setParams({ protonsZ: decay.daughterZ, neutronsN: decay.daughterN });
    }
  },

  tick(elapsed, dt) {
    if (!state) return;
    const { stage, board, emission } = state;

    // Gentle living wobble of 3D nucleus + pulsing beacon
    stage.nucleusHolder.rotation.y = elapsed * 0.55;
    stage.nucleusHolder.rotation.x = Math.sin(elapsed * 0.42) * 0.25;
    stage.strongGroup.rotation.y = -elapsed * 0.85;
    stage.strongGroup.rotation.z = elapsed * 0.4;

    const pulse = 1 + 0.22 * Math.sin(elapsed * 4.2);
    board.beaconRing.scale.setScalar(pulse);

    // Emitted particle trajectory out of the nucleus
    if (emission.active) {
      emission.progress += dt * 1.15;
      const p = emission.progress;
      const origin = new THREE.Vector3(0, 2.45, 0);
      const dir = new THREE.Vector3(0.76, 0.52, 0.38).normalize();

      if (emission.mode === 'alpha') {
        stage.alphaEmitter.position.copy(origin).addScaledVector(dir, p * 3.4);
        stage.alphaEmitter.rotation.set(p * 6, p * 5, 0);
      } else if (emission.mode === 'betaMinus' || emission.mode === 'betaPlus') {
        // Fast curved path
        stage.betaMesh.position.set(
          origin.x + dir.x * p * 4.5,
          origin.y + dir.y * p * 4.5 + Math.sin(p * 9) * 0.12,
          origin.z + dir.z * p * 4.5
        );
      } else if (emission.mode === 'gamma') {
        const pts = [];
        const baseD = p * 2.2;
        for (let i = 0; i < 40; i++) {
          const s = (i / 39) * 1.8;
          const dist = baseD + s;
          const amp = 0.16 * Math.sin(s * 16 - elapsed * 18);
          pts.push(new THREE.Vector3(origin.x + dir.x * dist, origin.y + dir.y * dist + amp, origin.z + dir.z * dist));
        }
        stage.gammaWave.setPoints(pts);
      }

      if (p >= 1.15) {
        emission.active = false;
        stage.alphaEmitter.visible = false;
        stage.betaMesh.visible = false;
        stage.gammaWave.visible = false;
      }
    }
  },

  dispose() {
    if (state) {
      state.labels.clear();
      state.trail.length = 0;
      state = null;
    }
  },
};
