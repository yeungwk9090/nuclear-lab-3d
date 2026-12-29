import * as THREE from 'three';
import {
  RAD_COLORS,
  clamp,
  makeAnodizedMat,
  makeGlassMat,
  makeEmissiveMat,
  createArrow3D,
  createDynamicLine,
  createDigitalMeter,
  setDynamicLabel,
  hideLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

// Complete Uranium-238 (4n + 2) series: 8 α + 6 β⁻ -> 206Pb
const U238_CHAIN = [
  { sym: 'U', Z: 92, A: 238, hl: '4.47×10⁹ y', next: 'α' },
  { sym: 'Th', Z: 90, A: 234, hl: '24.1 d', next: 'β⁻' },
  { sym: 'Pa', Z: 91, A: 234, hl: '1.17 min', next: 'β⁻' },
  { sym: 'U', Z: 92, A: 234, hl: '2.45×10⁵ y', next: 'α' },
  { sym: 'Th', Z: 90, A: 230, hl: '7.54×10⁴ y', next: 'α' },
  { sym: 'Ra', Z: 88, A: 226, hl: '1600 y', next: 'α' },
  { sym: 'Rn', Z: 86, A: 222, hl: '3.82 d', next: 'α' },
  { sym: 'Po', Z: 84, A: 218, hl: '3.10 min', next: 'α' },
  { sym: 'Pb', Z: 82, A: 214, hl: '26.8 min', next: 'β⁻' },
  { sym: 'Bi', Z: 83, A: 214, hl: '19.9 min', next: 'β⁻' },
  { sym: 'Po', Z: 84, A: 214, hl: '164 µs', next: 'α' },
  { sym: 'Pb', Z: 82, A: 210, hl: '22.3 y', next: 'β⁻' },
  { sym: 'Bi', Z: 83, A: 210, hl: '5.01 d', next: 'β⁻' },
  { sym: 'Po', Z: 84, A: 210, hl: '138 d', next: 'α' },
  { sym: 'Pb', Z: 82, A: 206, hl: 'Stable', next: 'Stable' },
];

// Complete Thorium-232 (4n) series: 6 α + 4 β⁻ -> 208Pb
const TH232_CHAIN = [
  { sym: 'Th', Z: 90, A: 232, hl: '1.40×10¹⁰ y', next: 'α' },
  { sym: 'Ra', Z: 88, A: 228, hl: '5.75 y', next: 'β⁻' },
  { sym: 'Ac', Z: 89, A: 228, hl: '6.15 h', next: 'β⁻' },
  { sym: 'Th', Z: 90, A: 228, hl: '1.91 y', next: 'α' },
  { sym: 'Ra', Z: 88, A: 224, hl: '3.66 d', next: 'α' },
  { sym: 'Rn', Z: 86, A: 220, hl: '55.6 s', next: 'α' },
  { sym: 'Po', Z: 84, A: 216, hl: '0.145 s', next: 'α' },
  { sym: 'Pb', Z: 82, A: 212, hl: '10.6 h', next: 'β⁻' },
  { sym: 'Bi', Z: 83, A: 212, hl: '60.6 min', next: 'β⁻' },
  { sym: 'Po', Z: 84, A: 212, hl: '0.30 µs', next: 'α' },
  { sym: 'Pb', Z: 82, A: 208, hl: 'Stable', next: 'Stable' },
];

function nodeTo3D(Z, A, idx) {
  const x = (Z - 87) * 0.96;        // Z in [82, 92] -> x in [-4.8, +4.8]
  const y = 0.65 + (A - 205) * 0.145; // A in [206, 238] -> y in [0.8, 5.44]
  const z = -0.35 + idx * 0.055;    // Gentle waterfall depth cascade
  return new THREE.Vector3(x, y, z);
}

/** Exact Bateman equations for A -> B -> C with N_A(0)=1, N_B(0)=0, N_C(0)=0. */
function evalBateman(tau, r) {
  const lA = Math.LN2;
  const lB = Math.LN2 / Math.max(0.02, r);
  const nA = Math.exp(-lA * tau);
  let nB;
  if (Math.abs(lB - lA) > 1e-4) {
    nB = (lA / (lB - lA)) * (Math.exp(-lA * tau) - Math.exp(-lB * tau));
  } else {
    nB = lA * tau * Math.exp(-lA * tau);
  }
  nB = Math.max(0, nB);
  const nC = clamp(1 - nA - nB, 0, 1);
  // Activities normalized to initial parent activity A_A(0) = lA
  const actA = nA;
  const actB = (lB / lA) * nB;
  return { nA, nB, nC, actA, actB };
}

let state = null;

function buildChainStage() {
  const group = new THREE.Group();

  // Translucent dark coordinate backplane for A vs Z waterfall
  const backplate = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 5.8, 0.14),
    makeAnodizedMat(0x0b1322, 0.55, 0.5)
  );
  backplate.position.set(0, 3.05, -0.78);
  group.add(backplate);

  // Subtle horizontal mass-number grid lines (A = 206, 214, 222, 230, 238)
  const gridMat = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.55 });
  for (let A = 206; A <= 238; A += 4) {
    const y = 0.65 + (A - 205) * 0.145;
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-5.5, y, -0.68),
      new THREE.Vector3(5.5, y, -0.68),
    ]);
    group.add(new THREE.Line(g, gridMat));
  }
  // Vertical atomic-number grid lines (Z = 82..92)
  for (let Z = 82; Z <= 92; Z += 2) {
    const x = (Z - 87) * 0.96;
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, 0.45, -0.68),
      new THREE.Vector3(x, 5.65, -0.68),
    ]);
    group.add(new THREE.Line(g, gridMat));
  }

  // Dynamic container rebuilt only when switching U238 <-> Th232
  const nodesHolder = new THREE.Group();
  group.add(nodesHolder);

  // Animated luminous selection beacon + pulse ring
  const beacon = new THREE.Group();
  const beaconRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.042, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.95, toneMapped: false })
  );
  const beaconHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 14),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.32, toneMapped: false })
  );
  beacon.add(beaconRing, beaconHalo);
  group.add(beacon);

  // Animated transition pulse traveling along current step arrow
  const stepPulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 10),
    makeEmissiveMat(RAD_COLORS.ALPHA, 1.5)
  );
  stepPulse.visible = false;
  group.add(stepPulse);

  return {
    group,
    nodesHolder,
    beacon,
    beaconRing,
    stepPulse,
    builtSeries: '',
    nodePositions: [],
  };
}

