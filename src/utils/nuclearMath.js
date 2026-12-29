/**
 * Shared physics constants, formatting helpers, PBR materials, and reusable 3D
 * nuclear laboratory apparatus builders for the Interactive 3D Nuclear Lab.
 */
import * as THREE from 'three';
import { translateText } from '../i18n/translations.js';

export const LAB_CONSTANTS = Object.freeze({
  TABLE_Y: 0,
  AXIS_Y: 2.2,
  TABLE_W: 17.0,
  TABLE_D: 8.6,
  TABLE_THICKNESS: 0.42,
});

export const PHYS = Object.freeze({
  C: 2.99792458e8,        // m/s
  E_CHARGE: 1.60217663e-19, // C (also J/eV)
  MEV_TO_J: 1.60217663e-13, // J / MeV
  KEV_TO_J: 1.60217663e-16, // J / keV
  AMU_KG: 1.66053907e-27, // kg
  AMU_MEV: 931.494102,    // MeV / c^2
  H_PLANCK: 6.62607015e-34, // J s
  EPS0: 8.85418782e-12,   // F / m
  K_COULOMB: 8.98755179e9, // N m^2 / C^2
  K_B: 1.380649e-23,      // J / K
  N_A: 6.02214076e23,     // mol^-1
  M_P_U: 1.00727647,      // proton mass in u
  M_N_U: 1.00866492,      // neutron mass in u
  M_E_U: 0.00054858,      // electron mass in u
  M_H1_U: 1.00782503,     // 1H atomic mass in u
  M_E_KG: 9.1093837e-31,  // kg
  M_P_KG: 1.6726219e-27,  // kg
  M_ALPHA_KG: 6.6446573e-27, // kg
  LN2: Math.LN2,
  R0_FM: 1.25,            // nuclear radius constant (fm)
});

export const RAD_COLORS = Object.freeze({
  ALPHA: 0xf43f5e,     // Crimson-rose: Alpha (He-4 nucleus, +2e)
  BETA_MINUS: 0x38bdf8, // Sky-blue: Beta-minus (e-, -e)
  BETA_PLUS: 0x22d3ee,  // Cyan: Positron (e+, +e)
  GAMMA: 0xa78bfa,     // Violet: Gamma photon (0 charge)
  XRAY: 0x60a5fa,      // Blue: X-ray photon
  NEUTRON: 0x94a3b8,   // Silver-slate: Neutron
  PROTON: 0xfb7185,    // Warm rose: Proton
  ENERGY: 0xfacc15,    // Radiation yellow-gold
  SAFE: 0x34d399,      // Emerald safe/stable
  WARN: 0xfbbf24,      // Amber caution
  DANGER: 0xef4444,    // High-dose alert
});

export const degToRad = (deg) => (deg * Math.PI) / 180;
export const radToDeg = (rad) => (rad * 180) / Math.PI;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/** Sample a Poisson-distributed integer for mean lambda (Knuth / Gaussian approx for large lambda). */
export function samplePoisson(lambda) {
  if (!Number.isFinite(lambda) || lambda <= 0) return 0;
  if (lambda > 36) {
    // Box-Muller normal approximation clamped at 0
    const u1 = Math.max(1e-7, Math.random());
    const u2 = Math.random();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return Math.max(0, Math.round(lambda + Math.sqrt(lambda) * z));
  }
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k += 1;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}

/** Format energy given in MeV into either active 'MeV' or 'SI' (J) unit string. */
export function formatEnergy(energyMeV, unitMode = 'MeV', digits = 2) {
  if (!Number.isFinite(energyMeV)) return '—';
  if (unitMode === 'SI') {
    const joules = energyMeV * PHYS.MEV_TO_J;
    if (Math.abs(joules) === 0) return '0 J';
    return `${joules.toExponential(digits)} J`;
  }
  const abs = Math.abs(energyMeV);
  if (abs === 0) return '0 MeV';
  if (abs < 0.01) return `${(energyMeV * 1000).toFixed(digits)} keV`;
  if (abs >= 1000) return `${(energyMeV / 1000).toFixed(digits)} GeV`;
  return `${energyMeV.toFixed(digits)} MeV`;
}

