import * as THREE from 'three';
import {
  LAB_CONSTANTS,
  PHYS,
  RAD_COLORS,
  clamp,
  lerp,
  makeAnodizedMat,
  makeMetalMat,
  makeLeadMat,
  makeAluminiumMat,
  makePlasticMat,
  makeGlassMat,
  makeEmissiveMat,
  createDigitalMeter,
  createRadioactiveSource,
  createDragHandle,
  setDynamicLabel,
  hideLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const ICON_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/>
  <circle cx="12" cy="11" r="2.2"/>
</svg>`;

const ANNUAL_BG_MSV = 2.4; // Typical HK / global natural background (mSv/yr)
const WORKER_LIMIT_MSV = 20.0; // ICRP occupational annual effective dose limit (mSv/yr)
const GAMMA_HVL_PB_MM = 12.0; // Half-value layer of lead for ~1 MeV gamma (mm)
const MU_GAMMA_PB = PHYS.LN2 / GAMMA_HVL_PB_MM; // ~0.0578 mm^-1

// World X coordinate mapping for ALARA safety bench:
// Source at -5.6, Lead wall grows rightward from -4.4 (0 mm) to -3.1 (50 mm),
// Worker distance rail spans -2.5 (0.2 m) to +4.8 (3.0 m) — zero overlap at all settings!
const SRC_X = -5.6;
const LEAD_ANCHOR_X = -4.4;
const LEAD_MAX_SPAN = 1.3;
const distToWorldX = (dM) => -2.5 + ((dM - 0.2) / 2.8) * 7.3;
const worldXToDist = (wx) => clamp(0.2 + ((wx - -2.5) / 7.3) * 2.8, 0.2, 3.0);

let root = null;
let uiRef = null;
let params = {};
let labelMap = new Map();

// Sub-mode groups
let alaraGroup = null;
let filmGroup = null;

// ALARA apparatus refs
let alaraSource = null;
let leadWallGroup = null;
let leadSlabMesh = null;
let leadStripeMesh = null;
let leadDragHandle = null;
let workerGroup = null;
let workerDragHandle = null;
let workerDosimeter = null;
let internalGlowMesh = null;
let alaraParticles = [];

// Film badge apparatus refs
let badgeSource = null;
let filmZoneMats = [];
let badgeParticles = [];

let alarmAccum = 0;
let liveDose = {
  wR: 1,
  absorbedMGy: 0,
  equivMSv: 0,
  rateMSvPerH: 0,
  highHazard: false,
  filmBlackening: [0, 0, 0, 0],
};

function computeAlaraDose(p, overrideDist = null, overrideLead = null) {
  const rad = p.radType || 'gamma';
  const expType = p.exposureType || 'external';
  const d = clamp(overrideDist ?? Number(p.distanceM) ?? 1.0, 0.2, 3.0);
  const pb = clamp(overrideLead ?? Number(p.leadMm) ?? 6, 0, 50);
  const mins = clamp(Number(p.exposureMin) || 10, 1, 60);
  const hrs = mins / 60;
  const bgOn = uiRef ? uiRef.isBgEnabled() : true;
  const bgRate = bgOn ? 0.00027 : 0; // 2.4 mSv / 8760 h

  const wR = rad === 'alpha' ? 20 : rad === 'mixed' ? 20 : 1;

  let dAlpha = 0;
  let dBeta = 0;
  let dGamma = 0;

  if (expType === 'internal') {
    // Ingested/inhaled isotope bypasses air distance & lead shield entirely!
    if (rad === 'alpha' || rad === 'mixed') dAlpha = 1.9 * hrs; // mGy
    if (rad === 'beta' || rad === 'mixed') dBeta = 1.1 * hrs;
    if (rad === 'gamma' || rad === 'mixed') dGamma = 0.55 * hrs;
  } else {
    // External irradiation obeys ALARA: Time, Inverse-Square Distance (1/d^2), and Lead Shielding (e^-mu*x)
    const invSq = 1 / (d * d);
    if (rad === 'alpha' || rad === 'mixed') {
      // Alpha stopped by ~5 cm air & dead skin layer -> negligible external dose
      dAlpha = d <= 0.22 && pb === 0 ? 0.0008 * hrs : 0.00005 * hrs;
    }
    if (rad === 'beta' || rad === 'mixed') {
      // Beta attenuated in air + completely stopped by ~2 mm Pb
      const airAtten = Math.exp(-0.45 * d);
      const pbAtten = pb <= 0 ? 1 : Math.exp(-2.8 * pb);
      dBeta = 3.2 * invSq * airAtten * pbAtten * hrs;
    }
    if (rad === 'gamma' || rad === 'mixed') {
      const pbAtten = Math.exp(-MU_GAMMA_PB * pb);
      dGamma = 6.4 * invSq * pbAtten * hrs;
    }
  }

  const absorbedMGy = dAlpha + dBeta + dGamma;
  const equivMSv = dAlpha * 20 + dBeta * 1 + dGamma * 1 + bgRate * hrs;
  const rateMSvPerH = equivMSv / Math.max(1e-4, hrs);

  return {
    wR: rad === 'alpha' ? 20 : rad === 'mixed' ? 20 : 1,
    absorbedMGy,
    equivMSv,
    rateMSvPerH,
    highHazard: equivMSv >= 2.0 || rateMSvPerH >= 12.0,
  };
}

/** Compute 4 film badge zone blackening fractions [Open, Plastic, Aluminium, Lead] in [0, 1]. */
function computeFilmBlackening(radType) {
  // Transmission of each radiation through [Open, 1mm Plastic, 2mm Al, 2mm Pb]
  const tAlpha = [0.95, 0.0, 0.0, 0.0];
  const tBeta = [0.92, 0.78, 0.04, 0.0];
  const tGamma = [0.85, 0.84, 0.80, 0.34];

  if (radType === 'alpha') return tAlpha;
  if (radType === 'beta') return tBeta;
  if (radType === 'gamma') return tGamma;
  // Mixed α + β + γ
  return [0, 1, 2, 3].map((i) => clamp(tAlpha[i] * 0.45 + tBeta[i] * 0.45 + tGamma[i] * 0.65, 0, 0.98));
}

function drawDoseComparisonPiP(ctx, w, h) {
  ctx.fillStyle = '#070d19';
  ctx.fillRect(0, 0, w, h);

  const cur = Math.max(0.0001, liveDose.equivMSv);
  const bars = [
    { label: 'Banana (⁴⁰K)', val: 0.0001, color: '#34d399' },
    { label: 'Dental X-Ray', val: 0.005, color: '#38bdf8' },
    { label: 'Chest X-Ray', val: 0.1, color: '#60a5fa' },
    { label: 'HK Annual BG', val: ANNUAL_BG_MSV, color: '#fbbf24' },
    { label: 'Worker Limit/yr', val: WORKER_LIMIT_MSV, color: '#f97316' },
    {
      label: 'YOUR DOSE',
      val: cur,
      color: cur >= WORKER_LIMIT_MSV ? '#ef4444' : cur >= ANNUAL_BG_MSV ? '#facc15' : '#22d3ee',
      highlight: true,
    },
  ];

  // Log10 scale spanning 10^-4 mSv to 10^2 mSv (6 decades)
  const logMin = -4.2;
  const logMax = 2.2;
  const toBarW = (v) => clamp((Math.log10(Math.max(1e-4, v)) - logMin) / (logMax - logMin), 0.04, 1);

  ctx.fillStyle = '#94a3b8';
  ctx.font = "600 9.5px 'JetBrains Mono', monospace";
  ctx.textAlign = 'left';
  ctx.fillText('Log₁₀ Equivalent Dose Scale (mSv)', 8, 14);

  const startY = 25;
  const rowH = 24;
  const labelW = 94;
  const maxBarW = w - labelW - 52;

  bars.forEach((b, idx) => {
    const y = startY + idx * rowH;
    if (b.highlight) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.12)';
      ctx.fillRect(4, y - 3, w - 8, rowH - 2);
    }
    ctx.fillStyle = b.highlight ? '#facc15' : '#cbd5e1';
    ctx.font = `${b.highlight ? '700' : '500'} 9.5px 'Inter', sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, 8, y + 8);

    const bw = toBarW(b.val) * maxBarW;
    ctx.fillStyle = 'rgba(148,163,184,0.16)';
    ctx.fillRect(labelW, y + 2, maxBarW, 12);
    ctx.fillStyle = b.color;
    ctx.fillRect(labelW, y + 2, bw, 12);

    ctx.fillStyle = b.highlight ? '#f8fafc' : '#94a3b8';
    ctx.font = "600 9px 'JetBrains Mono', monospace";
    ctx.textAlign = 'right';
    const vTxt = b.val >= 10 ? b.val.toFixed(1) : b.val >= 0.1 ? b.val.toFixed(2) : b.val >= 0.001 ? b.val.toFixed(3) : '0.0001';
    ctx.fillText(vTxt, w - 6, y + 8);
  });
}

