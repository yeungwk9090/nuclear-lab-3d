/**
 * Experiment: Nuclear Reaction Kinematics & Q-Value
 *
 * 3D Apparatus: Precision nuclear scattering & reaction chamber on the lab bench with
 * animated projectile + target collisions, momentum-conserving product trajectories,
 * 3D momentum arrows (createArrow3D), threshold KE check for endothermic reactions,
 * and live kinetic energy sharing readouts.
 */
import * as THREE from 'three';
import {
  LAB_CONSTANTS,
  PHYS,
  clamp,
  lerp,
  makeAnodizedMat,
  makeBrassMat,
  makeGlassMat,
  makeMetalMat,
  makeEmissiveMat,
  createNucleusCluster,
  createArrow3D,
  createDynamicLine,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const REACTIONS = {
  rutherfordN14: {
    key: 'rutherfordN14',
    shortLabel: '¹⁴N+α',
    title: 'Rutherford Transmutation (1919)',
    latex: '^{14}_{7}\\text{N} + ^{4}_{2}\\text{He} \\rightarrow ^{17}_{8}\\text{O} + ^{1}_{1}\\text{H}, \\quad Q = -1.19\\text{ MeV}',
    textEq: '¹⁴N + ⁴He → ¹⁷O + ¹H',
    spontaneous: false,
    isFission3n: false,
    proj: { symbol: '⁴He', p: 2, n: 2, massU: 4.002603 },
    targ: { symbol: '¹⁴N', p: 7, n: 7, massU: 14.003074 },
    prodLight: { symbol: '¹H (p)', p: 1, n: 0, massU: 1.007825 },
    prodHeavy: { symbol: '¹⁷O', p: 8, n: 9, massU: 16.999132 },
    cmAngleRad: 0.56,
    note: 'Endothermic (Q < 0): requires incident KE above threshold K_th = 1.53 MeV to conserve both energy and momentum!',
  },
  chadwickBe9: {
    key: 'chadwickBe9',
    shortLabel: '⁹Be+α',
    title: 'Chadwick Neutron Discovery (1932)',
    latex: '^{9}_{4}\\text{Be} + ^{4}_{2}\\text{He} \\rightarrow ^{12}_{6}\\text{C} + ^{1}_{0}\\text{n}, \\quad Q = +5.70\\text{ MeV}',
    textEq: '⁹Be + ⁴He → ¹²C + n',
    spontaneous: false,
    isFission3n: false,
    proj: { symbol: '⁴He', p: 2, n: 2, massU: 4.002603 },
    targ: { symbol: '⁹Be', p: 4, n: 5, massU: 9.012183 },
    prodLight: { symbol: '¹n', p: 0, n: 1, massU: 1.008665 },
    prodHeavy: { symbol: '¹²C', p: 6, n: 6, massU: 12.0 },
    cmAngleRad: 0.45,
    note: 'Exothermic reaction that produced penetrating neutral particles — leading Chadwick to discover the neutron!',
  },
  alphaRecoil: {
    key: 'alphaRecoil',
    shortLabel: '²²⁶Ra α',
    title: 'Spontaneous Alpha-Decay Recoil',
    latex: '^{226}_{88}\\text{Ra} \\rightarrow ^{222}_{86}\\text{Rn} + ^{4}_{2}\\text{He}, \\quad K_\\alpha = \\frac{222}{226}Q',
    textEq: '²²⁶Ra → ²²²Rn + ⁴He',
    spontaneous: true,
    isFission3n: false,
    proj: { symbol: '', p: 0, n: 0, massU: 0 },
    targ: { symbol: '²²⁶Ra', p: 22, n: 32, massU: 226.02541 },
    prodLight: { symbol: '⁴He (α)', p: 2, n: 2, massU: 4.002603 },
    prodHeavy: { symbol: '²²²Rn', p: 20, n: 30, massU: 222.017578 },
    cmAngleRad: 0.0,
    note: 'Parent at rest (p_i = 0) → equal & opposite momenta! Light α takes 98.2% of Q while heavy ²²²Rn recoils with 1.8%.',
  },
  fissionU235: {
    key: 'fissionU235',
    shortLabel: '²³⁵U+n',
    title: 'Induced Uranium-235 Fission',
    latex: '^{235}_{92}\\text{U} + ^{1}_{0}\\text{n} \\rightarrow ^{141}_{56}\\text{Ba} + ^{92}_{36}\\text{Kr} + 3\\,^{1}_{0}\\text{n}, \\quad Q = +173.3\\text{ MeV}',
    textEq: '²³⁵U + n → ¹⁴¹Ba + ⁹²Kr + 3n',
    spontaneous: false,
    isFission3n: true,
    proj: { symbol: '¹n', p: 0, n: 1, massU: 1.008665 },
    targ: { symbol: '²³⁵U', p: 24, n: 34, massU: 235.043928 },
    prodLight: { symbol: '⁹²Kr', p: 11, n: 16, massU: 91.926173 },
    prodHeavy: { symbol: '¹⁴¹Ba', p: 16, n: 22, massU: 140.914404 },
    extraNeutronMassU: 3 * 1.008665,
    cmAngleRad: 0.32,
    note: 'Massive mass defect (0.186 u) releases ~173 MeV; lighter ⁹²Kr daughter carries ~60% of fragment KE!',
  },
  fusionDT: {
    key: 'fusionDT',
    shortLabel: 'D+T',
    title: 'Deuterium–Tritium Fusion',
    latex: '^{2}_{1}\\text{H} + ^{3}_{1}\\text{H} \\rightarrow ^{4}_{2}\\text{He} + ^{1}_{0}\\text{n}, \\quad Q = +17.59\\text{ MeV}',
    textEq: '²H + ³H → ⁴He + n',
    spontaneous: false,
    isFission3n: false,
    proj: { symbol: '²H', p: 1, n: 1, massU: 2.014102 },
    targ: { symbol: '³H', p: 1, n: 2, massU: 3.016049 },
    prodLight: { symbol: '¹n', p: 0, n: 1, massU: 1.008665 },
    prodHeavy: { symbol: '⁴He', p: 2, n: 2, massU: 4.002603 },
    cmAngleRad: 0.36,
    note: 'By momentum conservation, the 4× lighter neutron carries 80% (14.1 MeV) while ⁴He carries 20% (3.5 MeV)!',
  },
};

const REACTION_ORDER = ['rutherfordN14', 'chadwickBe9', 'alphaRecoil', 'fissionU235', 'fusionDT'];

/** Compute exact Q-value, threshold KE, and lab-frame momentum-conserving kinematics. */
function solveKinematics(rxKey, incidentKeMeV) {
  const rx = REACTIONS[rxKey] || REACTIONS.rutherfordN14;
  const mi = rx.proj.massU + rx.targ.massU;
  const mf = rx.prodLight.massU + rx.prodHeavy.massU + (rx.extraNeutronMassU || 0);
  const deltaMassU = mi - mf;
  const qMeV = deltaMassU * PHYS.AMU_MEV;

  const ki = rx.spontaneous ? 0 : Math.max(0, incidentKeMeV);
  const kThreshMeV = qMeV < 0 && !rx.spontaneous ? -qMeV * (1 + rx.proj.massU / rx.targ.massU) : 0;
  const canReact = rx.spontaneous || ki >= kThreshMeV - 1e-6;

  // Initial lab momentum along +x (in sqrt(u·MeV) units: p = sqrt(2 m K))
  const pInit = rx.spontaneous ? 0 : Math.sqrt(2 * rx.proj.massU * ki);
  const vCm = mi > 0 ? pInit / mi : 0;

  if (!canReact) {
    // Elastic collision bounce (below endothermic threshold!)
    const mA = rx.proj.massU;
    const mX = rx.targ.massU;
    // Head-on elastic recoil
    const vAOut = ((mA - mX) / (mA + mX)) * Math.sqrt((2 * ki) / mA);
    const vXOut = ((2 * mA) / (mA + mX)) * Math.sqrt((2 * ki) / mA);
    return {
      rx,
      mi,
      mf,
      deltaMassU,
      qMeV,
      ki,
      kThreshMeV,
      canReact: false,
      pInit,
      kLight: 0.5 * mA * vAOut * vAOut, // reflected projectile
      kHeavy: 0.5 * mX * vXOut * vXOut, // recoiling target
      kExtraNeutrons: 0,
      pLightVec: new THREE.Vector3(mA * vAOut, 0, 0),
      pHeavyVec: new THREE.Vector3(mX * vXOut, 0, 0),
    };
  }

  if (rx.isFission3n) {
    // 3 fast neutrons carry ~6.0 MeV total symmetrically forward-fanned (~0 net y momentum)
    const k3n = 6.0;
    const kFragAvail = Math.max(0.1, ki + qMeV - k3n);
    const mL = rx.prodLight.massU;
    const mH = rx.prodHeavy.massU;
    const mu = (mL * mH) / (mL + mH);
    const pStar = Math.sqrt(2 * mu * kFragAvail);
    const ang = rx.cmAngleRad;
    const pL = new THREE.Vector3(mL * vCm + pStar * Math.cos(ang), pStar * Math.sin(ang), 0);
    const pH = new THREE.Vector3(mH * vCm - pStar * Math.cos(ang), -pStar * Math.sin(ang), 0);
    const kLight = pL.lengthSq() / (2 * mL);
    const kHeavy = pH.lengthSq() / (2 * mH);
    return {
      rx,
      mi,
      mf,
      deltaMassU,
      qMeV,
      ki,
      kThreshMeV,
      canReact: true,
      pInit,
      kLight,
      kHeavy,
      kExtraNeutrons: k3n,
      pLightVec: pL,
      pHeavyVec: pH,
    };
  }

  // Exact 2-body lab-frame kinematics conserving p_i = p_f and K_i + Q = K_light + K_heavy
  const mL = rx.prodLight.massU;
  const mH = rx.prodHeavy.massU;
  const kCm = rx.spontaneous ? qMeV : ki * (rx.targ.massU / mi) + qMeV;
  const mu = (mL * mH) / (mL + mH);
  const pStar = Math.sqrt(Math.max(0, 2 * mu * kCm));
  const ang = rx.cmAngleRad;

  const pL = new THREE.Vector3(mL * vCm + pStar * Math.cos(ang), pStar * Math.sin(ang), 0);
  const pH = new THREE.Vector3(mH * vCm - pStar * Math.cos(ang), -pStar * Math.sin(ang), 0);
  const kLight = pL.lengthSq() / (2 * mL);
  const kHeavy = pH.lengthSq() / (2 * mH);

  return {
    rx,
    mi,
    mf,
    deltaMassU,
    qMeV,
    ki,
    kThreshMeV,
    canReact: true,
    pInit,
    kLight,
    kHeavy,
    kExtraNeutrons: 0,
    pLightVec: pL,
    pHeavyVec: pH,
  };
}

const CHAMBER_Y = 2.35;
const IMPACT_T = 1.45;
const CYCLE_DUR = 4.6;

const state = {
  root: null,
  ui: null,
  params: null,
  labels: new Map(),

  stageGroup: null,
  projMesh: null,
  targMesh: null,
  prodLightMesh: null,
  prodHeavyMesh: null,
  extraNeutrons: [],

  arrowInit: null,
  arrowLight: null,
  arrowHeavy: null,
  trackInit: null,
  trackLight: null,
  trackHeavy: null,

  flashRing: null,
  flashMat: null,

  activeReactionKey: '',
  currentKin: null,
  cycleT: 0,
};

function rebuildParticlesForReaction(rx) {
  for (const key of ['projMesh', 'targMesh', 'prodLightMesh', 'prodHeavyMesh']) {
    if (state[key]) {
      state.stageGroup.remove(state[key]);
      disposeObject3D(state[key]);
      state[key] = null;
    }
  }

  const radScale = (tot) => (tot <= 2 ? 0.2 : tot <= 6 ? 0.17 : tot <= 18 ? 0.14 : 0.11);

  if (!rx.spontaneous) {
    const pTot = rx.proj.p + rx.proj.n;
    state.projMesh = createNucleusCluster({
      protons: rx.proj.p,
      neutrons: rx.proj.n,
      nucleonRadius: radScale(pTot),
      seed: 2,
    });
    state.stageGroup.add(state.projMesh);
  }

  const tTot = rx.targ.p + rx.targ.n;
  state.targMesh = createNucleusCluster({
    protons: rx.targ.p,
    neutrons: rx.targ.n,
    nucleonRadius: radScale(tTot),
    seed: 7,
  });
  state.stageGroup.add(state.targMesh);

  const lTot = rx.prodLight.p + rx.prodLight.n;
  state.prodLightMesh = createNucleusCluster({
    protons: rx.prodLight.p,
    neutrons: rx.prodLight.n,
    nucleonRadius: radScale(lTot),
    seed: 11,
  });
  state.prodLightMesh.visible = false;
  state.stageGroup.add(state.prodLightMesh);

  const hTot = rx.prodHeavy.p + rx.prodHeavy.n;
  state.prodHeavyMesh = createNucleusCluster({
    protons: rx.prodHeavy.p,
    neutrons: rx.prodHeavy.n,
    nucleonRadius: radScale(hTot),
    seed: 19,
  });
  state.prodHeavyMesh.visible = false;
  state.stageGroup.add(state.prodHeavyMesh);

  state.activeReactionKey = rx.key;
}

function updateHUDAndGraph() {
  const { ui, params } = state;
  if (!ui || !params) return;

  const kin = solveKinematics(params.reactionKey, params.incidentKeMeV);
  const { rx } = kin;

  let badgeText = rx.spontaneous
    ? 'Spontaneous Recoil (p_i = 0)'
    : kin.qMeV >= 0
      ? 'Exothermic (Q > 0)'
      : kin.canReact
        ? 'Endothermic (Above Threshold)'
        : 'Below Threshold (Elastic Bounce)';
  let badgeTone = !kin.canReact ? 'alert' : kin.qMeV >= 0 ? 'good' : 'warn';

  ui.setHUD({
    formulaLatex: rx.latex,
    formulaText: `${rx.textEq}  (Q = ${kin.qMeV >= 0 ? '+' : ''}${kin.qMeV.toFixed(2)} MeV)`,
    badge: { text: badgeText, tone: badgeTone },
    metrics: [
      { label: 'Δm = m_i − m_f', value: ui.formatMass(kin.deltaMassU, 4), tone: kin.deltaMassU >= 0 ? 'emerald' : 'rose' },
      { label: 'Reaction Q-Value', value: ui.formatEnergy(kin.qMeV, 2), tone: kin.qMeV >= 0 ? 'emerald' : 'rose' },
      {
        label: kin.canReact ? `K(${rx.prodLight.symbol})` : `Reflected ${rx.proj.symbol}`,
        value: ui.formatEnergy(kin.kLight, 2),
        tone: 'accent',
      },
      {
        label: kin.canReact ? `K(${rx.prodHeavy.symbol})` : `Recoil ${rx.targ.symbol}`,
        value: ui.formatEnergy(kin.kHeavy, 2),
        tone: 'amber',
      },
      ...(kin.kThreshMeV > 0
        ? [{ label: 'Threshold K_th', value: ui.formatEnergy(kin.kThreshMeV, 2), tone: 'rose' }]
        : [{ label: 'Total Final KE', value: ui.formatEnergy(kin.kLight + kin.kHeavy + kin.kExtraNeutrons, 2) }]),
    ],
    note: !kin.canReact
      ? `Incident K_i (${ui.formatEnergy(kin.ki, 2)}) < threshold K_th (${ui.formatEnergy(kin.kThreshMeV, 2)}) — raise K_i to trigger transmutation!`
      : rx.note,
  });

  // Graph: Product Kinetic Energy Split vs Incident KE (0–10 MeV)
  const lightPts = [];
  const heavyPts = [];
  let yMax = 12;
  for (let k = 0; k <= 10; k += 0.25) {
    const s = solveKinematics(rx.key, k);
    if (s.canReact) {
      lightPts.push({ x: k, y: s.kLight });
      heavyPts.push({ x: k, y: s.kHeavy });
      yMax = Math.max(yMax, s.kLight * 1.15, s.kHeavy * 1.15);
    }
  }

  const guides = [];
  if (kin.kThreshMeV > 0) {
    guides.push({
      x: kin.kThreshMeV,
      color: '#fb7185',
      dash: [5, 3],
      label: `Threshold K_th = ${kin.kThreshMeV.toFixed(2)} MeV`,
    });
  }

  const rows = REACTION_ORDER.map((key) => {
    const s = solveKinematics(key, key === rx.key ? params.incidentKeMeV : 4.0);
    const active = key === rx.key;
    return [
      { text: s.rx.shortLabel, tone: active ? 'amber' : '' },
      ui.formatMass(s.deltaMassU, 4),
      { text: ui.formatEnergy(s.qMeV, 2), tone: s.qMeV >= 0 ? 'emerald' : 'rose' },
      s.kThreshMeV > 0 ? ui.formatEnergy(s.kThreshMeV, 2) : 'None',
      { text: `${ui.formatEnergy(s.kLight, 2)} / ${ui.formatEnergy(s.kHeavy, 2)}`, tone: active ? 'accent' : '' },
    ];
  });

  ui.setGraph({
    title: `Product Kinetic Energy Split (${rx.textEq})`,
    subtitle: `Cyan: K(${rx.prodLight.symbol}) · Amber: K(${rx.prodHeavy.symbol}) — lighter product takes the larger KE share!`,
    xLabel: 'Incident Kinetic Energy K_i (MeV)',
    yLabel: 'Product KE (MeV)',
    xMin: 0,
    xMax: 10,
    yMin: 0,
    yMax,
    xTicks: 5,
    yTicks: 5,
    formatX: (v) => v.toFixed(1),
    formatY: (v) => (v >= 20 ? v.toFixed(0) : v.toFixed(1)),
    badgeText: kin.canReact
      ? `Q = ${kin.qMeV >= 0 ? '+' : ''}${kin.qMeV.toFixed(2)} MeV · ${rx.prodLight.symbol}: ${kin.kLight.toFixed(2)} MeV`
      : `Below K_th (${kin.kThreshMeV.toFixed(2)} MeV) — Elastic bounce`,
    guides,
    series: [
      { color: '#38bdf8', width: 2.2, fill: 'rgba(56,189,248,0.10)', points: lightPts },
      { color: '#fbbf24', width: 2.1, points: heavyPts },
    ],
    currentPoint: {
      x: kin.ki,
      y: kin.kLight,
      color: kin.canReact ? '#34d399' : '#fb7185',
    },
    table: {
      title: 'Iconic Nuclear Reactions (Mass Defect, Q-Value & KE Split)',
      headers: ['Reaction', 'Δm', 'Q-Value', 'K_th', 'Light / Heavy KE'],
      rows,
    },
  });
}

export default {
  id: 'nuclearReactionQValue',
  title: 'Nuclear Reaction Kinematics & Q-Value',
  shortTitle: 'Reactions & Q-Value',
  formulaPreview: 'Q = (m_i − m_f)c²,  p_i = p_f',
  hasAudio: false,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="12" r="2.2"/><line x1="2" y1="12" x2="7.5" y2="12"/><polyline points="12.2 10.6 19 6 16.5 5.5"/><polyline points="12.2 13.4 18 18 15.5 18.5"/></svg>`,
  description:
    'Analyze 5 iconic nuclear reactions inside a 3D scattering chamber: check endothermic threshold kinetic energy, visualize exact 3D momentum conservation vectors, and inspect how Q-value splits between light and heavy products.',
  cameraPreset: {
    pos3D: [0.5, 5.4, 14.5],
    target3D: [0, CHAMBER_Y, 0],
    view2D: 'side',
    orthoHeight: 8.8,
    target2D: [0, CHAMBER_Y, 0],
  },
  defaultParams: {
    reactionKey: 'rutherfordN14',
    incidentKeMeV: 4.0,
  },
  controls: [
    {
      key: 'reactionKey',
      type: 'segmented',
      label: 'Nuclear Reaction',
      options: [
        { value: 'rutherfordN14', label: '¹⁴N+α' },
        { value: 'chadwickBe9', label: '⁹Be+α' },
        { value: 'alphaRecoil', label: '²²⁶Ra α' },
        { value: 'fissionU235', label: '²³⁵U+n' },
        { value: 'fusionDT', label: 'D+T' },
      ],
      hint: 'Compare endothermic transmutation, neutron discovery, α-recoil, fission, and fusion.',
    },
    {
      key: 'incidentKeMeV',
      type: 'range',
      label: 'Incident Kinetic Energy K_i',
      min: 0,
      max: 10,
      step: 0.2,
      unit: 'MeV',
      decimals: 1,
      enabledWhen: (p) => p.reactionKey !== 'alphaRecoil',
      hint: 'Drop below 1.53 MeV in ¹⁴N+α to observe elastic bounce below threshold!',
    },
    {
      key: 'replayReaction',
      type: 'button',
      label: 'Replay Reaction',
      hint: 'Restarts the collision and momentum-vector recoil animation.',
    },
  ],

  init(parentGroup, ui) {
    state.ui = ui;
    state.labels = new Map();
    state.extraNeutrons = [];
    state.activeReactionKey = '';
    state.cycleT = 0;

    const root = new THREE.Group();
    root.position.y = LAB_CONSTANTS.TABLE_Y;
    state.root = root;

    // ─── Nuclear Scattering Chamber Base & Protractor Ring ───────────
    const baseDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(4.45, 4.75, 0.34, 48),
      makeAnodizedMat(0x131d31, 0.45, 0.72)
    );
    baseDisc.position.y = 0.17;
    baseDisc.receiveShadow = true;
    root.add(baseDisc);

    // Engraved angular protractor ring
    const protractorCanvas = document.createElement('canvas');
    protractorCanvas.width = 512;
    protractorCanvas.height = 512;
    const pCtx = protractorCanvas.getContext('2d');
    pCtx.clearRect(0, 0, 512, 512);
    pCtx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
    pCtx.lineWidth = 3;
    pCtx.beginPath();
    pCtx.arc(256, 256, 232, 0, Math.PI * 2);
    pCtx.stroke();
    pCtx.beginPath();
    pCtx.arc(256, 256, 180, 0, Math.PI * 2);
    pCtx.stroke();
    for (let deg = 0; deg < 360; deg += 15) {
      const a = (deg * Math.PI) / 180;
      const inner = deg % 45 === 0 ? 185 : 210;
      pCtx.beginPath();
      pCtx.moveTo(256 + Math.cos(a) * inner, 256 + Math.sin(a) * inner);
      pCtx.lineTo(256 + Math.cos(a) * 232, 256 + Math.sin(a) * 232);
      pCtx.stroke();
    }
    const pTex = new THREE.CanvasTexture(protractorCanvas);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const protractor = new THREE.Mesh(
      new THREE.CircleGeometry(4.35, 48),
      new THREE.MeshBasicMaterial({ map: pTex, transparent: true, opacity: 0.78 })
    );
    protractor.rotation.x = -Math.PI / 2;
    protractor.position.y = 0.35;
    root.add(protractor);

    // Low glass chamber wall & target pedestal
    const chamberWall = new THREE.Mesh(
      new THREE.CylinderGeometry(4.38, 4.38, 3.6, 40, 1, true),
      makeGlassMat({ color: 0xbae6fd, opacity: 0.11, transmission: 0.68 })
    );
    chamberWall.position.y = CHAMBER_Y - 0.15;
    const topRim = new THREE.Mesh(new THREE.TorusGeometry(4.38, 0.06, 10, 48), makeMetalMat(0x64748b));
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = CHAMBER_Y + 1.65;
    root.add(chamberWall, topRim);

    const targetPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.085, CHAMBER_Y - 0.45, 12),
      makeMetalMat(0x94a3b8)
    );
    targetPin.position.y = 0.34 + (CHAMBER_Y - 0.45) / 2;
    root.add(targetPin);

    // Left collimator beamline nozzle
    const nozzleMount = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.3, 1.0), makeAnodizedMat(0x1e293b));
    nozzleMount.position.set(-5.6, 0.15, 0);
    const nozzlePost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, CHAMBER_Y - 0.25, 12),
      makeMetalMat(0x64748b)
    );
    nozzlePost.position.set(-5.6, (CHAMBER_Y - 0.25) / 2 + 0.15, 0);
    const nozzleTube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.5, 20), makeBrassMat());
    nozzleTube.rotation.z = Math.PI / 2;
    nozzleTube.position.set(-5.35, CHAMBER_Y, 0);
    root.add(nozzleMount, nozzlePost, nozzleTube);

    // Stage group holding dynamic nuclei & vectors
    const stageGroup = new THREE.Group();
    state.stageGroup = stageGroup;
    root.add(stageGroup);

    // Pre-allocated 3 extra neutrons for U-235 fission
    const nGeom = new THREE.SphereGeometry(0.11, 10, 10);
    const nMat = makeEmissiveMat(0x94a3b8, 1.0);
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(nGeom, nMat);
      m.visible = false;
      stageGroup.add(m);
      state.extraNeutrons.push(m);
    }

    // 3D Momentum Arrows (initial cyan, light product sky-cyan, heavy product amber-rose)
    state.arrowInit = createArrow3D(0x38bdf8, 0.045, 0.13, 0.32);
    state.arrowLight = createArrow3D(0x34d399, 0.045, 0.13, 0.32);
    state.arrowHeavy = createArrow3D(0xfbbf24, 0.045, 0.13, 0.32);
    stageGroup.add(state.arrowInit, state.arrowLight, state.arrowHeavy);

    // Dashed/dynamic trajectory tracks
    state.trackInit = createDynamicLine(16, 0x38bdf8, 0.55);
    state.trackLight = createDynamicLine(16, 0x34d399, 0.65);
    state.trackHeavy = createDynamicLine(16, 0xfbbf24, 0.65);
    stageGroup.add(state.trackInit, state.trackLight, state.trackHeavy);

    // Center impact flash ring
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const flashRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.055, 10, 32), flashMat);
    flashRing.position.set(0, CHAMBER_Y, 0);
    stageGroup.add(flashRing);
    state.flashRing = flashRing;
    state.flashMat = flashMat;

    parentGroup.add(root);
  },

  update(nextParams) {
    state.params = { ...nextParams };
    const kin = solveKinematics(state.params.reactionKey, state.params.incidentKeMeV);
    state.currentKin = kin;
    const { rx } = kin;

    if (state.activeReactionKey !== rx.key) {
      rebuildParticlesForReaction(rx);
      state.cycleT = 0;
    }

    // Set static/updated sprite labels (positions animated smoothly in tick without recreating textures!)
    setDynamicLabel(
      state.labels,
      state.stageGroup,
      'eqTitle',
      `${rx.textEq}  (Q = ${kin.qMeV >= 0 ? '+' : ''}${state.ui.formatEnergy(kin.qMeV, 2)})`,
      new THREE.Vector3(0, CHAMBER_Y + 2.35, 0),
      { color: kin.qMeV >= 0 ? '#6ee7b7' : '#fda4af', fontSize: 24 }
    );

    const lightTxt = kin.canReact
      ? `${rx.prodLight.symbol} · ${state.ui.formatEnergy(kin.kLight, 2)}`
      : `${rx.proj.symbol} bounce · ${state.ui.formatEnergy(kin.kLight, 2)}`;
    const heavyTxt = kin.canReact
      ? `${rx.prodHeavy.symbol} · ${state.ui.formatEnergy(kin.kHeavy, 2)}`
      : `${rx.targ.symbol} recoil · ${state.ui.formatEnergy(kin.kHeavy, 2)}`;

    setDynamicLabel(
      state.labels,
      state.stageGroup,
      'lightLbl',
      lightTxt,
      new THREE.Vector3(2.2, CHAMBER_Y + 1.2, 0),
      { color: '#6ee7b7', borderColor: 'rgba(52, 211, 153, 0.5)', fontSize: 21 }
    );
    setDynamicLabel(
      state.labels,
      state.stageGroup,
      'heavyLbl',
      heavyTxt,
      new THREE.Vector3(-1.8, CHAMBER_Y - 1.1, 0),
      { color: '#fde047', borderColor: 'rgba(250, 204, 21, 0.5)', fontSize: 21 }
    );
    if (!rx.spontaneous) {
      setDynamicLabel(
        state.labels,
        state.stageGroup,
        'initLbl',
        `${rx.proj.symbol} · K_i = ${state.ui.formatEnergy(kin.ki, 2)}`,
        new THREE.Vector3(-3.2, CHAMBER_Y + 0.85, 0),
        { color: '#7dd3fc', fontSize: 21 }
      );
    } else {
      const il = state.labels.get('initLbl');
      if (il) il.visible = false;
    }

    updateHUDAndGraph();
  },

  onAction(actionKey) {
    if (actionKey === 'replayReaction') {
      state.cycleT = 0;
    }
  },

  tick(elapsed, dt) {
    if (!state.params || !state.currentKin) return;
    const kin = state.currentKin;
    const { rx } = kin;

    state.cycleT = (state.cycleT + dt) % CYCLE_DUR;
    const t = state.cycleT;

    const lightLbl = state.labels.get('lightLbl');
    const heavyLbl = state.labels.get('heavyLbl');
    const initLbl = state.labels.get('initLbl');

    const center = new THREE.Vector3(0, CHAMBER_Y, 0);

    if (t < IMPACT_T) {
      // ─── Phase 1: Approach (or parent quiver for spontaneous α-decay)
      const u = clamp(t / IMPACT_T, 0, 1);

      if (state.prodLightMesh) state.prodLightMesh.visible = false;
      if (state.prodHeavyMesh) state.prodHeavyMesh.visible = false;
      for (const n of state.extraNeutrons) n.visible = false;
      state.arrowLight.visible = false;
      state.arrowHeavy.visible = false;
      state.trackLight.setPoints([]);
      state.trackHeavy.setPoints([]);
      if (lightLbl) lightLbl.visible = false;
      if (heavyLbl) heavyLbl.visible = false;
      state.flashMat.opacity = 0;

      if (state.targMesh) {
        state.targMesh.visible = true;
        const quiver = rx.spontaneous ? Math.sin(elapsed * 28) * 0.06 * u : 0;
        state.targMesh.position.set(quiver, CHAMBER_Y + Math.cos(elapsed * 32) * quiver, 0);
        state.targMesh.rotation.y = elapsed * 0.7;
      }

      if (!rx.spontaneous && state.projMesh) {
        const px = lerp(-4.4, -0.32, u);
        state.projMesh.visible = true;
        state.projMesh.position.set(px, CHAMBER_Y, 0);
        state.projMesh.rotation.y = elapsed * 2.2;

        // Incident momentum vector arrow
        const pLen = clamp(0.85 + Math.sqrt(kin.ki) * 0.42, 0.7, 2.3);
        state.arrowInit.setEndpoints(
          new THREE.Vector3(px, CHAMBER_Y, 0),
          new THREE.Vector3(px + pLen, CHAMBER_Y, 0),
          0.95
        );
        state.trackInit.setPoints([new THREE.Vector3(-4.5, CHAMBER_Y, 0), new THREE.Vector3(px, CHAMBER_Y, 0)]);
        if (initLbl) {
          initLbl.visible = true;
          initLbl.position.set(px, CHAMBER_Y + 0.82, 0);
        }
      } else {
        state.arrowInit.visible = false;
        state.trackInit.setPoints([]);
        if (initLbl) initLbl.visible = false;
      }
    } else {
      // ─── Phase 2 & 3: Impact Flash & Momentum-Conserving Separation
      const post = t - IMPACT_T;
      const postFrac = clamp(post / (CYCLE_DUR - IMPACT_T), 0, 1);

      state.arrowInit.visible = false;
      if (initLbl) initLbl.visible = false;

      // Impact flash ring color: golden (exothermic), violet (endothermic), rose (bounce below threshold)
      const flashColor = !kin.canReact ? 0xfb7185 : kin.qMeV >= 0 ? 0xfacc15 : 0xa78bfa;
      state.flashMat.color.setHex(flashColor);
      const flashFade = Math.max(0, 1 - post / 0.85);
      state.flashMat.opacity = flashFade * 0.88;
      state.flashRing.scale.setScalar(0.35 + (1 - flashFade) * 3.0);
      state.flashRing.rotation.x = post * 2.1;
      state.flashRing.rotation.y = post * 1.4;

      // Visual velocities proportional to real speed sqrt(2 K / m), normalized to fit chamber nicely
      const mL = kin.canReact ? rx.prodLight.massU : rx.proj.massU;
      const mH = kin.canReact ? rx.prodHeavy.massU : rx.targ.massU;
      const vLightRaw = kin.pLightVec.clone().divideScalar(Math.max(0.5, mL));
      const vHeavyRaw = kin.pHeavyVec.clone().divideScalar(Math.max(0.5, mH));
      const maxSpeed = Math.max(0.25, vLightRaw.length(), vHeavyRaw.length());
      const vScale = 3.7 / maxSpeed;

      const posLight = center.clone().addScaledVector(vLightRaw, vScale * postFrac);
      const posHeavy = center.clone().addScaledVector(vHeavyRaw, vScale * postFrac);

      // Momentum arrow lengths scaled cleanly to |p| so equal-and-opposite momenta have EQUAL arrow lengths!
      const maxP = Math.max(0.1, kin.pLightVec.length(), kin.pHeavyVec.length());
      const pArrowScale = 2.05 / maxP;

      if (kin.canReact) {
        if (state.projMesh) state.projMesh.visible = false;
        if (state.targMesh) state.targMesh.visible = false;
        if (state.prodLightMesh) {
          state.prodLightMesh.visible = true;
          state.prodLightMesh.position.copy(posLight);
          state.prodLightMesh.rotation.y = elapsed * 2.6;
        }
        if (state.prodHeavyMesh) {
          state.prodHeavyMesh.visible = true;
          state.prodHeavyMesh.position.copy(posHeavy);
          state.prodHeavyMesh.rotation.y = -elapsed * 1.4;
        }
      } else {
        // Elastic bounce: show original projectile bouncing left & target recoiling right
        if (state.prodLightMesh) state.prodLightMesh.visible = false;
        if (state.prodHeavyMesh) state.prodHeavyMesh.visible = false;
        if (state.projMesh) {
          state.projMesh.visible = true;
          state.projMesh.position.copy(posLight);
        }
        if (state.targMesh) {
          state.targMesh.visible = true;
          state.targMesh.position.copy(posHeavy);
        }
      }

      // 3 extra fast neutrons for ²³⁵U fission
      if (rx.isFission3n && kin.canReact) {
        const angles = [-0.42, 0.0, 0.42];
        for (let i = 0; i < 3; i++) {
          const nm = state.extraNeutrons[i];
          nm.visible = true;
          const dist = postFrac * 4.25;
          nm.position.set(Math.cos(angles[i]) * dist, CHAMBER_Y + Math.sin(angles[i]) * dist, (i - 1) * 0.45 * postFrac);
        }
      } else {
        for (const nm of state.extraNeutrons) nm.visible = false;
      }

      // 3D Momentum Vectors starting from each recoiling particle
      state.arrowLight.setVector(posLight, kin.pLightVec, pArrowScale, 0.95);
      state.arrowHeavy.setVector(posHeavy, kin.pHeavyVec, pArrowScale, 0.95);

      state.trackLight.setPoints([center, posLight]);
      state.trackHeavy.setPoints([center, posHeavy]);

      if (lightLbl) {
        lightLbl.visible = true;
        lightLbl.position.set(posLight.x, posLight.y + 0.72, 0.15);
      }
      if (heavyLbl) {
        heavyLbl.visible = true;
        heavyLbl.position.set(posHeavy.x, posHeavy.y - 0.78, 0.15);
      }
    }
  },

  dispose(parentGroup) {
    if (state.root) {
      parentGroup.remove(state.root);
      disposeObject3D(state.root);
    }
    state.root = null;
    state.labels.clear();
    state.extraNeutrons = [];
    state.projMesh = null;
    state.targMesh = null;
    state.prodLightMesh = null;
    state.prodHeavyMesh = null;
  },
};