/** Format nuclear mass given in atomic mass units (u) into either 'u' or SI 'kg'. */
export function formatMass(massU, unitMode = 'MeV', digits = 4) {
  if (!Number.isFinite(massU)) return '—';
  if (unitMode === 'SI') {
    const kg = massU * PHYS.AMU_KG;
    if (Math.abs(kg) === 0) return '0 kg';
    return `${kg.toExponential(Math.max(2, digits - 1))} kg`;
  }
  return `${massU.toFixed(digits)} u`;
}

/** Format a number with SI engineering prefix. */
export function formatSI(value, unit = '', digits = 2) {
  if (!Number.isFinite(value)) return `∞ ${unit}`.trim();
  const abs = Math.abs(value);
  if (abs === 0) return `0 ${unit}`.trim();
  const prefixes = [
    { exp: 12, sym: 'T' },
    { exp: 9, sym: 'G' },
    { exp: 6, sym: 'M' },
    { exp: 3, sym: 'k' },
    { exp: 0, sym: '' },
    { exp: -3, sym: 'm' },
    { exp: -6, sym: 'µ' },
    { exp: -9, sym: 'n' },
  ];
  for (const p of prefixes) {
    const scale = Math.pow(10, p.exp);
    if (abs >= scale * 0.9995 || p.exp === -9) {
      return `${(value / scale).toFixed(digits)} ${p.sym}${unit}`.trim();
    }
  }
  return `${value.toExponential(digits)} ${unit}`.trim();
}

/** Semi-empirical mass formula (Weizsäcker) binding energy per nucleon (MeV) for smooth curve plotting. */
export function bindingEnergyPerNucleon(A, Z = null) {
  if (A <= 1) return 0;
  // Exact key benchmarks for high school physics accuracy
  const exact = {
    2: 1.112,
    3: 2.827,
    4: 7.074,
    6: 5.332,
    7: 5.606,
    12: 7.680,
    14: 7.476,
    16: 7.976,
    56: 8.790,
    62: 8.795,
    235: 7.591,
    238: 7.570,
  };
  if (Z === null && exact[Math.round(A)]) return exact[Math.round(A)];
  const zVal = Z ?? Math.round(A / (2 + 0.0157 * Math.pow(A, 2 / 3)));
  const aV = 15.75;
  const aS = 17.8;
  const aC = 0.711;
  const aA = 23.7;
  const aP = 11.18;
  const nVal = A - zVal;
  let delta = 0;
  if (zVal % 2 === 0 && nVal % 2 === 0) delta = aP / Math.sqrt(A);
  else if (zVal % 2 === 1 && nVal % 2 === 1) delta = -aP / Math.sqrt(A);
  const B =
    aV * A -
    aS * Math.pow(A, 2 / 3) -
    aC * (zVal * (zVal - 1)) / Math.pow(A, 1 / 3) -
    aA * ((A - 2 * zVal) * (A - 2 * zVal)) / A +
    delta;
  return Math.max(0, B / A);
}

// ─── Shared PBR Materials ─────────────────────────────────────────────

export function makeAnodizedMat(color = 0x1a2232, roughness = 0.38, metalness = 0.78) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export function makeMetalMat(color = 0x94a3b8, roughness = 0.26, metalness = 0.88) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export function makeLeadMat(color = 0x3f4a5c) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.72 });
}

export function makeBrassMat(color = 0xd4a950) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.28, metalness: 0.9 });
}

export function makeCopperMat(color = 0xd97742) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.24, metalness: 0.92 });
}

export function makeAluminiumMat(color = 0xcbd5e1) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.24, metalness: 0.88 });
}

export function makeGoldMat(color = 0xf5c84c) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.18, metalness: 0.96 });
}

export function makeIronMat(color = 0x475569) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.44, metalness: 0.82 });
}

export function makeWoodMat(color = 0xb47b39, roughness = 0.72) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.04 });
}

export function makePlasticMat(color = 0x38bdf8, roughness = 0.38, metalness = 0.1) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export function makeGlassMat({
  color = 0xc8ebff,
  opacity = 0.28,
  roughness = 0.07,
  transmission = 0.72,
  ior = 1.5,
} = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0,
    transmission,
    ior,
    thickness: 0.4,
    transparent: true,
    opacity,
    depthWrite: false,
    clearcoat: 1.0,
  });
}

