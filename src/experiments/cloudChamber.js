import * as THREE from 'three';
import {
  clamp,
  makeAnodizedMat,
  makeMetalMat,
  makeBrassMat,
  makeCopperMat,
  makeGlassMat,
  makeEmissiveMat,
  createArrow3D,
  setDynamicLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const CHAMBER_R = 2.75;
const FLOOR_Y = 0.78;
const TRACK_Y = 0.92;
const SOURCE_X = -2.42;
const MAX_TRACK_SLOTS = 28;
const MAX_VERTS = 44;

let root = null;
let ui = null;
let params = null;
let labelMap = new Map();

let trackPool = [];
let bArrows = [];
let coilMats = [];
let lampBeamMat = null;
let spawnTimer = 0;
let pipTimer = 0;

/** Create a reusable flat ribbon mesh for authentically wide α / thin β / wispy γ vapour tracks. */
function createRibbonTrackSlot() {
  const quadCount = MAX_VERTS - 1;
  const positions = new Float32Array(quadCount * 6 * 3);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setDrawRange(0, 0);

  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 10;

  return {
    mesh,
    active: false,
    kind: 'alpha',
    age: 0,
    lifetime: 3.4,
    width: 0.07,
    pts: [],
    forkPts: null,
  };
}

function writeRibbonGeometry(slot, countToShow) {
  const pts = slot.pts;
  const n = Math.min(countToShow, pts.length);
  const geom = slot.mesh.geometry;
  if (n < 2) {
    geom.setDrawRange(0, 0);
    return;
  }
  const arr = geom.attributes.position.array;
  const halfW = slot.width * 0.5;
  let vi = 0;

  const writeSeg = (a, b) => {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1e-4;
    const nx = (-dz / len) * halfW;
    const nz = (dx / len) * halfW;

    // Quad (2 triangles) lying horizontally in XZ plane at a.y
    const x1 = a.x - nx, z1 = a.z - nz;
    const x2 = a.x + nx, z2 = a.z + nz;
    const x3 = b.x + nx, z3 = b.z + nz;
    const x4 = b.x - nx, z4 = b.z - nz;
    const y1 = a.y, y2 = b.y;

    arr[vi++] = x1; arr[vi++] = y1; arr[vi++] = z1;
    arr[vi++] = x2; arr[vi++] = y1; arr[vi++] = z2;
    arr[vi++] = x3; arr[vi++] = y2; arr[vi++] = z3;

    arr[vi++] = x1; arr[vi++] = y1; arr[vi++] = z1;
    arr[vi++] = x3; arr[vi++] = y2; arr[vi++] = z3;
    arr[vi++] = x4; arr[vi++] = y2; arr[vi++] = z4;
  };

  for (let i = 0; i < n - 1 && vi / 18 < MAX_VERTS - 1; i++) {
    writeSeg(pts[i], pts[i + 1]);
  }
  if (slot.forkPts && n >= pts.length - 1) {
    for (let i = 0; i < slot.forkPts.length - 1 && vi / 18 < MAX_VERTS - 1; i++) {
      writeSeg(slot.forkPts[i], slot.forkPts[i + 1]);
    }
  }

  geom.setDrawRange(0, vi / 3);
  geom.attributes.position.needsUpdate = true;
}

function generateTrack(slot, kind, bFieldT) {
  slot.active = true;
  slot.kind = kind;
  slot.age = 0;
  slot.pts = [];
  slot.forkPts = null;

  const yLevel = TRACK_Y + (Math.random() - 0.5) * 0.14;

  if (kind === 'alpha') {
    // Thick, bright, short, straight track with occasional dramatic forked elastic collision!
    slot.width = 0.088;
    slot.lifetime = 3.6 + Math.random() * 1.4;
    slot.mesh.material.color.setHex(0xfff1f2);

    const len = 1.45 + Math.random() * 0.72; // ~3–5 cm scaled inside chamber
    let angle = (Math.random() - 0.5) * 1.35;
    // Vertical +B (+Y): q(v x B) curves positive α clockwise in top-down XZ (dAngle > 0)
    const curv = bFieldT * 0.16; // gentle curvature since alpha is heavy!
    const steps = 16;
    const stepLen = len / steps;
    let x = SOURCE_X + 0.08;
    let z = (Math.random() - 0.5) * 0.12;
    slot.pts.push({ x, y: yLevel, z });

    const doFork = Math.random() < 0.22;
    const forkStep = 9 + Math.floor(Math.random() * 4);

    for (let i = 1; i <= steps; i++) {
      angle += curv * stepLen + (Math.random() - 0.5) * 0.015;
      if (doFork && i === forkStep) {
        // Elastic collision with gas nucleus: alpha deflects one way, recoil nucleus stubs the other!
        const defl = (Math.random() < 0.5 ? 1 : -1) * (0.42 + Math.random() * 0.35);
        const recoilAngle = angle - Math.sign(defl) * (1.05 + Math.random() * 0.35);
        const fx = x;
        const fz = z;
        slot.forkPts = [
          { x: fx, y: yLevel, z: fz },
          { x: fx + Math.cos(recoilAngle) * 0.26, y: yLevel, z: fz + Math.sin(recoilAngle) * 0.26 },
          { x: fx + Math.cos(recoilAngle) * 0.45, y: yLevel, z: fz + Math.sin(recoilAngle) * 0.45 },
        ];
        angle += defl;
      }
      x += Math.cos(angle) * stepLen;
      z += Math.sin(angle) * stepLen;
      if (Math.hypot(x, z) > CHAMBER_R - 0.16) break;
      slot.pts.push({ x, y: yLevel, z });
    }
  } else if (kind === 'beta') {
    // Thin, tortuous, wiggly, long track; strong curvature opposite to α in B-field!
    slot.width = 0.028;
    slot.lifetime = 3.0 + Math.random() * 1.2;
    slot.mesh.material.color.setHex(0xbae6fd);

    const steps = 32;
    const stepLen = 0.145;
    let angle = (Math.random() - 0.5) * 1.5;
    // Opposite charge (-e) and much lighter mass => strong opposite curvature!
    const curv = -bFieldT * 1.45;
    let x = SOURCE_X + 0.08;
    let z = (Math.random() - 0.5) * 0.14;
    slot.pts.push({ x, y: yLevel, z });

    for (let i = 1; i <= steps; i++) {
      // Multiple Coulomb scattering random jags
      const scatter = (Math.random() - 0.5) * 0.48;
      angle += curv * stepLen + scatter;
      x += Math.cos(angle) * stepLen;
      z += Math.sin(angle) * stepLen;
      if (Math.hypot(x, z) > CHAMBER_R - 0.16) break;
      slot.pts.push({ x, y: yLevel, z });
    }
  } else {
    // Gamma: faint, scattered, short wispy Compton/photoelectric secondary electron tracks anywhere!
    slot.width = 0.022;
    slot.lifetime = 2.2 + Math.random() * 1.0;
    slot.mesh.material.color.setHex(0xddd6fe);

    const rr = Math.sqrt(Math.random()) * (CHAMBER_R - 0.55);
    const phi = Math.random() * Math.PI * 2;
    let x = Math.cos(phi) * rr;
    let z = Math.sin(phi) * rr;
    let angle = Math.random() * Math.PI * 2;
    const curv = -bFieldT * 1.8;
    const steps = 9 + Math.floor(Math.random() * 6);
    const stepLen = 0.068;
    slot.pts.push({ x, y: yLevel, z });

    for (let i = 1; i <= steps; i++) {
      angle += curv * stepLen + (Math.random() - 0.5) * 0.65;
      x += Math.cos(angle) * stepLen;
      z += Math.sin(angle) * stepLen;
      if (Math.hypot(x, z) > CHAMBER_R - 0.16) break;
      slot.pts.push({ x, y: yLevel, z });
    }
  }

  slot.mesh.visible = true;
  writeRibbonGeometry(slot, 2);
}

function clearAllTracks() {
  for (const s of trackPool) {
    s.active = false;
    s.mesh.visible = false;
    s.pts = [];
    s.forkPts = null;
  }
}

function drawChamberPiP(ctx, w, h) {
  ctx.fillStyle = '#03060c';
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const rPx = Math.min(w, h) * 0.44;
  const scale = rPx / CHAMBER_R;

  // Darkroom circular chamber floor with side lamp illumination gradient
  const grad = ctx.createRadialGradient(cx - rPx * 0.65, cy, 4, cx, cy, rPx);
  grad.addColorStop(0, '#132036');
  grad.addColorStop(0.55, '#090f1d');
  grad.addColorStop(1, '#04070e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rPx - 1, 0, Math.PI * 2);
  ctx.clip();

  // Source pin tip on left edge
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx + (SOURCE_X - 0.35) * scale, cy - 2.5, 11, 5);

  // Render live tracks top-down!
  const sat = params ? params.supersaturation : 0.85;
  for (const s of trackPool) {
    if (!s.active || s.pts.length < 2) continue;
    const growT = clamp(s.age / 0.14, 0, 1);
    const fadeT = clamp(1 - Math.max(0, s.age - 0.35) / Math.max(0.5, s.lifetime - 0.35), 0, 1);
    const alpha = fadeT * (0.28 + 0.72 * sat) * (s.kind === 'gamma' ? 0.55 : s.kind === 'beta' ? 0.82 : 1.0);
    if (alpha <= 0.02) continue;

    const n = Math.max(2, Math.floor(growT * s.pts.length));
    ctx.strokeStyle =
      s.kind === 'alpha'
        ? `rgba(255, 241, 242, ${alpha.toFixed(2)})`
        : s.kind === 'beta'
        ? `rgba(186, 230, 253, ${alpha.toFixed(2)})`
        : `rgba(221, 214, 254, ${alpha.toFixed(2)})`;
    ctx.lineWidth = s.kind === 'alpha' ? 3.2 : s.kind === 'beta' ? 1.2 : 1.0;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const px = cx + s.pts[i].x * scale;
      const py = cy + s.pts[i].z * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    if (s.forkPts && n >= s.pts.length) {
      ctx.beginPath();
      for (let i = 0; i < s.forkPts.length; i++) {
        const px = cx + s.forkPts[i].x * scale;
        const py = cy + s.forkPts[i].z * scale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
  ctx.restore();

  // Outer brass ring
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
  ctx.stroke();

  // B-field indicator in top-right corner
  const bVal = params ? params.bFieldT : 0;
  ctx.font = "600 9.5px 'JetBrains Mono', monospace";
  ctx.fillStyle = '#7dd3fc';
  ctx.textAlign = 'right';
  ctx.fillText(Math.abs(bVal) < 0.01 ? 'B = 0 T' : bVal > 0 ? `B = +${bVal.toFixed(2)}T ⊙` : `B = ${bVal.toFixed(2)}T ⊗`, w - 8, 14);

  // Scale bar (2 cm)
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(10, h - 12);
  ctx.lineTo(10 + 0.9 * scale, h - 12);
  ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'left';
  ctx.fillText('2 cm', 10, h - 18);
}

function updateGraph() {
  if (!ui || !params) return;

  // Ionization density (log10 ion pairs per cm) vs Distance in air (0–12 cm)
  const alphaPts = [];
  const betaPts = [];
  const gammaPts = [];
  for (let d = 0; d <= 12; d += 0.25) {
    // Alpha Bragg curve peaking near 3.8 cm then dropping abruptly at 4.2 cm
    let aIon = 0;
    if (d <= 4.35) {
      const bragg = 1 + 1.15 * Math.exp(-Math.pow((d - 3.75) / 0.45, 2));
      const cutoff = 1 / (1 + Math.exp((d - 4.18) / 0.1));
      aIon = 4.65 * bragg * cutoff;
    }
    alphaPts.push({ x: d, y: aIon > 0.08 ? aIon : 0 });
    betaPts.push({ x: d, y: 2.85 * Math.exp(-d / 28) });
    gammaPts.push({ x: d, y: 1.05 * Math.exp(-d / 120) });
  }

  ui.setGraph({
    title: 'Relative Ionization Density vs Range in Air',
    subtitle: 'Log-scale ionization (log₁₀ pairs/cm) explains track thickness',
    xLabel: 'Distance in Air (cm)',
    yLabel: 'log₁₀ (Ion Pairs / cm)',
    xMin: 0,
    xMax: 12,
    yMin: 0,
    yMax: 6,
    xTicks: 6,
    yTicks: 6,
    formatX: (v) => `${v.toFixed(0)}`,
    formatY: (v) => `10^${v.toFixed(0)}`,
    guides: [{ x: 4.2, color: 'rgba(244, 63, 94, 0.7)', label: 'α Range ~4.2cm' }],
    series: [
      { points: alphaPts, color: '#f43f5e', width: 2.3 },
      { points: betaPts, color: '#38bdf8', width: 2.0 },
      { points: gammaPts, color: '#a78bfa', width: 1.8, dash: [5, 3] },
    ],
    badgeText: 'α: ~10⁵/cm · β: ~10³/cm · γ: ~10¹/cm',
    table: {
      title: 'Cloud Chamber Track Signature Comparison',
      headers: ['Type', 'Track Look', 'Length', 'B-Curvature'],
      rows: [
        [{ text: 'α (+2e)', tone: 'rose' }, 'Thick, straight, bright', 'Short (~4 cm)', 'Slight (+)'],
        [{ text: 'β⁻ (−e)', tone: 'accent' }, 'Thin, tortuous/wiggly', 'Long (>15 cm)', 'Strong (−)'],
        [{ text: 'γ (0)', tone: '' }, 'Faint scattered wisps', 'Indirect (e⁻)', 'Indirect e⁻'],
      ],
    },
  });
}

function updateHUD() {
  if (!ui || !params) return;
  const modeMeta = {
    alpha: { badge: 'α Tracks: Thick, Short & Straight (+Forks)', tone: 'alert' },
    beta: { badge: 'β⁻ Tracks: Thin, Tortuous & Long', tone: 'info' },
    gamma: { badge: 'γ Tracks: Faint Scattered Secondary e⁻', tone: 'warn' },
    mixed: { badge: 'Mixed α + β⁻ + γ Comparison', tone: 'good' },
  }[params.sourceMode] || { badge: 'Cloud Chamber Active', tone: 'info' };

  ui.setHUD({
    formulaLatex: String.raw`\text{Ionization: } \alpha \gg \beta \gg \gamma, \qquad r = \frac{mv}{|q|B}`,
    formulaText: 'Ionization: alpha >> beta >> gamma,  r = mv / |q|B',
    badge: { text: modeMeta.badge, tone: modeMeta.tone },
    metrics: [
      { label: 'Source Mode', value: params.sourceMode.toUpperCase(), tone: 'amber' },
      { label: 'Vertical B-Field', value: `${params.bFieldT >= 0 ? '+' : ''}${params.bFieldT.toFixed(2)} T`, tone: 'accent' },
      { label: 'Supersaturation', value: `${Math.round(params.supersaturation * 100)} %`, tone: 'emerald' },
      { label: 'Vapour Condensation', value: 'Alcohol droplets on ions', tone: '' },
    ],
    note:
      Math.abs(params.bFieldT) > 0.02
        ? 'Vertical B-field applied: heavy α (+2e) curves gently one way while light β⁻ (−e) curves tightly the opposite way!'
        : 'Dry ice chills the black base, creating supersaturated alcohol vapour that condenses along ionizing tracks.',
  });
}

export default {
  id: 'cloudChamber',
  title: 'Diffusion Cloud Chamber & Radiation Tracks',
  shortTitle: 'Cloud Chamber Tracks',
  formulaPreview: 'Ionization: α ≫ β ≫ γ',
  hasAudio: false,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M5 12h7"/><path d="M5 10c3-1 5 2 8-1s4-2 5 1"/><path d="M14 16l2 1"/></svg>`,
  description:
    'Visualize live alcohol-vapour condensation tracks in a dry-ice diffusion cloud chamber. Compare thick straight α tracks (with nuclear collision forks), wiggly β⁻ trails, and scattered γ secondary electrons—with optional vertical B-field.',
  cameraPreset: {
    pos3D: [0.3, 6.2, 7.6],
    target3D: [0, 1.15, 0],
    view2D: 'top',
    orthoHeight: 7.4,
    target2D: [0, 1.0, 0],
  },
  defaultParams: {
    sourceMode: 'mixed',
    bFieldT: 0.0,
    supersaturation: 0.85,
  },
  controls: [
    {
      key: 'sourceMode',
      type: 'segmented',
      label: 'Radiation Source',
      options: [
        { value: 'alpha', label: 'α' },
        { value: 'beta', label: 'β⁻' },
        { value: 'gamma', label: 'γ' },
        { value: 'mixed', label: 'Mixed' },
      ],
    },
    {
      key: 'bFieldT',
      type: 'range',
      label: 'Vertical B-Field (B)',
      min: -0.6,
      max: 0.6,
      step: 0.05,
      decimals: 2,
      unit: 'T',
      hint: 'Curves α (+) and β⁻ (−) tracks in opposite senses',
    },
    {
      key: 'supersaturation',
      type: 'range',
      label: 'Vapour Supersaturation',
      min: 0.4,
      max: 1.0,
      step: 0.05,
      decimals: 2,
      hint: 'Higher cooling increases droplet contrast & track persistence',
    },
    {
      key: 'clearTracks',
      type: 'button',
      label: 'Clear Tracks',
    },
  ],

  init(parentGroup, uiBridge) {
    ui = uiBridge;
    labelMap = new Map();
    root = new THREE.Group();
    parentGroup.add(root);

    spawnTimer = 0;
    pipTimer = 0;

    // 1. Insulated Dry-Ice Cold Base & Jet-Black Floor Plate
    const dryIceBox = new THREE.Mesh(
      new THREE.CylinderGeometry(CHAMBER_R + 0.25, CHAMBER_R + 0.35, 0.72, 40),
      makeAnodizedMat(0x162033, 0.55, 0.4)
    );
    dryIceBox.position.y = 0.36;
    dryIceBox.castShadow = true;
    dryIceBox.receiveShadow = true;
    root.add(dryIceBox);

    // Subtle frosty rim ring around dry-ice tray
    const frostRing = new THREE.Mesh(
      new THREE.TorusGeometry(CHAMBER_R + 0.27, 0.045, 10, 48),
      makeEmissiveMat(0x7dd3fc, 0.45)
    );
    frostRing.rotation.x = Math.PI / 2;
    frostRing.position.y = 0.66;
    root.add(frostRing);

    // Jet-black cold metal floor plate for high track visibility
    const blackFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(CHAMBER_R - 0.04, CHAMBER_R - 0.04, 0.08, 40),
      new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: 0.85, metalness: 0.15 })
    );
    blackFloor.position.y = FLOOR_Y;
    root.add(blackFloor);

    // 2. Cylindrical Glass Wall + Top Glass Lid + Alcohol-Soaked Felt Ring
    const glassWall = new THREE.Mesh(
      new THREE.CylinderGeometry(CHAMBER_R, CHAMBER_R, 1.95, 44, 1, true),
      makeGlassMat({ color: 0xc8ebff, opacity: 0.22, transmission: 0.68 })
    );
    glassWall.position.y = FLOOR_Y + 0.98;
    root.add(glassWall);

    const topRim = new THREE.Mesh(
      new THREE.TorusGeometry(CHAMBER_R, 0.075, 12, 48),
      makeMetalMat(0x94a3b8)
    );
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = FLOOR_Y + 1.96;
    root.add(topRim);

    const feltRing = new THREE.Mesh(
      new THREE.TorusGeometry(CHAMBER_R - 0.15, 0.11, 10, 44),
      new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.92, metalness: 0.0 })
    );
    feltRing.rotation.x = Math.PI / 2;
    feltRing.position.y = FLOOR_Y + 1.84;
    root.add(feltRing);

    // 3. Side Halogen Lamp casting a glowing light sheet across supersaturated vapour zone
    const lampStand = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 0.9), makeAnodizedMat(0x1e293b));
    lampStand.position.set(-4.55, 0.08, 0);
    const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.05, 12), makeMetalMat(0x94a3b8));
    lampPost.position.set(-4.55, 0.62, 0);
    const lampHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.85, 20), makeBrassMat(0xb8893a));
    lampHousing.rotation.z = Math.PI / 2;
    lampHousing.position.set(-4.4, 1.15, 0);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), makeEmissiveMat(0xfef08a, 1.9));
    bulb.position.set(-3.95, 1.15, 0);
    root.add(lampStand, lampPost, lampHousing, bulb);

    lampBeamMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.07,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const lightSheet = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.2), lampBeamMat);
    lightSheet.rotation.x = -Math.PI / 2;
    lightSheet.position.set(-1.1, TRACK_Y + 0.04, 0);
    root.add(lightSheet);

    // 4. Side Port & Radioactive Source Needle inside chamber
    const portSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.55, 16), makeBrassMat());
    portSleeve.rotation.z = Math.PI / 2;
    portSleeve.position.set(-CHAMBER_R - 0.12, TRACK_Y, 0);
    const pinTip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), makeEmissiveMat(0xfacc15, 1.3));
    pinTip.position.set(SOURCE_X, TRACK_Y, 0);
    root.add(portSleeve, pinTip);

    // 5. Vertical Helmholtz B-Field Coils around cylinder
    coilMats = [];
    for (const cy of [FLOOR_Y + 0.28, FLOOR_Y + 1.66]) {
      const mat = makeCopperMat(0xd97742);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(CHAMBER_R + 0.32, 0.11, 14, 52), mat);
      coil.rotation.x = Math.PI / 2;
      coil.position.y = cy;
      root.add(coil);
      coilMats.push(mat);
    }

    // 4 vertical B-field arrows around perimeter
    bArrows = [];
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const arr = createArrow3D(0x38bdf8, 0.036, 0.11, 0.28);
      arr.userData.ringAngle = a;
      arr.visible = false;
      root.add(arr);
      bArrows.push(arr);
    }

    // 6. Pooled Vapour Ribbon Tracks
    trackPool = [];
    for (let i = 0; i < MAX_TRACK_SLOTS; i++) {
      const slot = createRibbonTrackSlot();
      root.add(slot.mesh);
      trackPool.push(slot);
    }

    setDynamicLabel(labelMap, root, 'felt', 'Alcohol-Soaked Felt Ring', new THREE.Vector3(0, FLOOR_Y + 2.38, -2.0), {
      color: '#fda4af',
      fontSize: 22,
      scale: 0.0085,
    });
    setDynamicLabel(labelMap, root, 'ice', 'Dry Ice Base (−78 °C)', new THREE.Vector3(2.8, 0.45, 2.2), {
      color: '#7dd3fc',
      fontSize: 22,
      scale: 0.0085,
    });
    setDynamicLabel(labelMap, root, 'lamp', 'Side Lamp', new THREE.Vector3(-4.5, 1.82, 0), {
      color: '#fef08a',
      fontSize: 22,
      scale: 0.0085,
    });
  },

  update(nextParams) {
    const modeChanged = params && params.sourceMode !== nextParams.sourceMode;
    params = { ...nextParams };

    if (modeChanged) clearAllTracks();

    // Update Helmholtz coil glow & vertical B-field arrows
    const bMag = Math.abs(params.bFieldT);
    const bDir = Math.sign(params.bFieldT);
    for (const mat of coilMats) {
      mat.emissive.setHex(bMag > 0.02 ? 0x0ea5e9 : 0x000000);
      mat.emissiveIntensity = bMag * 0.85;
    }
    for (const arr of bArrows) {
      if (bMag < 0.02) {
        arr.visible = false;
      } else {
        const a = arr.userData.ringAngle;
        const r = CHAMBER_R + 0.62;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const halfLen = 0.35 + bMag * 0.9;
        const p1 = new THREE.Vector3(x, FLOOR_Y + 1.0 - bDir * halfLen, z);
        const p2 = new THREE.Vector3(x, FLOOR_Y + 1.0 + bDir * halfLen, z);
        arr.setEndpoints(p1, p2, 0.9, bDir > 0 ? 0x38bdf8 : 0xf43f5e);
      }
    }

    if (lampBeamMat) {
      lampBeamMat.opacity = 0.04 + params.supersaturation * 0.06;
    }

    // Seed a couple of immediate tracks so viewport is immediately informative
    let activeCnt = 0;
    for (const s of trackPool) if (s.active) activeCnt++;
    if (activeCnt === 0) {
      const seedKinds =
        params.sourceMode === 'mixed'
          ? ['alpha', 'alpha', 'beta', 'beta', 'gamma', 'gamma']
          : [params.sourceMode, params.sourceMode, params.sourceMode];
      seedKinds.forEach((k, idx) => {
        if (trackPool[idx]) {
          generateTrack(trackPool[idx], k, params.bFieldT);
          trackPool[idx].age = 0.25 + idx * 0.15;
          writeRibbonGeometry(trackPool[idx], trackPool[idx].pts.length);
        }
      });
    }

    updateHUD();
    updateGraph();
    ui.setImagePreview({
      title: 'Top-Down Darkroom View',
      badge: params.sourceMode.toUpperCase(),
      badgeTone: params.sourceMode === 'alpha' ? 'alert' : 'info',
      caption: 'Thick straight α (+forks) vs thin wiggly β⁻ vs faint scattered γ',
      draw: drawChamberPiP,
    });
  },

  onAction(key) {
    if (key === 'clearTracks') {
      clearAllTracks();
      ui.setImagePreview({
        title: 'Top-Down Darkroom View',
        badge: params ? params.sourceMode.toUpperCase() : '',
        badgeTone: 'info',
        caption: 'Thick straight α (+forks) vs thin wiggly β⁻ vs faint scattered γ',
        draw: drawChamberPiP,
      });
    }
  },

  tick(elapsed, dt) {
    if (!params || !root) return;

    // Spawn new vapour tracks continuously
    spawnTimer += dt;
    const spawnInterval = params.sourceMode === 'mixed' ? 0.22 : 0.34;
    if (spawnTimer >= spawnInterval) {
      spawnTimer = 0;
      for (const s of trackPool) {
        if (!s.active) {
          let kind = params.sourceMode;
          if (kind === 'mixed') {
            const r = Math.random();
            kind = r < 0.36 ? 'alpha' : r < 0.7 ? 'beta' : 'gamma';
          }
          generateTrack(s, kind, params.bFieldT);
          break;
        }
      }
    }

    // Advance & gently diffuse/fade all active tracks
    const sat = params.supersaturation;
    for (const s of trackPool) {
      if (!s.active) continue;
      s.age += dt;
      if (s.age >= s.lifetime) {
        s.active = false;
        s.mesh.visible = false;
        continue;
      }
      const growT = clamp(s.age / 0.15, 0, 1);
      const countToShow = Math.max(2, Math.floor(growT * s.pts.length));
      if (s.age < 0.22) {
        writeRibbonGeometry(s, countToShow);
      }

      const fadeT = clamp(1 - Math.max(0, s.age - 0.35) / Math.max(0.5, s.lifetime - 0.35), 0, 1);
      const baseAlpha = s.kind === 'alpha' ? 0.96 : s.kind === 'beta' ? 0.78 : 0.48;
      s.mesh.material.opacity = fadeT * baseAlpha * (0.25 + 0.75 * sat);
    }

    // Live top-down darkroom preview (~20 fps)
    pipTimer += dt;
    if (pipTimer >= 0.05) {
      pipTimer = 0;
      ui.setImagePreview({
        title: 'Top-Down Darkroom View',
        badge: params.sourceMode.toUpperCase(),
        badgeTone: params.sourceMode === 'alpha' ? 'alert' : 'info',
        caption: 'Thick straight α (+forks) vs thin wiggly β⁻ vs faint scattered γ',
        draw: drawChamberPiP,
      });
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
    trackPool = [];
    bArrows = [];
    coilMats = [];
    lampBeamMat = null;
  },
};
