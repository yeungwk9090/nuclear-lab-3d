import * as THREE from 'three';
import {
  PHYS,
  RAD_COLORS,
  clamp,
  degToRad,
  radToDeg,
  makeAnodizedMat,
  makeBrassMat,
  makeMetalMat,
  makeGlassMat,
  makeEmissiveMat,
  createRadioactiveSource,
  createNucleusCluster,
  createArrow3D,
  createDashedLine,
  createDynamicLine,
  createDragHandle,
  setDynamicLabel,
  hideLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const FOILS = {
  Al: { name: 'Aluminium', symbol: 'Al', Z: 13, A: 27, color: 0xcbd5e1, hexStr: '#cbd5e1' },
  Ag: { name: 'Silver', symbol: 'Ag', Z: 47, A: 108, color: 0xe2e8f0, hexStr: '#e2e8f0' },
  Au: { name: 'Gold', symbol: 'Au', Z: 79, A: 197, color: 0xf5c84c, hexStr: '#f5c84c' },
};

// ke * e^2 in MeV·fm = 1.4399645
const KE_E2_MEV_FM = (PHYS.K_COULOMB * PHYS.E_CHARGE * PHYS.E_CHARGE) / (PHYS.MEV_TO_J * 1e-15);

function calcClosestApproachFm(Z, energyMeV) {
  return (2 * Z * KE_E2_MEV_FM) / Math.max(0.1, energyMeV);
}

function calcNuclearRadiusFm(A) {
  return PHYS.R0_FM * Math.cbrt(A);
}

/**
 * Relative Rutherford count rate N(theta) in counts/min (calibrated to realistic Geiger-Marsden order of magnitude).
 * N(theta) ∝ Z^2 * t / (Ek^2 * sin^4(theta/2))
 */
function calcScatteringRateCpm(thetaDeg, Z, energyMeV, thicknessNm) {
  const s = Math.sin(degToRad(clamp(thetaDeg, 2, 178)) / 2);
  const sin4 = Math.pow(Math.max(1e-4, s), 4);
  const zFactor = Math.pow(Z / 79, 2);
  const tFactor = thicknessNm / 400;
  const eFactor = Math.pow(5.5 / Math.max(0.5, energyMeV), 2);
  return (2.4 * zFactor * tFactor * eFactor) / sin4;
}

function formatRateCpm(cpm) {
  if (cpm >= 1e5) return `${(cpm / 1e5).toFixed(2)}×10⁵ cpm`;
  if (cpm >= 1e4) return `${(cpm / 1e4).toFixed(2)}×10⁴ cpm`;
  if (cpm >= 100) return `${Math.round(cpm)} cpm`;
  if (cpm >= 10) return `${cpm.toFixed(1)} cpm`;
  return `${cpm.toFixed(2)} cpm`;
}

function createTurntableScaleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256;
  const cy = 256;

  ctx.fillStyle = '#182234';
  ctx.beginPath();
  ctx.arc(cx, cy, 250, 0, Math.PI * 2);
  ctx.fill();

  // Concentric brass-tinted rings
  ctx.strokeStyle = 'rgba(212, 169, 80, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 244, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(212, 169, 80, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 206, 0, Math.PI * 2);
  ctx.stroke();

  // Degree tick marks every 5 deg, labels every 30 deg
  ctx.font = "700 18px 'JetBrains Mono', monospace";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = degToRad(deg);
    const isMajor = deg % 30 === 0;
    const isMid = deg % 15 === 0;
    const rOuter = 242;
    const rInner = isMajor ? 214 : isMid ? 224 : 231;

    ctx.strokeStyle = isMajor ? '#facc15' : 'rgba(203, 213, 225, 0.45)';
    ctx.lineWidth = isMajor ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rInner, cy + Math.sin(rad) * rInner);
    ctx.lineTo(cx + Math.cos(rad) * rOuter, cy + Math.sin(rad) * rOuter);
    ctx.stroke();

    if (isMajor) {
      const labelDeg = deg <= 180 ? deg : 360 - deg;
      const rTxt = 190;
      ctx.fillStyle = deg <= 180 ? '#fef08a' : '#64748b';
      ctx.fillText(`${labelDeg}°`, cx + Math.cos(rad) * rTxt, cy + Math.sin(rad) * rTxt);
    }
  }

  // Straight-through axis line
  ctx.strokeStyle = 'rgba(244, 63, 94, 0.42)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(cx - 165, cy);
  ctx.lineTo(cx + 165, cy);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const CHAMBER_Y = 1.65;
const MICRO_Y = 2.2;
const MICRO_NUC_X = 1.6;
const MICRO_SCALE = 0.036; // 1 fm -> 0.036 world units (41 fm -> ~1.48 units)
const IMPACT_PARAMS_REL = [-2.5, -1.65, -0.95, -0.45, 0.0, 0.45, 0.95, 1.65, 2.5];

let state = null;