export function makeEmissiveMat(color = 0xfacc15, emissiveIntensity = 0.9, roughness = 0.25) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity,
    roughness,
    metalness: 0.2,
  });
}

// ─── Reusable 3D Radiation Shielded Lab Bench ─────────────────────────

export function createLabTable() {
  const group = new THREE.Group();
  const { TABLE_W, TABLE_D, TABLE_THICKNESS } = LAB_CONSTANTS;

  const texCanvas = document.createElement('canvas');
  texCanvas.width = 1024;
  texCanvas.height = 512;
  const ctx = texCanvas.getContext('2d');
  ctx.fillStyle = '#0c1322';
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle amber-cyan radiological grid
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.065)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Centre bench alignment guides
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.beginPath();
  ctx.moveTo(512, 0);
  ctx.lineTo(512, 466);
  ctx.moveTo(0, 240);
  ctx.lineTo(1024, 240);
  ctx.stroke();

  // Front metric scale ruler bar
  ctx.fillStyle = 'rgba(11, 18, 32, 0.96)';
  ctx.fillRect(0, 466, 1024, 46);
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 466);
  ctx.lineTo(1024, 466);
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = "600 14px 'JetBrains Mono', monospace";
  ctx.textAlign = 'center';
  const ticks = 16;
  for (let i = 0; i <= ticks; i++) {
    const x = 32 + (i / ticks) * (1024 - 64);
    const major = i % 2 === 0;
    ctx.beginPath();
    ctx.moveTo(x, 466);
    ctx.lineTo(x, major ? 484 : 476);
    ctx.stroke();
    if (major) {
      const val = i - 8;
      ctx.fillText(val > 0 ? `+${val}` : String(val), x, 502);
    }
  }

  const topTex = new THREE.CanvasTexture(texCanvas);
  topTex.colorSpace = THREE.SRGBColorSpace;
  topTex.anisotropy = 4;

  const sideMat = makeAnodizedMat(0x162033, 0.45, 0.65);
  const topMat = new THREE.MeshStandardMaterial({
    map: topTex,
    roughness: 0.58,
    metalness: 0.22,
  });

  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(TABLE_W, TABLE_THICKNESS, TABLE_D),
    [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
  );
  slab.position.y = -TABLE_THICKNESS / 2;
  slab.receiveShadow = true;
  group.add(slab);

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(TABLE_W + 0.08, 0.14, 0.08),
    makeMetalMat(0x475569, 0.35, 0.85)
  );
  trim.position.set(0, -0.09, TABLE_D / 2 + 0.02);
  group.add(trim);

  const legGeom = new THREE.CylinderGeometry(0.18, 0.2, 2.2, 14);
  const legMat = makeAnodizedMat(0x111827, 0.42, 0.8);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(legGeom, legMat);
      leg.position.set(sx * (TABLE_W / 2 - 0.8), -TABLE_THICKNESS - 1.1, sz * (TABLE_D / 2 - 0.6));
      group.add(leg);
    }
  }

  return group;
}

// ─── Reusable 3D Nuclear Instruments & Apparatus ──────────────────────

