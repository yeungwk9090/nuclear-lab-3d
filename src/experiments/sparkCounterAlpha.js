import * as THREE from 'three';
import {
  RAD_COLORS,
  clamp,
  samplePoisson,
  makeAnodizedMat,
  makeMetalMat,
  makeBrassMat,
  makePlasticMat,
  makeEmissiveMat,
  createRadioactiveSource,
  createDigitalMeter,
  createTubeWire,
  createDragHandle,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const GAUZE_X = -1.6;
const CM_SCALE = 0.66; // 10 cm = 6.6 world units
const AXIS_Y = 1.9;
const WIRE_X = GAUZE_X - 0.18;

const SOURCE_INFO = {
  alpha: { name: 'α (Am-241)', color: RAD_COLORS.ALPHA, ionPower: 'Very High (~10⁵ pairs/cm)' },
  beta: { name: 'β⁻ (Sr-90)', color: RAD_COLORS.BETA_MINUS, ionPower: 'Moderate (~10³ pairs/cm)' },
  gamma: { name: 'γ (Co-60)', color: RAD_COLORS.GAMMA, ionPower: 'Very Low (~10¹ pairs/cm)' },
};

function computeAlphaRangeCm(pressureAtm) {
  return 4.2 / Math.max(0.15, pressureAtm);
}

function computeSparkRatePerMin(p) {
  const rAlpha = computeAlphaRangeCm(p.airPressureAtm);
  const v = p.ehtKv;
  let ehtFactor = 0;
  let spontaneousPerMin = 0;

  if (v < 3.2) {
    ehtFactor = 0;
  } else if (v < 4.0) {
    const t = (v - 3.2) / 0.8;
    ehtFactor = 3 * t * t - 2 * t * t * t;
  } else if (v <= 5.1) {
    ehtFactor = 1.0 + 0.14 * ((v - 4.0) / 1.1);
  } else {
    ehtFactor = 1.25;
    spontaneousPerMin = 240 * Math.pow(v - 5.1, 1.45);
  }

  let sourceSparks = 0;
  if (p.sourceType === 'alpha' && !p.paperSheet && ehtFactor > 0) {
    const width = 0.2 / Math.sqrt(Math.max(0.2, p.airPressureAtm));
    const braggDrop = 1 / (1 + Math.exp((p.distanceCm - rAlpha) / width));
    const geom = 1 / (1 + 0.055 * p.distanceCm * p.distanceCm);
    sourceSparks = 230 * ehtFactor * braggDrop * geom;
  }

  return {
    rAlpha,
    ehtFactor,
    spontaneousPerMin,
    sourceSparks,
    totalSparksPerMin: sourceSparks + spontaneousPerMin,
  };
}

function createRulerBar() {
  const group = new THREE.Group();
  const len = 10.6 * CM_SCALE;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 128);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 1020, 124);

  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#94a3b8';
  ctx.font = "700 28px 'JetBrains Mono', monospace";
  ctx.textAlign = 'center';
  for (let mm = 0; mm <= 100; mm++) {
    const x = 32 + (mm / 100) * (1024 - 64);
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0;
    ctx.lineWidth = isCm ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, isCm ? 56 : isHalf ? 38 : 22);
    ctx.stroke();
    if (isCm) {
      ctx.fillText(`${mm / 10}`, x, 96);
    }
  }
  ctx.fillStyle = '#facc15';
  ctx.font = "700 22px 'Inter', sans-serif";
  ctx.textAlign = 'right';
  ctx.fillText('cm', 1008, 114);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const topMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.25 });
  const sideMat = makeAnodizedMat(0x1e293b);
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(len, 0.14, 0.85),
    [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
  );
  bar.position.set(GAUZE_X + 5.0 * CM_SCALE, 0.07, 0);
  bar.receiveShadow = true;
  group.add(bar);

  // Twin stainless guide rails
  const railGeom = new THREE.CylinderGeometry(0.035, 0.035, len, 10);
  railGeom.rotateZ(Math.PI / 2);
  const railMat = makeMetalMat(0xcbd5e1);
  for (const sz of [-0.52, 0.52]) {
    const rail = new THREE.Mesh(railGeom, railMat);
    rail.position.set(GAUZE_X + 5.0 * CM_SCALE, 0.16, sz);
    group.add(rail);
  }
  return group;
}