function buildMacroApparatus() {
  const group = new THREE.Group();

  // Brass turntable base on lab table
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(4.45, 4.65, 0.36, 48),
    makeAnodizedMat(0x1e293b, 0.42, 0.72)
  );
  pedestal.position.y = 0.18;
  pedestal.receiveShadow = true;
  pedestal.castShadow = true;
  group.add(pedestal);

  const brassRim = new THREE.Mesh(
    new THREE.TorusGeometry(4.45, 0.08, 12, 64),
    makeBrassMat()
  );
  brassRim.rotation.x = Math.PI / 2;
  brassRim.position.y = 0.36;
  group.add(brassRim);

  // Degree scale plate
  const scaleTex = createTurntableScaleTexture();
  const scalePlate = new THREE.Mesh(
    new THREE.CircleGeometry(4.36, 64),
    new THREE.MeshStandardMaterial({ map: scaleTex, roughness: 0.45, metalness: 0.25 })
  );
  scalePlate.rotation.x = -Math.PI / 2;
  scalePlate.position.y = 0.366;
  group.add(scalePlate);

  // Evacuated glass cylinder chamber
  const chamberRadius = 3.25;
  const chamberHeight = 2.55;
  const glassCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(chamberRadius, chamberRadius, chamberHeight, 48, 1, true),
    makeGlassMat({ color: 0xbce6ff, opacity: 0.22, transmission: 0.65 })
  );
  glassCyl.position.y = 0.37 + chamberHeight / 2;
  group.add(glassCyl);

  const topLid = new THREE.Mesh(
    new THREE.CylinderGeometry(chamberRadius + 0.06, chamberRadius + 0.06, 0.08, 48),
    makeGlassMat({ color: 0xdbeafe, opacity: 0.18, transmission: 0.7 })
  );
  topLid.position.y = 0.37 + chamberHeight + 0.04;
  group.add(topLid);

  const topBrassRing = new THREE.Mesh(
    new THREE.TorusGeometry(chamberRadius + 0.02, 0.06, 10, 56),
    makeBrassMat()
  );
  topBrassRing.rotation.x = Math.PI / 2;
  topBrassRing.position.y = 0.37 + chamberHeight;
  group.add(topBrassRing);

  // Vacuum pump side port at -Z
  const vacPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 1.35, 16),
    makeMetalMat(0x94a3b8)
  );
  vacPipe.rotation.x = Math.PI / 2;
  vacPipe.position.set(0, 0.85, -(chamberRadius + 0.65));
  const vacValve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.16, 16),
    makeBrassMat()
  );
  vacValve.position.set(0, 1.08, -(chamberRadius + 0.72));
  group.add(vacPipe, vacValve);

  // Alpha source mounted inside chamber at -X aiming toward center
  const source = createRadioactiveSource({
    label: 'α',
    color: RAD_COLORS.ALPHA,
    mountHeight: CHAMBER_Y - 0.36,
  });
  source.position.set(-2.65, 0.36, 0);
  source.scale.setScalar(0.84);
  group.add(source);

  // Collimator slit shield between source and foil
  const slitPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 1.25, 0.8),
    makeAnodizedMat(0x334155)
  );
  slitPost.position.set(-1.35, 0.36 + 0.625, 0);
  const slitHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.16, 12),
    makeEmissiveMat(RAD_COLORS.ALPHA, 0.4)
  );
  slitHole.rotation.z = Math.PI / 2;
  slitHole.position.set(-1.35, CHAMBER_Y, 0);
  group.add(slitPost, slitHole);

  // Central metal foil holder
  const foilHolder = new THREE.Group();
  const foilStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, CHAMBER_Y - 0.86, 12),
    makeBrassMat()
  );
  foilStand.position.y = 0.36 + (CHAMBER_Y - 0.86) / 2;
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 1.1), makeBrassMat());
  frameTop.position.set(0, CHAMBER_Y + 0.52, 0);
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 1.1), makeBrassMat());
  frameBot.position.set(0, CHAMBER_Y - 0.52, 0);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.04, 0.06), makeBrassMat());
  frameL.position.set(0, CHAMBER_Y, -0.52);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.04, 0.06), makeBrassMat());
  frameR.position.set(0, CHAMBER_Y, 0.52);

  const foilMat = new THREE.MeshStandardMaterial({
    color: FOILS.Au.color,
    roughness: 0.22,
    metalness: 0.94,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  const foilSheet = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.98, 0.98), foilMat);
  foilSheet.position.set(0, CHAMBER_Y, 0);

  // Brief flash core at foil impact point
  const foilFlashMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0,
    toneMapped: false,
  });
  const foilFlash = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), foilFlashMat);
  foilFlash.position.set(0, CHAMBER_Y, 0);

  foilHolder.add(foilStand, frameTop, frameBot, frameL, frameR, foilSheet, foilFlash);
  group.add(foilHolder);

  // Incident α beam glow tube (source -> foil)
  const incBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 2.15, 12),
    new THREE.MeshBasicMaterial({
      color: RAD_COLORS.ALPHA,
      transparent: true,
      opacity: 0.55,
      toneMapped: false,
    })
  );
  incBeam.rotation.z = Math.PI / 2;
  incBeam.position.set(-1.12, CHAMBER_Y, 0);
  group.add(incBeam);

  // Straight-through reference dashed line (0 deg)
  const zeroLine = createDashedLine(
    new THREE.Vector3(0, CHAMBER_Y, 0),
    new THREE.Vector3(3.9, CHAMBER_Y, 0),
    0x94a3b8,
    0.16,
    0.12,
    0.6
  );
  group.add(zeroLine);

  // Scattering angle arc line on chamber horizontal plane
  const angleArc = createDynamicLine(48, 0x34d399, 0.85);
  group.add(angleArc);

  // Rotatable microscope + ZnS screen detector arm
  const armPivot = new THREE.Group();
  armPivot.position.set(0, 0, 0);

  // Turntable sliding rail block + vertical arm post
  const railArm = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.14, 0.34),
    makeBrassMat()
  );
  railArm.position.set(3.85, 0.44, 0);
  const armPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.09, CHAMBER_Y - 0.44, 14),
    makeBrassMat()
  );
  armPost.position.set(3.68, 0.44 + (CHAMBER_Y - 0.44) / 2, 0);

  // ZnS fluorescent screen just inside glass chamber wall
  const znsMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x22c55e,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.1,
  });
  const znsScreen = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.56), znsMat);
  znsScreen.position.set(2.96, CHAMBER_Y, 0);

  const znsFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.64, 0.64),
    makeAnodizedMat(0x1e293b)
  );
  znsFrame.position.set(3.01, CHAMBER_Y, 0);

  // Microscope optical barrel + eyepiece outside chamber
  const scopeBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.17, 1.35, 20),
    makeAnodizedMat(0x1f2937, 0.32, 0.8)
  );
  scopeBarrel.rotation.z = Math.PI / 2;
  scopeBarrel.position.set(4.02, CHAMBER_Y, 0);

  const scopeCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.22, 20),
    makeBrassMat()
  );
  scopeCollar.rotation.z = Math.PI / 2;
  scopeCollar.position.set(3.62, CHAMBER_Y, 0);

  const eyepiece = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 0.34, 18),
    makeBrassMat()
  );
  eyepiece.rotation.z = Math.PI / 2;
  eyepiece.position.set(4.82, CHAMBER_Y, 0);

  // Draggable handle on the microscope arm
  const dragHandle = createDragHandle(0x34d399, 0.27);
  dragHandle.position.set(4.15, CHAMBER_Y + 0.56, 0);

  // Guide ray from foil to ZnS screen
  const detectorLine = createDashedLine(
    new THREE.Vector3(0, CHAMBER_Y, 0),
    new THREE.Vector3(2.96, CHAMBER_Y, 0),
    0x34d399,
    0.14,
    0.1,
    0.75
  );

  armPivot.add(railArm, armPost, znsFrame, znsScreen, scopeBarrel, scopeCollar, eyepiece, dragHandle, detectorLine);
  group.add(armPivot);

  // Pool of animated macro alpha particles
  const particleGeom = new THREE.SphereGeometry(0.068, 10, 8);
  const particleMat = new THREE.MeshBasicMaterial({ color: RAD_COLORS.ALPHA, toneMapped: false });
  const backMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, toneMapped: false });
  const macroParticles = [];
  for (let i = 0; i < 44; i++) {
    const mesh = new THREE.Mesh(particleGeom, i % 9 === 0 ? backMat : particleMat);
    mesh.position.set(-2.2, CHAMBER_Y, 0);
    group.add(mesh);
    macroParticles.push({
      mesh,
      phase: i / 44,
      angleRad: 0,
      yTilt: 0,
      isBack: false,
    });
  }

  return {
    group,
    foilMat,
    foilSheet,
    foilFlashMat,
    armPivot,
    znsMat,
    dragHandle,
    angleArc,
    macroParticles,
  };
}

