/**
 * Experiment: Stellar Nucleosynthesis (p–p Chain & Massive Star Onion Shells)
 *
 * 3D Apparatus (Deep-Space Backdrop, hideLabTable: true):
 *  - Interactive 3D cutaway star sphere showing photosphere, radiative/convective layers,
 *    and fusion core.
 *  - Mode 'sunPP': Animated 3-step proton–proton chain inside the solar core
 *    (p+p → d+e⁺+ν, d+p → ³He+γ, ³He+³He → ⁴He+2p).
 *  - Mode 'massiveOnion': Concentric burning shells (H → He → C → O → Si → inert ⁵⁶Fe core).
 */
import * as THREE from 'three';
import {
  PHYS,
  RAD_COLORS,
  clamp,
  lerp,
  makeEmissiveMat,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const L_SUN_W = 3.828e26; // Solar luminosity (W)
const Q_PP_NET_MEV = 26.73; // Net energy per 4 ¹H -> ⁴He
const STAR_Y = 2.2;

function computeStellarPhysics(p) {
  const mSolar = clamp(p.starMassSolar, 0.5, 15.0);
  const tMK = clamp(p.coreTempMK, 8, 45);
  const lumSolar = Math.pow(mSolar, 3.5);
  const lumW = lumSolar * L_SUN_W;
  const dmDtKgS = lumW / (PHYS.C * PHYS.C); // Sun: 4.259e9 kg/s
  const lifetimeGyr = 10.0 * Math.pow(mSolar, -2.5);

  // Relative fusion power densities (normalized to 1 at Sun's 15 MK)
  const ratePP = Math.pow(tMK / 15.0, 4);
  const rateCNO = Math.pow(tMK / 17.5, 16) * Math.pow(17.5 / 15.0, 4); // Equal at T_c ≈ 17.5 MK
  const dominant = rateCNO > ratePP ? 'CNO Cycle' : 'p–p Chain';

  return {
    mSolar,
    tMK,
    lumSolar,
    lumW,
    dmDtKgS,
    lifetimeGyr,
    ratePP,
    rateCNO,
    dominant,
  };
}

function starTintFromMass(mSolar) {
  // 0.5 M☉ warm orange-red -> 1.0 M☉ golden yellow -> 15 M☉ brilliant blue-white
  if (mSolar <= 1.2) {
    const t = clamp((mSolar - 0.5) / 0.7, 0, 1);
    return new THREE.Color(0xff7838).lerp(new THREE.Color(0xfbbf24), t);
  }
  if (mSolar <= 4.0) {
    const t = clamp((mSolar - 1.2) / 2.8, 0, 1);
    return new THREE.Color(0xfbbf24).lerp(new THREE.Color(0xf8fafc), t);
  }
  const t = clamp((mSolar - 4.0) / 11.0, 0, 1);
  return new THREE.Color(0xf8fafc).lerp(new THREE.Color(0x7dd3fc), t);
}

const ONION_LAYERS = [
  { name: 'H Envelope', r: 1.0, color: 0xea580c, emissive: 0x9a3412 },
  { name: 'H → He Shell', r: 0.82, color: 0xf59e0b, emissive: 0xb45309 },
  { name: 'He → C Shell', r: 0.66, color: 0xfacc15, emissive: 0xca8a04 },
  { name: 'C → O Shell', r: 0.52, color: 0x34d399, emissive: 0x059669 },
  { name: 'O → Si Shell', r: 0.38, color: 0x38bdf8, emissive: 0x0284c7 },
  { name: 'Si → Fe Shell', r: 0.25, color: 0xa78bfa, emissive: 0x6d28d9 },
  { name: '⁵⁶Fe Core (Inert)', r: 0.14, color: 0x94a3b8, emissive: 0x475569 },
];

const state = {
  root: null,
  ui: null,
  params: null,
  labels: new Map(),

  starField: null,
  starRoot: null,
  coronaHalo: null,

  // Sun p-p cutaway meshes
  sunGroup: null,
  sunOuterCut: null,
  sunOuterFull: null,
  sunRadZone: null,
  sunCore: null,
  ppStage: null,
  ppParticles: null,

  // Massive star onion-shell meshes
  onionGroup: null,
  onionCutMeshes: [],
  onionFullSphere: null,

  ppCycleT: 0,
};

function createPPParticleStage() {
  const grp = new THREE.Group();
  const pGeom = new THREE.SphereGeometry(0.14, 14, 12);
  const smallGeom = new THREE.SphereGeometry(0.085, 10, 10);

  const pMat = makeEmissiveMat(RAD_COLORS.PROTON, 1.1);
  const nMat = makeEmissiveMat(RAD_COLORS.NEUTRON, 0.65);
  const posMat = makeEmissiveMat(RAD_COLORS.BETA_PLUS, 1.5);
  const nuMat = makeEmissiveMat(0xe0f2fe, 1.3);

  // 6 protons + 2 newly created neutrons (beta+ converted) + 2 positrons + 2 neutrinos + 2 gamma rings
  const protons = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(pGeom, pMat);
    grp.add(m);
    protons.push(m);
  }
  const neutrons = [];
  for (let i = 0; i < 2; i++) {
    const m = new THREE.Mesh(pGeom, nMat);
    m.visible = false;
    grp.add(m);
    neutrons.push(m);
  }
  const positrons = [];
  const neutrinos = [];
  const gammaRings = [];
  const ringGeom = new THREE.TorusGeometry(0.32, 0.032, 8, 24);
  for (let i = 0; i < 2; i++) {
    const ePlus = new THREE.Mesh(smallGeom, posMat);
    ePlus.visible = false;
    const nu = new THREE.Mesh(smallGeom, nuMat);
    nu.visible = false;
    const grMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const gr = new THREE.Mesh(ringGeom, grMat);
    gr.visible = false;
    grp.add(ePlus, nu, gr);
    positrons.push(ePlus);
    neutrinos.push(nu);
    gammaRings.push(gr);
  }

  return { group: grp, protons, neutrons, positrons, neutrinos, gammaRings };
}