let root = null;
let ui = null;
let params = null;
let labelMap = new Map();

let sourceCarriage = null;
let sourceObj = null;
let dragHandle = null;
let paperHolder = null;
let hvWireMat = null;
let ehtMeter = null;
let sparkMeter = null;

let sparkBolts = [];
let particlePool = [];

let sparkCountTotal = 0;
let detAccum = 0;
let hudSyncTimer = 0;
let sparkWindow = 0;
let windowTimer = 0;
let smoothSpm = 0;

function triggerSparkArc(isSpontaneous = false) {
  for (const bolt of sparkBolts) {
    if (!bolt.active) {
      bolt.active = true;
      bolt.age = 0;
      const yBase = AXIS_Y + (Math.random() - 0.5) * 1.15;
      const zBase = (Math.random() - 0.5) * 0.9;
      const pos = bolt.line.geometry.attributes.position.array;
      const segs = bolt.segs;
      for (let i = 0; i < segs; i++) {
        const t = i / (segs - 1);
        const jitter = i === 0 || i === segs - 1 ? 0 : 0.09;
        pos[i * 3] = WIRE_X + t * (GAUZE_X - WIRE_X);
        pos[i * 3 + 1] = yBase + (Math.random() - 0.5) * jitter;
        pos[i * 3 + 2] = zBase + (Math.random() - 0.5) * jitter;
      }
      bolt.line.geometry.attributes.position.needsUpdate = true;
      bolt.line.material.color.setHex(isSpontaneous ? 0xfb7185 : 0x7dd3fc);
      bolt.line.visible = true;

      bolt.flash.position.set((WIRE_X + GAUZE_X) * 0.5, yBase, zBase);
      bolt.flash.material.color.setHex(isSpontaneous ? 0xfda4af : 0xe0f2fe);
      bolt.flash.visible = true;
      break;
    }
  }
}

function updateGraph(calc) {
  if (!ui || !params) return;
  const pts = [];
  for (let d = 0.5; d <= 10.0; d += 0.2) {
    const c = computeSparkRatePerMin({ ...params, distanceCm: d });
    pts.push({ x: d, y: c.totalSparksPerMin });
  }
  const yMax = Math.max(120, Math.ceil((Math.max(240, calc.totalSparksPerMin) * 1.15) / 50) * 50);
  const guides = [];
  if (params.sourceType === 'alpha' && calc.rAlpha <= 10.0) {
    guides.push({
      x: calc.rAlpha,
      color: 'rgba(244, 63, 94, 0.85)',
      label: `R_α = ${calc.rAlpha.toFixed(1)} cm`,
    });
  }

  ui.setGraph({
    title: 'Spark Rate vs Source-to-Gauze Distance',
    subtitle:
      params.sourceType === 'alpha'
        ? `Sharp Bragg range drop at R_α ≈ ${calc.rAlpha.toFixed(1)} cm (${params.airPressureAtm.toFixed(1)} atm)`
        : 'β & γ fail to produce dense enough ionization in air to trigger sparks',
    xLabel: 'Distance d (cm)',
    yLabel: 'Spark Rate (sparks/min)',
    xMin: 0,
    xMax: 10,
    yMin: 0,
    yMax,
    xTicks: 5,
    yTicks: 5,
    formatX: (v) => `${v.toFixed(0)}`,
    formatY: (v) => `${Math.round(v)}`,
    guides,
    series: [
      {
        points: pts,
        color: params.sourceType === 'alpha' ? '#f43f5e' : params.sourceType === 'beta' ? '#38bdf8' : '#a78bfa',
        width: 2.3,
        fill: params.sourceType === 'alpha' ? 'rgba(244, 63, 94, 0.12)' : null,
      },
    ],
    currentPoint: {
      x: params.distanceCm,
      y: calc.totalSparksPerMin,
      color: '#facc15',
    },
    badgeText:
      params.paperSheet && params.sourceType === 'alpha'
        ? 'Paper blocks α completely!'
        : `d = ${params.distanceCm.toFixed(1)} cm · ${Math.round(calc.totalSparksPerMin)} /min`,
  });
}

