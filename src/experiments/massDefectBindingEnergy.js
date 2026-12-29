/**
 * Experiment: Mass Defect, Binding Energy & E = Δmc²
 *
 * 3D Apparatus: Precision golden-beam Nuclear Mass Balance comparing the assembled
 * nucleus on the left pan against its exact separated constituent nucleons (Z protons
 * + N neutrons) on the right pan. Because binding releases energy E = Δmc², the bound
 * nucleus is measurably lighter and the beam tilts down toward the separated nucleons.
 */
import * as THREE from 'three';
import {
  LAB_CONSTANTS,
  PHYS,
  RAD_COLORS,
  bindingEnergyPerNucleon,
  clamp,
  lerp,
  makeAnodizedMat,
  makeBrassMat,
  makeGoldMat,
  makeMetalMat,
  makeGlassMat,
  makeEmissiveMat,
  createDigitalMeter,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const NUCLIDES = {
  H2: {
    key: 'H2',
    symbol: '²H',
    name: 'Deuteron (²₁H)',
    Z: 1,
    N: 1,
    A: 2,
    nuclearMassU: 2.01355321,
    visualTotal: 2,
    note: 'Weakly bound light nucleus (BE/A = 1.11 MeV) — huge energy gain via fusion!',
  },
  He4: {
    key: 'He4',
    symbol: '⁴He',
    name: 'Alpha Particle (⁴₂He)',
    Z: 2,
    N: 2,
    A: 4,
    nuclearMassU: 4.00150618,
    visualTotal: 4,
    note: 'Doubly magic shell closure produces an extraordinary stability jump (7.07 MeV/nucleon).',
  },
  C12: {
    key: 'C12',
    symbol: '¹²C',
    name: 'Carbon-12 (¹²₆C)',
    Z: 6,
    N: 6,
    A: 12,
    nuclearMassU: 11.9967085,
    visualTotal: 12,
    note: 'Atomic mass reference standard (12 u exact for neutral atom); BE/A = 7.68 MeV.',
  },
  O16: {
    key: 'O16',
    symbol: '¹⁶O',
    name: 'Oxygen-16 (¹⁶₈O)',
    Z: 8,
    N: 8,
    A: 16,
    nuclearMassU: 15.990526,
    visualTotal: 16,
    note: 'Another doubly magic light nucleus (Z = 8, N = 8) sitting near 8.0 MeV/nucleon.',
  },
  Fe56: {
    key: 'Fe56',
    symbol: '⁵⁶Fe',
    name: 'Iron-56 (⁵⁶₂₆Fe)',
    Z: 26,
    N: 30,
    A: 56,
    nuclearMassU: 55.920673,
    visualTotal: 56,
    note: 'Peak of the binding energy per nucleon curve (8.79 MeV/nucleon) — maximal nuclear stability!',
  },
  U235: {
    key: 'U235',
    symbol: '²³⁵U',
    name: 'Uranium-235 (²³⁵₉₂U)',
    Z: 92,
    N: 143,
    A: 235,
    nuclearMassU: 234.99345,
    visualTotal: 58,
    note: 'Lower BE/A (7.59 MeV) due to strong Coulomb repulsion among 92 protons — releases energy on fission!',
  },
};

const NUCLIDE_ORDER = ['H2', 'He4', 'C12', 'O16', 'Fe56', 'U235'];

function computeNuclidePhysics(key) {
  const n = NUCLIDES[key] || NUCLIDES.He4;
  const constituentsU = n.Z * PHYS.M_P_U + n.N * PHYS.M_N_U;
  const massDefectU = Math.max(0, constituentsU - n.nuclearMassU);
  const bindingMeV = massDefectU * PHYS.AMU_MEV;
  const bePerNucleon = bindingMeV / n.A;
  const fracLossPct = (massDefectU / constituentsU) * 100;
  return {
    ...n,
    constituentsU,
    massDefectU,
    bindingMeV,
    bePerNucleon,
    fracLossPct,
  };
}

// Precompute smooth BE/A curve points once
const CURVE_POINTS = (() => {
  const pts = [];
  const anchors = [2, 3, 4, 6, 7, 9, 12, 14, 16, 20, 24, 28, 32, 40, 48, 56, 62, 70, 84, 100, 120, 140, 160, 180, 200, 220, 235, 240];
  for (const a of anchors) {
    pts.push({ x: a, y: bindingEnergyPerNucleon(a) });
  }
  return pts;
})();

const BEAM_HALF = 3.25;
const FULCRUM_Y = 4.15;
const HANGER_LEN = 2.05;
const MAX_GAMMA_RINGS = 6;

const state = {
  root: null,
  ui: null,
  params: null,
  labels: new Map(),

  beamPivot: null,
  pointerNeedle: null,
  leftPanGroup: null,
  rightPanGroup: null,
  leftNucleonGroup: null,
  rightNucleonGroup: null,
  leftNucleonItems: [],
  energyHalo: null,
  gammaRings: [],
  meter: null,

  sharedProtonMat: null,
  sharedNeutronMat: null,
  sharedSphereGeom: null,

  activeNuclideKey: '',
  currentTilt: 0,
  targetTilt: 0,
  prevAssemblyFrac: 1.0,
  gammaBurstBoost: 0,
};

function buildNucleonsForNuclide(info) {
  // Dispose previous nucleon clusters cleanly
  if (state.leftNucleonGroup) {
    state.leftPanGroup.remove(state.leftNucleonGroup);
    // Keep shared geometry/materials alive by clearing only container references
    state.leftNucleonGroup = null;
  }
  if (state.rightNucleonGroup) {
    state.rightPanGroup.remove(state.rightNucleonGroup);
    state.rightNucleonGroup = null;
  }
  state.leftNucleonItems = [];

  const leftGrp = new THREE.Group();
  const rightGrp = new THREE.Group();

  const total = info.visualTotal;
  const pTarget = Math.max(1, Math.round((info.Z / info.A) * total));
  const nucleonScale = total <= 4 ? 1.45 : total <= 16 ? 1.05 : 0.72;
  const effRadius = 0.14 * nucleonScale;
  const golden = Math.PI * (3 - Math.sqrt(5));

  // Layout grid dimensions for separated nucleons on pan
  const cols = Math.ceil(Math.sqrt(total * 1.25));
  const rows = Math.ceil(total / cols);
  const layers = total > 24 ? 2 : 1;
  const perLayer = Math.ceil(total / layers);
  const lCols = Math.ceil(Math.sqrt(perLayer * 1.2));
  const lRows = Math.ceil(perLayer / lCols);
  const sepSpacing = effRadius * 2.55;

  let pCount = 0;
  let nCount = 0;

  for (let i = 0; i < total; i++) {
    let isProton;
    if (pCount >= pTarget) isProton = false;
    else if (nCount >= total - pTarget) isProton = true;
    else isProton = i % 2 === 0;
    if (isProton) pCount++;
    else nCount++;

    const mat = isProton ? state.sharedProtonMat : state.sharedNeutronMat;

    // 1. Bound spherical coordinates on left pan
    let bx = 0;
    let by = 0;
    let bz = 0;
    if (total === 2) {
      bx = (i === 0 ? -1 : 1) * effRadius * 0.92;
    } else if (total > 1) {
      const rFrac = Math.cbrt((i + 0.5) / total);
      const r = effRadius * 1.15 * Math.cbrt(total) * rFrac;
      const yy = 1 - (2 * (i + 0.5)) / total;
      const radAtY = Math.sqrt(Math.max(0, 1 - yy * yy));
      const theta = golden * (i + 3.7);
      bx = Math.cos(theta) * radAtY * r;
      by = yy * r;
      bz = Math.sin(theta) * radAtY * r;
    }
    const clusterCenterY = Math.max(0.45, effRadius * 1.25 * Math.cbrt(total) + 0.22);
    const boundPos = new THREE.Vector3(bx, clusterCenterY + by, bz);

    // 2. Separated tray coordinates (used on right pan AND left pan when assemblyFrac = 0)
    const layerIdx = Math.floor(i / perLayer);
    const inLayer = i % perLayer;
    const col = inLayer % lCols;
    const row = Math.floor(inLayer / lCols);
    const sx = (col - (lCols - 1) / 2) * sepSpacing;
    const sz = (row - (lRows - 1) / 2) * sepSpacing;
    const sy = 0.16 + effRadius + layerIdx * (effRadius * 2.35);
    const separatedPos = new THREE.Vector3(sx, sy, sz);

    const leftMesh = new THREE.Mesh(state.sharedSphereGeom, mat);
    leftMesh.scale.setScalar(nucleonScale);
    leftMesh.castShadow = true;
    leftMesh.position.copy(boundPos);
    leftGrp.add(leftMesh);
    state.leftNucleonItems.push({
      mesh: leftMesh,
      boundPos,
      separatedPos,
      phase: i * 0.43,
    });

    const rightMesh = new THREE.Mesh(state.sharedSphereGeom, mat);
    rightMesh.scale.setScalar(nucleonScale);
    rightMesh.castShadow = true;
    rightMesh.position.copy(separatedPos);
    rightGrp.add(rightMesh);
  }

  state.leftPanGroup.add(leftGrp);
  state.rightPanGroup.add(rightGrp);
  state.leftNucleonGroup = leftGrp;
  state.rightNucleonGroup = rightGrp;
  state.activeNuclideKey = info.key;
}

function positionPansForTilt(tiltRad) {
  if (!state.beamPivot || !state.leftPanGroup || !state.rightPanGroup) return;
  // Positive tiltRad means right side goes DOWN (heavier separated nucleons), left side goes UP (lighter bound nucleus)
  state.beamPivot.rotation.z = -tiltRad;
  if (state.pointerNeedle) {
    state.pointerNeedle.rotation.z = -tiltRad;
  }

  const dx = Math.cos(tiltRad) * BEAM_HALF;
  const dy = Math.sin(tiltRad) * BEAM_HALF;

  state.leftPanGroup.position.set(-dx, FULCRUM_Y + dy - HANGER_LEN, 0);
  state.rightPanGroup.position.set(dx, FULCRUM_Y - dy - HANGER_LEN, 0);
}

function updateGraphAndHUD(info, p) {
  const { ui } = state;
  if (!ui) return;

  const frac = clamp(p.assemblyFrac, 0, 1);
  const effDefectU = info.massDefectU * frac;
  const effBindingMeV = info.bindingMeV * frac;
  const effLeftMassU = info.constituentsU - effDefectU;

  const badgeText =
    frac < 0.05
      ? 'Separated Nucleons (Δm = 0)'
      : info.key === 'Fe56'
        ? 'Peak Stability (⁵⁶Fe)'
        : info.A < 56
          ? 'Fusion Energy Gain Region'
          : 'Fission Energy Gain Region';
  const badgeTone = frac < 0.05 ? 'info' : info.key === 'Fe56' ? 'good' : 'warn';

  ui.setHUD({
    formulaLatex: 'E = \\Delta m c^2, \\quad \\Delta m = Zm_p + Nm_n - M_{\\text{nuc}}',
    formulaText: 'E = Δmc², Δm = Zm_p + Nm_n − M_nuc',
    badge: { text: badgeText, tone: badgeTone },
    metrics: [
      { label: 'Separated (Zp+Nn)', value: ui.formatMass(info.constituentsU, 4) },
      { label: 'Left Pan Mass', value: ui.formatMass(effLeftMassU, 4), tone: 'accent' },
      { label: 'Mass Defect Δm', value: ui.formatMass(effDefectU, 4), tone: 'amber' },
      { label: 'Binding Energy BE', value: ui.formatEnergy(effBindingMeV, 2), tone: 'emerald' },
      { label: 'BE / A', value: `${ui.formatEnergy(info.bePerNucleon * frac, 2)}/u`, tone: 'rose' },
    ],
    note:
      frac < 0.99
        ? `Assembly at ${Math.round(frac * 100)}%: releasing ${ui.formatEnergy(effBindingMeV, 2)} of γ binding energy makes the nucleus lighter!`
        : info.note,
  });

  if (state.meter) {
    state.meter.setReading(
      ui.formatEnergy(effBindingMeV, 2),
      `Δm = ${ui.formatMass(effDefectU, 4)}`,
      clamp((info.bePerNucleon * frac) / 9.0, 0, 1)
    );
  }

  // Scatter markers for the 6 featured nuclides
  const scatter = NUCLIDE_ORDER.map((k) => {
    const d = computeNuclidePhysics(k);
    return {
      x: d.A,
      y: d.bePerNucleon,
      r: k === info.key ? 5.2 : 3.4,
      color: k === 'Fe56' ? '#34d399' : k === info.key ? '#facc15' : '#7dd3fc',
    };
  });

  const rows = NUCLIDE_ORDER.map((k) => {
    const d = computeNuclidePhysics(k);
    const active = k === info.key;
    return [
      { text: d.symbol, tone: active ? 'amber' : '' },
      `${d.Z}p + ${d.N}n`,
      ui.formatMass(d.massDefectU, 4),
      ui.formatEnergy(d.bindingMeV, 2),
      { text: `${ui.formatEnergy(d.bePerNucleon, 2)}/u`, tone: k === 'Fe56' ? 'emerald' : active ? 'accent' : '' },
    ];
  });

  ui.setGraph({
    title: 'Binding Energy per Nucleon (BE / A)',
    subtitle: 'Fusion raises BE/A (left of ⁵⁶Fe); Fission raises BE/A (right of ⁵⁶Fe)',
    xLabel: 'Mass Number A',
    yLabel: 'BE / A (MeV)',
    xMin: 0,
    xMax: 245,
    yMin: 0,
    yMax: 9.6,
    xTicks: 6,
    yTicks: 5,
    formatX: (v) => `${Math.round(v)}`,
    formatY: (v) => v.toFixed(1),
    badgeText: `${info.symbol}: BE/A = ${info.bePerNucleon.toFixed(2)} MeV (${info.fracLossPct.toFixed(2)}% mass loss)`,
    guides: [
      { x: 56, color: '#34d399', dash: [5, 3], label: '⁵⁶Fe Peak (8.79 MeV)' },
      { x: 18, color: 'rgba(56,189,248,0.45)', dash: [2, 4], label: '← Fusion Gain' },
      { x: 165, color: 'rgba(251,146,60,0.45)', dash: [2, 4], label: 'Fission Gain →' },
    ],
    series: [
      {
        color: '#38bdf8',
        width: 2.2,
        fill: 'rgba(56, 189, 248, 0.12)',
        points: CURVE_POINTS,
      },
    ],
    scatter,
    currentPoint: {
      x: info.A,
      y: info.bePerNucleon * frac,
      color: '#facc15',
    },
    table: {
      title: 'Benchmark Nuclides (Mass Defect & Binding Energy)',
      headers: ['Nuclide', 'Z, N', 'Δm', 'Total BE', 'BE / A'],
      rows,
    },
  });
}

function buildPanAssembly(accentHex) {
  const panGroup = new THREE.Group();

  // Pan plate
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.58, 1.42, 0.14, 32),
    makeBrassMat(0xdcb45c)
  );
  plate.position.y = 0.07;
  plate.castShadow = true;
  plate.receiveShadow = true;
  panGroup.add(plate);

  // Luminous glass dish insert
  const dish = new THREE.Mesh(
    new THREE.CylinderGeometry(1.44, 1.44, 0.04, 32),
    makeGlassMat({ color: accentHex, opacity: 0.34, transmission: 0.55 })
  );
  dish.position.y = 0.15;
  panGroup.add(dish);

  // 3 suspension chains from pan rim to top hook (y = HANGER_LEN)
  const chainMat = makeGoldMat(0xeabf54);
  const topHook = new THREE.Vector3(0, HANGER_LEN, 0);
  for (let i = 0; i < 3; i++) {
    const ang = (i * 2 * Math.PI) / 3 + Math.PI / 6;
    const rimPt = new THREE.Vector3(Math.cos(ang) * 1.42, 0.14, Math.sin(ang) * 1.42);
    const dir = new THREE.Vector3().subVectors(topHook, rimPt);
    const len = dir.length();
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 8), chainMat);
    rod.position.copy(rimPt).addScaledVector(dir, 0.5);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    panGroup.add(rod);
  }

  // Top stirrup ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 20), chainMat);
  ring.position.set(0, HANGER_LEN, 0);
  panGroup.add(ring);

  return panGroup;
}