function updateHUDAndGraph() {
  const { ui, params } = state;
  if (!ui || !params) return;

  const info = computeStellarPhysics(params);
  const lifetimeStr =
    info.lifetimeGyr >= 1.0
      ? `${info.lifetimeGyr.toFixed(2)} Gyr`
      : `${(info.lifetimeGyr * 1000).toFixed(1)} Myr`;

  const badgeText =
    params.starMode === 'massiveOnion'
      ? 'Massive Star Onion Burning → ⁵⁶Fe Core'
      : `Dominant: ${info.dominant} (${info.tMK} MK)`;
  const badgeTone = params.starMode === 'massiveOnion' ? 'warn' : info.dominant === 'CNO Cycle' ? 'info' : 'good';

  ui.setHUD({
    formulaLatex: '4\\,^{1}_{1}\\text{H} \\rightarrow ^{4}_{2}\\text{He} + 2e^+ + 2\\nu_e + 26.73\\text{ MeV}',
    formulaText: '4 ¹H → ⁴He + 2e⁺ + 2ν + 26.73 MeV',
    badge: { text: badgeText, tone: badgeTone },
    metrics: [
      { label: 'Luminosity L', value: `${info.lumSolar >= 100 ? info.lumSolar.toFixed(0) : info.lumSolar.toFixed(2)} L☉`, tone: 'amber' },
      { label: 'Mass Loss dm/dt', value: `${info.dmDtKgS.toExponential(2)} kg/s`, tone: 'rose' },
      { label: 'Lifetime τ', value: lifetimeStr, tone: 'accent' },
      { label: 'Net Q per ⁴He', value: ui.formatEnergy(Q_PP_NET_MEV, 2), tone: 'emerald' },
      { label: 'Dominant Cycle', value: info.dominant, tone: info.dominant === 'CNO Cycle' ? 'accent' : 'amber' },
    ],
    note:
      params.starMode === 'massiveOnion'
        ? 'Fusion beyond ⁵⁶Fe is endothermic — once an iron core forms, gravity triggers a core-collapse supernova!'
        : `At 1 M☉, the Sun converts 4.26×10⁹ kg of mass into pure radiant energy every single second (L = c² dm/dt)!`,
  });

  // Graph: Log10 Fusion Rate vs Core Temp (p-p ~ T⁴ vs CNO ~ T¹⁶)
  const ppPts = [];
  const cnoPts = [];
  for (let T = 8; T <= 45; T += 1) {
    const rPP = Math.pow(T / 15.0, 4);
    const rCNO = Math.pow(T / 17.5, 16) * Math.pow(17.5 / 15.0, 4);
    ppPts.push({ x: T, y: clamp(Math.log10(rPP), -2.5, 6.0) });
    cnoPts.push({ x: T, y: clamp(Math.log10(rCNO), -2.5, 6.0) });
  }

  const curLogRate = clamp(Math.log10(Math.max(info.ratePP, info.rateCNO)), -2.5, 6.0);

  ui.setGraph({
    title: 'Stellar Fusion Rate vs Core Temperature (Log Scale)',
    subtitle: 'Amber: p–p Chain (∝ T⁴) · Cyan: CNO Cycle (∝ T¹⁶) — crossover ≈ 17.5 MK',
    xLabel: 'Core Temperature T_c (MK)',
    yLabel: 'log₁₀(ε / ε_Sun)',
    xMin: 8,
    xMax: 45,
    yMin: -2.5,
    yMax: 6.0,
    xTicks: 6,
    yTicks: 5,
    formatX: (v) => `${Math.round(v)}`,
    formatY: (v) => `10^${v.toFixed(0)}`,
    badgeText: `T_c = ${info.tMK} MK → ${info.dominant} dominates`,
    guides: [
      { x: 15, color: '#fbbf24', dash: [3, 3], label: 'Sun (15 MK)' },
      { x: 17.5, color: '#34d399', dash: [5, 3], label: 'p–p / CNO Crossover' },
    ],
    series: [
      { color: '#fbbf24', width: 2.2, points: ppPts },
      { color: '#38bdf8', width: 2.2, points: cnoPts },
    ],
    currentPoint: { x: info.tMK, y: curLogRate, color: '#facc15' },
    table: {
      title: 'Stellar Nucleosynthesis Properties',
      headers: ['Property', 'Formula', 'Current Star'],
      rows: [
        ['Stellar Mass', 'M / M☉', { text: `${info.mSolar.toFixed(1)} M☉`, tone: 'accent' }],
        ['Luminosity', 'L ∝ M^3.5', { text: `${info.lumSolar >= 100 ? info.lumSolar.toFixed(0) : info.lumSolar.toFixed(2)} L☉`, tone: 'amber' }],
        ['Mass Converted', 'dm/dt = L / c²', { text: `${info.dmDtKgS.toExponential(2)} kg/s`, tone: 'rose' }],
        ['Main-Seq Lifetime', 'τ ∝ M^-2.5', { text: lifetimeStr, tone: 'emerald' }],
        ['4¹H → ⁴He Energy', 'Δm = 0.71%', ui.formatEnergy(Q_PP_NET_MEV, 2)],
      ],
    },
  });
}