function buildMicroApparatus() {
  const group = new THREE.Group();

  // Subtle dark circular stage beneath zoomed nucleus
  const stageDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.8, 0.14, 48),
    makeAnodizedMat(0x0f172a, 0.55, 0.4)
  );
  stageDisk.position.set(0, 0.07, 0);
  stageDisk.receiveShadow = true;
  group.add(stageDisk);

  // Nucleus container (rebuilt cleanly when foilElement changes)
  const nucleusHolder = new THREE.Group();
  nucleusHolder.position.set(MICRO_NUC_X, MICRO_Y, 0);
  group.add(nucleusHolder);

  // Coulomb repulsive field halo
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    wireframe: false,
  });
  const coulombHalo = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), haloMat);
  coulombHalo.position.set(MICRO_NUC_X, MICRO_Y, 0);
  group.add(coulombHalo);

  // Closest-approach r_min ring on horizontal plane around nucleus
  const rMinRing = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.025, 10, 64),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.8, toneMapped: false })
  );
  rMinRing.rotation.x = Math.PI / 2;
  rMinRing.position.set(MICRO_NUC_X, MICRO_Y, 0);
  group.add(rMinRing);

  // r_min caliper arrow along -X from nucleus center to closest approach point
  const rMinArrow = createArrow3D(0xfacc15, 0.032, 0.1, 0.24);
  group.add(rMinArrow);

  // Center impact line (b = 0 axis)
  const axisLine = createDashedLine(
    new THREE.Vector3(-6.2, MICRO_Y, 0),
    new THREE.Vector3(MICRO_NUC_X, MICRO_Y, 0),
    0x64748b,
    0.18,
    0.12,
    0.55
  );
  group.add(axisLine);

  // 9 hyperbolic trajectory lines + 9 animated α particles (mini 4-nucleon glowing orbs)
  const trajectories = [];
  const pGeom = new THREE.SphereGeometry(0.11, 12, 10);
  for (let i = 0; i < IMPACT_PARAMS_REL.length; i++) {
    const relB = IMPACT_PARAMS_REL[i];
    const absB = Math.abs(relB);
    const col = absB < 0.05 ? 0xfacc15 : absB < 1.0 ? RAD_COLORS.ALPHA : 0xfb7185;
    const line = createDynamicLine(120, col, absB < 0.05 ? 0.95 : 0.78);
    group.add(line);

    const mesh = new THREE.Mesh(pGeom, makeEmissiveMat(col, 1.15, 0.2));
    group.add(mesh);

    trajectories.push({
      relB,
      line,
      mesh,
      pts: [],
      t: (i * 0.17) % 1,
    });
  }

  return {
    group,
    nucleusHolder,
    coulombHalo,
    rMinRing,
    rMinArrow,
    trajectories,
    currentFoilKey: null,
  };
}