function rebuildChainNodes(chainStage, seriesKey) {
  if (chainStage.builtSeries === seriesKey) return;
  while (chainStage.nodesHolder.children.length > 0) {
    const c = chainStage.nodesHolder.children[0];
    chainStage.nodesHolder.remove(c);
    disposeObject3D(c);
  }

  const chain = seriesKey === 'Th232' ? TH232_CHAIN : U238_CHAIN;
  const positions = chain.map((n, idx) => nodeTo3D(n.Z, n.A, idx));
  chainStage.nodePositions = positions;

  const sphereGeom = new THREE.SphereGeometry(0.2, 18, 14);
  for (let i = 0; i < chain.length; i++) {
    const item = chain[i];
    const pos = positions[i];
    const isStart = i === 0;
    const isEnd = i === chain.length - 1;
    const col = isStart
      ? 0xfacc15
      : isEnd
        ? RAD_COLORS.SAFE
        : item.next === 'α'
          ? RAD_COLORS.ALPHA
          : RAD_COLORS.BETA_MINUS;

    const nodeMesh = new THREE.Mesh(
      sphereGeom,
      makeEmissiveMat(col, isStart || isEnd ? 0.95 : 0.6, 0.25)
    );
    nodeMesh.position.copy(pos);
    nodeMesh.scale.setScalar(isStart || isEnd ? 1.24 : 1.0);
    chainStage.nodesHolder.add(nodeMesh);

    // Connecting arrow to next nuclide
    if (i < chain.length - 1) {
      const nextPos = positions[i + 1];
      const isAlpha = item.next === 'α';
      const arrCol = isAlpha ? RAD_COLORS.ALPHA : RAD_COLORS.BETA_MINUS;
      const arr = createArrow3D(arrCol, 0.036, 0.1, 0.26);
      const dir = new THREE.Vector3().subVectors(nextPos, pos).normalize();
      const p1 = pos.clone().addScaledVector(dir, 0.23);
      const p2 = nextPos.clone().addScaledVector(dir, -0.23);
      arr.setEndpoints(p1, p2, 0.92, arrCol);
      chainStage.nodesHolder.add(arr);
    }
  }

  chainStage.builtSeries = seriesKey;
}