function drawFilmBadgeStripPiP(ctx, w, h) {
  ctx.fillStyle = '#090f1d';
  ctx.fillRect(0, 0, w, h);

  const zones = [
    { name: 'Open', sub: 'No filter' },
    { name: 'Plastic', sub: '1 mm' },
    { name: 'Al', sub: '2 mm' },
    { name: 'Lead', sub: '2 mm' },
  ];
  const black = liveDose.filmBlackening;

  ctx.fillStyle = '#94a3b8';
  ctx.font = "600 10px 'JetBrains Mono', monospace";
  ctx.textAlign = 'center';
  ctx.fillText('Developed Photographic Emulsion Strip', w / 2, 15);

  const padX = 14;
  const stripY = 26;
  const stripH = 104;
  const colW = (w - padX * 2) / 4;

  // White photographic film backing frame
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(padX - 3, stripY - 3, w - padX * 2 + 6, stripH + 6);

  zones.forEach((z, i) => {
    const x = padX + i * colW;
    // Unexposed film is bright pale gray (#e5e7eb); exposed silver halide turns dark black!
    const lum = Math.round(lerp(232, 14, clamp(black[i], 0, 1)));
    ctx.fillStyle = `rgb(${lum},${lum},${Math.min(255, lum + 5)})`;
    ctx.fillRect(x + 2, stripY, colW - 4, stripH);

    // Percent blackening label inside band
    ctx.fillStyle = lum < 120 ? '#f8fafc' : '#0f172a';
    ctx.font = "700 11px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(black[i] * 100)}%`, x + colW / 2, stripY + stripH / 2 + 4);

    // Zone captions below strip
    ctx.fillStyle = '#e2e8f0';
    ctx.font = "600 10px 'Inter', sans-serif";
    ctx.fillText(z.name, x + colW / 2, stripY + stripH + 17);
    ctx.fillStyle = '#94a3b8';
    ctx.font = "500 9px 'JetBrains Mono', monospace";
    ctx.fillText(z.sub, x + colW / 2, stripY + stripH + 31);
  });
}