function assignMacroParticleAngle(p, foilZ, energyMeV) {
  const u = Math.random();
  // Higher Z / lower E increases large-angle probability visually
  const scatterBoost = clamp((foilZ / 79) * (5.5 / energyMeV), 0.25, 2.2);
  let deg;
  if (u < Math.max(0.45, 0.74 - 0.08 * scatterBoost)) {
    deg = Math.random() * 7;
    p.isBack = false;
  } else if (u < Math.max(0.75, 0.92 - 0.05 * scatterBoost)) {
    deg = 7 + Math.pow(Math.random(), 1.8) * 38;
    p.isBack = false;
  } else if (u < 0.975 - 0.012 * scatterBoost) {
    deg = 45 + Math.random() * 65;
    p.isBack = false;
  } else {
    deg = 115 + Math.random() * 58;
    p.isBack = true;
  }
  const sign = Math.random() < 0.5 ? 1 : -1;
  p.angleRad = degToRad(deg) * sign;
  p.yTilt = (Math.random() - 0.5) * 0.18;
}

function updateMicroTrajectories(micro, foilKey, energyMeV) {
  const foil = FOILS[foilKey] || FOILS.Au;
  const rMinFm = calcClosestApproachFm(foil.Z, energyMeV);
  const rNucFm = calcNuclearRadiusFm(foil.A);

  // Rebuild nucleus cluster only when element changes
  if (micro.currentFoilKey !== foilKey) {
    while (micro.nucleusHolder.children.length > 0) {
      const c = micro.nucleusHolder.children[0];
      micro.nucleusHolder.remove(c);
      disposeObject3D(c);
    }
    const cluster = createNucleusCluster({
      protons: foil.Z,
      neutrons: foil.A - foil.Z,
      nucleonRadius: foilKey === 'Al' ? 0.11 : foilKey === 'Ag' ? 0.115 : 0.125,
      seed: foil.Z,
    });
    micro.nucleusHolder.add(cluster);
    micro.currentFoilKey = foilKey;
  }

  // Clamp scene rMin for crisp visual legibility across Al (6 fm) to Au (114 fm)
  const dScene = clamp(rMinFm * MICRO_SCALE, 0.58, 3.35);
  micro.rMinRing.scale.setScalar(dScene);
  micro.coulombHalo.scale.setScalar(dScene * 0.92);
  micro.rMinArrow.setEndpoints(
    new THREE.Vector3(MICRO_NUC_X, MICRO_Y + 0.02, 0),
    new THREE.Vector3(MICRO_NUC_X - dScene, MICRO_Y + 0.02, 0),
    0.95,
    0xfacc15
  );

  // Build exact hyperbolic Coulomb paths for all 9 impact parameters
  const a = dScene / 2;
  const xMinBound = -6.2;
  const maxR = 7.4;

  for (const tr of micro.trajectories) {
    const pts = [];
    if (Math.abs(tr.relB) < 0.01) {
      // Head-on bounce back from x = xMinBound to MICRO_NUC_X - dScene and back
      const steps = 54;
      const xTurn = MICRO_NUC_X - dScene;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps; // 0..0.5 approach, 0.5..1 retreat
        const u = Math.abs(s - 0.5) * 2; // 1 -> 0 -> 1
        // Smooth deceleration near turning point (u^1.65 mimics sqrt(1 - rMin/r) slow-down)
        const dist = (xTurn - xMinBound) * Math.pow(u, 1.55);
        pts.push(new THREE.Vector3(xTurn - dist, MICRO_Y, 0));
      }
    } else {
      const sign = tr.relB > 0 ? 1 : -1;
      const b = Math.abs(tr.relB) * clamp(dScene * 0.72, 0.68, 1.45);
      const theta = 2 * Math.atan(dScene / (2 * b));
      const ecc = 1 / Math.sin(theta / 2);
      const alphaMax = (Math.PI - theta) / 2; // cos(alphaMax) = 1/ecc
      const psi0 = (Math.PI + theta) / 2;
      const numPts = 88;
      // Limit alpha slightly inside asymptotes so r <= maxR
      const cosLimit = clamp((a * (ecc * ecc - 1) / maxR + 1) / ecc, 1 / ecc + 1e-4, 0.9999);
      const alphaSpan = Math.min(alphaMax * 0.96, Math.acos(cosLimit));

      for (let i = 0; i <= numPts; i++) {
        // From incoming (+alphaSpan) through periapsis (0) to outgoing (-alphaSpan)
        const frac = i / numPts;
        const alpha = alphaSpan * (1 - 2 * frac);
        const r = (a * (ecc * ecc - 1)) / Math.max(0.02, ecc * Math.cos(alpha) - 1);
        const phi = psi0 + alpha;
        const px = MICRO_NUC_X + r * Math.cos(phi);
        const pz = sign * r * Math.sin(phi);
        pts.push(new THREE.Vector3(px, MICRO_Y, pz));
      }
    }
    tr.pts = pts;
    tr.line.setPoints(pts);
  }

  return { rMinFm, rNucFm, dScene };
}

