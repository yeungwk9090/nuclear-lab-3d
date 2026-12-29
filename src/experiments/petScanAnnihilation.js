import * as THREE from 'three';
import {
  LAB_CONSTANTS,
  PHYS,
  RAD_COLORS,
  clamp,
  lerp,
  makeAnodizedMat,
  makeMetalMat,
  makeBrassMat,
  makeGlassMat,
  makeEmissiveMat,
  createDragHandle,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const ICON_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="9"/>
  <circle cx="14.5" cy="10.5" r="2" fill="currentColor"/>
  <line x1="5" y1="16" x2="20" y2="7"/>
  <line x1="9" y1="4" x2="18" y2="19"/>
</svg>`;

const NUM_CRYSTALS = 32;
const RING_R = 3.25;
const RING_Y = 2.2;
const LOR_POOL_SIZE = 28;
const PAIR_POOL_SIZE = 6;
const ELECTRON_REST_MEV = 0.511; // exact m_e c^2 in MeV

// 2D Back-Projection PET Slice accumulation buffer (fixed allocation, zero GC)
const BP_SIZE = 64;
const bpGrid = new Float32Array(BP_SIZE * BP_SIZE);
let bpMax = 1;
let trueCoincidences = 0;
let randomCoincidences = 0;

let root = null;
let uiRef = null;
let params = {};
let labelMap = new Map();

let crystalBlocks = [];
let hotspotGroup = null;
let dragHandle = null;
let lorLines = [];
let lorHead = 0;
let activePairs = [];
let annFlashMesh = null;
let annFlashMat = null;
let annFlashLife = 0;

let spawnAccum = 0;
let pipAccum = 0;
let graphRefreshAccum = 0;
let needsInitialSeed = true;

function resetPETReconstruction() {
  bpGrid.fill(0);
  bpMax = 1;
  trueCoincidences = 0;
  randomCoincidences = 0;
  lorHead = 0;
  for (const lor of lorLines) {
    lor.visible = false;
    lor.userData.life = 0;
  }
}

/** Rasterize a 2D Line of Response into the back-projection slice matrix (Bresenham-style stepping). */
function backprojectLOR(x1, z1, x2, z2, weight = 1.0) {
  const steps = 68;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = lerp(x1, x2, t);
    const z = lerp(z1, z2, t);
    // Map world [-RING_R, RING_R] -> [0, BP_SIZE-1]
    const gx = Math.floor(((x / RING_R + 1) * 0.5) * BP_SIZE);
    const gy = Math.floor(((z / RING_R + 1) * 0.5) * BP_SIZE);
    if (gx >= 0 && gx < BP_SIZE && gy >= 0 && gy < BP_SIZE) {
      const idx = gy * BP_SIZE + gx;
      bpGrid[idx] += weight;
      if (bpGrid[idx] > bpMax) bpMax = bpGrid[idx];
    }
  }
}

function petColormap(t) {
  const v = clamp(t, 0, 1);
  let r, g, b;
  if (v < 0.25) {
    const k = v / 0.25;
    r = Math.round(12 + k * 75);
    g = Math.round(8 + k * 14);
    b = Math.round(28 + k * 135);
  } else if (v < 0.55) {
    const k = (v - 0.25) / 0.3;
    r = Math.round(87 + k * 155);
    g = Math.round(22 + k * 82);
    b = Math.round(163 - k * 120);
  } else if (v < 0.82) {
    const k = (v - 0.55) / 0.27;
    r = Math.round(242 + k * 13);
    g = Math.round(104 + k * 126);
    b = Math.round(43 + k * 25);
  } else {
    const k = (v - 0.82) / 0.18;
    r = 255;
    g = Math.round(230 + k * 25);
    b = Math.round(68 + k * 187);
  }
  return `rgb(${r},${g},${b})`;
}

function drawPETSlicePiP(ctx, w, h) {
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.52;
  const radPx = Math.min(w, h) * 0.43;

  // Clip inside circular PET detector ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radPx, 0, Math.PI * 2);
  ctx.clip();

  const cellW = (radPx * 2) / BP_SIZE;
  const cellH = (radPx * 2) / BP_SIZE;
  const norm = Math.max(3, bpMax);

  for (let gy = 0; gy < BP_SIZE; gy++) {
    for (let gx = 0; gx < BP_SIZE; gx++) {
      const raw = bpGrid[gy * BP_SIZE + gx];
      if (raw <= 0) continue;
      // Enhance peak intersection contrast (filtered-backprojection look!)
      const t = Math.pow(clamp(raw / norm, 0, 1), 1.45);
      if (t < 0.04) continue;
      ctx.fillStyle = petColormap(t);
      ctx.fillRect(cx - radPx + gx * cellW, cy - radPx + gy * cellH, cellW + 0.6, cellH + 0.6);
    }
  }
  ctx.restore();

  // Subtle brain skull contour inside ring
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, radPx * 0.72, radPx * 0.62, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Detector ring outline + 32 crystal tick segments
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radPx, 0, Math.PI * 2);
  ctx.stroke();

  // True hotspot crosshair marker
  const hx = clamp(Number(params.hotspotX) || 0, -2, 2);
  const hz = clamp(Number(params.hotspotZ) || 0, -1.6, 1.6);
  const px = cx + (hx / RING_R) * radPx;
  const py = cy + (hz / RING_R) * radPx;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px - 6, py);
  ctx.lineTo(px + 6, py);
  ctx.moveTo(px, py - 6);
  ctx.lineTo(px, py + 6);
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = "600 10px 'JetBrains Mono', monospace";
  ctx.textAlign = 'left';
  ctx.fillText(`True LORs: ${trueCoincidences}`, 8, 15);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fca5a5';
  ctx.fillText(`Rand: ${randomCoincidences}`, w - 8, 15);
}

/** Ray-circle intersection from (hx, hz) along unit direction (ux, uz) hitting circle of radius R. */
function intersectRing(hx, hz, ux, uz, R) {
  const b = hx * ux + hz * uz;
  const c = hx * hx + hz * hz - R * R;
  const disc = Math.sqrt(Math.max(0.001, b * b - c));
  const s1 = -b + disc; // > 0 forward
  const s2 = -b - disc; // < 0 backward
  return {
    s1,
    s2: -s2,
    p1x: hx + s1 * ux,
    p1z: hz + s1 * uz,
    p2x: hx + s2 * ux,
    p2z: hz + s2 * uz,
  };
}

function recordLORVisual(p1x, p1z, p2x, p2z, isRandom) {
  const lor = lorLines[lorHead];
  lorHead = (lorHead + 1) % LOR_POOL_SIZE;
  const pos = lor.geometry.attributes.position.array;
  pos[0] = p1x;
  pos[1] = RING_Y;
  pos[2] = p1z;
  pos[3] = p2x;
  pos[4] = RING_Y;
  pos[5] = p2z;
  lor.geometry.attributes.position.needsUpdate = true;
  lor.material.color.setHex(isRandom ? 0xfbbf24 : RAD_COLORS.GAMMA);
  lor.userData.life = 1.0;
  lor.userData.isRandom = isRandom;
  lor.visible = Boolean(params.showLORs);

  // Flash opposing detector crystals
  const flashBlock = (px, pz, hex) => {
    let ang = Math.atan2(pz, px);
    if (ang < 0) ang += Math.PI * 2;
    const idx = Math.floor((ang / (Math.PI * 2)) * NUM_CRYSTALS) % NUM_CRYSTALS;
    const blk = crystalBlocks[idx];
    if (blk) {
      blk.glow = 1.0;
      blk.mat.emissive.setHex(hex);
    }
  };
  flashBlock(p1x, p1z, isRandom ? 0xfbbf24 : 0xc084fc);
  flashBlock(p2x, p2z, isRandom ? 0xfbbf24 : 0xc084fc);

  if (isRandom) {
    randomCoincidences += 1;
    backprojectLOR(p1x, p1z, p2x, p2z, 0.35);
  } else {
    trueCoincidences += 1;
    backprojectLOR(p1x, p1z, p2x, p2z, 1.0);
  }
}

function seedInitialLORs() {
  const hx = clamp(Number(params.hotspotX) || 0, -2, 2);
  const hz = clamp(Number(params.hotspotZ) || 0, -1.6, 1.6);
  for (let i = 0; i < 14; i++) {
    const theta = (i / 14) * Math.PI + 0.12;
    const hit = intersectRing(hx, hz, Math.cos(theta), Math.sin(theta), RING_R);
    recordLORVisual(hit.p1x, hit.p1z, hit.p2x, hit.p2z, false);
  }
}

function updateGraphAndHUD() {
  if (!uiRef) return;
  const hx = clamp(Number(params.hotspotX) || 0, -2, 2);
  const hz = clamp(Number(params.hotspotZ) || 0, -1.6, 1.6);
  const winNs = clamp(Number(params.coincidenceWindowNs) || 5, 2, 12);

  const deltaRCm = Math.hypot(hx, hz);
  const deltaTPs = ((2 * (deltaRCm * 0.01)) / PHYS.C) * 1e12; // exact 2*dr/c in picoseconds
  const randRatioPct = clamp((winNs - 1.5) * 2.2, 1, 24);
  const snr = trueCoincidences / Math.max(1, randomCoincidences);

  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const rCm = (i / 60) * 2.8;
    const ps = ((2 * (rCm * 0.01)) / PHYS.C) * 1e12;
    pts.push({ x: rCm, y: ps });
  }

  uiRef.setGraph({
    title: 'PET Time-of-Flight Δt vs Off-Center Displacement',
    subtitle: 'Δt = 2Δr / c  (66.7 ps per cm off-center)',
    xLabel: 'Off-Center Displacement Δr (cm)',
    yLabel: 'TOF Arrival Diff Δt (ps)',
    xMin: 0,
    xMax: 2.8,
    yMin: 0,
    yMax: 200,
    xTicks: 4,
    yTicks: 4,
    formatX: (v) => v.toFixed(1),
    formatY: (v) => v.toFixed(0),
    badgeText: `Δr = ${deltaRCm.toFixed(2)} cm  ⇒  Δt_max = ${deltaTPs.toFixed(1)} ps`,
    series: [{ points: pts, color: '#a78bfa', width: 2.4, fill: 'rgba(167,139,250,0.14)' }],
    currentPoint: { x: deltaRCm, y: deltaTPs, color: '#facc15' },
    table: {
      title: 'Live Coincidence Event Summary',
      headers: ['Metric', 'Measured Value'],
      rows: [
        ['True Coincidences (LORs)', { text: String(trueCoincidences), tone: 'emerald' }],
        ['Random Coincidences', { text: String(randomCoincidences), tone: 'amber' }],
        ['True / Random Ratio', { text: `${snr.toFixed(1)} : 1`, tone: 'accent' }],
        ['Single γ Energy (m_ec²)', { text: uiRef.formatEnergy(ELECTRON_REST_MEV, 3), tone: 'accent' }],
        ['Coincidence Window τ', `${winNs} ns (~${randRatioPct.toFixed(0)}% randoms)`],
      ],
    },
  });

  uiRef.setHUD({
    formulaLatex: `e^+ + e^- \\rightarrow 2\\gamma\\;\\left(E_\\gamma = m_e c^2 = 0.511\\text{ MeV},\\; 180^\\circ\\right), \\quad \\Delta t = \\frac{2\\Delta r}{c}`,
    metrics: [
      { label: 'Each γ Energy', value: uiRef.formatEnergy(ELECTRON_REST_MEV, 3), tone: 'accent' },
      { label: 'Total 2γ Energy', value: uiRef.formatEnergy(ELECTRON_REST_MEV * 2, 3), tone: 'emerald' },
      { label: 'Hotspot (x, z)', value: `(${hx >= 0 ? '+' : ''}${hx.toFixed(1)}, ${hz >= 0 ? '+' : ''}${hz.toFixed(1)}) cm`, tone: 'amber' },
      { label: 'Max TOF Δt', value: `${deltaTPs.toFixed(1)} ps`, tone: 'accent' },
      { label: 'True / Rand LORs', value: `${trueCoincidences} / ${randomCoincidences}`, tone: '' },
      { label: 'Window τ', value: `${winNs} ns`, tone: winNs >= 9 ? 'rose' : 'emerald' },
    ],
    badge:
      winNs >= 9
        ? { text: 'Wide Window → More Random LORs', tone: 'warn' }
        : { text: '180° Coincidence Reconstruction Active', tone: 'good' },
    note: 'Drag the glowing ¹⁸F-FDG tumour hotspot inside the brain phantom! Momentum conservation forces the two 511 keV γ photons apart at exact 180° — their Lines of Response (LORs) intersect directly at the tumour.',
  });
}

export default {
  id: 'petScanAnnihilation',
  title: 'PET Scan & Electron–Positron Annihilation',
  shortTitle: 'PET Scan & Annihilation',
  formulaPreview: 'e⁺ + e⁻ → 2γ (511 keV each)',
  hasAudio: true,
  iconSvg: ICON_SVG,
  description:
    'Drag an ¹⁸F-FDG metabolic hotspot inside a 32-crystal PET detector ring to watch positrons annihilate into exact 180° back-to-back 511 keV γ-photon pairs, tracing Lines of Response (LORs) and live 2D back-projection reconstruction.',
  cameraPreset: {
    pos3D: [0.4, 8.6, 8.8],
    target3D: [0.0, 2.0, 0.0],
    view2D: 'top',
    orthoHeight: 9.2,
    target2D: [0.0, 2.2, 0.0],
  },
  defaultParams: {
    hotspotX: 0.8,
    hotspotZ: -0.4,
    coincidenceWindowNs: 5,
    showLORs: true,
  },
  controls: [
    {
      type: 'range',
      key: 'hotspotX',
      label: 'Hotspot Position X',
      min: -2.0,
      max: 2.0,
      step: 0.2,
      unit: 'cm',
      decimals: 1,
      hint: 'Drag the yellow hotspot handle directly inside the brain phantom!',
    },
    {
      type: 'range',
      key: 'hotspotZ',
      label: 'Hotspot Position Z',
      min: -1.6,
      max: 1.6,
      step: 0.2,
      unit: 'cm',
      decimals: 1,
    },
    {
      type: 'range',
      key: 'coincidenceWindowNs',
      label: 'Coincidence Window τ',
      min: 2,
      max: 12,
      step: 1,
      unit: 'ns',
      decimals: 0,
      hint: 'Narrower window rejects accidental non-collinear random pairs.',
    },
    {
      type: 'toggle',
      key: 'showLORs',
      label: 'Show Lines of Response (LORs)',
    },
    {
      type: 'button',
      key: 'clearScan',
      label: 'Clear PET Scan',
      hint: 'Reset coincidence counts and 2D back-projection slice.',
    },
  ],

  init(parentGroup, ui) {
    uiRef = ui;
    labelMap = new Map();
    spawnAccum = 0;
    pipAccum = 0;
    graphRefreshAccum = 0;
    annFlashLife = 0;
    needsInitialSeed = true;

    root = new THREE.Group();
    parentGroup.add(root);

    // 1. Clinical PET Gantry Base & Horizontal Ring Frame
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.45, 1.55, 24), makeAnodizedMat(0x162033));
    pedestal.position.set(0, 0.78, -3.7);
    pedestal.castShadow = true;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 2.2), makeAnodizedMat(0x1e293b));
    bridge.position.set(0, 1.55, -2.6);
    root.add(pedestal, bridge);

    // Sleek outer PET scanner shroud ring
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(RING_R + 0.45, 0.36, 16, 48),
      makeAnodizedMat(0x1e293b, 0.34, 0.65)
    );
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = RING_Y;
    outerRing.castShadow = true;
    root.add(outerRing);

    const trimRing = new THREE.Mesh(
      new THREE.TorusGeometry(RING_R + 0.16, 0.05, 10, 48),
      makeBrassMat()
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = RING_Y + 0.36;
    root.add(trimRing);

    // 32 Segmented Scintillator Crystal Detector Blocks around the ring
    crystalBlocks = [];
    const blockGeom = new THREE.BoxGeometry(0.32, 0.56, 0.52);
    for (let i = 0; i < NUM_CRYSTALS; i++) {
      const ang = ((i + 0.5) / NUM_CRYSTALS) * Math.PI * 2;
      const mat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0x7c3aed,
        emissiveIntensity: 0.12,
        roughness: 0.28,
        metalness: 0.45,
      });
      const mesh = new THREE.Mesh(blockGeom, mat);
      mesh.position.set(Math.cos(ang) * RING_R, RING_Y, Math.sin(ang) * RING_R);
      mesh.rotation.y = -ang;
      root.add(mesh);
      crystalBlocks.push({ mesh, mat, glow: 0 });
    }

    // 2. Translucent Brain / Head Phantom resting on inner support plinth
    const bedPlate = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.45, 0.18, 32), makeAnodizedMat(0x0f172a));
    bedPlate.position.set(0, RING_Y - 0.52, 0);
    const bedPost = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, RING_Y - 0.6, 16), makeMetalMat(0x475569));
    bedPost.position.set(0, (RING_Y - 0.6) / 2, 0);
    root.add(bedPlate, bedPost);

    const cranium = new THREE.Mesh(
      new THREE.SphereGeometry(2.25, 28, 22),
      makeGlassMat({ color: 0xbae6fd, opacity: 0.16, transmission: 0.62 })
    );
    cranium.scale.set(1.12, 0.46, 0.96);
    cranium.position.set(0, RING_Y, 0);
    root.add(cranium);

    // Subtle left & right translucent cerebral hemisphere outlines
    const hemiMat = makeGlassMat({ color: 0xfda4af, opacity: 0.14, transmission: 0.45 });
    for (const sx of [-0.82, 0.82]) {
      const hemi = new THREE.Mesh(new THREE.SphereGeometry(1.05, 20, 16), hemiMat);
      hemi.scale.set(0.88, 0.42, 1.38);
      hemi.position.set(sx, RING_Y, 0);
      root.add(hemi);
    }

    // 3. Draggable 18F-FDG Metabolic Hotspot inside phantom
    hotspotGroup = new THREE.Group();
    hotspotGroup.position.set(0.8, RING_Y, -0.4);
    const tumourCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 18, 16),
      makeEmissiveMat(RAD_COLORS.BETA_PLUS, 1.35)
    );
    const tumourHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 14),
      new THREE.MeshBasicMaterial({
        color: RAD_COLORS.BETA_PLUS,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      })
    );
    dragHandle = createDragHandle(0xfacc15, 0.28);
    dragHandle.position.set(0, 0.68, 0);
    hotspotGroup.add(tumourCore, tumourHalo, dragHandle);
    root.add(hotspotGroup);

    // Annihilation flash burst sphere
    annFlashMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      toneMapped: false,
    });
    annFlashMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), annFlashMat);
    root.add(annFlashMesh);

    // 4. Reusable Pool of LOR Chords (zero allocations in tick!)
    lorLines = [];
    for (let i = 0; i < LOR_POOL_SIZE; i++) {
      const positions = new Float32Array(6);
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: RAD_COLORS.GAMMA,
        transparent: true,
        opacity: 0.55,
        toneMapped: false,
      });
      const line = new THREE.Line(geom, mat);
      line.visible = false;
      line.userData = { life: 0, isRandom: false };
      root.add(line);
      lorLines.push(line);
    }

    // 5. Reusable Pool of Flying Back-to-Back 511 keV Gamma Photon Pairs
    activePairs = [];
    const photGeom = new THREE.SphereGeometry(0.085, 10, 10);
    for (let i = 0; i < PAIR_POOL_SIZE; i++) {
      const m1 = new THREE.Mesh(photGeom, makeEmissiveMat(RAD_COLORS.GAMMA, 1.7));
      const m2 = new THREE.Mesh(photGeom, makeEmissiveMat(RAD_COLORS.GAMMA, 1.7));
      m1.visible = false;
      m2.visible = false;
      root.add(m1, m2);
      activePairs.push({
        m1,
        m2,
        active: false,
        hx: 0,
        hz: 0,
        ux: 1,
        uz: 0,
        s1: 3,
        s2: 3,
        p1x: 3,
        p1z: 0,
        p2x: -3,
        p2z: 0,
        dist: 0,
        hit1: false,
        hit2: false,
        isRandom: false,
      });
    }

    resetPETReconstruction();
  },

  update(nextParams) {
    if (!root) return;
    const prevX = params.hotspotX;
    const prevZ = params.hotspotZ;
    params = { ...nextParams };

    const hx = clamp(Number(params.hotspotX) || 0, -2.0, 2.0);
    const hz = clamp(Number(params.hotspotZ) || 0, -1.6, 1.6);
    hotspotGroup.position.set(hx, RING_Y, hz);

    // If user moved hotspot, cleanly reset & re-seed reconstruction so new tumour position is crisp
    if (prevX !== undefined && (Math.abs(hx - prevX) > 0.01 || Math.abs(hz - prevZ) > 0.01)) {
      resetPETReconstruction();
      seedInitialLORs();
      needsInitialSeed = false;
    } else if (needsInitialSeed) {
      seedInitialLORs();
      needsInitialSeed = false;
    }

    // Toggle visibility of existing LOR chords
    const show = Boolean(params.showLORs);
    for (const lor of lorLines) {
      lor.visible = show && lor.userData.life > 0.02;
    }

    setDynamicLabel(
      labelMap,
      root,
      'ring',
      '32-Crystal PET Detector Ring (511 keV Coincidence)',
      new THREE.Vector3(0, RING_Y + 1.05, -RING_R - 0.55),
      { fontSize: 21, color: '#c084fc', scale: 0.0072 }
    );
    setDynamicLabel(
      labelMap,
      root,
      'hotspot',
      '¹⁸F-FDG Hotspot (Drag)',
      new THREE.Vector3(hx, RING_Y + 1.25, hz),
      { fontSize: 20, color: '#facc15', scale: 0.0068 }
    );

    uiRef?.setImagePreview({
      title: '2D PET Back-Projection Slice',
      badge: '511 keV LORs',
      badgeTone: 'real',
      caption: 'Intersecting 180° Lines of Response accumulate into a bright hotspot at the tumour!',
      draw: drawPETSlicePiP,
    });

    updateGraphAndHUD();
  },

  onAction(key) {
    if (key === 'clearScan') {
      resetPETReconstruction();
      uiRef?.audio?.playClick({ freq: 880, gain: 0.14 });
      uiRef?.setImagePreview({
        title: '2D PET Back-Projection Slice',
        badge: 'Cleared',
        badgeTone: 'infinity',
        caption: 'Reconstruction cleared — accumulating fresh 511 keV annihilation pairs…',
        draw: drawPETSlicePiP,
      });
      updateGraphAndHUD();
    }
  },

  tick(elapsed, dt) {
    if (!root) return;
    const hx = clamp(Number(params.hotspotX) || 0, -2.0, 2.0);
    const hz = clamp(Number(params.hotspotZ) || 0, -1.6, 1.6);
    const winNs = clamp(Number(params.coincidenceWindowNs) || 5, 2, 12);

    // Spawn new electron-positron annihilation events ~3.2 times per second
    spawnAccum += dt * 3.4;
    if (spawnAccum >= 1) {
      spawnAccum -= 1;
      const slot = activePairs.find((p) => !p.active);
      if (slot) {
        // Tiny positron range (~0.12) before meeting an electron and annihilating
        const pAng = Math.random() * Math.PI * 2;
        const ax = clamp(hx + Math.cos(pAng) * 0.1, -2.3, 2.3);
        const az = clamp(hz + Math.sin(pAng) * 0.1, -2.0, 2.0);

        const theta = Math.random() * Math.PI;
        const ux = Math.cos(theta);
        const uz = Math.sin(theta);

        // Accidental random coincidence probability grows with coincidence window width τ
        const bgOn = uiRef ? uiRef.isBgEnabled() : true;
        const randProb = bgOn ? clamp((winNs - 1.5) * 0.022, 0.01, 0.24) : 0;
        const isRandom = Math.random() < randProb;

        let hit;
        if (isRandom) {
          // Two unrelated detectors fire within the wide coincidence window
          const a1 = Math.random() * Math.PI * 2;
          const a2 = a1 + 1.1 + Math.random() * 4.0;
          hit = {
            s1: RING_R,
            s2: RING_R,
            p1x: Math.cos(a1) * RING_R,
            p1z: Math.sin(a1) * RING_R,
            p2x: Math.cos(a2) * RING_R,
            p2z: Math.sin(a2) * RING_R,
          };
        } else {
          hit = intersectRing(ax, az, ux, uz, RING_R);
        }

        slot.active = true;
        slot.hx = ax;
        slot.hz = az;
        slot.ux = ux;
        slot.uz = uz;
        slot.s1 = hit.s1;
        slot.s2 = hit.s2;
        slot.p1x = hit.p1x;
        slot.p1z = hit.p1z;
        slot.p2x = hit.p2x;
        slot.p2z = hit.p2z;
        slot.dist = 0;
        slot.hit1 = false;
        slot.hit2 = false;
        slot.isRandom = isRandom;
        slot.m1.visible = !isRandom;
        slot.m2.visible = !isRandom;
        if (!isRandom) {
          annFlashMesh.position.set(ax, RING_Y, az);
          annFlashLife = 1.0;
        }
      }
    }

    // Advance flying 511 keV gamma photon pairs at identical speed c -> exact TOF arrival difference!
    const photonSpeed = 9.5;
    for (const pair of activePairs) {
      if (!pair.active) continue;
      pair.dist += photonSpeed * dt;

      if (pair.isRandom) {
        if (pair.dist >= RING_R * 0.75) {
          pair.active = false;
          recordLORVisual(pair.p1x, pair.p1z, pair.p2x, pair.p2z, true);
        }
        continue;
      }

      if (!pair.hit1) {
        const d1 = Math.min(pair.dist, pair.s1);
        pair.m1.position.set(pair.hx + pair.ux * d1, RING_Y, pair.hz + pair.uz * d1);
        if (pair.dist >= pair.s1) {
          pair.hit1 = true;
          pair.m1.visible = false;
        }
      }
      if (!pair.hit2) {
        const d2 = Math.min(pair.dist, pair.s2);
        pair.m2.position.set(pair.hx - pair.ux * d2, RING_Y, pair.hz - pair.uz * d2);
        if (pair.dist >= pair.s2) {
          pair.hit2 = true;
          pair.m2.visible = false;
        }
      }

      if (pair.hit1 && pair.hit2) {
        pair.active = false;
        recordLORVisual(pair.p1x, pair.p1z, pair.p2x, pair.p2z, false);
        uiRef?.audio?.playScintillation({ pitch: 1520, gain: 0.11 });
      }
    }

    // Annihilation flash decay
    if (annFlashLife > 0) {
      annFlashLife = Math.max(0, annFlashLife - dt * 5.0);
      annFlashMat.opacity = annFlashLife * 0.9;
      annFlashMesh.scale.setScalar(0.6 + (1 - annFlashLife) * 1.4);
    } else {
      annFlashMat.opacity = 0;
    }

    // Decay detector block glow & gentle fade of older LORs
    for (const blk of crystalBlocks) {
      if (blk.glow > 0) {
        blk.glow = Math.max(0, blk.glow - dt * 2.8);
        blk.mat.emissiveIntensity = 0.12 + blk.glow * 1.9;
      }
    }
    const show = Boolean(params.showLORs);
    for (const lor of lorLines) {
      if (lor.userData.life > 0) {
        lor.userData.life = Math.max(0.18, lor.userData.life - dt * 0.08);
        lor.material.opacity = lor.userData.life * (lor.userData.isRandom ? 0.38 : 0.62);
        lor.visible = show;
      }
    }

    // Refresh live 2D PET back-projection PiP ~8 fps
    pipAccum += dt;
    if (pipAccum >= 0.125) {
      pipAccum = 0;
      uiRef?.setImagePreview({
        title: '2D PET Back-Projection Slice',
        badge: '511 keV LORs',
        badgeTone: 'real',
        caption: 'Intersecting 180° Lines of Response accumulate into a bright hotspot at the tumour!',
        draw: drawPETSlicePiP,
      });
    }

    // Refresh coincidence counts in HUD & graph table every ~0.8 s
    graphRefreshAccum += dt;
    if (graphRefreshAccum >= 0.8) {
      graphRefreshAccum = 0;
      updateGraphAndHUD();
    }
  },

  getDragHandles() {
    if (!root || !dragHandle) return [];
    return [{ id: 'petHotspot', object: dragHandle, plane: 'xz', cursor: 'move' }];
  },

  onDrag(id, worldPoint) {
    if (id !== 'petHotspot' || !uiRef) return;
    const nx = Math.round(clamp(worldPoint.x, -2.0, 2.0) * 5) / 5;
    const nz = Math.round(clamp(worldPoint.z, -1.6, 1.6) * 5) / 5;
    if (Math.abs(nx - (params.hotspotX ?? 0)) >= 0.05 || Math.abs(nz - (params.hotspotZ ?? 0)) >= 0.05) {
      uiRef.setParams({ hotspotX: nx, hotspotZ: nz });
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
    crystalBlocks = [];
    lorLines = [];
    activePairs = [];
    hotspotGroup = null;
    dragHandle = null;
    uiRef = null;
  },
};
