/**
 * Experiment: Pressurized Water Reactor (PWR) Power Plant
 *
 * 3D Apparatus: Cutaway Pressurized Water Reactor station featuring:
 *  - Left: Reinforced containment dome cutaway, Reactor Pressure Vessel (RPV) with glowing
 *    Cherenkov-blue core, fuel assemblies, and vertically draggable control rod bank.
 *  - Center-Left: Pressurized primary water loop & Steam Generator heat exchanger.
 *  - Center-Right: Secondary steam loop driving a spinning 3D Steam Turbine & AC Generator,
 *    condenser with tertiary blue cooling loop, and power-grid digital output meter.
 */
import * as THREE from 'three';
import {
  LAB_CONSTANTS,
  PHYS,
  clamp,
  lerp,
  makeAnodizedMat,
  makeBrassMat,
  makeCopperMat,
  makeGlassMat,
  makeIronMat,
  makeMetalMat,
  makeEmissiveMat,
  createDigitalMeter,
  createDragHandle,
  createTubeWire,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const RPV_X = -4.6;
const RPV_Y = 2.15;
const SG_X = -1.25;
const TURB_X = 2.25;
const GEN_X = 4.25;

const ROD_TOP_Y = RPV_Y + 2.35; // 10% depth (withdrawn, max power)
const ROD_BOT_Y = RPV_Y + 0.85; // 100% depth (fully inserted SCRAM)

function computeReactorState(p) {
  const rodFrac = clamp((100 - p.controlRodPct) / 90, 0, 1);
  // Smooth monotonic thermal output 0–3000 MWth
  const thermalMW = 3000 * Math.pow(rodFrac, 1.12);
  const eff = clamp(p.efficiencyPct / 100, 0.25, 0.42);
  const electricMW = thermalMW * eff;
  const wasteMW = thermalMW - electricMW;

  const flowFrac = clamp(p.primaryFlowPct / 100, 0.3, 1.0);
  // Primary core temperature rises sharply if coolant flow drops at high thermal power
  const coreTempC =
    thermalMW < 5
      ? 55
      : 270 + 35 * Math.pow(thermalMW / 3000, 0.4) + (48 * (thermalMW / 3000)) / flowFrac;

  // Mass converted directly to energy per day: Δm = E / c²
  const energyDayJ = thermalMW * 1e6 * 86400;
  const deltaMassDayKg = energyDayJ / (PHYS.C * PHYS.C);
  const deltaMassDayG = deltaMassDayKg * 1000;
  // Approximate ²³⁵U fissioned per day (~82 TJ/kg)
  const u235ConsumedKgDay = energyDayJ / 8.2e13;

  return {
    rodFrac,
    thermalMW,
    electricMW,
    wasteMW,
    coreTempC,
    deltaMassDayG,
    u235ConsumedKgDay,
    isScram: p.controlRodPct >= 98,
    isHotWarning: coreTempC >= 355,
  };
}

const state = {
  root: null,
  ui: null,
  params: null,
  labels: new Map(),

  coreGlowMat: null,
  fuelMats: [],
  rodBank: null,
  rodHandle: null,
  turbineRotor: null,
  genRotor: null,
  meter: null,

  primaryCurve: null,
  steamCurve: null,
  coolingCurve: null,
  primaryBeads: [],
  steamBeads: [],
  coolingBeads: [],

  smoothPowerFrac: 0.55,
  turbineAngle: 0,
};

function drawSankeyPreview(ctx, w, h, info, params) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#070e1b';
  ctx.fillRect(0, 0, w, h);

  const pTh = info.thermalMW;
  const pEl = info.electricMW;
  const pWaste = info.wasteMW;
  const fracTh = clamp(pTh / 3000, 0, 1);

  // Header
  ctx.fillStyle = '#94a3b8';
  ctx.font = "600 10px 'JetBrains Mono', monospace";
  ctx.textAlign = 'left';
  ctx.fillText(`CORE P_th: ${pTh.toFixed(0)} MW`, 10, 16);
  ctx.fillStyle = info.isHotWarning ? '#fb7185' : '#38bdf8';
  ctx.textAlign = 'right';
  ctx.fillText(`T = ${info.coreTempC.toFixed(0)} °C`, w - 10, 16);

  // Sankey flow trunk (left -> middle)
  const trunkH = Math.max(4, fracTh * 72);
  const trunkY = 74 - trunkH / 2;

  ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
  ctx.fillRect(12, 34, w - 24, 82);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.strokeRect(12, 34, w - 24, 82);

  if (fracTh > 0.005) {
    const elH = trunkH * (params.efficiencyPct / 100);
    const wasteH = trunkH - elH;

    // Input nuclear heat bar
    const gradIn = ctx.createLinearGradient(16, 0, 108, 0);
    gradIn.addColorStop(0, '#f59e0b');
    gradIn.addColorStop(1, '#fbbf24');
    ctx.fillStyle = gradIn;
    ctx.fillRect(16, trunkY, 84, trunkH);

    // Upper branch: Electrical Output (emerald)
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(100, trunkY);
    ctx.bezierCurveTo(138, trunkY, 146, 40, 186, 40);
    ctx.lineTo(230, 40);
    ctx.lineTo(230, 40 + elH);
    ctx.lineTo(186, 40 + elH);
    ctx.bezierCurveTo(146, 40 + elH, 138, trunkY + elH, 100, trunkY + elH);
    ctx.closePath();
    ctx.fill();

    // Lower branch: Condenser Waste Heat (rose/orange)
    ctx.fillStyle = 'rgba(251, 113, 133, 0.85)';
    ctx.beginPath();
    ctx.moveTo(100, trunkY + elH);
    ctx.bezierCurveTo(138, trunkY + elH, 146, 110 - wasteH, 186, 110 - wasteH);
    ctx.lineTo(230, 110 - wasteH);
    ctx.lineTo(230, 110);
    ctx.lineTo(186, 110);
    ctx.bezierCurveTo(146, 110, 138, trunkY + trunkH, 100, trunkY + trunkH);
    ctx.closePath();
    ctx.fill();
  }

  // Labels inside Sankey box
  ctx.font = "700 10px 'JetBrains Mono', monospace";
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fef3c7';
  ctx.fillText('Nuclear', 20, 72);
  ctx.fillText('100%', 20, 84);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#a7f3d0';
  ctx.fillText(`Grid ${pEl.toFixed(0)} MW (${params.efficiencyPct}%)`, w - 16, 52);
  ctx.fillStyle = '#fecdd3';
  ctx.fillText(`Condenser ${pWaste.toFixed(0)} MW`, w - 16, 106);

  // Bottom E = Δmc² mass-conversion strip
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fillRect(10, 126, w - 20, 40);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.strokeRect(10, 126, w - 20, 40);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#7dd3fc';
  ctx.font = "600 10px 'JetBrains Mono', monospace";
  ctx.fillText(`Δm/day = E/c² : ${info.deltaMassDayG.toFixed(2)} g/day`, 18, 142);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`²³⁵U fissioned: ${info.u235ConsumedKgDay.toFixed(2)} kg/day`, 18, 158);
}