function drawEyepiecePreview(ctx, w, h, flashes, thetaDeg, rateCpm) {
  ctx.fillStyle = '#030806';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) * 0.44;

  // Phosphor green circular ZnS screen
  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
  grad.addColorStop(0, '#0a291a');
  grad.addColorStop(0.75, '#061a11');
  grad.addColorStop(1, '#020905');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // Reticle crosshair & concentric rings
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  ctx.strokeStyle = 'rgba(74, 222, 128, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.lineTo(cx + radius, cy);
  ctx.moveTo(cx, cy - radius);
  ctx.lineTo(cx, cy + radius);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.48, 0, Math.PI * 2);
  ctx.stroke();

  // Live green ZnS scintillation flashes
  for (const f of flashes) {
    const alpha = clamp(f.life / f.maxLife, 0, 1);
    const fx = cx + f.nx * radius * 0.85;
    const fy = cy + f.ny * radius * 0.85;
    const rGlow = 5 + (1 - alpha) * 8;

    const fg = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, rGlow);
    fg.addColorStop(0, `rgba(236, 253, 245, ${alpha})`);
    fg.addColorStop(0.35, `rgba(74, 222, 128, ${alpha * 0.92})`);
    fg.addColorStop(1, 'rgba(34, 197, 94, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(fx, fy, rGlow, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Eyepiece brass/dark ring
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Corner readouts
  ctx.fillStyle = '#86efac';
  ctx.font = "600 10.5px 'JetBrains Mono', monospace";
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`θ = ${thetaDeg}°`, 8, 7);
  ctx.textAlign = 'right';
  ctx.fillText(formatRateCpm(rateCpm), w - 8, 7);
}