function updateHUD(calc) {
  if (!ui || !params) return;
  const sInfo = SOURCE_INFO[params.sourceType] || SOURCE_INFO.alpha;
  let badge = { text: 'Sparks Active (α Ionization)', tone: 'good' };
  if (params.ehtKv > 5.1) {
    badge = { text: 'Spontaneous Air Breakdown (>5.1 kV)', tone: 'alert' };
  } else if (params.ehtKv < 3.2) {
    badge = { text: 'EHT Below Spark Threshold', tone: 'warn' };
  } else if (params.sourceType !== 'alpha') {
    badge = { text: 'No Sparks — Weak Ionizing Power', tone: 'info' };
  } else if (params.paperSheet) {
    badge = { text: 'α Stopped by Paper Sheet', tone: 'warn' };
  } else if (params.distanceCm > calc.rAlpha + 0.4) {
    badge = { text: 'Beyond α Range in Air', tone: 'warn' };
  }

  ui.setHUD({
    formulaLatex: String.raw`R_\alpha(P) \approx \frac{4.2\text{ cm}}{P/\text{atm}} = ${calc.rAlpha.toFixed(1)}\text{ cm}`,
    formulaText: `R_alpha ≈ 4.2 cm / P = ${calc.rAlpha.toFixed(1)} cm`,
    badge,
    metrics: [
      { label: 'Source', value: sInfo.name, tone: params.sourceType === 'alpha' ? 'rose' : 'accent' },
      { label: 'Distance d', value: `${params.distanceCm.toFixed(1)} cm`, tone: 'amber' },
      { label: 'α Range R_α', value: `${calc.rAlpha.toFixed(1)} cm`, tone: 'emerald' },
      { label: 'Spark Rate', value: `${Math.round(calc.totalSparksPerMin)} sparks/min`, tone: calc.totalSparksPerMin > 5 ? 'amber' : '' },
      { label: 'Ionizing Power', value: sInfo.ionPower, tone: '' },
    ],
    note:
      params.sourceType === 'alpha'
        ? 'Drag the golden handle along the ruler. Sparks cease sharply beyond R_α or when paper is inserted.'
        : 'Key exam point: β and γ produce far too few ion pairs per mm in air to trigger the spark counter.',
  });

  if (ehtMeter) {
    ehtMeter.setReading(`${params.ehtKv.toFixed(1)} kV`, params.ehtKv > 5.1 ? 'BREAKDOWN!' : params.ehtKv < 3.2 ? 'LOW HV' : 'READY', (params.ehtKv - 2.0) / 3.5);
  }
  if (sparkMeter) {
    const disp = ui.isBgEnabled() ? smoothSpm : calc.totalSparksPerMin;
    sparkMeter.setReading(`${Math.round(disp)} /min`, `Σ ${sparkCountTotal} sparks`, clamp(disp / 240, 0, 1));
  }
}