function buildBatemanStage() {
  const group = new THREE.Group();

  const cols = [
    { key: 'A', x: -3.5, color: RAD_COLORS.ALPHA, title: 'Parent A' },
    { key: 'B', x: 0.0, color: RAD_COLORS.BETA_MINUS, title: 'Daughter B' },
    { key: 'C', x: 3.5, color: RAD_COLORS.SAFE, title: 'Stable C' },
  ];

  const bars = {};
  const maxBarH = 4.2;

  for (const c of cols) {
    // Pedestal base
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.18, 0.24, 32),
      makeAnodizedMat(0x162033, 0.42, 0.72)
    );
    ped.position.set(c.x, 0.12, 0);
    ped.receiveShadow = true;
    group.add(ped);

    // Outer glass cylinder column
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.86, maxBarH + 0.18, 32, 1, true),
      makeGlassMat({ color: 0xcbe8ff, opacity: 0.22, transmission: 0.65 })
    );
    glass.position.set(c.x, 0.24 + (maxBarH + 0.18) / 2, 0);
    group.add(glass);

    // Glowing inner fluid bar (unit height cylinder scaled in Y!)
    const barMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.74, 0.74, 1.0, 28),
      makeEmissiveMat(c.color, 0.75, 0.22)
    );
    barMesh.position.set(c.x, 0.24 + 0.5, 0);
    group.add(barMesh);

    bars[c.key] = { mesh: barMesh, x: c.x, maxBarH };
  }

  // Secondary activity gauge side-bars next to A and B to compare A_A vs A_B directly!
  const actBarA = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 1.0, 0.24),
    makeEmissiveMat(0xfacc15, 0.9)
  );
  actBarA.position.set(-2.22, 0.24, 0.5);
  const actBarB = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 1.0, 0.24),
    makeEmissiveMat(0x22d3ee, 0.9)
  );
  actBarB.position.set(1.28, 0.24, 0.5);
  group.add(actBarA, actBarB);

  // Connecting transfer conduits A -> B and B -> C
  const pipeAB = createArrow3D(RAD_COLORS.ALPHA, 0.05, 0.14, 0.34);
  pipeAB.setEndpoints(new THREE.Vector3(-2.55, 2.35, 0), new THREE.Vector3(-0.95, 2.35, 0), 0.85, RAD_COLORS.ALPHA);
  const pipeBC = createArrow3D(RAD_COLORS.BETA_MINUS, 0.05, 0.14, 0.34);
  pipeBC.setEndpoints(new THREE.Vector3(0.95, 2.35, 0), new THREE.Vector3(2.55, 2.35, 0), 0.85, RAD_COLORS.BETA_MINUS);
  group.add(pipeAB, pipeBC);

  // Animated flow particles in conduits A->B and B->C
  const flowParticles = [];
  const pGeom = new THREE.SphereGeometry(0.08, 10, 8);
  for (let i = 0; i < 12; i++) {
    const isAB = i < 6;
    const m = new THREE.Mesh(
      pGeom,
      makeEmissiveMat(isAB ? RAD_COLORS.ALPHA : RAD_COLORS.BETA_MINUS, 1.35)
    );
    group.add(m);
    flowParticles.push({ mesh: m, isAB, phase: (i % 6) / 6 });
  }

  // Digital equilibrium meter in front
  const eqMeter = createDigitalMeter({
    title: 'Activity Ratio A_B / A_A',
    accent: '#22d3ee',
    width: 2.8,
    height: 1.32,
    depth: 0.65,
  });
  eqMeter.position.set(0, 0.02, 2.35);
  group.add(eqMeter);

  // Reference level dashed line connecting top of Activity A and Activity B bars
  const eqLine = createDynamicLine(2, 0xfacc15, 0.75);
  group.add(eqLine);

  return { group, bars, actBarA, actBarB, flowParticles, eqMeter, eqLine };
}