function updateAudio(info, params) {
  if (!state.ui?.audio) return;
  const powerIntensity = clamp(info.thermalMW / 3000, 0, 1);
  const flowIntensity = clamp(params.primaryFlowPct / 100, 0.25, 1) * 0.25;
  const intensity = info.isScram ? 0.06 : clamp(0.15 + powerIntensity * 0.7 + flowIntensity, 0, 0.95);
  state.ui.audio.setContinuous({ kind: 'reactor', intensity });
}

function updateReadoutsAndGraph() {
  const { ui, params } = state;
  if (!ui || !params) return;

  const info = computeReactorState(params);

  let badgeText = 'Normal Power Operation';
  let badgeTone = 'good';
  if (info.isScram) {
    badgeText = 'SCRAM Shutdown';
    badgeTone = 'info';
  } else if (info.isHotWarning) {
    badgeText = 'High Core Temp — Raise Coolant Flow!';
    badgeTone = 'alert';
  } else if (info.thermalMW > 2600) {
    badgeText = 'Full Grid Load';
    badgeTone = 'warn';
  }

  ui.setHUD({
    formulaLatex: 'P_{\\text{el}} = \\eta P_{\\text{th}}, \\quad \\Delta m = \\frac{P_{\\text{th}} t}{c^2}',
    formulaText: 'P_el = η P_th, Δm = E / c²',
    badge: { text: badgeText, tone: badgeTone },
    metrics: [
      { label: 'Thermal P_th', value: `${info.thermalMW.toFixed(0)} MW`, tone: 'amber' },
      { label: 'Electric P_el', value: `${info.electricMW.toFixed(0)} MWe`, tone: 'emerald' },
      { label: 'Core Temp T', value: `${info.coreTempC.toFixed(0)} °C`, tone: info.isHotWarning ? 'rose' : 'accent' },
      { label: 'Δm / day (E/c²)', value: `${info.deltaMassDayG.toFixed(2)} g/day`, tone: 'amber' },
      { label: '²³⁵U Used / day', value: `${info.u235ConsumedKgDay.toFixed(2)} kg` },
    ],
    note:
      info.isScram
        ? 'Control rods fully inserted (100%): chain reaction halted! Click Restart to restore power.'
        : 'Pressurized primary water (~155 atm) never boils; heat transfers via the Steam Generator to drive the turbine!',
  });

  if (state.meter) {
    state.meter.setReading(
      `${info.electricMW.toFixed(0)} MWe`,
      `P_th ${info.thermalMW.toFixed(0)} MW · ${info.coreTempC.toFixed(0)}°C`,
      clamp(info.electricMW / 1200, 0, 1)
    );
    state.meter.flashLed(
      info.isScram ? 0.25 : 1.5,
      info.isHotWarning ? 0xef4444 : info.isScram ? 0x38bdf8 : 0x34d399
    );
  }

  ui.setImagePreview({
    title: 'Energy Flow (Sankey)',
    badge: info.isScram ? 'OFFLINE' : `${params.efficiencyPct}% η`,
    badgeTone: info.isHotWarning ? 'real' : info.isScram ? 'virtual' : 'infinity',
    caption: `Grid: ${info.electricMW.toFixed(0)} MWe · Δm = ${info.deltaMassDayG.toFixed(2)} g/day`,
    draw: (ctx, w, h) => drawSankeyPreview(ctx, w, h, info, params),
  });

  // Graph: Power & Scaled Core Temperature vs Control Rod Depth
  const thPts = [];
  const elPts = [];
  const tempScaledPts = [];
  for (let rod = 10; rod <= 100; rod += 3) {
    const r = computeReactorState({ ...params, controlRodPct: rod });
    thPts.push({ x: rod, y: r.thermalMW });
    elPts.push({ x: rod, y: r.electricMW });
    // Scale temperature 0–400 °C onto 0–3000 axis (×7.5) for clean overlay
    tempScaledPts.push({ x: rod, y: r.coreTempC * 7.5 });
  }

  ui.setGraph({
    title: 'PWR Power & Core Temp vs Control Rod Depth',
    subtitle: 'Amber: P_th (MW) · Emerald: P_el (MWe) · Rose: T_core (×7.5 °C)',
    xLabel: 'Control Rod Depth (%)',
    yLabel: 'Power (MW)',
    xMin: 10,
    xMax: 100,
    yMin: 0,
    yMax: 3200,
    xTicks: 6,
    yTicks: 4,
    formatX: (v) => `${Math.round(v)}%`,
    formatY: (v) => `${Math.round(v)}`,
    badgeText: `P_el = ${info.electricMW.toFixed(0)} MWe · Δm = ${info.deltaMassDayG.toFixed(2)} g/day`,
    guides: [
      { y: 1000, color: 'rgba(52,211,153,0.45)', dash: [4, 4], label: '1000 MWe Grid Reference' },
    ],
    series: [
      { color: '#fbbf24', width: 2.1, fill: 'rgba(251,191,36,0.10)', points: thPts },
      { color: '#34d399', width: 2.2, points: elPts },
      { color: '#fb7185', width: 1.6, dash: [4, 3], points: tempScaledPts },
    ],
    currentPoint: { x: params.controlRodPct, y: info.electricMW, color: '#34d399' },
    table: {
      title: 'PWR Energy & Mass-Conversion Audit',
      headers: ['Quantity', 'Value', 'HKDSE Physics Note'],
      rows: [
        ['Thermal Power P_th', { text: `${info.thermalMW.toFixed(0)} MW`, tone: 'amber' }, 'Fission heat in RPV'],
        ['Electrical Power P_el', { text: `${info.electricMW.toFixed(0)} MWe`, tone: 'emerald' }, `η = ${params.efficiencyPct}% Carnot-limited`],
        ['Condenser Waste Heat', { text: `${info.wasteMW.toFixed(0)} MW`, tone: 'rose' }, 'Rejected to sea/river'],
        ['Mass Converted (E/c²)', { text: `${info.deltaMassDayG.toFixed(2)} g/day`, tone: 'accent' }, 'Only ~3 g/day for 1 GWe!'],
      ],
    },
  });

  updateAudio(info, params);
}