function buildAlaraScene() {
  const g = new THREE.Group();

  // Graduated distance optical/safety bench rail from source (-5.4) to +4.6
  const rail = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.14, 0.72), makeAnodizedMat(0x1e293b));
  rail.position.set(-0.4, 0.07, 0);
  rail.receiveShadow = true;
  g.add(rail);

  // Source holder at x = SRC_X (-5.4)
  alaraSource = createRadioactiveSource({ label: 'γ', color: RAD_COLORS.GAMMA, mountHeight: 1.75 });
  alaraSource.position.set(SRC_X, LAB_CONSTANTS.TABLE_Y, 0);
  g.add(alaraSource);

  // Draggable Lead Shield Wall anchored at left face LEAD_ANCHOR_X (-4.4)
  leadWallGroup = new THREE.Group();
  leadWallGroup.position.set(LEAD_ANCHOR_X, LAB_CONSTANTS.TABLE_Y, 0);
  g.add(leadWallGroup);

  const wallBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 2.3), makeAnodizedMat(0x0f172a));
  wallBase.position.set(LEAD_MAX_SPAN * 0.5, 0.08, 0);
  leadSlabMesh = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.65, 2.0), makeLeadMat(0x3f4a5c));
  leadSlabMesh.position.set(0.1, 1.48, 0);
  leadSlabMesh.castShadow = true;
  leadStripeMesh = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.18, 2.04), makeEmissiveMat(0xfacc15, 0.35));
  leadStripeMesh.position.set(0.1, 2.75, 0);
  leadDragHandle = createDragHandle(0x38bdf8, 0.25);
  leadDragHandle.position.set(0.15, 3.25, 0);
  leadWallGroup.add(wallBase, leadSlabMesh, leadStripeMesh, leadDragHandle);

  // Draggable Worker / Personal Dosimeter Probe Stand
  workerGroup = new THREE.Group();
  workerGroup.position.set(distToWorldX(1.0), LAB_CONSTANTS.TABLE_Y, 0);
  g.add(workerGroup);

  const sled = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 1.3), makeAnodizedMat(0x1e293b));
  sled.position.y = 0.09;
  // Translucent stylized worker phantom torso & head (shows internal contamination when ingested!)
  const torsoMat = makeGlassMat({ color: 0xbae6fd, opacity: 0.28, transmission: 0.55 });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 1.45, 20), torsoMat);
  torso.position.y = 1.68;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), torsoMat);
  head.position.y = 2.68;
  const standPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 12), makeMetalMat(0x64748b));
  standPost.position.y = 0.55;

  // Glowing internal isotope cluster (only visible in 'internal' exposure mode!)
  internalGlowMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 12),
    makeEmissiveMat(RAD_COLORS.ALPHA, 1.8)
  );
  internalGlowMesh.position.y = 1.75;
  internalGlowMesh.visible = false;

  // Chest-mounted Digital Personal Dosimeter
  workerDosimeter = createDigitalMeter({
    title: 'Personal Dosimeter',
    accent: '#facc15',
    width: 2.15,
    height: 1.25,
    depth: 0.52,
  });
  workerDosimeter.position.set(0.35, 0.2, 1.25);
  workerDosimeter.rotation.y = -0.25;

  workerDragHandle = createDragHandle(0xfacc15, 0.26);
  workerDragHandle.position.set(0, 3.35, 0);

  workerGroup.add(sled, standPost, torso, head, internalGlowMesh, workerDosimeter, workerDragHandle);

  // Radiation particle pool traveling along +X from source toward worker
  alaraParticles = [];
  const pGeom = new THREE.SphereGeometry(0.06, 8, 8);
  for (let i = 0; i < 30; i++) {
    const mat = makeEmissiveMat(RAD_COLORS.GAMMA, 1.45);
    const m = new THREE.Mesh(pGeom, mat);
    m.visible = false;
    g.add(m);
    alaraParticles.push({
      mesh: m,
      mat,
      phase: i / 30,
      yOff: ((i % 7) - 3) * 0.14,
      zOff: ((Math.floor(i / 7) % 5) - 2) * 0.14,
      kind: i % 3,
    });
  }

  return g;
}