export default {
  id: 'massDefectBindingEnergy',
  title: 'Mass Defect, Binding Energy & E = Δmc²',
  shortTitle: 'Mass Defect & Binding E',
  formulaPreview: 'E = Δmc²,  BE / A',
  hasAudio: false,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="3" x2="12" y2="20"/><line x1="6" y1="20" x2="18" y2="20"/><line x1="4" y1="8" x2="20" y2="6"/><path d="M4 8l-2 6h4l-2-6z"/><path d="M20 6l-2 6h4l-2-6z"/></svg>`,
  description:
    'Weigh an assembled atomic nucleus against its separated protons and neutrons on a precision nuclear balance to observe mass defect Δm and explore the binding energy per nucleon (BE/A) curve.',
  cameraPreset: {
    pos3D: [0.5, 5.2, 13.8],
    target3D: [0, 2.35, 0],
    view2D: 'side',
    orthoHeight: 8.4,
    target2D: [0, 2.35, 0],
  },
  defaultParams: {
    nuclide: 'He4',
    assemblyFrac: 1.0,
    showBeamTilt: true,
  },
  controls: [
    {
      key: 'nuclide',
      type: 'segmented',
      label: 'Target Nuclide',
      options: [
        { value: 'H2', label: '²H' },
        { value: 'He4', label: '⁴He' },
        { value: 'C12', label: '¹²C' },
        { value: 'O16', label: '¹⁶O' },
        { value: 'Fe56', label: '⁵⁶Fe' },
        { value: 'U235', label: '²³⁵U' },
      ],
      hint: 'Compare light (²H, ⁴He), peak-stability (⁵⁶Fe), and heavy fissile (²³⁵U) nuclei.',
    },
    {
      key: 'assemblyFrac',
      type: 'range',
      label: 'Nucleon Assembly Fraction',
      min: 0,
      max: 1,
      step: 0.05,
      decimals: 2,
      hint: 'Slide 0 → 1 to bind nucleons together, emit γ binding energy, and lighten the left pan.',
    },
    {
      key: 'showBeamTilt',
      type: 'toggle',
      label: 'Show Mass-Defect Beam Tilt',
      hint: 'Visually exaggerates the real 0.1–0.9% mass defect so the heavier separated pan drops.',
    },
  ],

  init(parentGroup, ui) {
    state.ui = ui;
    state.labels = new Map();
    state.activeNuclideKey = '';
    state.currentTilt = 0;
    state.targetTilt = 0;
    state.prevAssemblyFrac = 1.0;
    state.gammaBurstBoost = 0;

    const root = new THREE.Group();
    root.position.y = LAB_CONSTANTS.TABLE_Y;
    state.root = root;

    // Shared nucleon geometry & materials (reused across nuclide switches)
    state.sharedSphereGeom = new THREE.SphereGeometry(0.14, 16, 14);
    state.sharedProtonMat = new THREE.MeshStandardMaterial({
      color: RAD_COLORS.PROTON,
      emissive: 0x9f1239,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.18,
    });
    state.sharedNeutronMat = new THREE.MeshStandardMaterial({
      color: RAD_COLORS.NEUTRON,
      emissive: 0x1e293b,
      emissiveIntensity: 0.22,
      roughness: 0.32,
      metalness: 0.34,
    });

    // ─── Precision Balance Base & Column ─────────────────────────────
    const basePlinth = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.34, 2.3),
      makeAnodizedMat(0x131d31, 0.4, 0.72)
    );
    basePlinth.position.y = 0.17;
    basePlinth.castShadow = true;
    basePlinth.receiveShadow = true;
    root.add(basePlinth);

    const brassTrim = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 0.08, 2.4),
      makeBrassMat()
    );
    brassTrim.position.y = 0.36;
    root.add(brassTrim);

    const column = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.32, FULCRUM_Y - 0.38, 24),
      makeBrassMat(0xd4a950)
    );
    column.position.y = 0.38 + (FULCRUM_Y - 0.38) / 2;
    column.castShadow = true;
    root.add(column);

    // Fulcrum knife-edge jewel housing
    const fulcrumCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.26, 0.32, 20),
      makeGoldMat()
    );
    fulcrumCap.position.y = FULCRUM_Y - 0.12;
    root.add(fulcrumCap);

    // Calibrated zero-scale arc near base of column
    const scaleArc = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.045, 10, 28, Math.PI * 0.42),
      makeBrassMat(0xe5c16c)
    );
    scaleArc.position.set(0, 1.55, 0.24);
    scaleArc.rotation.z = Math.PI * 1.29;
    root.add(scaleArc);

    const zeroTick = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.22, 0.05),
      makeEmissiveMat(0x34d399, 0.9)
    );
    zeroTick.position.set(0, 0.56, 0.28);
    root.add(zeroTick);

    // ─── Pivoting Golden Balance Beam ────────────────────────────────
    const beamPivot = new THREE.Group();
    beamPivot.position.set(0, FULCRUM_Y, 0);
    state.beamPivot = beamPivot;

    const mainBeam = new THREE.Mesh(
      new THREE.BoxGeometry(BEAM_HALF * 2 + 0.36, 0.2, 0.24),
      makeGoldMat(0xf5c84c)
    );
    mainBeam.castShadow = true;
    beamPivot.add(mainBeam);

    // Tapered ornamental truss struts on top of beam
    const crest = new THREE.Mesh(
      new THREE.ConeGeometry(0.36, 0.48, 4),
      makeGoldMat(0xfcd34d)
    );
    crest.rotation.y = Math.PI / 4;
    crest.position.y = 0.32;
    beamPivot.add(crest);

    for (const sx of [-1, 1]) {
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.34, 16),
        makeBrassMat()
      );
      cap.rotation.x = Math.PI / 2;
      cap.position.set(sx * BEAM_HALF, 0, 0);
      beamPivot.add(cap);
    }
    root.add(beamPivot);

    // Vertical brass pointer needle hanging from fulcrum
    const pointerGroup = new THREE.Group();
    pointerGroup.position.set(0, FULCRUM_Y, 0.26);
    const needle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.012, 3.35, 10),
      makeEmissiveMat(0xfacc15, 0.5)
    );
    needle.position.y = -1.68;
    pointerGroup.add(needle);
    state.pointerNeedle = pointerGroup;
    root.add(pointerGroup);

    // ─── Left (Bound Nucleus) & Right (Separated Nucleons) Pans ──────
    state.leftPanGroup = buildPanAssembly(0xfacc15);
    state.rightPanGroup = buildPanAssembly(0x38bdf8);
    root.add(state.leftPanGroup, state.rightPanGroup);

    // Translucent binding-energy glow halo around left nucleus
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const energyHalo = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 18), haloMat);
    energyHalo.position.set(0, 0.72, 0);
    state.leftPanGroup.add(energyHalo);
    state.energyHalo = energyHalo;

    // Pre-allocated expanding γ-ray binding energy wave rings on left pan
    state.gammaRings = [];
    const ringGeom = new THREE.TorusGeometry(1.0, 0.032, 10, 36);
    for (let i = 0; i < MAX_GAMMA_RINGS; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xfacc15 : 0xfde047,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const ringMesh = new THREE.Mesh(ringGeom, rMat);
      ringMesh.position.set(0, 0.78, 0);
      ringMesh.rotation.x = Math.PI / 2 + (i % 3 - 1) * 0.35;
      ringMesh.rotation.y = (i * Math.PI) / MAX_GAMMA_RINGS;
      state.leftPanGroup.add(ringMesh);
      state.gammaRings.push({ mesh: ringMesh, mat: rMat, phase: i / MAX_GAMMA_RINGS });
    }

    // ─── Bench Digital Mass-Energy Readout ───────────────────────────
    const meter = createDigitalMeter({
      title: 'Mass-Energy Readout',
      accent: '#facc15',
      width: 2.6,
      height: 1.42,
      depth: 0.72,
    });
    meter.position.set(5.8, 0, 1.35);
    meter.rotation.y = -0.32;
    root.add(meter);
    state.meter = meter;

    parentGroup.add(root);
    positionPansForTilt(0);
  },

  update(nextParams) {
    state.params = { ...nextParams };
    const info = computeNuclidePhysics(state.params.nuclide);

    if (state.activeNuclideKey !== info.key) {
      buildNucleonsForNuclide(info);
    }

    // Boost gamma emission glow when sliding assemblyFrac upward
    if (state.params.assemblyFrac > state.prevAssemblyFrac + 0.01) {
      state.gammaBurstBoost = 1.0;
    }
    state.prevAssemblyFrac = state.params.assemblyFrac;

    // Target beam tilt: proportional to assemblyFrac & BE/A (heavier right pan goes down)
    const normalizedTilt = clamp(info.bePerNucleon / 9.2, 0.14, 1.0);
    state.targetTilt = state.params.showBeamTilt
      ? 0.21 * state.params.assemblyFrac * normalizedTilt
      : 0;

    // Update 3D floating labels
    const leftTitle =
      state.params.assemblyFrac >= 0.95
        ? `Bound ${info.symbol} (Lighter by Δm)`
        : state.params.assemblyFrac <= 0.05
          ? `Separated ${info.Z}p + ${info.N}n`
          : `Binding ${info.symbol} (${Math.round(state.params.assemblyFrac * 100)}%)`;

    setDynamicLabel(
      state.labels,
      state.leftPanGroup,
      'leftPan',
      leftTitle,
      new THREE.Vector3(0, 2.38, 0),
      { color: '#fde047', borderColor: 'rgba(250, 204, 21, 0.55)', fontSize: 26 }
    );
    setDynamicLabel(
      state.labels,
      state.rightPanGroup,
      'rightPan',
      `${info.Z} Protons + ${info.N} Neutrons (Heavier)`,
      new THREE.Vector3(0, 2.38, 0),
      { color: '#7dd3fc', borderColor: 'rgba(56, 189, 248, 0.55)', fontSize: 26 }
    );
    setDynamicLabel(
      state.labels,
      state.root,
      'gammaTag',
      `E = Δmc² = ${state.ui.formatEnergy(info.bindingMeV * state.params.assemblyFrac, 2)}`,
      new THREE.Vector3(0, FULCRUM_Y + 1.15, 0),
      { color: '#facc15', borderColor: 'rgba(250, 204, 21, 0.55)', fontSize: 25 }
    );

    updateGraphAndHUD(info, state.params);
  },

  tick(elapsed, dt) {
    if (!state.params) return;
    const frac = clamp(state.params.assemblyFrac, 0, 1);
    const smoothFrac = frac * frac * (3 - 2 * frac);

    // Smooth damped balance beam swing
    const damp = 1 - Math.exp(-dt * 6.0);
    const microOsc = state.params.showBeamTilt ? Math.sin(elapsed * 2.1) * 0.008 * frac : 0;
    state.currentTilt = lerp(state.currentTilt, state.targetTilt + microOsc, damp);
    positionPansForTilt(state.currentTilt);

    // Smoothly interpolate left-pan nucleons between separated tray & bound nucleus
    const info = NUCLIDES[state.activeNuclideKey] || NUCLIDES.He4;
    for (let i = 0; i < state.leftNucleonItems.length; i++) {
      const item = state.leftNucleonItems[i];
      const jitterAmp = 0.025 * smoothFrac;
      const jx = Math.sin(elapsed * 3.8 + item.phase) * jitterAmp;
      const jy = Math.cos(elapsed * 4.2 + item.phase * 1.3) * jitterAmp;
      const jz = Math.sin(elapsed * 3.1 + item.phase * 1.7) * jitterAmp;

      item.mesh.position.set(
        lerp(item.separatedPos.x, item.boundPos.x, smoothFrac) + jx,
        lerp(item.separatedPos.y, item.boundPos.y, smoothFrac) + jy,
        lerp(item.separatedPos.z, item.boundPos.z, smoothFrac) + jz
      );
    }

    // Gentle rotation of bound nucleus when assembled
    if (state.leftNucleonGroup) {
      state.leftNucleonGroup.rotation.y = smoothFrac > 0.75 ? elapsed * 0.45 : lerp(state.leftNucleonGroup.rotation.y, 0, damp);
    }

    // Decay burst boost & animate glowing γ-ray binding energy waves
    state.gammaBurstBoost = Math.max(0, state.gammaBurstBoost - dt * 0.85);
    const emissionStrength = smoothFrac * (0.45 + 0.55 * state.gammaBurstBoost);

    if (state.energyHalo) {
      const baseR = info.visualTotal <= 4 ? 0.65 : info.visualTotal <= 16 ? 0.85 : 1.15;
      const pulse = 1 + 0.08 * Math.sin(elapsed * 4.5);
      state.energyHalo.scale.setScalar(baseR * pulse * Math.max(0.01, smoothFrac));
      state.energyHalo.material.opacity = 0.24 * emissionStrength;
      state.energyHalo.visible = smoothFrac > 0.05;
    }

    for (let i = 0; i < state.gammaRings.length; i++) {
      const gr = state.gammaRings[i];
      const cyc = (elapsed * (0.55 + 0.45 * state.gammaBurstBoost) + gr.phase) % 1;
      const radius = 0.35 + cyc * 2.15;
      gr.mesh.scale.setScalar(radius);
      gr.mesh.rotation.z = elapsed * 0.6 + i;
      gr.mat.opacity = emissionStrength * Math.sin(cyc * Math.PI) * 0.65;
      gr.mesh.visible = smoothFrac > 0.08;
    }
  },

  dispose(parentGroup) {
    if (state.root) {
      parentGroup.remove(state.root);
      disposeObject3D(state.root);
    }
    if (state.sharedSphereGeom) state.sharedSphereGeom.dispose();
    if (state.sharedProtonMat) state.sharedProtonMat.dispose();
    if (state.sharedNeutronMat) state.sharedNeutronMat.dispose();
    state.root = null;
    state.labels.clear();
    state.leftNucleonItems = [];
    state.gammaRings = [];
    state.sharedSphereGeom = null;
    state.sharedProtonMat = null;
    state.sharedNeutronMat = null;
  },
};