export default {
  id: 'nuclearPowerReactor',
  title: 'Pressurized Water Reactor (PWR) Power Plant',
  shortTitle: 'PWR Nuclear Reactor',
  formulaPreview: 'P_el = η · P_th,  E = Δmc²',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V11a6 6 0 0 1 12 0v9"/><line x1="2" y1="20" x2="22" y2="20"/><path d="M16 14h4v6"/><path d="M8 14h4M10 11v6"/></svg>`,
  description:
    'Operate a 3D cutaway Pressurized Water Reactor station: drag the control rod bank to steer thermal & electrical output, adjust primary coolant flow, observe the steam turbine spin, and audit daily Δm = E/c² mass conversion.',
  cameraPreset: {
    pos3D: [0.4, 6.2, 16.4],
    target3D: [0.3, 2.5, 0],
    view2D: 'side',
    orthoHeight: 10.2,
    target2D: [0.3, 2.5, 0],
  },
  defaultParams: {
    controlRodPct: 45,
    primaryFlowPct: 80,
    efficiencyPct: 33,
  },
  controls: [
    {
      key: 'controlRodPct',
      type: 'range',
      label: 'Control Rod Depth',
      min: 10,
      max: 100,
      step: 5,
      unit: '%',
      hint: 'Drag the golden 3D handle above the pressure vessel or slide here!',
    },
    {
      key: 'primaryFlowPct',
      type: 'range',
      label: 'Primary Coolant Flow',
      min: 30,
      max: 100,
      step: 5,
      unit: '%',
      hint: 'Pressurized primary H₂O pumps carrying heat to the Steam Generator.',
    },
    {
      key: 'efficiencyPct',
      type: 'range',
      label: 'Thermal Efficiency η',
      min: 25,
      max: 40,
      step: 1,
      unit: '%',
      hint: 'Typical PWR steam-cycle efficiency is ~32–34%.',
    },
    {
      key: 'scramBtn',
      type: 'button',
      label: 'SCRAM (Emergency Shutdown)',
      hint: 'Drops all control rods to 100% insertion immediately.',
    },
    {
      key: 'restartBtn',
      type: 'button',
      label: 'Restart Normal Operation',
      hint: 'Restores control rods to 45% nominal operating depth.',
    },
  ],

  init(parentGroup, ui) {
    state.ui = ui;
    state.labels = new Map();
    state.fuelMats = [];
    state.primaryBeads = [];
    state.steamBeads = [];
    state.coolingBeads = [];
    state.turbineAngle = 0;

    const root = new THREE.Group();
    root.position.y = LAB_CONSTANTS.TABLE_Y;
    state.root = root;

    // ─── Plant Concrete Base Pad ─────────────────────────────────────
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(14.8, 0.28, 5.4),
      makeAnodizedMat(0x182234, 0.72, 0.25)
    );
    pad.position.set(0.1, 0.14, 0);
    pad.receiveShadow = true;
    root.add(pad);

    // ─── 1. Containment Dome Cutaway (Left) ──────────────────────────
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.7,
      metalness: 0.25,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    });
    const domeCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(2.85, 2.95, 3.6, 32, 1, true, Math.PI * 0.72, Math.PI * 1.56),
      domeMat
    );
    domeCyl.position.set(-3.1, 2.08, 0);
    const domeCap = new THREE.Mesh(
      new THREE.SphereGeometry(2.85, 28, 16, Math.PI * 0.72, Math.PI * 1.56, 0, Math.PI * 0.5),
      domeMat
    );
    domeCap.position.set(-3.1, 3.88, 0);
    root.add(domeCyl, domeCap);

    // ─── 2. Reactor Pressure Vessel (RPV) & Glowing Cherenkov Core ───
    const rpvGroup = new THREE.Group();
    rpvGroup.position.set(RPV_X, RPV_Y, 0);

    const rpvShell = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.05, 2.65, 28, 1, true, Math.PI * 0.35, Math.PI * 1.3),
      makeIronMat(0x334155)
    );
    rpvShell.material.side = THREE.DoubleSide;
    rpvShell.castShadow = true;
    const rpvGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(1.02, 1.02, 2.55, 24),
      makeGlassMat({ color: 0x38bdf8, opacity: 0.25, transmission: 0.65 })
    );
    const rpvBot = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      makeIronMat(0x334155)
    );
    rpvBot.position.y = -1.32;
    const rpvFlange = new THREE.Mesh(
      new THREE.TorusGeometry(1.08, 0.11, 10, 28),
      makeMetalMat(0x64748b)
    );
    rpvFlange.rotation.x = Math.PI / 2;
    rpvFlange.position.y = 1.32;
    rpvGroup.add(rpvShell, rpvGlass, rpvBot, rpvFlange);

    // Glowing Cherenkov-blue core aura
    const coreGlowMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const coreGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 1.65, 20), coreGlowMat);
    coreGlow.position.y = -0.25;
    rpvGroup.add(coreGlow);
    state.coreGlowMat = coreGlowMat;

    // 9 Vertical Fuel Rods inside core
    const fuelGeom = new THREE.CylinderGeometry(0.065, 0.065, 1.55, 10);
    for (let ix = -1; ix <= 1; ix++) {
      for (let iz = -1; iz <= 1; iz++) {
        const fMat = makeEmissiveMat(0x38bdf8, 0.85, 0.3);
        const rod = new THREE.Mesh(fuelGeom, fMat);
        rod.position.set(ix * 0.32, -0.25, iz * 0.32);
        rpvGroup.add(rod);
        state.fuelMats.push(fMat);
      }
    }
    root.add(rpvGroup);

    // ─── Draggable Control Rod Bank ──────────────────────────────────
    const rodBank = new THREE.Group();
    rodBank.position.set(RPV_X, ROD_TOP_Y, 0);
    state.rodBank = rodBank;

    const rodMat = makeAnodizedMat(0x0f172a, 0.35, 0.88);
    for (const [rx, rz] of [[-0.16, 0.16], [0.16, 0.16], [-0.16, -0.16], [0.16, -0.16]]) {
      const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1.75, 10), rodMat);
      cr.position.set(rx, -0.85, rz);
      rodBank.add(cr);
    }
    const driveCap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.24, 18), makeBrassMat());
    driveCap.position.y = 0.08;
    rodBank.add(driveCap);

    const rodHandle = createDragHandle(0xfacc15, 0.28);
    rodHandle.position.set(0, 0.56, 0);
    rodBank.add(rodHandle);
    state.rodHandle = rodHandle;
    root.add(rodBank);

    // ─── 3. Steam Generator Heat Exchanger (Center-Left) ─────────────
    const sgGroup = new THREE.Group();
    sgGroup.position.set(SG_X, 2.35, 0);
    const sgGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.72, 3.25, 24),
      makeGlassMat({ color: 0xe0f2fe, opacity: 0.24, transmission: 0.65 })
    );
    const sgBase = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.8, 0.35, 24), makeMetalMat(0x475569));
    sgBase.position.y = -1.72;
    const sgDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      makeMetalMat(0x64748b)
    );
    sgDome.position.y = 1.62;
    sgGroup.add(sgGlass, sgBase, sgDome);

    // Internal copper U-tube heat exchanger coils
    const uTubePts = [
      new THREE.Vector3(-0.35, -1.45, 0),
      new THREE.Vector3(-0.35, 0.55, 0.12),
      new THREE.Vector3(0, 1.05, 0),
      new THREE.Vector3(0.35, 0.55, -0.12),
      new THREE.Vector3(0.35, -1.45, 0),
    ];
    const uTube = createTubeWire(uTubePts, 0.085, 0xf97316, 28);
    sgGroup.add(uTube);
    root.add(sgGroup);

    // ─── Primary Pressurized Water Loop (Hot Red + Cold Orange) ──────
    const primaryPts = [
      new THREE.Vector3(RPV_X + 0.95, RPV_Y + 0.65, 0),
      new THREE.Vector3((RPV_X + SG_X) / 2, RPV_Y + 0.72, 0.22),
      new THREE.Vector3(SG_X - 0.55, RPV_Y + 0.35, 0.15),
      new THREE.Vector3(SG_X - 0.35, 1.05, 0),
      new THREE.Vector3(SG_X, 3.3, 0),
      new THREE.Vector3(SG_X + 0.35, 1.05, 0),
      new THREE.Vector3((RPV_X + SG_X) / 2, 0.92, -0.25),
      new THREE.Vector3(RPV_X + 0.95, RPV_Y - 0.65, 0),
    ];
    state.primaryCurve = new THREE.CatmullRomCurve3(primaryPts, true, 'catmullrom', 0.25);

    const hotPipe = createTubeWire(primaryPts.slice(0, 3), 0.11, 0xef4444, 24);
    const coldPipe = createTubeWire([primaryPts[5], primaryPts[6], primaryPts[7]], 0.11, 0xf59e0b, 24);
    root.add(hotPipe, coldPipe);

    // Primary coolant pump housing
    const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.55, 18), makeAnodizedMat(0x2563eb));
    pump.position.set((RPV_X + SG_X) / 2, 0.92, -0.25);
    root.add(pump);

    // ─── 4. Secondary Steam Loop + Spinning 3D Turbine + AC Generator
    const steamPts = [
      new THREE.Vector3(SG_X, 4.78, 0),
      new THREE.Vector3(SG_X + 1.1, 4.95, 0),
      new THREE.Vector3(TURB_X, 4.55, 0),
      new THREE.Vector3(TURB_X, 3.45, 0),
      new THREE.Vector3(TURB_X, 1.2, 0),
      new THREE.Vector3(SG_X + 0.65, 1.05, 0.4),
      new THREE.Vector3(SG_X + 0.52, 1.7, 0.3),
    ];
    state.steamCurve = new THREE.CatmullRomCurve3(steamPts, true, 'catmullrom', 0.2);
    const steamPipe = createTubeWire(steamPts.slice(0, 4), 0.1, 0xbae6fd, 28);
    const feedPipe = createTubeWire([steamPts[4], steamPts[5], steamPts[6]], 0.085, 0x38bdf8, 22);
    root.add(steamPipe, feedPipe);

    // Turbine Housing (translucent cutaway) + Multi-Blade Rotor
    const turbStand = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 1.5), makeAnodizedMat(0x1e293b));
    turbStand.position.set(TURB_X, 2.02, 0);
    const turbGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.62, 1.75, 24),
      makeGlassMat({ color: 0xe2e8f0, opacity: 0.26, transmission: 0.62 })
    );
    turbGlass.rotation.z = Math.PI / 2;
    turbGlass.position.set(TURB_X, 3.05, 0);
    root.add(turbStand, turbGlass);

    const turbineRotor = new THREE.Group();
    turbineRotor.position.set(TURB_X, 3.05, 0);
    const mainShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 3.8, 14),
      makeMetalMat(0xe2e8f0)
    );
    mainShaft.rotation.z = Math.PI / 2;
    mainShaft.position.x = 0.85;
    turbineRotor.add(mainShaft);

    const bladeMat = makeBrassMat(0xeabf54);
    const bladeGeom = new THREE.BoxGeometry(0.06, 1.32, 0.18);
    const stageXs = [-0.55, -0.05, 0.45];
    const stageScales = [0.72, 0.9, 1.08];
    for (let s = 0; s < stageXs.length; s++) {
      for (let b = 0; b < 6; b++) {
        const blade = new THREE.Mesh(bladeGeom, bladeMat);
        blade.position.x = stageXs[s];
        blade.rotation.x = (b * Math.PI) / 6;
        blade.scale.set(1, stageScales[s], 1);
        turbineRotor.add(blade);
      }
    }
    state.turbineRotor = turbineRotor;
    root.add(turbineRotor);

    // AC Generator Stator & Spinning Rotor
    const genHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.78, 1.55, 24, 1, true, Math.PI * 0.4, Math.PI * 1.25),
      makeAnodizedMat(0x065f46, 0.38, 0.62)
    );
    genHousing.material.side = THREE.DoubleSide;
    genHousing.rotation.z = Math.PI / 2;
    genHousing.position.set(GEN_X, 3.05, 0);
    const genBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.9, 1.3), makeAnodizedMat(0x1e293b));
    genBase.position.set(GEN_X, 1.23, 0);
    root.add(genHousing, genBase);

    const genRotor = new THREE.Group();
    genRotor.position.set(GEN_X, 3.05, 0);
    const coilCore = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.15, 12), makeCopperMat());
    coilCore.rotation.z = Math.PI / 2;
    const poleBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.95, 0.2), makeEmissiveMat(0x34d399, 0.7));
    genRotor.add(coilCore, poleBar);
    state.genRotor = genRotor;
    root.add(genRotor);

    // ─── 5. Condenser & Tertiary River/Sea Cooling Loop ──────────────
    const condenser = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 1.05, 1.55),
      makeGlassMat({ color: 0x38bdf8, opacity: 0.28, transmission: 0.58 })
    );
    condenser.position.set(TURB_X, 0.92, 0);
    root.add(condenser);

    const coolingPts = [
      new THREE.Vector3(TURB_X - 1.1, 0.65, 1.6),
      new THREE.Vector3(TURB_X - 0.6, 0.85, 0.35),
      new THREE.Vector3(TURB_X + 0.6, 0.85, -0.35),
      new THREE.Vector3(TURB_X + 1.15, 0.65, 1.6),
    ];
    state.coolingCurve = new THREE.CatmullRomCurve3(coolingPts, false, 'catmullrom', 0.25);
    const coolPipe = createTubeWire(coolingPts, 0.08, 0x0284c7, 24);
    root.add(coolPipe);

    // ─── Pre-Allocated Animated Flow Beads (Zero leaks in tick) ──────
    const beadGeom = new THREE.SphereGeometry(0.085, 8, 8);
    const primMat = makeEmissiveMat(0xfb923c, 1.3);
    const stmMat = makeEmissiveMat(0xe0f2fe, 1.3);
    const coolMat = makeEmissiveMat(0x38bdf8, 1.1);

    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(beadGeom, primMat);
      root.add(m);
      state.primaryBeads.push({ mesh: m, offset: i / 16 });
    }
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(beadGeom, stmMat);
      root.add(m);
      state.steamBeads.push({ mesh: m, offset: i / 14 });
    }
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(beadGeom, coolMat);
      root.add(m);
      state.coolingBeads.push({ mesh: m, offset: i / 10 });
    }

    // ─── Power Grid Digital Output Meter ─────────────────────────────
    const meter = createDigitalMeter({
      title: 'Grid Power Output',
      accent: '#34d399',
      width: 2.6,
      height: 1.48,
      depth: 0.72,
    });
    meter.position.set(6.4, 0, 1.15);
    meter.rotation.y = -0.35;
    root.add(meter);
    state.meter = meter;

    // ─── Crisp 3D Apparatus Labels ───────────────────────────────────
    setDynamicLabel(state.labels, root, 'rpvLbl', 'Reactor Core (Cherenkov)', new THREE.Vector3(RPV_X, 0.45, 1.55), {
      color: '#38bdf8',
      fontSize: 21,
    });
    setDynamicLabel(state.labels, rodBank, 'rodLbl', 'Control Rods (Drag ↕)', new THREE.Vector3(0, 1.1, 0), {
      color: '#fde047',
      borderColor: 'rgba(250, 204, 21, 0.55)',
      fontSize: 22,
    });
    setDynamicLabel(state.labels, root, 'sgLbl', 'Steam Generator', new THREE.Vector3(SG_X, 4.95, 0), {
      color: '#fdba74',
      fontSize: 21,
    });
    setDynamicLabel(state.labels, root, 'turbLbl', 'Steam Turbine', new THREE.Vector3(TURB_X, 4.25, 0.4), {
      color: '#e2e8f0',
      fontSize: 21,
    });
    setDynamicLabel(state.labels, root, 'genLbl', 'AC Generator', new THREE.Vector3(GEN_X, 4.25, 0.4), {
      color: '#6ee7b7',
      fontSize: 21,
    });
    setDynamicLabel(state.labels, root, 'condLbl', 'Condenser (Sea/River)', new THREE.Vector3(TURB_X, 0.48, 1.85), {
      color: '#7dd3fc',
      fontSize: 20,
    });

    parentGroup.add(root);
  },

  update(nextParams) {
    state.params = { ...nextParams };
    const frac = clamp((state.params.controlRodPct - 10) / 90, 0, 1);
    if (state.rodBank) {
      state.rodBank.position.y = lerp(ROD_TOP_Y, ROD_BOT_Y, frac);
    }
    updateReadoutsAndGraph();
  },

  onAudioEnabled(params) {
    if (params) updateAudio(computeReactorState(params), params);
  },

  onAction(actionKey) {
    if (!state.ui) return;
    if (actionKey === 'scramBtn') {
      if (state.ui.audio) state.ui.audio.playAlarmChirp({ freq: 2650, gain: 0.22 });
      state.ui.setParams({ controlRodPct: 100 });
    } else if (actionKey === 'restartBtn') {
      if (state.ui.audio) state.ui.audio.playClick({ freq: 720, gain: 0.16 });
      state.ui.setParams({ controlRodPct: 45, primaryFlowPct: 80 });
    }
  },

  getDragHandles() {
    if (!state.rodHandle) return [];
    return [{ id: 'pwrControlRods', object: state.rodHandle, plane: 'xy', axis: 'y', cursor: 'ns-resize' }];
  },

  onDrag(id, worldPos) {
    if (id !== 'pwrControlRods' || !state.ui) return;
    const bankY = worldPos.y - 0.56;
    const frac = clamp((ROD_TOP_Y - bankY) / (ROD_TOP_Y - ROD_BOT_Y), 0, 1);
    const pct = Math.round((10 + frac * 90) / 5) * 5;
    if (pct !== state.params?.controlRodPct) {
      state.ui.setParams({ controlRodPct: pct });
    }
  },

  tick(elapsed, dt) {
    if (!state.params) return;
    const info = computeReactorState(state.params);
    const targetFrac = clamp(info.thermalMW / 3000, 0, 1);
    state.smoothPowerFrac = lerp(state.smoothPowerFrac, targetFrac, 1 - Math.exp(-dt * 4.5));

    // Cherenkov blue glow intensity pulses gently with thermal power
    if (state.coreGlowMat) {
      const pulse = 1 + 0.08 * Math.sin(elapsed * 5.2);
      state.coreGlowMat.opacity = (0.04 + state.smoothPowerFrac * 0.46) * pulse;
      state.coreGlowMat.color.setHex(info.isHotWarning ? 0xf97316 : 0x0ea5e9);
    }
    for (const fm of state.fuelMats) {
      fm.emissiveIntensity = 0.12 + state.smoothPowerFrac * 1.45;
      fm.emissive.setHex(info.isHotWarning ? 0xfb7185 : 0x38bdf8);
    }

    // Spin Steam Turbine & AC Generator proportional to electrical power
    const spinSpeed = 0.25 + (info.electricMW / 1000) * 11.5;
    state.turbineAngle += dt * (info.isScram ? 0.15 : spinSpeed);
    if (state.turbineRotor) state.turbineRotor.rotation.x = state.turbineAngle;
    if (state.genRotor) state.genRotor.rotation.x = state.turbineAngle;

    // Stream primary pressurized water beads
    const primSpeed = (state.params.primaryFlowPct / 100) * 0.42;
    for (const b of state.primaryBeads) {
      const u = (elapsed * primSpeed + b.offset) % 1;
      state.primaryCurve.getPointAt(u, b.mesh.position);
      b.mesh.scale.setScalar(0.85 + state.smoothPowerFrac * 0.35);
    }

    // Stream secondary steam beads proportional to thermal power
    const stmSpeed = 0.06 + state.smoothPowerFrac * 0.55;
    for (const b of state.steamBeads) {
      const u = (elapsed * stmSpeed + b.offset) % 1;
      state.steamCurve.getPointAt(u, b.mesh.position);
      b.mesh.visible = state.smoothPowerFrac > 0.02;
    }

    // Stream tertiary cooling water beads
    const coolSpeed = 0.28;
    for (const b of state.coolingBeads) {
      const u = (elapsed * coolSpeed + b.offset) % 1;
      state.coolingCurve.getPointAt(u, b.mesh.position);
    }
  },

  dispose(parentGroup) {
    if (state.ui?.audio) state.ui.audio.silence();
    if (state.ui?.setImagePreview) state.ui.setImagePreview(null);
    if (state.root) {
      parentGroup.remove(state.root);
      disposeObject3D(state.root);
    }
    state.root = null;
    state.labels.clear();
    state.fuelMats = [];
    state.primaryBeads = [];
    state.steamBeads = [];
    state.coolingBeads = [];
  },
};