export default {
  id: 'sparkCounterAlpha',
  title: 'Spark Counter & Alpha Range in Air',
  shortTitle: 'Spark Counter & α Range',
  formulaPreview: 'Range_α ≈ 3–5 cm (air)',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="13 2 7 12 12 12 10 22 17 11 12 11 13 2"/></svg>`,
  description:
    'Measure the short, well-defined range of alpha particles in air using a high-voltage spark counter. Test paper shielding, air pressure, and compare against beta and gamma sources.',
  cameraPreset: {
    pos3D: [0.8, 4.9, 10.6],
    target3D: [0.3, 1.8, 0],
    view2D: 'side',
    orthoHeight: 6.4,
    target2D: [0.4, 1.8, 0],
  },
  defaultParams: {
    sourceType: 'alpha',
    distanceCm: 2.5,
    ehtKv: 4.5,
    paperSheet: false,
    airPressureAtm: 1.0,
  },
  controls: [
    {
      key: 'sourceType',
      type: 'segmented',
      label: 'Radiation Source',
      options: [
        { value: 'alpha', label: 'α (Am-241)' },
        { value: 'beta', label: 'β (Sr-90)' },
        { value: 'gamma', label: 'γ (Co-60)' },
      ],
    },
    {
      key: 'distanceCm',
      type: 'range',
      label: 'Source Distance (d)',
      min: 0.5,
      max: 10.0,
      step: 0.1,
      decimals: 1,
      unit: 'cm',
      hint: 'Drag the glowing 3D handle along the cm ruler',
    },
    {
      key: 'ehtKv',
      type: 'range',
      label: 'EHT Voltage',
      min: 2.0,
      max: 5.5,
      step: 0.1,
      decimals: 1,
      unit: 'kV',
      hint: 'Set just below air breakdown (~4.5 kV)',
    },
    {
      key: 'paperSheet',
      type: 'toggle',
      label: 'Insert Paper Sheet',
      hint: 'Single sheet of paper completely absorbs α particles',
    },
    {
      key: 'airPressureAtm',
      type: 'range',
      label: 'Air Pressure (P)',
      min: 0.2,
      max: 2.0,
      step: 0.1,
      decimals: 1,
      unit: 'atm',
      hint: 'Range is inversely proportional to air density (R ∝ 1/P)',
    },
  ],

  init(parentGroup, uiBridge) {
    ui = uiBridge;
    labelMap = new Map();
    root = new THREE.Group();
    parentGroup.add(root);

    sparkCountTotal = 0;
    detAccum = 0;
    sparkWindow = 0;
    windowTimer = 0;
    smoothSpm = 0;

    // 1. Metric Ruler Rail Track along X
    root.add(createRulerBar());

    // 2. Spark Counter Assembly (grounded wire gauze + fine HV anode wire on insulated acrylic posts)
    const counterBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 1.95), makeAnodizedMat(0x1e293b));
    counterBase.position.set(GAUZE_X - 0.12, 0.11, 0);
    counterBase.castShadow = true;
    root.add(counterBase);

    // Acrylic insulated side posts
    const postMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.12,
      transmission: 0.68,
      transparent: true,
      opacity: 0.52,
    });
    const postGeom = new THREE.BoxGeometry(0.42, 2.75, 0.16);
    for (const sz of [-0.82, 0.82]) {
      const post = new THREE.Mesh(postGeom, postMat);
      post.position.set(GAUZE_X - 0.12, 1.6, sz);
      root.add(post);
    }

    // Wire Mesh Gauze Frame (grounded cathode facing +X at x = GAUZE_X)
    const frameMat = makeBrassMat();
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 1.6), frameMat);
    frameTop.position.set(GAUZE_X, AXIS_Y + 0.82, 0);
    const frameBot = frameTop.clone();
    frameBot.position.set(GAUZE_X, AXIS_Y - 0.82, 0);
    root.add(frameTop, frameBot);

    const meshWireMat = makeMetalMat(0xcbd5e1, 0.28, 0.9);
    const vBarGeom = new THREE.CylinderGeometry(0.014, 0.014, 1.6, 8);
    for (let i = -5; i <= 5; i++) {
      const bar = new THREE.Mesh(vBarGeom, meshWireMat);
      bar.position.set(GAUZE_X, AXIS_Y, i * 0.13);
      root.add(bar);
    }
    const hBarGeom = new THREE.CylinderGeometry(0.012, 0.012, 1.5, 8);
    hBarGeom.rotateX(Math.PI / 2);
    for (let j = -5; j <= 5; j++) {
      const bar = new THREE.Mesh(hBarGeom, meshWireMat);
      bar.position.set(GAUZE_X, AXIS_Y + j * 0.14, 0);
      root.add(bar);
    }

    // Fine taut HV anode wire behind gauze (x = WIRE_X)
    hvWireMat = makeEmissiveMat(0x38bdf8, 0.65);
    const hvWire = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.72, 10), hvWireMat);
    hvWire.position.set(WIRE_X, AXIS_Y, 0);
    root.add(hvWire);

    // Ceramic HV standoff caps
    const ceramicMat = makePlasticMat(0xf8fafc, 0.28, 0.05);
    for (const sy of [-0.88, 0.88]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.16, 12), ceramicMat);
      cap.position.set(WIRE_X, AXIS_Y + sy, 0);
      root.add(cap);
    }

    // 3. EHT 5 kV Power Supply & Spark Counter meters on left
    ehtMeter = createDigitalMeter({
      title: 'EHT 5 kV Supply',
      accent: '#38bdf8',
      width: 2.25,
      height: 1.38,
      depth: 0.78,
    });
    ehtMeter.position.set(-5.0, 0, -1.55);
    ehtMeter.rotation.y = 0.25;
    root.add(ehtMeter);

    sparkMeter = createDigitalMeter({
      title: 'Spark Counter',
      accent: '#facc15',
      width: 2.25,
      height: 1.38,
      depth: 0.78,
    });
    sparkMeter.position.set(-5.0, 0, 1.55);
    sparkMeter.rotation.y = 0.22;
    root.add(sparkMeter);

    // HV coaxial leads
    root.add(
      createTubeWire(
        [
          new THREE.Vector3(-4.0, 0.65, -1.3),
          new THREE.Vector3(-2.9, 0.85, -0.75),
          new THREE.Vector3(WIRE_X, AXIS_Y + 0.85, 0),
        ],
        0.036,
        0xef4444,
        24
      )
    );
    root.add(
      createTubeWire(
        [
          new THREE.Vector3(-4.0, 0.55, 1.3),
          new THREE.Vector3(-2.8, 0.45, 0.75),
          new THREE.Vector3(GAUZE_X, AXIS_Y - 0.82, 0.6),
        ],
        0.036,
        0x334155,
        24
      )
    );

    // 4. Sliding Paper Sheet Holder just in front of gauze
    paperHolder = new THREE.Group();
    const paperSheetMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 1.68, 1.48),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88, metalness: 0.0 })
    );
    paperSheetMesh.position.y = AXIS_Y;
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 1.52), makeAnodizedMat(0x334155));
    clip.position.y = AXIS_Y + 0.86;
    paperHolder.add(paperSheetMesh, clip);
    paperHolder.position.set(GAUZE_X + 0.22, 0, -2.5);
    root.add(paperHolder);

    // 5. Draggable Radioactive Source Carriage facing -X
    sourceCarriage = new THREE.Group();
    const sled = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 1.2), makeAnodizedMat(0x273549));
    sled.position.y = 0.24;
    sled.castShadow = true;
    sourceCarriage.add(sled);

    sourceObj = createRadioactiveSource({ label: 'α', color: RAD_COLORS.ALPHA, mountHeight: AXIS_Y - 0.24 });
    sourceObj.rotation.y = Math.PI; // Emit toward -X (gauze)
    sourceObj.position.set(0.65, 0.24, 0); // So nozzle tip sits at carriage local x = 0!
    sourceCarriage.add(sourceObj);

    dragHandle = createDragHandle(0xfacc15, 0.26);
    dragHandle.position.set(0.55, AXIS_Y + 0.92, 0);
    sourceCarriage.add(dragHandle);
    root.add(sourceCarriage);

    // 6. Pooled Spark Lightning Arcs (4 bolts)
    sparkBolts = [];
    const flashGeom = new THREE.SphereGeometry(0.11, 10, 10);
    for (let i = 0; i < 4; i++) {
      const segs = 7;
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(segs * 3), 3));
      const mat = new THREE.LineBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 1,
        toneMapped: false,
      });
      const line = new THREE.Line(geom, mat);
      line.visible = false;
      line.frustumCulled = false;

      const flashMat = new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.9,
        toneMapped: false,
      });
      const flash = new THREE.Mesh(flashGeom, flashMat);
      flash.visible = false;
      root.add(line, flash);
      sparkBolts.push({ line, flash, segs, active: false, age: 0 });
    }

    // 7. Pooled Radiation Particles emitted from source toward gauze
    particlePool = [];
    const pGeom = new THREE.SphereGeometry(0.075, 10, 10);
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: RAD_COLORS.ALPHA,
        transparent: true,
        opacity: 0.95,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(pGeom, mat);
      mesh.visible = false;
      root.add(mesh);
      particlePool.push({ mesh, active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, startX: 0, maxRangeWorld: 3 });
    }

    setDynamicLabel(labelMap, root, 'gauze', 'Wire Gauze (−) & HV Wire (+)', new THREE.Vector3(GAUZE_X - 0.1, AXIS_Y + 1.35, 0), {
      color: '#7dd3fc',
      fontSize: 24,
      scale: 0.0085,
    });
  },

  update(nextParams) {
    params = { ...nextParams };
    const calc = computeSparkRatePerMin(params);
    smoothSpm = calc.totalSparksPerMin;

    const srcX = GAUZE_X + params.distanceCm * CM_SCALE;
    if (sourceCarriage) sourceCarriage.position.x = srcX;

    const sInfo = SOURCE_INFO[params.sourceType] || SOURCE_INFO.alpha;
    if (sourceObj) sourceObj.setSourceColor(sInfo.color);

    if (hvWireMat) {
      const hot = clamp((params.ehtKv - 2.0) / 3.5, 0, 1);
      hvWireMat.emissiveIntensity = 0.2 + hot * 1.4;
      hvWireMat.color.setHex(params.ehtKv > 5.1 ? 0xfb7185 : 0x38bdf8);
      hvWireMat.emissive.setHex(params.ehtKv > 5.1 ? 0xfb7185 : 0x38bdf8);
    }

    setDynamicLabel(
      labelMap,
      root,
      'dist',
      `d = ${params.distanceCm.toFixed(1)} cm  (Drag ↔)`,
      new THREE.Vector3(srcX + 0.55, AXIS_Y + 1.48, 0),
      { color: '#fde68a', fontSize: 24, scale: 0.0085 }
    );

    if (params.paperSheet) {
      setDynamicLabel(labelMap, root, 'paper', 'Paper Sheet', new THREE.Vector3(GAUZE_X + 0.25, AXIS_Y + 1.25, 0.7), {
        color: '#f8fafc',
        fontSize: 22,
        scale: 0.008,
      });
    } else {
      const lbl = labelMap.get('paper');
      if (lbl) lbl.visible = false;
    }

    updateHUD(calc);
    updateGraph(calc);
  },

  getDragHandles() {
    if (!dragHandle) return [];
    return [{ id: 'sourceDist', object: dragHandle, axis: 'x', plane: 'xy', cursor: 'ew-resize' }];
  },

  onDrag(id, worldPos) {
    if (id !== 'sourceDist' || !ui) return;
    // Handle is offset +0.55 from carriage origin (aperture)
    const rawCm = (worldPos.x - 0.55 - GAUZE_X) / CM_SCALE;
    const distanceCm = Math.round(clamp(rawCm, 0.5, 10.0) * 10) / 10;
    ui.setParams({ distanceCm });
  },

  tick(elapsed, dt) {
    if (!params || !root) return;
    const calc = computeSparkRatePerMin(params);
    const bgEnabled = ui.isBgEnabled();

    // Animate paper sheet sliding in/out smoothly along Z
    if (paperHolder) {
      const targetZ = params.paperSheet ? 0 : -2.6;
      paperHolder.position.z += (targetZ - paperHolder.position.z) * Math.min(1, dt * 10);
    }

    // Spark events
    const sparksPerSec = calc.totalSparksPerMin / 60;
    let sparksNow = 0;
    if (sparksPerSec > 0) {
      if (bgEnabled) {
        sparksNow = samplePoisson(sparksPerSec * dt);
      } else {
        detAccum += sparksPerSec * dt;
        sparksNow = Math.floor(detAccum);
        detAccum -= sparksNow;
      }
    }
    if (sparksNow > 0) {
      sparkCountTotal += sparksNow;
      sparkWindow += sparksNow;
      const isSpont = calc.spontaneousPerMin > calc.sourceSparks;
      for (let i = 0; i < Math.min(2, sparksNow); i++) {
        triggerSparkArc(isSpont);
      }
      ui.audio.playSpark({ gain: 0.28 });
      if (sparkMeter) sparkMeter.flashLed(2.4, isSpont ? 0xfb7185 : 0xfacc15);
    }

    windowTimer += dt;
    if (windowTimer >= 0.65) {
      const instSpm = (sparkWindow / windowTimer) * 60;
      smoothSpm = bgEnabled ? smoothSpm * 0.45 + instSpm * 0.55 : calc.totalSparksPerMin;
      sparkWindow = 0;
      windowTimer = 0;
    }

    // Update spark lightning bolts
    for (const bolt of sparkBolts) {
      if (!bolt.active) continue;
      bolt.age += dt;
      const t = bolt.age / 0.11;
      if (t >= 1) {
        bolt.active = false;
        bolt.line.visible = false;
        bolt.flash.visible = false;
      } else {
        bolt.line.material.opacity = 1 - t;
        bolt.flash.material.opacity = (1 - t) * 0.85;
        const sc = 0.7 + t * 1.1;
        bolt.flash.scale.setScalar(sc);
      }
    }

    // Spawn & move emitted radiation particles from source toward gauze
    const srcX = GAUZE_X + params.distanceCm * CM_SCALE;
    const rAlphaWorld = calc.rAlpha * CM_SCALE;
    if (Math.random() < 16 * dt) {
      for (const p of particlePool) {
        if (!p.active) {
          p.active = true;
          p.startX = srcX;
          p.x = srcX;
          p.y = AXIS_Y + (Math.random() - 0.5) * 0.12;
          p.z = (Math.random() - 0.5) * 0.12;
          const spd = params.sourceType === 'alpha' ? 4.2 : params.sourceType === 'beta' ? 8.2 : 10.5;
          p.vx = -spd;
          p.vy = (Math.random() - 0.5) * 0.45;
          p.vz = (Math.random() - 0.5) * 0.45;
          p.maxRangeWorld =
            params.sourceType === 'alpha'
              ? rAlphaWorld * (0.94 + Math.random() * 0.12)
              : 14.0;
          const sInfo = SOURCE_INFO[params.sourceType] || SOURCE_INFO.alpha;
          p.mesh.material.color.setHex(sInfo.color);
          const scale = params.sourceType === 'alpha' ? 1.15 : params.sourceType === 'beta' ? 0.62 : 0.55;
          p.mesh.scale.setScalar(scale);
          p.mesh.position.set(p.x, p.y, p.z);
          p.mesh.visible = true;
          break;
        }
      }
    }

    for (const p of particlePool) {
      if (!p.active) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);

      const traveled = p.startX - p.x;
      const hitPaper = params.paperSheet && params.sourceType === 'alpha' && p.x <= GAUZE_X + 0.24;
      const stoppedInAir = traveled >= p.maxRangeWorld;
      const passedFar = p.x < GAUZE_X - 1.6;

      if (hitPaper || stoppedInAir || passedFar) {
        p.active = false;
        p.mesh.visible = false;
      } else if (params.sourceType === 'alpha') {
        p.mesh.material.opacity = clamp(1 - Math.pow(traveled / p.maxRangeWorld, 4), 0.15, 1);
      } else {
        p.mesh.material.opacity = 0.85;
      }
    }

    hudSyncTimer += dt;
    if (hudSyncTimer >= 0.16) {
      hudSyncTimer = 0;
      if (sparkMeter) {
        const disp = ui.isBgEnabled() ? smoothSpm : calc.totalSparksPerMin;
        sparkMeter.setReading(`${Math.round(disp)} /min`, `Σ ${sparkCountTotal} sparks`, clamp(disp / 240, 0, 1));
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
    sourceCarriage = null;
    sourceObj = null;
    dragHandle = null;
    paperHolder = null;
    hvWireMat = null;
    ehtMeter = null;
    sparkMeter = null;
    sparkBolts = [];
    particlePool = [];
  },
};