function updateReadoutsAndGraph() {
  if (!state) return;
  const { params, ui } = state;
  const foil = FOILS[params.foilElement] || FOILS.Au;
  const rateCpm = calcScatteringRateCpm(
    params.detectorAngle,
    foil.Z,
    params.alphaEnergyMeV,
    params.foilThicknessNm
  );
  const rMinFm = calcClosestApproachFm(foil.Z, params.alphaEnergyMeV);
  const rNucFm = calcNuclearRadiusFm(foil.A);
  const logRate = Math.log10(Math.max(0.01, rateCpm));

  const badge =
    params.detectorAngle >= 90
      ? { text: 'Rare Back-Scatter (Nuclear Proof!)', tone: 'warn' }
      : params.detectorAngle <= 15
        ? { text: 'Intense Small-Angle Beam', tone: 'good' }
        : { text: 'Coulomb Deflection Zone', tone: 'info' };

  const note =
    params.viewMode === 'micro'
      ? `Head-on α stops at r_min = ${rMinFm.toFixed(1)} fm (> R_nuc = ${rNucFm.toFixed(1)} fm) where all E_k converts to electric PE.`
      : `Drag the green microscope handle around the chamber (5°–165°) to observe N(θ) dropping by 10⁵×!`;

  ui.setHUD({
    formulaLatex: `N(\\theta) \\propto \\frac{Z^2 t}{E_k^2 \\sin^4(\\theta/2)}, \\quad r_{\\min} = \\frac{2Ze^2}{4\\pi\\varepsilon_0 E_k}`,
    metrics: [
      { label: 'Scattering Angle θ', value: `${params.detectorAngle}°`, tone: 'emerald' },
      { label: 'Count Rate N(θ)', value: formatRateCpm(rateCpm), tone: 'amber' },
      { label: 'Alpha Energy E_k', value: ui.formatEnergy(params.alphaEnergyMeV, 2), tone: 'accent' },
      { label: 'Closest Approach r_min', value: `${rMinFm.toFixed(1)} fm`, tone: 'rose' },
    ],
    badge,
    note,
  });

  // Graph Mode 1: log10 N(theta) vs Scattering Angle theta
  const logPts = [];
  for (let deg = 5; deg <= 165; deg += 2) {
    const r = calcScatteringRateCpm(deg, foil.Z, params.alphaEnergyMeV, params.foilThicknessNm);
    logPts.push({ x: deg, y: Math.log10(Math.max(0.01, r)) });
  }

  // Graph Mode 2: r_min (fm) vs Alpha Energy E_k (MeV)
  const rMinPts = [];
  const maxRMinPlot = Math.max(40, Math.ceil(calcClosestApproachFm(foil.Z, 2.0) / 20) * 20);
  for (let e = 2.0; e <= 10.01; e += 0.2) {
    rMinPts.push({ x: Number(e.toFixed(2)), y: calcClosestApproachFm(foil.Z, e) });
  }

  ui.setGraph({
    modes: [
      {
        tabLabel: 'log₁₀ N(θ) vs θ',
        title: `Rutherford Distribution — ${foil.symbol} (Z=${foil.Z})`,
        subtitle: 'Logarithmic drop across 5+ orders of magnitude',
        xLabel: 'Scattering Angle θ (°)',
        yLabel: 'log₁₀ N(θ)  [cpm]',
        xMin: 0,
        xMax: 170,
        yMin: -1,
        yMax: 6.5,
        xTicks: 6,
        yTicks: 5,
        formatX: (v) => `${Math.round(v)}°`,
        formatY: (v) => v.toFixed(1),
        series: [{ points: logPts, color: '#34d399', width: 2.2 }],
        guides: [
          { x: 90, color: 'rgba(251, 191, 36, 0.72)', label: 'Back-scatter (>90°)' },
        ],
        currentPoint: { x: params.detectorAngle, y: logRate, color: '#facc15' },
        badgeText: `N(${params.detectorAngle}°) = ${formatRateCpm(rateCpm)}`,
      },
      {
        tabLabel: 'r_min vs E_k',
        title: `Distance of Closest Approach — ${foil.symbol} (Z=${foil.Z})`,
        subtitle: 'Upper bound on nuclear radius from head-on Coulomb turnback',
        xLabel: 'Alpha Energy E_k (MeV)',
        yLabel: 'Closest Approach r_min (fm)',
        xMin: 2,
        xMax: 10,
        yMin: 0,
        yMax: maxRMinPlot,
        xTicks: 4,
        yTicks: 5,
        formatX: (v) => v.toFixed(1),
        formatY: (v) => `${Math.round(v)}`,
        series: [{ points: rMinPts, color: '#f43f5e', width: 2.2 }],
        guides: [
          { y: rNucFm, color: '#38bdf8', label: `R_nuc ≈ ${rNucFm.toFixed(1)} fm` },
        ],
        currentPoint: { x: params.alphaEnergyMeV, y: rMinFm, color: '#facc15' },
        badgeText: `r_min = ${rMinFm.toFixed(1)} fm at ${ui.formatEnergy(params.alphaEnergyMeV, 1)}`,
      },
    ],
  });
}