function updateReadoutsAndGraph() {
  if (!state) return;
  const { params, ui, chainStage, batemanStage, labels, root, batemanTau } = state;

  if (params.seriesMode !== 'bateman') {
    const chain = params.seriesMode === 'Th232' ? TH232_CHAIN : U238_CHAIN;
    const idx = clamp(Math.round(params.stepIndex), 0, chain.length - 1);
    const cur = chain[idx];
    const start = chain[0];
    const end = chain[chain.length - 1];

    // Count emitted so far and remaining
    let alphaDone = 0;
    let betaDone = 0;
    let alphaRem = 0;
    let betaRem = 0;
    for (let i = 0; i < chain.length - 1; i++) {
      const isA = chain[i].next === 'α';
      if (i < idx) {
        if (isA) alphaDone++;
        else betaDone++;
      } else {
        if (isA) alphaRem++;
        else betaRem++;
      }
    }
    const totalAlpha = alphaDone + alphaRem;
    const totalBeta = betaDone + betaRem;

    // Position 3D beacon
    const pos = chainStage.nodePositions[idx];
    if (pos) {
      chainStage.beacon.position.copy(pos);
      setDynamicLabel(
        labels,
        root,
        'curNuclide',
        `Step ${idx}: ${cur.A}${cur.sym} (Z=${cur.Z}) · t½=${cur.hl}`,
        new THREE.Vector3(pos.x, pos.y + 0.62, pos.z + 0.35),
        { color: '#fef08a', fontSize: 23, scale: 0.0082 }
      );
    }
    setDynamicLabel(
      labels,
      root,
      'seriesHdr',
      params.seriesMode === 'Th232'
        ? 'Thorium-232 (4n) Series: 6α + 4β⁻ → ²⁰⁸Pb'
        : 'Uranium-238 (4n+2) Series: 8α + 6β⁻ → ²⁰⁶Pb',
      new THREE.Vector3(0, 5.95, -0.4),
      { color: '#7dd3fc', fontSize: 24, scale: 0.0086 }
    );
    hideLabel(labels, 'batA');
    hideLabel(labels, 'batB');
    hideLabel(labels, 'batC');

    ui.setHUD({
      formulaLatex: `{}^{${start.A}}_{${start.Z}}\\text{${start.sym}} \\longrightarrow {}^{${end.A}}_{${end.Z}}\\text{${end.sym}} + ${totalAlpha}\\,{}^{4}_{2}\\text{He} + ${totalBeta}\\,{}^{0}_{-1}e`,
      metrics: [
        { label: `Current (Step ${idx}/${chain.length - 1})`, value: `${cur.A}-${cur.sym} (Z=${cur.Z})`, tone: 'accent' },
        { label: 'Half-Life t½', value: cur.hl, tone: cur.next === 'Stable' ? 'emerald' : 'amber' },
        { label: 'Emitted So Far', value: `${alphaDone}α, ${betaDone}β⁻`, tone: 'rose' },
        { label: 'Remaining to Pb', value: `${alphaRem}α, ${betaRem}β⁻`, tone: 'emerald' },
      ],
      badge: {
        text: cur.next === 'Stable' ? `Reached Stable ${end.A}Pb!` : `Next Transition: ${cur.next} Decay`,
        tone: cur.next === 'Stable' ? 'good' : cur.next === 'α' ? 'alert' : 'info',
      },
      note: `Conservation rule: ΔA = ${start.A - end.A} = 4n_α ⇒ n_α = ${totalAlpha};  ΔZ = ${start.Z - end.Z} = 2n_α − n_β ⇒ n_β = ${totalBeta}.`,
    });

    // Graph: A vs Z staircase + remaining steps table
    const pts = chain.map((c) => ({ x: c.Z, y: c.A }));
    const tableRows = chain.slice(idx, Math.min(chain.length, idx + 6)).map((c, offset) => [
      String(idx + offset),
      `${c.A}-${c.sym} (Z=${c.Z})`,
      c.hl,
      { text: c.next, tone: c.next === 'Stable' ? 'emerald' : c.next === 'α' ? 'rose' : 'accent' },
    ]);

    ui.setGraph({
      title: params.seriesMode === 'Th232' ? 'Thorium-232 (4n) A–Z Staircase' : 'Uranium-238 (4n+2) A–Z Staircase',
      subtitle: 'Diagonal down-left = α (ΔZ=−2, ΔA=−4) · Horizontal right = β⁻ (ΔZ=+1, ΔA=0)',
      xLabel: 'Atomic Number Z',
      yLabel: 'Mass Number A',
      xMin: 81,
      xMax: 93,
      yMin: 204,
      yMax: 240,
      xTicks: 6,
      yTicks: 6,
      formatX: (v) => String(Math.round(v)),
      formatY: (v) => String(Math.round(v)),
      series: [{ points: pts, color: '#38bdf8', width: 2.0 }],
      scatter: chain.map((c, i) => ({
        x: c.Z,
        y: c.A,
        color: i === idx ? '#facc15' : i === chain.length - 1 ? '#34d399' : c.next === 'α' ? '#f43f5e' : '#38bdf8',
        r: i === idx ? 5.0 : 3.2,
      })),
      currentPoint: { x: cur.Z, y: cur.A, color: '#facc15' },
      badgeText: `Step ${idx}: ${cur.A}${cur.sym} · Rem: ${alphaRem}α, ${betaRem}β⁻`,
      table: {
        title: `Upcoming Chain Steps (${alphaRem}α, ${betaRem}β⁻ remaining)`,
        headers: ['Step', 'Nuclide', 't½', 'Decay'],
        rows: tableRows,
      },
    });
  } else {
    // Bateman 3-nuclide equilibrium mode
    hideLabel(labels, 'curNuclide');
    hideLabel(labels, 'seriesHdr');

    const r = params.daughterHalfLifeRatio;
    const b = evalBateman(batemanTau, r);
    const ratioAct = b.actA > 1e-4 ? b.actB / b.actA : 0;

    // Update 3D column heights
    const { bars, actBarA, actBarB, eqMeter, eqLine } = batemanStage;
    const setBar = (barObj, frac) => {
      const h = Math.max(0.04, clamp(frac, 0, 1) * barObj.maxBarH);
      barObj.mesh.scale.y = h;
      barObj.mesh.position.y = 0.24 + h / 2;
    };
    setBar(bars.A, b.nA);
    setBar(bars.B, b.nB);
    setBar(bars.C, b.nC);

    const hActA = Math.max(0.04, clamp(b.actA, 0, 1.2) * 3.2);
    const hActB = Math.max(0.04, clamp(b.actB, 0, 1.2) * 3.2);
    actBarA.scale.y = hActA;
    actBarA.position.y = 0.24 + hActA / 2;
    actBarB.scale.y = hActB;
    actBarB.position.y = 0.24 + hActB / 2;
    eqLine.setPoints([
      new THREE.Vector3(-2.22, 0.24 + hActA, 0.5),
      new THREE.Vector3(1.28, 0.24 + hActB, 0.5),
    ]);

    const regime =
      r <= 0.12
        ? { name: 'Secular Equilibrium (A_B ≈ A_A)', tone: 'good' }
        : r < 1.0
          ? { name: 'Transient Equilibrium (A_B > A_A)', tone: 'info' }
          : { name: 'No Equilibrium (t½B ≥ t½A)', tone: 'warn' };

    eqMeter.setReading(
      `A_B/A_A = ${ratioAct.toFixed(2)}`,
      `t = ${batemanTau.toFixed(2)} t½A`,
      clamp(ratioAct / 1.5, 0, 1)
    );

    setDynamicLabel(
      labels,
      root,
      'batA',
      'Parent A (N_A)',
      new THREE.Vector3(-3.5, 4.9, 0),
      { color: '#fda4af', fontSize: 23, scale: 0.0082 }
    );
    setDynamicLabel(
      labels,
      root,
      'batB',
      `Daughter B (t½B = ${r.toFixed(2)} t½A)`,
      new THREE.Vector3(0, 4.9, 0),
      { color: '#7dd3fc', fontSize: 22, scale: 0.008 }
    );
    setDynamicLabel(
      labels,
      root,
      'batC',
      'Stable C (N_C)',
      new THREE.Vector3(3.5, 4.9, 0),
      { color: '#6ee7b7', fontSize: 23, scale: 0.0082 }
    );

    ui.setHUD({
      formulaLatex: `N_B(t) = N_0 \\frac{\\lambda_A}{\\lambda_B - \\lambda_A}(e^{-\\lambda_A t} - e^{-\\lambda_B t}), \\quad A_B \\approx A_A \\;(\\text{if } t_{1/2,B} \\ll t_{1/2,A})`,
      metrics: [
        { label: 'Time t / t½A', value: `${batemanTau.toFixed(2)} t½A`, tone: 'accent' },
        { label: 'Parent N_A / N₀', value: `${(b.nA * 100).toFixed(1)}%`, tone: 'rose' },
        { label: 'Daughter N_B / N₀', value: `${(b.nB * 100).toFixed(1)}%`, tone: 'amber' },
        { label: 'Activity Ratio A_B/A_A', value: ratioAct.toFixed(2), tone: 'emerald' },
      ],
      badge: { text: regime.name, tone: regime.tone },
      note:
        r <= 0.12
          ? 'Secular equilibrium: when t½B ≪ t½A, daughter activity A_B rapidly rises to equal parent activity A_A (e.g. ²³⁸U → ²³⁴Th).'
          : r < 1.0
            ? `Transient equilibrium: after peak, daughter decays at the parent's rate with A_B/A_A → 1/(1 − r) = ${(1 / (1 - r)).toFixed(2)}.`
            : 'No equilibrium: daughter half-life equals or exceeds parent half-life, so daughter persists long after parent vanishes.',
    });

    // Build Bateman population & activity graphs
    const maxTau = 4.0;
    const ptsNA = [];
    const ptsNB = [];
    const ptsNC = [];
    const ptsActA = [];
    const ptsActB = [];
    for (let t = 0; t <= maxTau + 0.001; t += 0.06) {
      const ev = evalBateman(t, r);
      ptsNA.push({ x: t, y: ev.nA * 100 });
      ptsNB.push({ x: t, y: ev.nB * 100 });
      ptsNC.push({ x: t, y: ev.nC * 100 });
      ptsActA.push({ x: t, y: ev.actA });
      ptsActB.push({ x: t, y: ev.actB });
    }

    ui.setGraph({
      modes: [
        {
          tabLabel: 'Populations N(t)',
          title: `Bateman Chain A → B → C (t½B = ${r.toFixed(2)} t½A)`,
          subtitle: 'Rose: Parent A · Sky: Daughter B · Emerald: Stable C',
          xLabel: 'Time (t / t½A)',
          yLabel: 'Population (% of N₀)',
          xMin: 0,
          xMax: maxTau,
          yMin: 0,
          yMax: 105,
          xTicks: 4,
          yTicks: 5,
          formatX: (v) => `${v.toFixed(1)} t½`,
          formatY: (v) => `${Math.round(v)}%`,
          series: [
            { points: ptsNA, color: '#f43f5e', width: 2.2 },
            { points: ptsNB, color: '#38bdf8', width: 2.2 },
            { points: ptsNC, color: '#34d399', width: 2.0 },
          ],
          currentPoint: { x: batemanTau, y: b.nB * 100, color: '#facc15' },
          badgeText: `N_A=${(b.nA * 100).toFixed(0)}%, N_B=${(b.nB * 100).toFixed(1)}%, N_C=${(b.nC * 100).toFixed(0)}%`,
        },
        {
          tabLabel: 'Activities A_A, A_B',
          title: 'Secular & Transient Activity Equilibrium',
          subtitle: 'Rose: Parent A_A(t) · Cyan: Daughter A_B(t)',
          xLabel: 'Time (t / t½A)',
          yLabel: 'Relative Activity (A / A₀A)',
          xMin: 0,
          xMax: maxTau,
          yMin: 0,
          yMax: 1.15,
          xTicks: 4,
          yTicks: 5,
          formatX: (v) => `${v.toFixed(1)} t½`,
          formatY: (v) => v.toFixed(2),
          series: [
            { points: ptsActA, color: '#f43f5e', width: 2.2 },
            { points: ptsActB, color: '#22d3ee', width: 2.3 },
          ],
          currentPoint: { x: batemanTau, y: b.actB, color: '#facc15' },
          badgeText: `A_B / A_A = ${ratioAct.toFixed(2)}`,
        },
      ],
    });
  }
}