function buildFilmBadgeScene() {
  const g = new THREE.Group();

  // Radiation emitter on left firing broad parallel beam into the 4 filter windows
  badgeSource = createRadioactiveSource({ label: 'γ', color: RAD_COLORS.GAMMA, mountHeight: 2.15 });
  badgeSource.position.set(-4.6, LAB_CONSTANTS.TABLE_Y, 0);
  g.add(badgeSource);

  // Exploded Film Badge Layers arranged cleanly left-to-right (x = -1.2, +0.9, +2.3)
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 2.2), makeAnodizedMat(0x162033));
  standBase.position.set(0.6, 0.08, 0);
  g.add(standBase);

  // Layer 1 (x = -1.1): Front Housing Frame with 4 Distinct Filter Windows stacked vertically!
  const frontFrame = new THREE.Group();
  frontFrame.position.set(-1.1, 2.15, 0);
  g.add(frontFrame);

  const housingMat = makeAnodizedMat(0x1e293b, 0.42, 0.55);
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 1.75), housingMat);
  topBar.position.y = 1.45;
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 1.75), housingMat);
  botBar.position.y = -1.45;
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.08, 0.18), housingMat);
  sideL.position.z = -0.82;
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.08, 0.18), housingMat);
  sideR.position.z = 0.82;
  frontFrame.add(topBar, botBar, sideL, sideR);

  // 4 Filter Windows from top to bottom (y = +1.0, +0.33, -0.33, -1.0)
  const zoneY = [1.0, 0.33, -0.33, -1.0];
  // Zone 0: Open Window (empty clear frame!)
  const openOutline = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.56, 1.42),
    makeGlassMat({ color: 0xe2e8f0, opacity: 0.08, transmission: 0.9 })
  );
  openOutline.position.y = zoneY[0];
  // Zone 1: Thin Plastic (1 mm)
  const plasticWin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 1.42), makePlasticMat(0x38bdf8, 0.32, 0.08));
  plasticWin.position.y = zoneY[1];
  // Zone 2: Aluminium (2 mm)
  const alWin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 1.42), makeAluminiumMat(0xcbd5e1));
  alWin.position.y = zoneY[2];
  // Zone 3: Lead (2 mm)
  const pbWin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 1.42), makeLeadMat(0x3f4a5c));
  pbWin.position.y = zoneY[3];
  frontFrame.add(openOutline, plasticWin, alWin, pbWin);

  // Layer 2 (x = +0.9): Photographic Emulsion Film Strip showing 4 live darkening zones!
  const filmFrame = new THREE.Group();
  filmFrame.position.set(0.9, 2.15, 0);
  g.add(filmFrame);

  const filmBacking = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 2.95, 1.62),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 })
  );
  filmBacking.position.x = 0.04;
  filmFrame.add(filmBacking);

  filmZoneMats = [];
  for (let i = 0; i < 4; i++) {
    const zMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.45,
      metalness: 0.05,
    });
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 1.4), zMat);
    patch.position.set(-0.01, zoneY[i], 0);
    filmFrame.add(patch);
    filmZoneMats.push(zMat);
  }

  // Layer 3 (x = +2.3): Rear Badge Clip Holder
  const backClip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.05, 1.76), housingMat);
  backClip.position.set(2.3, 2.15, 0);
  const clipTongue = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 0.48), makeMetalMat(0x94a3b8));
  clipTongue.position.set(2.52, 2.45, 0);
  g.add(backClip, clipTongue);

  // Exploded guide rails connecting layers visually
  const rodMat = makeMetalMat(0x475569);
  for (const sy of [0.75, 3.55]) {
    for (const sz of [-0.75, 0.75]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.4, 8), rodMat);
      rod.rotation.z = Math.PI / 2;
      rod.position.set(0.6, sy, sz);
      g.add(rod);
    }
  }

  // Animated rays targeting all 4 filter windows (6 particles per window = 24 total)
  badgeParticles = [];
  const pGeom = new THREE.SphereGeometry(0.058, 8, 8);
  for (let i = 0; i < 24; i++) {
    const zoneIdx = i % 4;
    const mat = makeEmissiveMat(RAD_COLORS.GAMMA, 1.5);
    const m = new THREE.Mesh(pGeom, mat);
    g.add(m);
    badgeParticles.push({
      mesh: m,
      mat,
      zoneIdx,
      yTarget: 2.15 + zoneY[zoneIdx],
      zOff: ((Math.floor(i / 4) % 3) - 1) * 0.34,
      phase: i / 24,
      kind: Math.floor(i / 4) % 3,
    });
  }

  return g;
}

