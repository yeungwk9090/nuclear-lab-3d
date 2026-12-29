import * as THREE from 'three';
import {
  RAD_COLORS,
  clamp,
  lerp,
  makeWoodMat,
  makeAnodizedMat,
  makeEmissiveMat,
  createDigitalMeter,
  setDynamicLabel,
} from '../utils/nuclearMath.js';

const MAX_DICE = 400;
const ACTIVE_TRAY_X = -2.15;
const DECAYED_TRAY_X = 4.35;
const TRAY_Y = 0.24;

const ENV_INFO = {
  room: {
    label: 'Room Temp (20 °C)',
    status: 'Standard Room Conditions — p Unchanged',
    color: 0x38bdf8,
    textColor: '#7dd3fc',
  },
  hot: {
    label: '800 °C Furnace',
    status: '800 °C Furnace — Decay Rate p UNCHANGED!',
    color: 0xf97316,
    textColor: '#fb923c',
  },
  cold: {
    label: 'Liquid N₂ (−196 °C)',
    status: 'Liquid N₂ (−196 °C) — Decay Rate p UNCHANGED!',
    color: 0x22d3ee,
    textColor: '#67e8f9',
  },
  chemical: {
    label: 'Strong HCl Acid',
    status: 'Strong Acid Bath — Decay Rate p UNCHANGED!',
    color: 0x84cc16,
    textColor: '#bef264',
  },
};

function createDieFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 120, 120);

  // Subtle classic pip pattern
  ctx.fillStyle = '#1e293b';
  const pts = [
    [36, 36], [92, 36],
    [36, 64], [92, 64],
    [36, 92], [92, 92],
  ];
  for (const [x, y] of pts) {
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getActiveSlotPos(index, totalN) {
  const cols = Math.ceil(Math.sqrt(totalN * 1.28));
  const rows = Math.ceil(totalN / cols);
  const col = index % cols;
  const row = Math.floor(index / cols);
  const spacing = clamp(Math.min(6.4 / Math.max(1, cols), 4.8 / Math.max(1, rows)), 0.28, 0.56);
  const x = ACTIVE_TRAY_X + (col - (cols - 1) / 2) * spacing;
  const z = 0.25 + (row - (rows - 1) / 2) * spacing;
  return { x, z, spacing };
}

function getDecayedSlotPos(decayedOrder) {
  const cols = 14;
  const col = decayedOrder % cols;
  const row = Math.floor(decayedOrder / cols) % 29;
  const spacing = 0.26;
  const x = DECAYED_TRAY_X + (col - (cols - 1) / 2) * spacing;
  const z = 0.25 + (row - 10) * spacing;
  const stackY = Math.floor(decayedOrder / (cols * 22)) * 0.22;
  return { x, y: TRAY_Y + 0.14 + stackY, z };
}

let state = null;

function buildTray(width, depth, rimColor, feltColor, xPos) {
  const g = new THREE.Group();
  g.position.set(xPos, 0, 0.25);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.18, depth),
    new THREE.MeshStandardMaterial({ color: feltColor, roughness: 0.9, metalness: 0.05 })
  );
  floor.position.y = 0.09;
  floor.receiveShadow = true;
  g.add(floor);

  const rimMat = makeWoodMat(rimColor, 0.65);
  const rimH = 0.36;
  const rimT = 0.18;
  const front = new THREE.Mesh(new THREE.BoxGeometry(width + rimT * 2, rimH, rimT), rimMat);
  front.position.set(0, rimH / 2, depth / 2 + rimT / 2);
  const back = front.clone();
  back.position.z = -(depth / 2 + rimT / 2);
  const left = new THREE.Mesh(new THREE.BoxGeometry(rimT, rimH, depth), rimMat);
  left.position.set(-(width / 2 + rimT / 2), rimH / 2, 0);
  const right = left.clone();
  right.position.x = width / 2 + rimT / 2;
  front.castShadow = back.castShadow = left.castShadow = right.castShadow = true;
  g.add(front, back, left, right);
  return g;
}