/** Digital radiation counter / scaler / ratemeter / EHT power readout box. */
export function createDigitalMeter({
  title = 'GM Counter',
  accent = '#facc15',
  width = 2.35,
  height = 1.38,
  depth = 0.78,
} = {}) {
  const group = new THREE.Group();
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    makeAnodizedMat(0x162033, 0.42, 0.45)
  );
  housing.position.y = height / 2;
  housing.castShadow = true;
  housing.receiveShadow = true;
  group.add(housing);

  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 180;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.86, height * 0.78),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.set(0, height * 0.52, depth / 2 + 0.008);
  group.add(screen);

  // Small count-flash LED on top-right corner
  const ledMat = makeEmissiveMat(0xfacc15, 0.35);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), ledMat);
  led.position.set(width * 0.38, height - 0.12, depth / 2 + 0.02);
  group.add(led);

  let lastKey = '';
  group.setReading = (mainText, subText = '', bar01 = -1) => {
    const key = `${mainText}|${subText}|${bar01 >= 0 ? Math.round(bar01 * 40) : -1}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.fillStyle = '#07111e';
    ctx.fillRect(0, 0, 320, 180);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 312, 172);

    ctx.fillStyle = '#94a3b8';
    ctx.font = "600 18px 'Inter', sans-serif";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(translateText(title), 16, 14);

    ctx.fillStyle = '#f8fafc';
    ctx.font = "700 36px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(mainText), 160, 86);

    if (subText) {
      ctx.fillStyle = accent;
      ctx.font = "600 16px 'JetBrains Mono', monospace";
      ctx.fillText(String(subText), 160, 132);
    }

    if (bar01 >= 0) {
      const f = clamp(bar01, 0, 1);
      ctx.fillStyle = 'rgba(148,163,184,0.22)';
      ctx.fillRect(18, 152, 284, 12);
      ctx.fillStyle = accent;
      ctx.fillRect(18, 152, 284 * f, 12);
    }
    tex.needsUpdate = true;
  };

  group.flashLed = (intensity = 2.0, hex = 0xfacc15) => {
    ledMat.color.setHex(hex);
    ledMat.emissive.setHex(hex);
    ledMat.emissiveIntensity = intensity;
  };

  group.setReading('0 cpm', '');
  return group;
}

/** Realistic Geiger-Müller (GM) tube mounted horizontally along +X (mica window faces -X by default). */
export function createGMTube({ length = 1.9, radius = 0.34, cutaway = false, mountHeight = 1.5 } = {}) {
  const group = new THREE.Group();

  // Stand pedestal
  if (mountHeight > 0) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.95), makeAnodizedMat(0x1e293b));
    base.position.y = 0.07;
    base.castShadow = true;
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, mountHeight - radius * 0.6, 12),
      makeMetalMat(0x94a3b8)
    );
    post.position.y = 0.14 + (mountHeight - radius * 0.6) / 2;
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(radius + 0.04, 0.045, 10, 24),
      makeAnodizedMat(0x334155)
    );
    collar.rotation.y = Math.PI / 2;
    collar.position.y = mountHeight;
    group.add(base, post, collar);
  }

  const tubeCenterY = mountHeight;

  // Outer metal cathode cylinder (or cutaway translucent shell)
  const bodyGeom = new THREE.CylinderGeometry(
    radius,
    radius,
    length,
    28,
    1,
    cutaway,
    cutaway ? 0.35 : 0,
    cutaway ? Math.PI * 1.45 : Math.PI * 2
  );
  bodyGeom.rotateZ(Math.PI / 2);
  const bodyMat = cutaway
    ? new THREE.MeshStandardMaterial({
        color: 0x475569,
        roughness: 0.35,
        metalness: 0.8,
        side: THREE.DoubleSide,
      })
    : makeAnodizedMat(0x283548, 0.34, 0.78);
  const body = new THREE.Mesh(bodyGeom, bodyMat);
  body.position.y = tubeCenterY;
  body.castShadow = true;
  group.add(body);

  if (cutaway) {
    const glassShell = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, length * 0.96, 24),
      makeGlassMat({ color: 0x93c5fd, opacity: 0.22, transmission: 0.6 })
    );
    glassShell.rotation.z = Math.PI / 2;
    glassShell.position.y = tubeCenterY;
    group.add(glassShell);
  }

  // Central thin anode wire
  const anodeMat = makeEmissiveMat(0xfbbf24, 0.55);
  const anode = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, length * 0.86, 10),
    anodeMat
  );
  anode.rotation.z = Math.PI / 2;
  anode.position.set(0.04, tubeCenterY, 0);
  group.add(anode);

  // Thin mica end-window facing -X
  const windowRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.98, 0.04, 10, 28),
    makeBrassMat()
  );
  windowRing.rotation.y = Math.PI / 2;
  windowRing.position.set(-length / 2, tubeCenterY, 0);

  const micaMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.14,
    metalness: 0.1,
    transparent: true,
    opacity: 0.58,
  });
  const micaWindow = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.94, 24), micaMat);
  micaWindow.rotation.y = -Math.PI / 2;
  micaWindow.position.set(-length / 2 - 0.005, tubeCenterY, 0);

  // Rear BNC coaxial connector cap (+X)
  const backCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.02, radius * 1.02, 0.22, 24),
    makeAnodizedMat(0x0f172a)
  );
  backCap.rotation.z = Math.PI / 2;
  backCap.position.set(length / 2 + 0.08, tubeCenterY, 0);

  const bncPlug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.28, 12),
    makeMetalMat(0xcbd5e1)
  );
  bncPlug.rotation.z = Math.PI / 2;
  bncPlug.position.set(length / 2 + 0.28, tubeCenterY, 0);

  // Pulse glow halo inside tube
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    toneMapped: false,
  });
  const glowCore = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.65, radius * 0.65, length * 0.82, 16),
    glowMat
  );
  glowCore.rotation.z = Math.PI / 2;
  glowCore.position.y = tubeCenterY;

  group.add(windowRing, micaWindow, backCap, bncPlug, glowCore);
  group.windowX = -length / 2;
  group.tubeCenterY = tubeCenterY;
  group.setPulseGlow = (alpha, colorHex = 0x38bdf8) => {
    glowMat.color.setHex(colorHex);
    glowMat.opacity = clamp(alpha, 0, 0.65);
  };
  return group;
}

/** Shielded cylindrical lead radioactive source holder with radiation hazard stripe (emits along +X). */
export function createRadioactiveSource({
  label = 'α',
  color = RAD_COLORS.ALPHA,
  mountHeight = 1.5,
} = {}) {
  const group = new THREE.Group();

  if (mountHeight > 0) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.85), makeLeadMat(0x273244));
    base.position.y = 0.07;
    base.castShadow = true;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.07, mountHeight - 0.35, 12),
      makeMetalMat(0x94a3b8)
    );
    stem.position.y = 0.14 + (mountHeight - 0.35) / 2;
    group.add(base, stem);
  }

  // Heavy lead castle housing
  const castle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.92, 24),
    makeLeadMat(0x3b475a)
  );
  castle.rotation.z = Math.PI / 2;
  castle.position.y = mountHeight;
  castle.castShadow = true;
  group.add(castle);

  // Radiation warning yellow band
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.372, 0.372, 0.2, 24),
    makeEmissiveMat(0xfacc15, 0.38, 0.35)
  );
  band.rotation.z = Math.PI / 2;
  band.position.set(-0.1, mountHeight, 0);
  group.add(band);

  // Front collimator aperture facing +X
  const nozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.22, 0.24, 18),
    makeBrassMat()
  );
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(0.52, mountHeight, 0);
  group.add(nozzle);

  // Glowing active pellet inside aperture
  const pelletMat = makeEmissiveMat(color, 1.35);
  const pellet = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), pelletMat);
  pellet.position.set(0.61, mountHeight, 0);
  group.add(pellet);

  group.emitOriginLocal = new THREE.Vector3(0.65, mountHeight, 0);
  group.setSourceColor = (hex) => {
    pelletMat.color.setHex(hex);
    pelletMat.emissive.setHex(hex);
  };
  group.userData.sourceLabel = label;
  return group;
}

/** Build a compact 3D cluster of protons and neutrons representing an atomic nucleus. */
export function createNucleusCluster({
  protons = 2,
  neutrons = 2,
  nucleonRadius = 0.14,
  seed = 1,
} = {}) {
  const group = new THREE.Group();
  const total = Math.max(1, Math.min(64, protons + neutrons));
  const pMat = new THREE.MeshStandardMaterial({
    color: RAD_COLORS.PROTON,
    emissive: 0x881337,
    emissiveIntensity: 0.32,
    roughness: 0.28,
    metalness: 0.18,
  });
  const nMat = new THREE.MeshStandardMaterial({
    color: RAD_COLORS.NEUTRON,
    emissive: 0x1e293b,
    emissiveIntensity: 0.2,
    roughness: 0.34,
    metalness: 0.32,
  });
  const sphereGeom = new THREE.SphereGeometry(nucleonRadius, 14, 12);

  // Golden-angle spherical packing
  const golden = Math.PI * (3 - Math.sqrt(5));
  let pCount = 0;
  let nCount = 0;
  const pTarget = Math.round((protons / Math.max(1, protons + neutrons)) * total);

  for (let i = 0; i < total; i++) {
    let isProton;
    if (pCount >= pTarget) isProton = false;
    else if (nCount >= total - pTarget) isProton = true;
    else isProton = (i + seed) % 2 === 0;
    if (isProton) pCount++;
    else nCount++;

    const mesh = new THREE.Mesh(sphereGeom, isProton ? pMat : nMat);
    if (total === 1) {
      mesh.position.set(0, 0, 0);
    } else {
      const rFrac = Math.cbrt((i + 0.5) / total);
      const r = nucleonRadius * 1.18 * Math.cbrt(total) * rFrac;
      const y = 1 - (2 * (i + 0.5)) / total;
      const radAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * (i + seed * 3.1);
      mesh.position.set(Math.cos(theta) * radAtY * r, y * r, Math.sin(theta) * radAtY * r);
    }
    group.add(mesh);
  }
  return group;
}

/** Draw a radiation hazard trefoil icon on a Canvas 2D context. */
export function drawTrefoil2D(ctx, cx, cy, r, fg = '#facc15', bg = '#0f172a') {
  ctx.save();
  ctx.fillStyle = fg;
  for (let i = 0; i < 3; i++) {
    const a0 = -Math.PI / 2 + i * ((2 * Math.PI) / 3) - Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a0, a0 + Math.PI / 3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ─── Reusable 3D Geometry, Vectors & Label Helpers ────────────────────

const _up = new THREE.Vector3(0, 1, 0);
const _dir = new THREE.Vector3();

export function positionCylinderBetween(mesh, p1, p2, radius = null) {
  _dir.subVectors(p2, p1);
  const len = _dir.length();
  if (len < 1e-5) {
    mesh.visible = false;
    return;
  }
  mesh.visible = true;
  mesh.position.copy(p1).addScaledVector(_dir, 0.5);
  _dir.normalize();
  mesh.quaternion.setFromUnitVectors(_up, _dir);
  if (mesh.userData.unitCylinder) {
    const r = radius ?? mesh.userData.radius ?? 0.04;
    mesh.scale.set(r, len, r);
  }
}

export function createTubeWire(points, radius = 0.036, color = 0x94a3b8, segments = 32) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.15);
  const geom = new THREE.TubeGeometry(curve, segments, radius, 8, false);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.28 });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  return mesh;
}

export function createArrow3D(color = 0x38bdf8, shaftRadius = 0.042, headRadius = 0.125, headLen = 0.3) {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.95,
    toneMapped: false,
  });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10), mat);
  shaft.userData.unitCylinder = true;
  shaft.userData.radius = shaftRadius;

  const head = new THREE.Mesh(new THREE.ConeGeometry(headRadius, headLen, 12), mat);
  group.add(shaft, head);

  const tmpDir = new THREE.Vector3();
  const shaftEnd = new THREE.Vector3();
  const headCenter = new THREE.Vector3();
  const endPt = new THREE.Vector3();

  group.setEndpoints = (p1, p2, opacity = 1.0, hexColor = null) => {
    tmpDir.subVectors(p2, p1);
    const len = tmpDir.length();
    if (len < 0.05 || opacity <= 0.01) {
      group.visible = false;
      return;
    }
    group.visible = true;
    const effHead = Math.min(headLen, len * 0.45);
    const shaftLen = Math.max(0.001, len - effHead);
    tmpDir.normalize();

    shaftEnd.copy(p1).addScaledVector(tmpDir, shaftLen);
    positionCylinderBetween(shaft, p1, shaftEnd, shaftRadius);

    headCenter.copy(p1).addScaledVector(tmpDir, shaftLen + effHead * 0.5);
    head.position.copy(headCenter);
    head.quaternion.setFromUnitVectors(_up, tmpDir);
    head.scale.set(1, effHead / headLen, 1);

    mat.opacity = clamp(opacity, 0, 1);
    if (hexColor !== null) mat.color.set(hexColor);
  };

  group.setVector = (origin, vec, scale = 1.0, opacity = 1.0, hexColor = null) => {
    endPt.copy(origin).addScaledVector(vec, scale);
    group.setEndpoints(origin, endPt, opacity, hexColor);
  };

  return group;
}

export function createDashedLine(p1, p2, color = 0x94a3b8, dashSize = 0.2, gapSize = 0.14, opacity = 0.85) {
  const geom = new THREE.BufferGeometry().setFromPoints([p1.clone(), p2.clone()]);
  const mat = new THREE.LineDashedMaterial({
    color,
    dashSize,
    gapSize,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const line = new THREE.Line(geom, mat);
  line.computeLineDistances();
  line.setEndpoints = (a, b, newColor = null, newOpacity = null) => {
    const pos = line.geometry.attributes.position;
    pos.setXYZ(0, a.x, a.y, a.z);
    pos.setXYZ(1, b.x, b.y, b.z);
    pos.needsUpdate = true;
    line.computeLineDistances();
    if (newColor !== null) mat.color.set(newColor);
    if (newOpacity !== null) mat.opacity = newOpacity;
  };
  return line;
}

export function createDynamicLine(numPoints = 160, color = 0x38bdf8, opacity = 0.88) {
  const positions = new Float32Array(numPoints * 3);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    toneMapped: false,
  });
  const line = new THREE.Line(geom, mat);
  line.frustumCulled = false;

  line.setPoints = (pts) => {
    const pos = geom.attributes.position.array;
    const n = Math.min(numPoints, pts.length);
    geom.setDrawRange(0, n);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      pos[i * 3] = p.x;
      pos[i * 3 + 1] = p.y;
      pos[i * 3 + 2] = p.z;
    }
    geom.attributes.position.needsUpdate = true;
  };
  line.setColor = (hex) => mat.color.set(hex);
  return line;
}

export function createDragHandle(color = 0xfacc15, radius = 0.24) {
  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.55, 16, 16),
    makeEmissiveMat(color, 1.0, 0.2)
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.14, 10, 28),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, toneMapped: false })
  );
  const hitSphere = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 2.4, 10, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
  );
  group.add(core, ring, hitSphere);
  return group;
}

export function createTextSprite(text, options = {}) {
  const {
    fontSize = 30,
    color = '#e2e8f0',
    bg = 'rgba(8, 13, 24, 0.86)',
    borderColor = 'rgba(148, 163, 184, 0.38)',
    paddingX = 14,
    paddingY = 8,
    scale = 0.0095,
    fontWeight = '600',
    mono = true,
  } = options;

  const displayText = translateText(text);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = `${fontWeight} ${fontSize}px ${
    mono
      ? "'JetBrains Mono', 'Noto Sans TC', 'Noto Sans SC', monospace"
      : "'Inter', 'Noto Sans TC', 'Noto Sans SC', sans-serif"
  }`;
  ctx.font = font;
  const metrics = ctx.measureText(displayText);
  const w = Math.ceil(metrics.width + paddingX * 2);
  const h = Math.ceil(fontSize + paddingY * 2);
  canvas.width = Math.max(4, w);
  canvas.height = Math.max(4, h);

  const r = Math.min(12, h / 2);
  if (bg) {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(1, 1, w - 2, h - 2, r);
    ctx.fill();
  }
  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(1, 1, w - 2, h - 2, r);
    ctx.stroke();
  }

  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(displayText, w / 2, h / 2 + 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(w * scale, h * scale, 1);
  sprite.renderOrder = 25;
  sprite.userData.labelText = displayText;
  return sprite;
}

export function setDynamicLabel(labelMap, parent, key, text, position, options = {}) {
  const translated = translateText(text);
  const existing = labelMap.get(key);
  if (existing && existing.userData.labelText === translated) {
    existing.position.copy(position);
    existing.visible = true;
    return existing;
  }
  if (existing) {
    parent.remove(existing);
    disposeObject3D(existing);
    labelMap.delete(key);
  }
  const sprite = createTextSprite(text, options);
  sprite.position.copy(position);
  parent.add(sprite);
  labelMap.set(key, sprite);
  return sprite;
}

export function hideLabel(labelMap, key) {
  const existing = labelMap.get(key);
  if (existing) existing.visible = false;
}

export function disposeObject3D(obj) {
  if (!obj) return;
  const disposedGeoms = new Set();
  const disposedMats = new Set();
  const disposedTex = new Set();

  obj.traverse((child) => {
    if (child.geometry && !disposedGeoms.has(child.geometry)) {
      disposedGeoms.add(child.geometry);
      child.geometry.dispose();
    }
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of mats) {
        if (!mat || disposedMats.has(mat)) continue;
        disposedMats.add(mat);
        for (const key of Object.keys(mat)) {
          const val = mat[key];
          if (val && val.isTexture && !disposedTex.has(val)) {
            disposedTex.add(val);
            val.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}