function updateGraphAndHUD() {
  if (!uiRef) return;
  const mode = params.safetyMode || 'alara';
  const rad = params.radType || 'gamma';

  if (mode === 'alara') {
    const d = clamp(Number(params.distanceM) || 1.0, 0.2, 3.0);
    const pb = clamp(Number(params.leadMm) || 6, 0, 50);
    const mins = clamp(Number(params.exposureMin) || 10, 1, 60);
    const expType = params.exposureType || 'external';

    // Mode 1: H vs Distance d
    const distPts = [];
    let maxHDist = 5;
    for (let i = 0; i <= 70; i++) {
      const dm = 0.2 + (i / 70) * 2.8;
      const hVal = computeAlaraDose(params, dm, pb).equivMSv;
      distPts.push({ x: dm, y: hVal });
      if (hVal > maxHDist) maxHDist = hVal;
    }
    const yMaxD = Math.min(80, Math.max(25, Math.ceil((maxHDist * 1.1) / 5) * 5));

    // Mode 2: H vs Lead Thickness x
    const leadPts = [];
    let maxHLead = 5;
    for (let i = 0; i <= 50; i++) {
      const xMm = i;
      const hVal = computeAlaraDose(params, d, xMm).equivMSv;
      leadPts.push({ x: xMm, y: hVal });
      if (hVal > maxHLead) maxHLead = hVal;
    }
    const yMaxL = Math.min(80, Math.max(25, Math.ceil((maxHLead * 1.1) / 5) * 5));

    const guides = [
      { y: ANNUAL_BG_MSV, label: 'Annual BG (2.4 mSv)', color: 'rgba(251,191,36,0.8)', dash: [3, 3] },
      { y: WORKER_LIMIT_MSV, label: 'Worker Limit (20 mSv/yr)', color: 'rgba(239,68,68,0.85)', dash: [4, 3] },
    ];

    uiRef.setGraph({
      modes: [
        {
          tabLabel: 'Dose vs Distance',
          title: 'Equivalent Dose H vs Distance d',
          subtitle: expType === 'internal' ? 'Internal ingestion bypasses external distance!' : `Inverse-square ALARA protection (Pb = ${pb} mm, t = ${mins} min)`,
          xLabel: 'Distance d (m)',
          yLabel: 'Equivalent Dose H (mSv)',
          xMin: 0.2,
          xMax: 3.0,
          yMin: 0,
          yMax: yMaxD,
          xTicks: 4,
          yTicks: 5,
          formatX: (v) => v.toFixed(1),
          formatY: (v) => v.toFixed(0),
          badgeText: `H = ${liveDose.equivMSv.toFixed(3)} mSv at d = ${d.toFixed(1)} m`,
          guides,
          series: [{ points: distPts, color: '#38bdf8', width: 2.3, fill: 'rgba(56,189,248,0.12)' }],
          currentPoint: { x: d, y: Math.min(yMaxD, liveDose.equivMSv), color: liveDose.highHazard ? '#ef4444' : '#facc15' },
        },
        {
          tabLabel: 'Dose vs Lead Shield',
          title: 'Equivalent Dose H vs Lead Thickness x',
          subtitle: `γ HVL ≈ ${GAMMA_HVL_PB_MM} mm Pb · β stopped by 2 mm Pb`,
          xLabel: 'Lead Shield Thickness x (mm)',
          yLabel: 'Equivalent Dose H (mSv)',
          xMin: 0,
          xMax: 50,
          yMin: 0,
          yMax: yMaxL,
          xTicks: 5,
          yTicks: 5,
          formatX: (v) => v.toFixed(0),
          formatY: (v) => v.toFixed(0),
          badgeText: `H = ${liveDose.equivMSv.toFixed(3)} mSv at ${pb} mm Pb`,
          guides,
          series: [{ points: leadPts, color: '#a78bfa', width: 2.3, fill: 'rgba(167,139,250,0.14)' }],
          currentPoint: { x: pb, y: Math.min(yMaxL, liveDose.equivMSv), color: liveDose.highHazard ? '#ef4444' : '#facc15' },
        },
      ],
    });

    const isAlphaInternal = expType === 'internal' && (rad === 'alpha' || rad === 'mixed');
    const isAlphaExternal = expType === 'external' && rad === 'alpha';

    uiRef.setHUD({
      formulaLatex: `H = w_R D, \\quad H_{\\text{ext}} \\propto \\text{Time} \\cdot \\frac{e^{-\\mu x}}{d^2}`,
      metrics: [
        { label: 'Equivalent Dose H', value: `${liveDose.equivMSv.toFixed(3)} mSv`, tone: liveDose.highHazard ? 'rose' : 'emerald' },
        { label: 'Absorbed Dose D', value: `${liveDose.absorbedMGy.toFixed(3)} mGy`, tone: 'accent' },
        { label: 'Weighting w_R', value: `${liveDose.wR} (${rad === 'alpha' || rad === 'mixed' ? 'α=20' : 'β/γ=1'})`, tone: liveDose.wR === 20 ? 'rose' : 'accent' },
        { label: 'Dose Rate', value: `${liveDose.rateMSvPerH.toFixed(2)} mSv/h`, tone: liveDose.highHazard ? 'rose' : 'amber' },
        { label: 'Distance / Lead', value: `${d.toFixed(1)} m / ${pb} mm Pb`, tone: '' },
        { label: 'vs HK Annual BG', value: `${(liveDose.equivMSv / ANNUAL_BG_MSV).toFixed(2)}× yr`, tone: liveDose.equivMSv > ANNUAL_BG_MSV ? 'amber' : 'emerald' },
      ],
      badge: isAlphaInternal
        ? { text: 'EXTREME INTERNAL α HAZARD (w_R = 20)!', tone: 'alert' }
        : liveDose.highHazard
        ? { text: 'HIGH DOSE — APPLY ALARA!', tone: 'alert' }
        : isAlphaExternal
        ? { text: 'External α Stopped by Air/Skin', tone: 'good' }
        : { text: 'Within ALARA Safety Margin', tone: 'good' },
      note: isAlphaInternal
        ? 'Once ingested or inhaled, α particles bypass skin, distance, and lead shields — dumping 100% of their high-ionizing energy directly into living cells with radiation weighting factor w_R = 20!'
        : isAlphaExternal
        ? 'Outside the body, α particles have only ~5 cm air range and are stopped by dead outer skin. Never eat/drink near open sources so α cannot become an internal hazard!'
        : 'ALARA (As Low As Reasonably Achievable): minimize Exposure Time, maximize Distance (use long tongs, 1/d²), and maximize Lead Shielding!',
    });
  } else {
    // Film Badge Dosimeter Graph & Table
    const blk = liveDose.filmBlackening;
    const pts = [
      { x: 1, y: blk[0] * 100 },
      { x: 2, y: blk[1] * 100 },
      { x: 3, y: blk[2] * 100 },
      { x: 4, y: blk[3] * 100 },
    ];
    const diag =
      rad === 'alpha'
        ? 'Only Open Window darkened → Pure α exposure!'
        : rad === 'beta'
        ? 'Open + Plastic darkened; Al & Pb clear → β exposure!'
        : rad === 'gamma'
        ? 'All 4 zones darkened (Pb lighter) → Penetrating γ!'
        : 'Graduated blackening across all 4 zones → Mixed α + β + γ!';

    uiRef.setGraph({
      title: 'Film Badge Emulsion Blackening Across Filter Windows',
      subtitle: '1: Open · 2: 1mm Plastic · 3: 2mm Al · 4: 2mm Lead',
      xLabel: 'Filter Window (1=Open, 2=Plastic, 3=Al, 4=Pb)',
      yLabel: 'Film Blackening (%)',
      xMin: 0.5,
      xMax: 4.5,
      yMin: 0,
      yMax: 105,
      xTicks: 4,
      yTicks: 5,
      formatX: (v) => (v === 1 ? 'Open' : v === 2 ? 'Plas' : v === 3 ? 'Al' : v === 4 ? 'Pb' : ''),
      formatY: (v) => v.toFixed(0),
      badgeText: diag,
      series: [{ points: pts, color: '#facc15', width: 2.2, fill: 'rgba(250,204,21,0.14)' }],
      scatter: pts.map((p) => ({ x: p.x, y: p.y, color: '#38bdf8', r: 5 })),
      table: {
        title: 'Filter Window Exposure Breakdown',
        headers: ['Filter Window', 'Blocks', 'Film Blackening'],
        rows: [
          ['1. Open Window', 'None', { text: `${Math.round(blk[0] * 100)}%`, tone: blk[0] > 0.5 ? 'rose' : 'emerald' }],
          ['2. Thin Plastic (1 mm)', 'α only', { text: `${Math.round(blk[1] * 100)}%`, tone: blk[1] > 0.5 ? 'amber' : 'emerald' }],
          ['3. Aluminium (2 mm)', 'α & β', { text: `${Math.round(blk[2] * 100)}%`, tone: blk[2] > 0.5 ? 'accent' : 'emerald' }],
          ['4. Lead (2 mm)', 'α, β & partial γ', { text: `${Math.round(blk[3] * 100)}%`, tone: blk[3] > 0.2 ? 'accent' : 'emerald' }],
        ],
      },
    });

    uiRef.setHUD({
      formulaLatex: `\\text{Film Badge Windows: Open } (\\alpha\\beta\\gamma) \\mid \\text{Plastic } (\\beta\\gamma) \\mid \\text{Al } (\\gamma) \\mid \\text{Pb } (\\text{attenuated }\\gamma)`,
      metrics: [
        { label: 'Exposure Beam', value: rad.toUpperCase(), tone: 'amber' },
        { label: 'Open Window', value: `${Math.round(blk[0] * 100)}% dark`, tone: blk[0] > 0.5 ? 'rose' : '' },
        { label: 'Plastic (1 mm)', value: `${Math.round(blk[1] * 100)}% dark`, tone: blk[1] > 0.5 ? 'amber' : '' },
        { label: 'Al (2 mm)', value: `${Math.round(blk[2] * 100)}% dark`, tone: blk[2] > 0.5 ? 'accent' : '' },
        { label: 'Lead (2 mm)', value: `${Math.round(blk[3] * 100)}% dark`, tone: blk[3] > 0.2 ? 'accent' : '' },
      ],
      badge: { text: diag, tone: 'info' },
      note: 'Workers wear film badges clipped to their lab coats. Comparing optical blackening behind each absorber window identifies both the radiation type (α, β, γ) and cumulative dose received.',
    });
  }
}