export default {
  id: 'decaySeriesChain',
  title: 'Radioactive Decay Series & Equilibrium',
  shortTitle: 'Decay Series Chain',
  formulaPreview: 'ΔA = 4n_α,  ΔZ = 2n_α − n_β',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2" fill="currentColor"/><path d="M16.5 6.5L12 11h3l-4.5 4.5h3L9 20"/><circle cx="7.5" cy="20" r="2"/></svg>`,
  description:
    'Trace the complete Uranium-238 (4n+2) and Thorium-232 (4n) decay waterfalls down to stable lead in 3D, or switch to the Bateman A → B → C columns to explore secular and transient equilibrium.',
  cameraPreset: {
    pos3D: [0.4, 5.6, 13.6],
    target3D: [0, 2.8, 0],
    view2D: 'side',
    orthoHeight: 8.6,
    target2D: [0, 2.8, 0],
  },
  defaultParams: {
    seriesMode: 'U238',
    stepIndex: 0,
    autoStep: true,
    daughterHalfLifeRatio: 0.2,
  },
  controls: [
    {
      key: 'seriesMode',
      label: 'Decay Chain / Model',
      type: 'segmented',
      options: [
        { value: 'U238', label: 'U-238 (4n+2)' },
        { value: 'Th232', label: 'Th-232 (4n)' },
        { value: 'bateman', label: 'Equilibrium' },
      ],
    },
    {
      key: 'stepIndex',
      label: 'Chain Step Index',
      type: 'range',
      min: 0,
      max: 14,
      step: 1,
      enabledWhen: (p) => p.seriesMode !== 'bateman',
      hint: 'Step down each α (ΔA=−4, ΔZ=−2) and β⁻ (ΔA=0, ΔZ=+1) transition.',
    },
    {
      key: 'autoStep',
      label: 'Auto-Step / Animate',
      type: 'toggle',
    },
    {
      key: 'daughterHalfLifeRatio',
      label: 'Daughter Ratio (t½B / t½A)',
      type: 'range',
      min: 0.05,
      max: 2.0,
      step: 0.05,
      decimals: 2,
      unit: '×',
      enabledWhen: (p) => p.seriesMode === 'bateman',
      hint: 'Set ≤ 0.10× for secular equilibrium (A_B ≈ A_A).',
    },
  ],

  init(parentGroup, ui) {
    const root = new THREE.Group();
    const chainStage = buildChainStage();
    const batemanStage = buildBatemanStage();
    root.add(chainStage.group, batemanStage.group);
    parentGroup.add(root);

    state = {
      root,
      ui,
      chainStage,
      batemanStage,
      labels: new Map(),
      params: { ...this.defaultParams },
      stepTimer: 0,
      pulsePhase: 0,
      batemanTau: 0,
      hudAccum: 0,
    };
  },

  update(nextParams) {
    if (!state) return;
    const modeChanged = nextParams.seriesMode !== state.params.seriesMode;
    const ratioChanged = nextParams.daughterHalfLifeRatio !== state.params.daughterHalfLifeRatio;
    state.params = { ...nextParams };

    const isBateman = nextParams.seriesMode === 'bateman';
    state.chainStage.group.visible = !isBateman;
    state.batemanStage.group.visible = isBateman;

    if (!isBateman) {
      rebuildChainNodes(state.chainStage, nextParams.seriesMode);
      if (modeChanged) state.stepTimer = 0;
    } else if (modeChanged || ratioChanged) {
      state.batemanTau = 0;
    }

    updateReadoutsAndGraph();
  },

  tick(elapsed, dt) {
    if (!state) return;
    const { params, ui, chainStage, batemanStage } = state;

    if (params.seriesMode !== 'bateman') {
      const chain = params.seriesMode === 'Th232' ? TH232_CHAIN : U238_CHAIN;
      const maxIdx = chain.length - 1;
      const idx = clamp(Math.round(params.stepIndex), 0, maxIdx);

      // Pulse ring on current nuclide
      const s = 1 + 0.18 * Math.sin(elapsed * 4.5);
      chainStage.beaconRing.scale.setScalar(s);
      chainStage.beaconRing.rotation.z = elapsed * 1.1;

      // Animate particle pulse gliding down the outgoing transition arrow
      if (idx < maxIdx && chainStage.nodePositions[idx] && chainStage.nodePositions[idx + 1]) {
        chainStage.stepPulse.visible = true;
        state.pulsePhase = (state.pulsePhase + dt * 0.9) % 1;
        chainStage.stepPulse.position.lerpVectors(
          chainStage.nodePositions[idx],
          chainStage.nodePositions[idx + 1],
          state.pulsePhase
        );
        const col = chain[idx].next === 'α' ? RAD_COLORS.ALPHA : RAD_COLORS.BETA_MINUS;
        chainStage.stepPulse.material.color.setHex(col);
        chainStage.stepPulse.material.emissive.setHex(col);
      } else {
        chainStage.stepPulse.visible = false;
      }

      // Auto-step along the chain
      if (params.autoStep) {
        state.stepTimer += dt;
        if (state.stepTimer >= 1.45) {
          state.stepTimer = 0;
          const nextIdx = idx >= maxIdx ? 0 : idx + 1;
          ui.audio.playScintillation({
            pitch: nextIdx === maxIdx ? 1560 : chain[idx]?.next === 'α' ? 880 : 1220,
            gain: 0.1,
          });
          ui.setParams({ stepIndex: nextIdx });
        }
      }
    } else {
      // Bateman equilibrium animation
      if (params.autoStep) {
        state.batemanTau += dt * 0.28;
        if (state.batemanTau > 4.0) state.batemanTau = 0;
      }

      const b = evalBateman(state.batemanTau, params.daughterHalfLifeRatio);
      for (const fp of batemanStage.flowParticles) {
        const rate = fp.isAB ? b.actA : b.actB;
        fp.phase = (fp.phase + dt * (0.25 + clamp(rate, 0, 1.5) * 1.1)) % 1;
        fp.mesh.visible = rate > 0.015;
        const x0 = fp.isAB ? -2.55 : 0.95;
        const x1 = fp.isAB ? -0.95 : 2.55;
        fp.mesh.position.set(x0 + (x1 - x0) * fp.phase, 2.35, 0);
      }

      state.hudAccum += dt;
      if (state.hudAccum >= 0.25) {
        state.hudAccum = 0;
        updateReadoutsAndGraph();
      }
    }
  },

  dispose() {
    if (state) {
      state.labels.clear();
      state = null;
    }
  },
};