export default {
  id: 'stellarFusionChain',
  title: 'Stellar Nucleosynthesis (p–p Chain)',
  shortTitle: 'Stellar p–p Fusion',
  formulaPreview: '4¹H → ⁴He + 2e⁺ + 2ν + 26.7 MeV',
  hasAudio: false,
  hideLabTable: true,
  sceneBackground: 0x040712,
  projectorBackground: 0x0b1224,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12"/></svg>`,
  description:
    'Peer inside a 3D cutaway star in deep space to trace the 3-step proton–proton chain powering the Sun or explore the concentric H → He → C → O → Si → ⁵⁶Fe onion-burning shells of a massive star.',
  cameraPreset: {
    pos3D: [4.6, 4.4, 12.2],
    target3D: [0, STAR_Y, 0],
    view2D: 'side',
    orthoHeight: 9.2,
    target2D: [0, STAR_Y, 0],
  },
  defaultParams: {
    starMode: 'sunPP',
    starMassSolar: 1.0,
    coreTempMK: 15,
    cutawayOpen: true,
  },
  controls: [
    {
      key: 'starMode',
      type: 'segmented',
      label: 'Stellar Regime',
      options: [
        { value: 'sunPP', label: 'Sun p–p Chain' },
        { value: 'massiveOnion', label: 'Massive Star Shells' },
      ],
      hint: 'Compare main-sequence H fusion against evolved massive-star onion layers.',
    },
    {
      key: 'starMassSolar',
      type: 'range',
      label: 'Stellar Mass M',
      min: 0.5,
      max: 15,
      step: 0.5,
      unit: 'M☉',
      decimals: 1,
      hint: 'Luminosity scales steeply as M^3.5 while lifetime shrinks as M^-2.5.',
    },
    {
      key: 'coreTempMK',
      type: 'range',
      label: 'Core Temperature T_c',
      min: 8,
      max: 45,
      step: 1,
      unit: 'MK',
      hint: 'Above ~17.5 MK, the CNO cycle overtakes the p–p chain!',
    },
    {
      key: 'cutawayOpen',
      type: 'toggle',
      label: 'Open 3D Cutaway',
      hint: 'Slice open a quadrant of the star to reveal core fusion and burning shells.',
    },
  ],

  init(parentGroup, ui) {
    state.ui = ui;
    state.labels = new Map();
    state.onionCutMeshes = [];
    state.ppCycleT = 0;

    const root = new THREE.Group();
    state.root = root;

    // ─── Deep Space Starfield Backdrop ───────────────────────────────
    const starCount = 900;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 38 + Math.random() * 50;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + STAR_Y;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const tint = Math.random();
      const c = tint < 0.35 ? new THREE.Color(0x93c5fd) : tint < 0.75 ? new THREE.Color(0xf8fafc) : new THREE.Color(0xfde68a);
      starCol[i * 3] = c.r;
      starCol[i * 3 + 1] = c.g;
      starCol[i * 3 + 2] = c.b;
    }
    const sfGeom = new THREE.BufferGeometry();
    sfGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    sfGeom.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const sfMat = new THREE.PointsMaterial({
      size: 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const starField = new THREE.Points(sfGeom, sfMat);
    root.add(starField);
    state.starField = starField;

    // ─── Star Root Group ─────────────────────────────────────────────
    const starRoot = new THREE.Group();
    starRoot.position.set(0, STAR_Y, 0);
    state.starRoot = starRoot;

    // Radiant outer corona halo
    const coronaHalo = new THREE.Mesh(
      new THREE.SphereGeometry(3.25, 32, 24),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
      })
    );
    starRoot.add(coronaHalo);
    state.coronaHalo = coronaHalo;

    // ─── MODE 1: SUN p–p CHAIN CUTAWAY ───────────────────────────────
    const sunGroup = new THREE.Group();
    state.sunGroup = sunGroup;

    // Open-quadrant photosphere cutaway (phiStart = Math.PI, phiLength = 1.5*PI leaves front-right (+X, +Z) open!)
    const sunOuterMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.85,
      roughness: 0.45,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const sunOuterCut = new THREE.Mesh(
      new THREE.SphereGeometry(2.7, 36, 28, Math.PI, Math.PI * 1.5),
      sunOuterMat
    );
    const sunOuterFull = new THREE.Mesh(new THREE.SphereGeometry(2.7, 36, 28), sunOuterMat);
    sunOuterFull.visible = false;

    // Radiative zone shell
    const sunRadZone = new THREE.Mesh(
      new THREE.SphereGeometry(1.95, 32, 24, Math.PI, Math.PI * 1.5),
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.95,
        roughness: 0.3,
        side: THREE.DoubleSide,
      })
    );

    // Brilliant glowing fusion core
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 28, 20),
      new THREE.MeshBasicMaterial({
        color: 0xfef9c3,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );

    sunGroup.add(sunOuterCut, sunOuterFull, sunRadZone, sunCore);
    state.sunOuterCut = sunOuterCut;
    state.sunOuterFull = sunOuterFull;
    state.sunRadZone = sunRadZone;
    state.sunCore = sunCore;

    // Animated 3D Proton-Proton Chain inside cutaway opening
    state.ppParticles = createPPParticleStage();
    state.ppStage = state.ppParticles.group;
    state.ppStage.position.set(0.45, 0.0, 0.45);
    sunGroup.add(state.ppStage);
    starRoot.add(sunGroup);

    // ─── MODE 2: MASSIVE STAR ONION-SHELL BURNING LAYERS ─────────────
    const onionGroup = new THREE.Group();
    onionGroup.visible = false;
    state.onionGroup = onionGroup;

    for (let i = 0; i < ONION_LAYERS.length; i++) {
      const layer = ONION_LAYERS[i];
      const isCore = i === ONION_LAYERS.length - 1;
      const geom = isCore
        ? new THREE.SphereGeometry(2.8 * layer.r, 24, 20)
        : new THREE.SphereGeometry(2.8 * layer.r, 32, 24, Math.PI, Math.PI * 1.5);
      const mat = new THREE.MeshStandardMaterial({
        color: layer.color,
        emissive: layer.emissive,
        emissiveIntensity: isCore ? 0.55 : 0.72,
        roughness: isCore ? 0.3 : 0.42,
        metalness: isCore ? 0.75 : 0.08,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geom, mat);
      onionGroup.add(mesh);
      state.onionCutMeshes.push(mesh);
    }

    const onionFullSphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 36, 28),
      new THREE.MeshStandardMaterial({
        color: 0xea580c,
        emissive: 0xc2410c,
        emissiveIntensity: 0.9,
        roughness: 0.45,
      })
    );
    onionFullSphere.visible = false;
    onionGroup.add(onionFullSphere);
    state.onionFullSphere = onionFullSphere;
    starRoot.add(onionGroup);

    root.add(starRoot);
    parentGroup.add(root);
  },

  update(nextParams) {
    state.params = { ...nextParams };
    const isOnion = state.params.starMode === 'massiveOnion';
    const open = Boolean(state.params.cutawayOpen);

    if (state.sunGroup) state.sunGroup.visible = !isOnion;
    if (state.onionGroup) state.onionGroup.visible = isOnion;

    // Scale star size gently with M^0.22 so it stays comfortably framed
    const rScale = clamp(0.84 + Math.pow(state.params.starMassSolar, 0.24) * 0.22, 0.85, 1.32);
    if (state.starRoot) state.starRoot.scale.setScalar(rScale);

    // Update photosphere & corona tint from stellar mass
    const tint = starTintFromMass(state.params.starMassSolar);
    if (state.sunOuterCut) {
      state.sunOuterCut.material.color.copy(tint);
      state.sunOuterCut.material.emissive.copy(tint).multiplyScalar(0.65);
      state.sunOuterCut.visible = open;
    }
    if (state.sunOuterFull) state.sunOuterFull.visible = !open;
    if (state.sunRadZone) state.sunRadZone.visible = open;
    if (state.sunCore) state.sunCore.visible = open;
    if (state.ppStage) state.ppStage.visible = open;
    if (state.coronaHalo) state.coronaHalo.material.color.copy(isOnion ? new THREE.Color(0xf97316) : tint);

    for (const m of state.onionCutMeshes) m.visible = open;
    if (state.onionFullSphere) state.onionFullSphere.visible = !open;

    // Update 3D floating annotations
    if (!isOnion && open) {
      setDynamicLabel(
        state.labels,
        state.sunGroup,
        'ppStep1',
        'Step 1: p + p → ²H + e⁺ + ν',
        new THREE.Vector3(2.95, 1.55, 1.15),
        { color: '#fda4af', fontSize: 22 }
      );
      setDynamicLabel(
        state.labels,
        state.sunGroup,
        'ppStep2',
        'Step 2: ²H + p → ³He + γ',
        new THREE.Vector3(3.15, 0.55, 1.15),
        { color: '#fde047', fontSize: 22 }
      );
      setDynamicLabel(
        state.labels,
        state.sunGroup,
        'ppStep3',
        'Step 3: ³He + ³He → ⁴He + 2p',
        new THREE.Vector3(3.05, -0.5, 1.15),
        { color: '#6ee7b7', fontSize: 22 }
      );
    } else {
      for (const k of ['ppStep1', 'ppStep2', 'ppStep3']) {
        const lbl = state.labels.get(k);
        if (lbl) lbl.visible = false;
      }
    }

    if (isOnion && open) {
      setDynamicLabel(state.labels, state.onionGroup, 'oH', 'H → He Shell', new THREE.Vector3(2.75, 1.9, 0.9), {
        color: '#fbbf24',
        fontSize: 21,
      });
      setDynamicLabel(state.labels, state.onionGroup, 'oC', 'He → C → O Shells', new THREE.Vector3(2.95, 0.85, 0.9), {
        color: '#6ee7b7',
        fontSize: 21,
      });
      setDynamicLabel(state.labels, state.onionGroup, 'oSi', 'O → Si → Fe Burning', new THREE.Vector3(2.85, -0.15, 0.9), {
        color: '#7dd3fc',
        fontSize: 21,
      });
      setDynamicLabel(state.labels, state.onionGroup, 'oFe', 'Inert ⁵⁶Fe Core (Supernova!)', new THREE.Vector3(2.65, -1.2, 0.9), {
        color: '#fda4af',
        fontSize: 21,
      });
    } else {
      for (const k of ['oH', 'oC', 'oSi', 'oFe']) {
        const lbl = state.labels.get(k);
        if (lbl) lbl.visible = false;
      }
    }

    updateHUDAndGraph();
  },

  tick(elapsed, dt) {
    if (!state.params) return;

    // Gentle cosmic starfield drift & corona pulse
    if (state.starField) state.starField.rotation.y = elapsed * 0.015;
    if (state.coronaHalo) {
      state.coronaHalo.scale.setScalar(1 + 0.035 * Math.sin(elapsed * 2.4));
    }

    // Animate 3-step proton–proton chain inside solar core cutaway (9-second repeating cycle)
    if (state.params.starMode === 'sunPP' && state.params.cutawayOpen && state.ppParticles) {
      const rateSpeed = 0.75 + clamp((state.params.coreTempMK - 8) / 37, 0, 1) * 1.15;
      state.ppCycleT = (state.ppCycleT + dt * rateSpeed) % 9.0;
      const t = state.ppCycleT;
      const { protons, neutrons, positrons, neutrinos, gammaRings } = state.ppParticles;

      if (t < 3.0) {
        // STEP 1 (0–3s): Two pairs of p + p fuse into two deuterons (p+n) + 2 e⁺ + 2 ν
        const u = clamp(t / 1.8, 0, 1);
        const post = clamp((t - 1.8) / 1.2, 0, 1);

        // Pair A (upper) & Pair B (lower)
        const sep = lerp(0.9, 0.14, u);
        protons[0].position.set(-sep, 0.75, 0);
        protons[1].position.set(sep, 0.75, 0);
        protons[2].position.set(-sep, -0.75, 0);
        protons[3].position.set(sep, -0.75, 0);
        // Reserve protons waiting for Step 2
        protons[4].position.set(1.35, 1.05, 0.35);
        protons[5].position.set(1.35, -1.05, 0.35);

        const fused = t >= 1.75;
        protons[1].visible = !fused;
        protons[3].visible = !fused;
        neutrons[0].visible = fused;
        neutrons[1].visible = fused;
        neutrons[0].position.set(0.14, 0.75, 0);
        neutrons[1].position.set(0.14, -0.75, 0);

        for (let i = 0; i < 2; i++) {
          const sy = i === 0 ? 0.75 : -0.75;
          positrons[i].visible = fused;
          neutrinos[i].visible = fused;
          positrons[i].position.set(0.2 + post * 1.5, sy + post * 0.65, 0.25 + post * 0.8);
          neutrinos[i].position.set(-0.2 - post * 2.1, sy + post * 0.45, 0.35 + post * 1.2);
          gammaRings[i].visible = false;
        }
      } else if (t < 6.0) {
        // STEP 2 (3–6s): d + p -> ³He + γ (for both branches)
        const u = clamp((t - 3.0) / 1.7, 0, 1);
        const post = clamp((t - 4.7) / 1.3, 0, 1);

        protons[0].position.set(-0.14, 0.75, 0);
        neutrons[0].visible = true;
        neutrons[0].position.set(0.14, 0.75, 0);
        protons[4].position.set(lerp(1.35, 0.0, u), lerp(1.05, 0.96, u), lerp(0.35, 0, u));

        protons[2].position.set(-0.14, -0.75, 0);
        neutrons[1].visible = true;
        neutrons[1].position.set(0.14, -0.75, 0);
        protons[5].position.set(lerp(1.35, 0.0, u), lerp(-1.05, -0.96, u), lerp(0.35, 0, u));

        protons[1].visible = false;
        protons[3].visible = false;

        for (let i = 0; i < 2; i++) {
          positrons[i].visible = false;
          neutrinos[i].visible = false;
          const sy = i === 0 ? 0.75 : -0.75;
          gammaRings[i].visible = t >= 4.65;
          gammaRings[i].position.set(0, sy, 0.15);
          gammaRings[i].scale.setScalar(0.3 + post * 2.3);
          gammaRings[i].material.opacity = (1 - post) * 0.9;
        }
      } else {
        // STEP 3 (6–9s): ³He + ³He -> ⁴He (2p + 2n) + 2 free protons!
        const u = clamp((t - 6.0) / 1.4, 0, 1);
        const post = clamp((t - 7.4) / 1.6, 0, 1);
        const yOff = lerp(0.75, 0.13, u);

        // Bound ⁴He tetrahedron at center: protons[0], protons[2], neutrons[0], neutrons[1]
        protons[0].position.set(-0.14, yOff, 0.08);
        neutrons[0].visible = true;
        neutrons[0].position.set(0.14, yOff, -0.08);
        protons[2].position.set(-0.14, -yOff, -0.08);
        neutrons[1].visible = true;
        neutrons[1].position.set(0.14, -yOff, 0.08);

        // Two liberated protons fly away ready for next chain
        protons[4].position.set(post * 1.65, yOff + 0.2 + post * 1.1, post * 0.7);
        protons[5].position.set(-post * 1.55, -yOff - 0.2 - post * 1.1, post * 0.7);
        protons[1].visible = false;
        protons[3].visible = false;

        for (let i = 0; i < 2; i++) {
          positrons[i].visible = false;
          neutrinos[i].visible = false;
          gammaRings[i].visible = t >= 7.35;
          gammaRings[i].position.set(0, 0, 0.15);
          gammaRings[i].scale.setScalar(0.4 + post * 3.1 * (i === 0 ? 1 : 0.7));
          gammaRings[i].material.opacity = (1 - post) * 0.95;
        }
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
    state.onionCutMeshes = [];
    state.ppParticles = null;
  },
};