export default {
  id: 'radiationSafetyDosimetry',
  title: 'Radiation Dosimetry, Film Badge & ALARA Safety',
  shortTitle: 'Dosimetry & ALARA',
  formulaPreview: 'H = w_R D,  ALARA (T · D · S)',
  hasAudio: true,
  iconSvg: ICON_SVG,
  description:
    'Practice ALARA radiation protection (Time, Distance, Lead Shielding), contrast external vs internal α exposure (w_R = 20), and inspect an exploded 4-window photographic film badge dosimeter.',
  cameraPreset: {
    pos3D: [1.0, 5.2, 13.0],
    target3D: [0.0, 2.0, 0.0],
    view2D: 'side',
    orthoHeight: 8.8,
    target2D: [0.0, 2.0, 0.0],
  },
  defaultParams: {
    safetyMode: 'alara',
    radType: 'gamma',
    exposureType: 'external',
    distanceM: 1.0,
    leadMm: 6,
    exposureMin: 10,
  },
  controls: [
    {
      type: 'segmented',
      key: 'safetyMode',
      label: 'Safety Apparatus',
      options: [
        { value: 'alara', label: 'ALARA Bench' },
        { value: 'filmBadge', label: 'Film Badge' },
      ],
    },
    {
      type: 'segmented',
      key: 'radType',
      label: 'Radiation Type',
      options: [
        { value: 'alpha', label: 'α' },
        { value: 'beta', label: 'β' },
        { value: 'gamma', label: 'γ' },
        { value: 'mixed', label: 'Mixed' },
      ],
    },
    {
      type: 'segmented',
      key: 'exposureType',
      label: 'Exposure Pathway',
      options: [
        { value: 'external', label: 'External' },
        { value: 'internal', label: 'Internal (Ingested)' },
      ],
      enabledWhen: (p) => p.safetyMode === 'alara',
      hint: 'Switch to Internal with α to see why w_R = 20 is devastating inside the body!',
    },
    {
      type: 'range',
      key: 'distanceM',
      label: 'Worker Distance d',
      min: 0.2,
      max: 3.0,
      step: 0.1,
      unit: 'm',
      decimals: 1,
      enabledWhen: (p) => p.safetyMode === 'alara',
      hint: 'Drag the yellow worker handle along the bench rail!',
    },
    {
      type: 'range',
      key: 'leadMm',
      label: 'Lead Shield Thickness',
      min: 0,
      max: 50,
      step: 2,
      unit: 'mm',
      decimals: 0,
      enabledWhen: (p) => p.safetyMode === 'alara',
      hint: 'Drag the blue lead wall handle horizontally to thicken/thin the shield.',
    },
    {
      type: 'range',
      key: 'exposureMin',
      label: 'Exposure Duration',
      min: 1,
      max: 60,
      step: 1,
      unit: 'min',
      decimals: 0,
      enabledWhen: (p) => p.safetyMode === 'alara',
    },
  ],

  init(parentGroup, ui) {
    uiRef = ui;
    labelMap = new Map();
    alarmAccum = 0;

    root = new THREE.Group();
    parentGroup.add(root);

    alaraGroup = buildAlaraScene();
    filmGroup = buildFilmBadgeScene();
    root.add(alaraGroup, filmGroup);
  },

  update(nextParams) {
    if (!root) return;
    params = { ...nextParams };

    const mode = params.safetyMode || 'alara';
    const rad = params.radType || 'gamma';
    const srcHex =
      rad === 'alpha'
        ? RAD_COLORS.ALPHA
        : rad === 'beta'
        ? RAD_COLORS.BETA_MINUS
        : rad === 'gamma'
        ? RAD_COLORS.GAMMA
        : RAD_COLORS.ENERGY;

    alaraGroup.visible = mode === 'alara';
    filmGroup.visible = mode === 'filmBadge';

    for (const k of labelMap.keys()) hideLabel(labelMap, k);

    const doseCalc = computeAlaraDose(params);
    const blackening = computeFilmBlackening(rad);
    liveDose = { ...doseCalc, filmBlackening: blackening };

    if (mode === 'alara') {
      const d = clamp(Number(params.distanceM) || 1.0, 0.2, 3.0);
      const pb = clamp(Number(params.leadMm) || 6, 0, 50);
      const isInternal = params.exposureType === 'internal';

      alaraSource.setSourceColor(srcHex);

      // Lead shield wall grows smoothly rightward from LEAD_ANCHOR_X; drag handle rides on right edge!
      leadWallGroup.visible = !isInternal;
      const wallW = (pb / 50) * LEAD_MAX_SPAN;
      leadSlabMesh.visible = pb > 0;
      leadStripeMesh.visible = pb > 0;
      if (pb > 0) {
        const effW = Math.max(0.06, wallW);
        leadSlabMesh.scale.x = effW;
        leadSlabMesh.position.x = effW * 0.5;
        leadStripeMesh.scale.x = effW + 0.03;
        leadStripeMesh.position.x = effW * 0.5;
      }
      leadDragHandle.position.x = wallW;
      const wallCenterX = LEAD_ANCHOR_X + wallW * 0.5;
      const workerX = distToWorldX(d);
      workerGroup.position.x = workerX;

      internalGlowMesh.visible = isInternal;
      if (isInternal) {
        internalGlowMesh.material.color.setHex(srcHex);
        internalGlowMesh.material.emissive.setHex(srcHex);
      }

      workerDosimeter.setReading(
        `${liveDose.equivMSv.toFixed(2)} mSv`,
        liveDose.highHazard ? 'DOSE ALARM!' : `${liveDose.rateMSvPerH.toFixed(1)} mSv/h`,
        clamp(liveDose.equivMSv / WORKER_LIMIT_MSV, 0, 1)
      );

      setDynamicLabel(
        labelMap,
        root,
        'aSrc',
        `${rad.toUpperCase()} Source`,
        new THREE.Vector3(SRC_X, 2.75, 0),
        { fontSize: 21, color: '#facc15', scale: 0.007 }
      );
      if (!isInternal) {
        setDynamicLabel(
          labelMap,
          root,
          'aPb',
          `Lead Shield (${pb} mm)`,
          new THREE.Vector3(wallCenterX, 3.85, 0),
          { fontSize: 20, color: '#38bdf8', scale: 0.0068 }
        );
      }
      setDynamicLabel(
        labelMap,
        root,
        'aWork',
        isInternal ? 'INTERNAL EXPOSURE (Ingested!)' : `Worker (d = ${d.toFixed(1)} m)`,
        new THREE.Vector3(workerX, 3.92, 0),
        { fontSize: 20, color: liveDose.highHazard ? '#f87171' : '#34d399', scale: 0.007 }
      );

      uiRef?.setImagePreview({
        title: 'Dose vs Everyday & Safety Limits',
        badge: liveDose.highHazard ? 'High Dose!' : 'ALARA Scale',
        badgeTone: liveDose.highHazard ? 'virtual' : 'real',
        caption: `HK Natural BG ≈ 2.4 mSv/yr · Radiation Worker Limit = 20 mSv/yr.`,
        draw: drawDoseComparisonPiP,
      });
    } else {
      badgeSource.setSourceColor(srcHex);

      // Darken the 4 3D photographic film patches live!
      for (let i = 0; i < 4; i++) {
        const lum = lerp(0.9, 0.06, blackening[i]);
        filmZoneMats[i].color.setRGB(lum, lum, Math.min(1, lum + 0.02));
      }

      setDynamicLabel(labelMap, root, 'fbWin', '4 Absorber Filter Windows', new THREE.Vector3(-1.1, 4.15, 0), {
        fontSize: 21,
        color: '#38bdf8',
        scale: 0.007,
      });
      setDynamicLabel(labelMap, root, 'fbFilm', 'Photographic Emulsion Film', new THREE.Vector3(0.9, 4.15, 0), {
        fontSize: 21,
        color: '#facc15',
        scale: 0.007,
      });
      setDynamicLabel(labelMap, root, 'fbO', 'Open', new THREE.Vector3(-1.1, 3.15, 1.35), {
        fontSize: 18,
        color: '#e2e8f0',
        scale: 0.006,
      });
      setDynamicLabel(labelMap, root, 'fbP', 'Plastic', new THREE.Vector3(-1.1, 2.48, 1.35), {
        fontSize: 18,
        color: '#7dd3fc',
        scale: 0.006,
      });
      setDynamicLabel(labelMap, root, 'fbAl', 'Al (2mm)', new THREE.Vector3(-1.1, 1.82, 1.35), {
        fontSize: 18,
        color: '#cbd5e1',
        scale: 0.006,
      });
      setDynamicLabel(labelMap, root, 'fbPb', 'Pb (2mm)', new THREE.Vector3(-1.1, 1.15, 1.35), {
        fontSize: 18,
        color: '#94a3b8',
        scale: 0.006,
      });

      uiRef?.setImagePreview({
        title: 'Developed Film Badge Strip',
        badge: `${rad.toUpperCase()} Exposure`,
        badgeTone: 'real',
        caption: 'Darker zone = higher radiation transmission through that filter window.',
        draw: drawFilmBadgeStripPiP,
      });
    }

    updateGraphAndHUD();
  },

  tick(elapsed, dt) {
    if (!root) return;
    const mode = params.safetyMode || 'alara';
    const rad = params.radType || 'gamma';

    if (mode === 'alara') {
      const isInternal = params.exposureType === 'internal';
      const pb = clamp(Number(params.leadMm) || 6, 0, 50);
      const wallX = LEAD_ANCHOR_X + (pb / 50) * LEAD_MAX_SPAN * 0.5;
      const workerX = workerGroup.position.x;

      if (isInternal) {
        // Pulse ingested radiation source inside worker's chest
        const pulse = 1.0 + Math.sin(elapsed * 9) * 0.22;
        internalGlowMesh.scale.setScalar(pulse);
        for (const p of alaraParticles) p.mesh.visible = false;
      } else {
        const gammaPass = Math.exp(-MU_GAMMA_PB * pb);
        const betaPass = pb <= 0 ? 1 : Math.exp(-2.8 * pb);

        for (let i = 0; i < alaraParticles.length; i++) {
          const p = alaraParticles[i];
          const pType = rad === 'mixed' ? (p.kind === 0 ? 'alpha' : p.kind === 1 ? 'beta' : 'gamma') : rad;
          const speed = pType === 'alpha' ? 0.55 : pType === 'beta' ? 1.15 : 1.55;
          p.phase = (p.phase + dt * speed) % 1;

          const startX = SRC_X + 0.65;
          const x = lerp(startX, workerX + 0.25, p.phase);

          // Determine stopping point
          let stopX = workerX + 0.3;
          if (pType === 'alpha') {
            stopX = startX + 0.65; // Stopped within ~5 cm of air!
          } else if (pType === 'beta' && pb > 0 && i / alaraParticles.length >= betaPass) {
            stopX = wallX;
          } else if (pType === 'gamma' && pb > 0 && i / alaraParticles.length >= gammaPass) {
            stopX = wallX;
          }

          if (x >= stopX) {
            p.mesh.visible = false;
          } else {
            p.mesh.visible = true;
            const hex =
              pType === 'alpha' ? RAD_COLORS.ALPHA : pType === 'beta' ? RAD_COLORS.BETA_MINUS : RAD_COLORS.GAMMA;
            p.mat.color.setHex(hex);
            p.mat.emissive.setHex(hex);
            p.mesh.position.set(x, 1.75 + p.yOff * (0.4 + p.phase * 0.9), p.zOff * (0.4 + p.phase * 0.9));
          }
        }
      }

      // Personal Dosimeter LED flash & high-dose alarm chirp
      if (liveDose.highHazard) {
        const blink = Math.sin(elapsed * 12) > 0;
        workerDosimeter.flashLed(blink ? 2.4 : 0.3, RAD_COLORS.DANGER);
        alarmAccum += dt;
        if (alarmAccum >= 0.65) {
          alarmAccum = 0;
          uiRef?.audio?.playAlarmChirp({ freq: 2700, gain: 0.13 });
        }
      } else {
        workerDosimeter.flashLed(0.45 + Math.sin(elapsed * 2.5) * 0.15, RAD_COLORS.SAFE);
        alarmAccum = 0.5;
      }
    } else {
      // Exploded Film Badge particle animation showing exact filter stopping power!
      const blk = liveDose.filmBlackening;
      for (let i = 0; i < badgeParticles.length; i++) {
        const p = badgeParticles[i];
        const pType = rad === 'mixed' ? (p.kind === 0 ? 'alpha' : p.kind === 1 ? 'beta' : 'gamma') : rad;
        const speed = pType === 'alpha' ? 0.65 : pType === 'beta' ? 1.05 : 1.35;
        p.phase = (p.phase + dt * speed) % 1;

        const x = lerp(-3.9, 0.88, p.phase);
        // Check whether this particle type penetrates window zoneIdx (0=Open,1=Plastic,2=Al,3=Pb)
        let penetrates = false;
        if (pType === 'alpha') penetrates = p.zoneIdx === 0;
        else if (pType === 'beta') penetrates = p.zoneIdx <= 1;
        else penetrates = p.zoneIdx <= 2 || (p.zoneIdx === 3 && i % 3 === 0);

        const stopX = penetrates ? 0.88 : -1.12;
        if (x > stopX) {
          p.mesh.visible = false;
        } else {
          p.mesh.visible = true;
          const hex =
            pType === 'alpha' ? RAD_COLORS.ALPHA : pType === 'beta' ? RAD_COLORS.BETA_MINUS : RAD_COLORS.GAMMA;
          p.mat.color.setHex(hex);
          p.mat.emissive.setHex(hex);
          const ySpread = lerp(2.15, p.yTarget, clamp((x + 3.9) / 2.2, 0, 1));
          p.mesh.position.set(x, ySpread, p.zOff * clamp((x + 3.9) / 2.5, 0.2, 1));
        }
      }
      // Subtle unused-var silence for blk reference
      if (blk[0] < 0) alarmAccum = 0;
    }
  },

  getDragHandles() {
    if (!root || params.safetyMode !== 'alara') return [];
    const list = [];
    if (workerDragHandle && params.exposureType !== 'internal') {
      list.push({ id: 'workerDist', object: workerDragHandle, plane: 'xz', axis: 'x', cursor: 'ew-resize' });
    }
    if (leadDragHandle && leadWallGroup.visible) {
      list.push({ id: 'leadThick', object: leadDragHandle, plane: 'xz', axis: 'x', cursor: 'ew-resize' });
    }
    return list;
  },

  onDrag(id, worldPoint) {
    if (!uiRef) return;
    if (id === 'workerDist') {
      const nextD = Math.round(worldXToDist(worldPoint.x) * 10) / 10;
      if (Math.abs(nextD - (params.distanceM ?? 1.0)) >= 0.05) {
        uiRef.setParams({ distanceM: nextD });
      }
    } else if (id === 'leadThick') {
      // Dragging the handle on the lead wall's right face smoothly adjusts 0–50 mm with zero jump!
      const frac = clamp((worldPoint.x - LEAD_ANCHOR_X) / LEAD_MAX_SPAN, 0, 1);
      const nextPb = Math.round((frac * 50) / 2) * 2;
      if (nextPb !== params.leadMm) {
        uiRef.setParams({ leadMm: nextPb });
      }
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
    alaraParticles = [];
    badgeParticles = [];
    filmZoneMats = [];
    alaraGroup = null;
    filmGroup = null;
    workerDragHandle = null;
    leadDragHandle = null;
    uiRef = null;
  },
};