export default {
  id: 'rutherfordScattering',
  title: "Rutherford's Alpha-Particle Scattering",
  shortTitle: 'Rutherford Scattering',
  formulaPreview: 'N(θ) ∝ csc⁴(θ/2)',
  hasAudio: true,
  iconSvg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="14" cy="12" r="2.6" fill="currentColor"/><path d="M3 12h7M3 8c5 0 7.5 1 11-3.5M3 16c5 0 7.5-1 11 3.5"/><path d="M9.5 12c-2.5 0-4.2-2-6.5-4.5" stroke-dasharray="2 2"/></svg>`,
  description:
    'Rotate the ZnS fluorescent microscope around the evacuated gold-foil chamber to measure large-angle α scattering, or zoom in to inspect exact hyperbolic Coulomb trajectories and closest approach.',
  cameraPreset: {
    pos3D: [0.6, 8.2, 13.6],
    target3D: [0, 1.75, 0],
    view2D: 'top',
    orthoHeight: 11.4,
    target2D: [0, 1.75, 0],
  },
  defaultParams: {
    viewMode: 'macro',
    detectorAngle: 20,
    foilElement: 'Au',
    alphaEnergyMeV: 5.5,
    foilThicknessNm: 400,
  },
  controls: [
    {
      key: 'viewMode',
      label: 'Apparatus View',
      type: 'segmented',
      options: [
        { value: 'macro', label: 'Macro Chamber' },
        { value: 'micro', label: 'Micro Nucleus' },
      ],
      hint: 'Switch between the Geiger–Marsden chamber and atomic-scale Coulomb trajectories.',
    },
    {
      key: 'detectorAngle',
      label: 'Detector Angle θ',
      type: 'range',
      min: 5,
      max: 165,
      step: 5,
      unit: '°',
      hint: 'Or drag the glowing green handle on the 3D microscope arm.',
    },
    {
      key: 'foilElement',
      label: 'Target Foil Element',
      type: 'segmented',
      options: [
        { value: 'Al', label: 'Al (Z=13)' },
        { value: 'Ag', label: 'Ag (Z=47)' },
        { value: 'Au', label: 'Au (Z=79)' },
      ],
    },
    {
      key: 'alphaEnergyMeV',
      label: 'Alpha Kinetic Energy E_k',
      type: 'range',
      min: 2.0,
      max: 10.0,
      step: 0.5,
      decimals: 1,
      unit: 'MeV',
    },
    {
      key: 'foilThicknessNm',
      label: 'Foil Thickness t',
      type: 'range',
      min: 100,
      max: 800,
      step: 50,
      unit: 'nm',
    },
  ],

  init(parentGroup, ui) {
    const root = new THREE.Group();
    const macro = buildMacroApparatus();
    const micro = buildMicroApparatus();
    root.add(macro.group, micro.group);
    parentGroup.add(root);

    state = {
      root,
      macro,
      micro,
      ui,
      params: { ...this.defaultParams },
      labels: new Map(),
      flashes: [],
      flashAccum: 0,
      znsFlashIntensity: 0.45,
      foilFlashAlpha: 0,
      previewAccum: 0,
    };

    for (const p of macro.macroParticles) {
      assignMacroParticleAngle(p, FOILS.Au.Z, 5.5);
    }
  },

  update(nextParams) {
    if (!state) return;
    state.params = { ...nextParams };
    const { macro, micro, labels, root } = state;
    const foil = FOILS[nextParams.foilElement] || FOILS.Au;

    const isMicro = nextParams.viewMode === 'micro';
    macro.group.visible = !isMicro;
    micro.group.visible = isMicro;

    // Update macro foil appearance
    macro.foilMat.color.setHex(foil.color);
    macro.foilSheet.scale.x = clamp(nextParams.foilThicknessNm / 400, 0.35, 2.2);

    // Rotate microscope arm to detectorAngle (measured in XZ plane from +X toward +Z)
    const thetaRad = degToRad(nextParams.detectorAngle);
    macro.armPivot.rotation.y = -thetaRad; // rotation.y = -theta maps +X to (cos θ, 0, +sin θ)

    // Update scattering angle arc
    const arcPts = [];
    const arcR = 1.95;
    const segs = 32;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * thetaRad;
      arcPts.push(new THREE.Vector3(Math.cos(a) * arcR, CHAMBER_Y, Math.sin(a) * arcR));
    }
    macro.angleArc.setPoints(arcPts);

    // Update micro trajectories & closest approach
    const { rMinFm, dScene } = updateMicroTrajectories(micro, nextParams.foilElement, nextParams.alphaEnergyMeV);

    // Labels
    if (!isMicro) {
      setDynamicLabel(
        labels,
        root,
        'foil',
        `${foil.symbol} Foil (${nextParams.foilThicknessNm} nm)`,
        new THREE.Vector3(0, CHAMBER_Y + 0.92, 0),
        { color: foil.hexStr, fontSize: 24, scale: 0.0085 }
      );
      setDynamicLabel(
        labels,
        root,
        'angle',
        `θ = ${nextParams.detectorAngle}°`,
        new THREE.Vector3(Math.cos(thetaRad * 0.5) * 2.35, CHAMBER_Y + 0.32, Math.sin(thetaRad * 0.5) * 2.35),
        { color: '#6ee7b7', fontSize: 24, scale: 0.0082 }
      );
      setDynamicLabel(
        labels,
        root,
        'scope',
        'ZnS Microscope (Drag)',
        new THREE.Vector3(Math.cos(thetaRad) * 4.3, CHAMBER_Y + 1.15, Math.sin(thetaRad) * 4.3),
        { color: '#34d399', fontSize: 23, scale: 0.008 }
      );
      hideLabel(labels, 'nuc');
      hideLabel(labels, 'rmin');
    } else {
      hideLabel(labels, 'foil');
      hideLabel(labels, 'angle');
      hideLabel(labels, 'scope');
      setDynamicLabel(
        labels,
        root,
        'nuc',
        `${foil.symbol} Nucleus (+${foil.Z}e)`,
        new THREE.Vector3(MICRO_NUC_X, MICRO_Y + 1.45, 0),
        { color: foil.hexStr, fontSize: 25, scale: 0.0088 }
      );
      setDynamicLabel(
        labels,
        root,
        'rmin',
        `r_min = ${rMinFm.toFixed(1)} fm`,
        new THREE.Vector3(MICRO_NUC_X - dScene * 0.5, MICRO_Y + 0.58, 0),
        { color: '#fde047', fontSize: 24, scale: 0.0085 }
      );
    }

    updateReadoutsAndGraph();
  },

  tick(elapsed, dt) {
    if (!state) return;
    const { macro, micro, params, ui, flashes } = state;
    const foil = FOILS[params.foilElement] || FOILS.Au;
    const rateCpm = calcScatteringRateCpm(
      params.detectorAngle,
      foil.Z,
      params.alphaEnergyMeV,
      params.foilThicknessNm
    );

    // Animate macro scattered α particles
    if (params.viewMode === 'macro') {
      const speed = 0.55 + (params.alphaEnergyMeV / 10) * 0.45;
      for (const p of macro.macroParticles) {
        p.phase += dt * speed;
        if (p.phase >= 1) {
          p.phase -= 1;
          assignMacroParticleAngle(p, foil.Z, params.alphaEnergyMeV);
        }
        if (p.phase < 0.42) {
          // Incident path from source (-2.2) to foil (0)
          const f = p.phase / 0.42;
          p.mesh.position.set(-2.2 + f * 2.2, CHAMBER_Y, 0);
        } else {
          // Scattered radial path from foil (0) out to chamber wall (3.0)
          const f = (p.phase - 0.42) / 0.58;
          const r = f * 3.05;
          p.mesh.position.set(
            Math.cos(p.angleRad) * r,
            CHAMBER_Y + p.yTilt * r,
            Math.sin(p.angleRad) * r
          );
          if (p.isBack && f < 0.08) {
            state.foilFlashAlpha = Math.max(state.foilFlashAlpha, 0.85);
          }
        }
      }

      // Fade foil recoil flash and ZnS phosphor flash
      state.foilFlashAlpha = Math.max(0, state.foilFlashAlpha - dt * 3.2);
      macro.foilFlashMat.opacity = state.foilFlashAlpha;
      state.znsFlashIntensity = Math.max(0.42, state.znsFlashIntensity - dt * 4.5);
      macro.znsMat.emissiveIntensity = state.znsFlashIntensity;
    } else {
      // Animate micro Coulomb hyperbolic particles & slow nucleus rotation
      micro.nucleusHolder.rotation.y = elapsed * 0.45;
      micro.nucleusHolder.rotation.x = Math.sin(elapsed * 0.35) * 0.25;

      const speed = 0.28 + (params.alphaEnergyMeV / 10) * 0.26;
      for (const tr of micro.trajectories) {
        tr.t = (tr.t + dt * speed) % 1;
        const pts = tr.pts;
        if (pts.length >= 2) {
          const idxF = tr.t * (pts.length - 1);
          const i0 = Math.floor(idxF);
          const i1 = Math.min(pts.length - 1, i0 + 1);
          const frac = idxF - i0;
          tr.mesh.position.lerpVectors(pts[i0], pts[i1], frac);
        }
      }
    }

    // Generate physically scaled scintillation flashes on ZnS eyepiece
    // Visual flash rate compresses the huge 10^5 dynamic range smoothly for clear observation
    const visualHz = clamp(
      rateCpm >= 1200
        ? 12 + Math.min(10, Math.log10(rateCpm / 1200) * 4.5)
        : Math.max(0.14, rateCpm / 55),
      0.14,
      22
    );
    state.flashAccum += dt * visualHz;
    let sparked = false;
    while (state.flashAccum >= 1) {
      state.flashAccum -= 1;
      if (Math.random() < 0.88) {
        const r = Math.sqrt(Math.random());
        const a = Math.random() * Math.PI * 2;
        flashes.push({
          nx: Math.cos(a) * r,
          ny: Math.sin(a) * r,
          life: 0.42,
          maxLife: 0.42,
        });
        sparked = true;
      }
    }
    if (sparked) {
      state.znsFlashIntensity = 2.4;
      ui.audio.playScintillation({ pitch: 1220 + (180 - params.detectorAngle) * 3.5, gain: 0.12 });
    }
    // Age flashes in-place
    for (let i = flashes.length - 1; i >= 0; i--) {
      flashes[i].life -= dt;
      if (flashes[i].life <= 0) flashes.splice(i, 1);
    }
    if (flashes.length > 60) flashes.splice(0, flashes.length - 60);

    // Draw live ZnS eyepiece PiP at ~30 fps
    state.previewAccum += dt;
    if (state.previewAccum >= 0.032) {
      state.previewAccum = 0;
      ui.setImagePreview({
        title: 'ZnS Microscope Eyepiece',
        badge: params.detectorAngle >= 90 ? 'Rare' : 'Live',
        badgeTone: params.detectorAngle >= 90 ? 'virtual' : 'real',
        caption: `Scintillation flashes on ZnS screen (${foil.symbol} foil, θ = ${params.detectorAngle}°)`,
        draw: (ctx, w, h) => drawEyepiecePreview(ctx, w, h, flashes, params.detectorAngle, rateCpm),
      });
    }
  },

  getDragHandles() {
    if (!state || state.params.viewMode !== 'macro') return [];
    return [
      {
        id: 'detectorArm',
        object: state.macro.dragHandle,
        plane: 'xz',
        cursor: 'grab',
      },
    ];
  },

  onDrag(handleId, worldPos) {
    if (!state || handleId !== 'detectorArm') return;
    // Angle in XZ plane from +X toward +Z
    let deg = radToDeg(Math.atan2(worldPos.z, worldPos.x));
    if (deg < 0) deg = Math.abs(deg);
    const snapped = clamp(Math.round(deg / 5) * 5, 5, 165);
    if (snapped !== state.params.detectorAngle) {
      state.ui.setParams({ detectorAngle: snapped });
    }
  },

  dispose() {
    if (state) {
      state.ui.setImagePreview(null);
      state.labels.clear();
      state.flashes.length = 0;
      state = null;
    }
  },
};