function buildEnvEffects() {
  const group = new THREE.Group();
  group.position.set(ACTIVE_TRAY_X, 0, 0.25);

  // Glowing frame around active tray
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    transparent: true,
    opacity: 0.0,
    toneMapped: false,
  });
  const glowRing = new THREE.Mesh(new THREE.BoxGeometry(7.75, 0.16, 5.95), glowMat);
  glowRing.position.y = 0.14;
  group.add(glowRing);

  // Floating particles around tray (furnace embers / nitrogen frost / acid bubbles)
  const fxParticles = [];
  const pGeom = new THREE.SphereGeometry(0.08, 8, 8);
  const pMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.78, toneMapped: false });
  for (let i = 0; i < 28; i++) {
    const m = new THREE.Mesh(pGeom, pMat);
    const angle = (i / 28) * Math.PI * 2;
    const rx = Math.cos(angle) * 3.85;
    const rz = Math.sin(angle) * 2.95;
    m.position.set(rx, 0.3, rz);
    m.visible = false;
    group.add(m);
    fxParticles.push({ mesh: m, rx, rz, phase: (i * 0.27) % 1 });
  }

  return { group, glowMat, pMat, fxParticles };
}

function initDicePool(initialN) {
  if (!state) return;
  const dice = [];
  for (let i = 0; i < MAX_DICE; i++) {
    const active = i < initialN;
    const slot = getActiveSlotPos(i, initialN);
    dice.push({
      enabled: active,
      status: active ? 'active' : 'hidden', // 'active' | 'flying' | 'decayed' | 'hidden'
      x: slot.x,
      y: TRAY_Y + 0.14,
      z: slot.z,
      startX: slot.x,
      startY: TRAY_Y + 0.14,
      startZ: slot.z,
      targetX: slot.x,
      targetY: TRAY_Y + 0.14,
      targetZ: slot.z,
      rx: 0,
      ry: (i * 0.37) % (Math.PI * 2),
      rz: 0,
      spinX: 0,
      spinY: 0,
      spinZ: 0,
      scale: clamp(slot.spacing * 0.62, 0.18, 0.3),
    });
  }
  state.dice = dice;
  state.throwNum = 0;
  state.remaining = initialN;
  state.decayedTotal = 0;
  state.lastDecayedCount = 0;
  state.rollAnim = 0;
  state.autoTimer = 0;
  state.history = [{ n: 0, N: initialN, decayed: 0 }];
  syncDiceInstances(1);
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function syncDiceInstances(animFrac) {
  if (!state) return;
  const { dice, cubeInst, coinInst, params } = state;
  const isCoin = params.dieSides === '2';
  cubeInst.visible = !isCoin;
  coinInst.visible = isCoin;
  const inst = isCoin ? coinInst : cubeInst;

  const t = clamp(animFrac, 0, 1);
  const arcJump = Math.sin(t * Math.PI);

  for (let i = 0; i < MAX_DICE; i++) {
    const d = dice[i];
    if (!d.enabled || d.status === 'hidden') {
      _dummy.position.set(0, -10, 0);
      _dummy.scale.setScalar(0.0001);
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
      continue;
    }

    if (d.status === 'active') {
      const yHop = t < 1 ? arcJump * (0.75 + (i % 5) * 0.14) : 0;
      _dummy.position.set(d.x, d.y + yHop, d.z);
      _dummy.rotation.set(
        d.rx + (1 - t) * d.spinX,
        d.ry + (1 - t) * d.spinY,
        d.rz + (1 - t) * d.spinZ
      );
      _dummy.scale.setScalar(d.scale);
      _color.setHex(isCoin ? 0xf5c84c : 0xf8fafc);
    } else if (d.status === 'flying') {
      const px = lerp(d.startX, d.targetX, t);
      const pz = lerp(d.startZ, d.targetZ, t);
      const py = lerp(d.startY, d.targetY, t) + arcJump * 2.2;
      _dummy.position.set(px, py, pz);
      _dummy.rotation.set(d.rx + t * 8, d.ry + t * 6, d.rz + t * 5);
      _dummy.scale.setScalar(d.scale * (1 + 0.18 * arcJump));
      _color.setHex(RAD_COLORS.ALPHA);
      if (t >= 1) {
        d.status = 'decayed';
        d.x = d.targetX;
        d.y = d.targetY;
        d.z = d.targetZ;
      }
    } else {
      // Settled in decayed tray
      _dummy.position.set(d.x, d.y, d.z);
      _dummy.rotation.set(0, d.ry, 0);
      _dummy.scale.setScalar(d.scale * 0.88);
      _color.setHex(0xbe123c);
    }

    _dummy.updateMatrix();
    inst.setMatrixAt(i, _dummy.matrix);
    inst.setColorAt(i, _color);
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
}

function performOneRoll() {
  if (!state || state.remaining <= 0) return;
  const { dice, params, ui } = state;
  const sides = Number(params.dieSides) || 6;
  const p = 1 / sides; // Completely independent of envCondition!

  let decayedThisThrow = 0;
  for (let i = 0; i < MAX_DICE; i++) {
    const d = dice[i];
    if (d.status !== 'active') continue;
    d.spinX = (Math.random() - 0.5) * 14;
    d.spinY = (Math.random() - 0.5) * 14;
    d.spinZ = (Math.random() - 0.5) * 14;
    if (Math.random() < p) {
      d.status = 'flying';
      d.startX = d.x;
      d.startY = d.y;
      d.startZ = d.z;
      const dest = getDecayedSlotPos(state.decayedTotal);
      d.targetX = dest.x;
      d.targetY = dest.y;
      d.targetZ = dest.z;
      state.decayedTotal += 1;
      decayedThisThrow += 1;
    }
  }

  state.throwNum += 1;
  state.remaining -= decayedThisThrow;
  state.lastDecayedCount = decayedThisThrow;
  state.rollAnim = 0.001; // start 0..1 tumble animation
  state.history.push({ n: state.throwNum, N: state.remaining, decayed: decayedThisThrow });

  ui.audio.playDiceRattle({ gain: 0.22 });
  updateReadoutsAndGraph();
}

function updateReadoutsAndGraph() {
  if (!state) return;
  const { params, ui, meter, labels, root, history, throwNum, remaining, lastDecayedCount } = state;
  const N0 = params.initialN;
  const sides = Number(params.dieSides) || 6;
  const p = 1 / sides;
  const nHalf = -Math.LN2 / Math.log(1 - p);
  const env = ENV_INFO[params.envCondition] || ENV_INFO.room;

  meter.setReading(`${remaining} / ${N0}`, `Throw n = ${throwNum}`, remaining / Math.max(1, N0));
  meter.flashLed(lastDecayedCount > 0 ? 1.8 : 0.4, lastDecayedCount > 0 ? RAD_COLORS.ALPHA : 0x34d399);

  setDynamicLabel(
    labels,
    root,
    'activeLbl',
    `Undecayed Nuclei: ${remaining}`,
    new THREE.Vector3(ACTIVE_TRAY_X, 1.45, -2.95),
    { color: '#f8fafc', fontSize: 24, scale: 0.0085 }
  );
  setDynamicLabel(
    labels,
    root,
    'decayedLbl',
    `Decayed: ${N0 - remaining}`,
    new THREE.Vector3(DECAYED_TRAY_X, 1.45, -2.95),
    { color: '#fda4af', fontSize: 24, scale: 0.0085 }
  );
  setDynamicLabel(
    labels,
    root,
    'envLbl',
    env.status,
    new THREE.Vector3(ACTIVE_TRAY_X, 0.72, 3.55),
    { color: env.textColor, fontSize: 22, scale: 0.008 }
  );

  ui.setHUD({
    formulaLatex: `N = N_0 (1 - p)^n, \\quad p = \\frac{1}{${sides}}, \\quad n_{1/2} = \\frac{-\\ln 2}{\\ln(1-p)} = ${nHalf.toFixed(2)}`,
    metrics: [
      { label: 'Throw Number n', value: String(throwNum), tone: 'accent' },
      { label: 'Remaining N', value: `${remaining} / ${N0}`, tone: 'emerald' },
      { label: 'Decayed (Last)', value: `−${lastDecayedCount}`, tone: 'rose' },
      { label: 'Decay Prob p', value: `1/${sides} (${(p * 100).toFixed(1)}%)`, tone: 'amber' },
    ],
    badge: {
      text: params.envCondition === 'room' ? 'Random & Spontaneous' : 'Spontaneous: p Unchanged!',
      tone: params.envCondition === 'room' ? 'info' : 'warn',
    },
    note:
      remaining === 0
        ? 'All dice decayed! Click "Reset Tray" to compare a fresh stochastic run.'
        : params.initialN <= 48
          ? 'Small N₀ shows strong random fluctuations — raise N₀ toward 400 to watch the curve converge smoothly to N₀(1 − p)ⁿ!'
          : `External condition (${env.label}) cannot change p = 1/${sides} — radioactive decay is completely spontaneous.`,
  });

  // Lab Graph (2 modes)
  const maxNPlot = Math.max(12, Math.ceil(nHalf * 4.2), throwNum + 2);
  const theoCurve = [];
  const lnTheoCurve = [];
  for (let x = 0; x <= maxNPlot; x += 0.25) {
    const val = N0 * Math.pow(1 - p, x);
    theoCurve.push({ x, y: val });
    if (val >= 0.5) lnTheoCurve.push({ x, y: Math.log(val) });
  }

  // Stair-step polyline for actual dice counts
  const stepPts = [];
  const scatterPts = [];
  const lnPts = [];
  for (let i = 0; i < history.length; i++) {
    const h = history[i];
    if (i > 0) stepPts.push({ x: h.n, y: history[i - 1].N });
    stepPts.push({ x: h.n, y: h.N });
    scatterPts.push({ x: h.n, y: h.N, color: '#facc15', r: 3.4 });
    if (h.N > 0) lnPts.push({ x: h.n, y: Math.log(h.N) });
  }

  const lnMax = Math.ceil(Math.log(Math.max(2, N0)) + 0.5);
  ui.setGraph({
    modes: [
      {
        tabLabel: 'N vs Throw n',
        title: `Dice Decay Analogue (N₀ = ${N0}, p = 1/${sides})`,
        subtitle: 'Actual stochastic throws (gold) vs theoretical N₀(1 − p)ⁿ (cyan)',
        xLabel: 'Throw Number n',
        yLabel: 'Remaining Dice N',
        xMin: 0,
        xMax: maxNPlot,
        yMin: 0,
        yMax: Math.ceil(N0 * 1.06),
        xTicks: 6,
        yTicks: 5,
        formatX: (v) => String(Math.round(v)),
        formatY: (v) => String(Math.round(v)),
        series: [
          { points: theoCurve, color: '#38bdf8', width: 2.1 },
          ...(stepPts.length >= 2 ? [{ points: stepPts, color: '#facc15', width: 1.8 }] : []),
        ],
        scatter: scatterPts,
        guides: [
          { y: N0 / 2, color: 'rgba(52, 211, 153, 0.72)', label: `N₀/2 = ${Math.round(N0 / 2)}` },
          { x: nHalf, color: 'rgba(244, 63, 94, 0.65)', label: `n½ = ${nHalf.toFixed(1)}` },
        ],
        currentPoint: { x: throwNum, y: remaining, color: '#facc15' },
        badgeText: `N(${throwNum}) = ${remaining} (Exp: ${(N0 * Math.pow(1 - p, throwNum)).toFixed(1)})`,
      },
      {
        tabLabel: 'ln N vs n',
        title: 'Linearized Decay Graph: ln N vs n',
        subtitle: 'Slope = ln(1 − p); statistical scatter widens as N becomes small',
        xLabel: 'Throw Number n',
        yLabel: 'ln(N)',
        xMin: 0,
        xMax: maxNPlot,
        yMin: 0,
        yMax: lnMax,
        xTicks: 6,
        yTicks: 5,
        formatX: (v) => String(Math.round(v)),
        formatY: (v) => v.toFixed(1),
        series: [
          { points: lnTheoCurve, color: '#38bdf8', width: 2.0, dash: [5, 4] },
          ...(lnPts.length >= 2 ? [{ points: lnPts, color: '#facc15', width: 1.8 }] : []),
        ],
        scatter: lnPts.map((pt) => ({ x: pt.x, y: pt.y, color: '#facc15', r: 3.4 })),
        currentPoint:
          remaining > 0 ? { x: throwNum, y: Math.log(remaining), color: '#facc15' } : null,
        badgeText: `Slope = ln(1−p) = ${Math.log(1 - p).toFixed(3)}`,
      },
    ],
  });
}

export default {
  id: 'diceDecayAnalogue',
  title: 'Dice & Coin Decay Analogue',
  shortTitle: 'Dice Decay Analogue',
  formulaPreview: 'N = N₀(1 − p)ⁿ',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/></svg>`,
  description:
    'Tumble up to 400 3D dice or coins to model random, spontaneous radioactive decay. Compare small-sample noise against large-sample exponential decay and test whether heat, freezing, or acid alters p.',
  cameraPreset: {
    pos3D: [0.6, 9.6, 11.4],
    target3D: [0.4, 0.8, 0.25],
    view2D: 'top',
    orthoHeight: 11.4,
    target2D: [0.4, 0.8, 0.25],
  },
  defaultParams: {
    initialN: 144,
    dieSides: '6',
    envCondition: 'room',
    autoRoll: false,
  },
  controls: [
    {
      key: 'initialN',
      label: 'Initial Number N₀',
      type: 'range',
      min: 24,
      max: 400,
      step: 24,
    },
    {
      key: 'dieSides',
      label: 'Die / Coin Type (Decay Prob p)',
      type: 'segmented',
      options: [
        { value: '2', label: 'Coin (1/2)' },
        { value: '6', label: '6-Side (1/6)' },
        { value: '8', label: '8-Side (1/8)' },
        { value: '12', label: '12-Side (1/12)' },
      ],
    },
    {
      key: 'envCondition',
      label: 'External Condition',
      type: 'segmented',
      options: [
        { value: 'room', label: 'Room' },
        { value: 'hot', label: '800°C' },
        { value: 'cold', label: 'Liq N₂' },
        { value: 'chemical', label: 'Acid' },
      ],
      hint: 'Test if extreme temperature or chemicals change the decay probability p!',
    },
    {
      key: 'rollOnce',
      label: 'Roll Tray Once',
      type: 'button',
    },
    {
      key: 'autoRoll',
      label: 'Auto-Roll Every 1.2 s',
      type: 'toggle',
    },
    {
      key: 'resetTray',
      label: 'Reset Tray (n = 0)',
      type: 'button',
    },
  ],

  init(parentGroup, ui) {
    const root = new THREE.Group();

    const activeTray = buildTray(7.2, 5.4, 0xb47b39, 0x0f2a22, ACTIVE_TRAY_X);
    const decayedTray = buildTray(4.2, 5.4, 0x5c3a21, 0x24131c, DECAYED_TRAY_X);
    root.add(activeTray, decayedTray);

    // Digital counter behind trays
    const meter = createDigitalMeter({
      title: 'Remaining N',
      accent: '#facc15',
      width: 2.6,
      height: 1.38,
      depth: 0.72,
    });
    meter.position.set(1.2, 0.02, -3.35);
    root.add(meter);

    // Instanced 3D dice (cubes) + instanced 3D coins (cylinders)
    const dieTex = createDieFaceTexture();
    const cubeMat = new THREE.MeshStandardMaterial({
      map: dieTex,
      roughness: 0.36,
      metalness: 0.08,
    });
    const cubeInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cubeMat, MAX_DICE);
    cubeInst.castShadow = true;
    cubeInst.receiveShadow = true;

    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.85,
    });
    const coinInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.24, 16),
      coinMat,
      MAX_DICE
    );
    coinInst.castShadow = true;
    coinInst.visible = false;

    root.add(cubeInst, coinInst);

    const envFx = buildEnvEffects();
    root.add(envFx.group);

    parentGroup.add(root);

    state = {
      root,
      ui,
      meter,
      cubeInst,
      coinInst,
      envFx,
      labels: new Map(),
      params: { ...this.defaultParams },
      dice: [],
      throwNum: 0,
      remaining: this.defaultParams.initialN,
      decayedTotal: 0,
      lastDecayedCount: 0,
      rollAnim: 0,
      autoTimer: 0,
      history: [],
    };
    initDicePool(this.defaultParams.initialN);
  },

  update(nextParams) {
    if (!state) return;
    const resetNeeded =
      nextParams.initialN !== state.params.initialN ||
      nextParams.dieSides !== state.params.dieSides;
    state.params = { ...nextParams };

    if (resetNeeded) {
      initDicePool(nextParams.initialN);
    } else {
      syncDiceInstances(state.rollAnim > 0 ? state.rollAnim : 1);
    }

    // Update external condition visual aura
    const env = ENV_INFO[nextParams.envCondition] || ENV_INFO.room;
    const showFx = nextParams.envCondition !== 'room';
    state.envFx.glowMat.color.setHex(env.color);
    state.envFx.glowMat.opacity = showFx ? 0.36 : 0;
    state.envFx.pMat.color.setHex(env.color);
    for (const p of state.envFx.fxParticles) p.mesh.visible = showFx;

    updateReadoutsAndGraph();
  },

  onAction(actionKey) {
    if (!state) return;
    if (actionKey === 'rollOnce') {
      performOneRoll();
    } else if (actionKey === 'resetTray') {
      initDicePool(state.params.initialN);
      updateReadoutsAndGraph();
    }
  },

  tick(elapsed, dt) {
    if (!state) return;
    const { params, envFx } = state;

    // Tumble & sweep animation
    if (state.rollAnim > 0) {
      state.rollAnim += dt * 1.9;
      if (state.rollAnim >= 1) {
        syncDiceInstances(1);
        state.rollAnim = 0;
      } else {
        syncDiceInstances(state.rollAnim);
      }
    }

    // Auto-roll timer every 1.2 s
    if (params.autoRoll && state.remaining > 0 && state.rollAnim === 0) {
      state.autoTimer += dt;
      if (state.autoTimer >= 1.2) {
        state.autoTimer = 0;
        performOneRoll();
      }
    }

    // Animate external condition particles (heat rising, frost drifting down, acid bubbling)
    if (params.envCondition !== 'room') {
      envFx.glowMat.opacity = 0.28 + 0.14 * Math.sin(elapsed * 4.5);
      for (const p of envFx.fxParticles) {
        const dir = params.envCondition === 'cold' ? -0.45 : 0.72;
        p.phase = (p.phase + dt * Math.abs(dir) + 1) % 1;
        const y = params.envCondition === 'cold' ? 1.8 - p.phase * 1.55 : 0.25 + p.phase * 1.55;
        p.mesh.position.set(
          p.rx + Math.sin(elapsed * 3 + p.phase * 6) * 0.14,
          y,
          p.rz + Math.cos(elapsed * 2.7 + p.phase * 6) * 0.14
        );
      }
    }
  },

  dispose() {
    if (state) {
      state.labels.clear();
      state.dice.length = 0;
      state.history.length = 0;
      state = null;
    }
  },
};
