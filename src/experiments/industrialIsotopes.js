import * as THREE from 'three';
import {
  LAB_CONSTANTS,
  RAD_COLORS,
  clamp,
  lerp,
  samplePoisson,
  makeAnodizedMat,
  makeMetalMat,
  makeLeadMat,
  makeBrassMat,
  makeAluminiumMat,
  makeGlassMat,
  makeEmissiveMat,
  createDigitalMeter,
  createGMTube,
  createRadioactiveSource,
  createTubeWire,
  createArrow3D,
  createDragHandle,
  setDynamicLabel,
  hideLabel,
  disposeObject3D,
} from '../utils/nuclearMath.js';

const ICON_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="7" cy="9" r="3"/>
  <circle cx="7" cy="17" r="3"/>
  <line x1="2" y1="13" x2="22" y2="13"/>
  <path d="M16 5v4M16 17v4"/>
</svg>`;

const TARGET_THICKNESS_MM = 1.6;
const SMOKE_ALARM_PA = 45; // Alarm triggers when ion current drops below 45 pA
const LEAK_X_M = 1.4; // Underground leak coordinate in meters
const LEAK_SIGMA_M = 0.72;

let root = null;
let uiRef = null;
let params = {};
let labelMap = new Map();

// Sub-mode scene groups
let thicknessGroup = null;
let smokeGroup = null;
let leakGroup = null;

// Thickness mill refs
let topRoller = null;
let botRoller = null;
let servoRod = null;
let servoArrow = null;
let sheetMesh = null;
let sheetStripes = [];
let millSource = null;
let millGM = null;
let millMeter = null;
let millParticles = [];

// Smoke detector refs
let smokeAlarmLedMat = null;
let smokeAlarmRing = null;
let smokeMeter = null;
let ionParticles = [];
let smokePuffs = [];

// Pipe leak refs
let leakProbeGroup = null;
let leakDragHandle = null;
let leakGM = null;
let leakMeter = null;
let pipeBeads = [];
let leakPlumeParticles = [];

let pulseGlow = 0;
let clickAccum = 0;
let alarmAccum = 0;

function calcThicknessTransmission(sourceType, thicknessMm) {
  if (sourceType === 'alpha') {
    return thicknessMm < 0.05 ? 1 : 0;
  }
  if (sourceType === 'beta') {
    // Ideal exponential attenuation in paper/Al sheet (~0.75 mm^-1)
    return Math.exp(-0.75 * thicknessMm);
  }
  // Gamma is far too penetrating for thin sheets (~0.025 mm^-1)
  return Math.exp(-0.025 * thicknessMm);
}

function calcSmokeCurrentPa(smokeDensity) {
  // Clean air ~ 100 pA; smoke captures ions exponentially
  return 100 * Math.exp(-0.023 * smokeDensity);
}

function calcLeakRateCps(probePosM, bgOn) {
  const bg = bgOn ? 22 : 0;
  const pipeBaseline = 34; // faint attenuated gamma from intact buried pipe
  const dx = probePosM - LEAK_X_M;
  const leakPeak = 680 * Math.exp(-(dx * dx) / (2 * LEAK_SIGMA_M * LEAK_SIGMA_M));
  return bg + pipeBaseline + leakPeak;
}

function buildThicknessScene() {
  const g = new THREE.Group();

  // Heavy mill housing pillars at x = -2.8
  const frameMat = makeAnodizedMat(0x1e293b, 0.4, 0.72);
  for (const sz of [-1.25, 1.25]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.6, 0.32), frameMat);
    pillar.position.set(-2.8, 1.8, sz);
    pillar.castShadow = true;
    g.add(pillar);
  }
  const topBridge = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.36, 2.85), frameMat);
  topBridge.position.set(-2.8, 3.72, 0);
  topBridge.castShadow = true;
  g.add(topBridge);

  // Two spinning steel rollers
  const rollerGeom = new THREE.CylinderGeometry(0.55, 0.55, 2.2, 24);
  rollerGeom.rotateX(Math.PI / 2);
  const rollerMat = makeAluminiumMat(0x94a3b8);

  topRoller = new THREE.Group();
  const topCyl = new THREE.Mesh(rollerGeom, rollerMat);
  topCyl.castShadow = true;
  const topMark = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.12, 2.24), makeAnodizedMat(0x334155));
  topRoller.add(topCyl, topMark);
  topRoller.position.set(-2.8, 2.65, 0);
  g.add(topRoller);

  botRoller = new THREE.Group();
  const botCyl = new THREE.Mesh(rollerGeom, rollerMat);
  botCyl.castShadow = true;
  const botMark = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.12, 2.24), makeAnodizedMat(0x334155));
  botRoller.add(botCyl, botMark);
  botRoller.position.set(-2.8, 1.28, 0);
  g.add(botRoller);

  // Feedback servo motor + piston rod on top of bridge
  const servoHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.62, 18), makeEmissiveMat(0x0284c7, 0.25, 0.35));
  servoHousing.position.set(-2.8, 4.2, 0);
  servoRod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.15, 14), makeBrassMat());
  servoRod.position.set(-2.8, 3.25, 0);
  servoArrow = createArrow3D(0x34d399, 0.045, 0.13, 0.28);
  g.add(servoHousing, servoRod, servoArrow);

  // Continuous moving sheet passing through rollers (x = -5.6 to +4.8, y = 1.95)
  const sheetMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.32,
    metalness: 0.65,
  });
  sheetMesh = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.14, 1.85), sheetMat);
  sheetMesh.position.set(-0.5, 1.95, 0);
  sheetMesh.castShadow = true;
  sheetMesh.receiveShadow = true;
  g.add(sheetMesh);

  // Moving motion ticks across sheet surface to make sheet travel unmistakable
  sheetStripes = [];
  const stripeGeom = new THREE.BoxGeometry(0.08, 0.18, 1.88);
  const stripeMat = makeAnodizedMat(0x38bdf8, 0.4, 0.3);
  for (let i = 0; i < 12; i++) {
    const s = new THREE.Mesh(stripeGeom, stripeMat);
    s.position.set(-5.2 + i * 0.85, 1.95, 0);
    g.add(s);
    sheetStripes.push(s);
  }

  // Guide roller at output end
  const outRoller = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 2.05, 18),
    makeMetalMat(0x64748b)
  );
  outRoller.rotation.x = Math.PI / 2;
  outRoller.position.set(4.45, 1.65, 0);
  g.add(outRoller);

  // Source underneath sheet at x = 1.25 pointing straight UP (+Y)
  millSource = createRadioactiveSource({ label: 'β', color: RAD_COLORS.BETA_MINUS, mountHeight: 0 });
  millSource.rotation.z = Math.PI / 2; // +X emit nozzle now faces +Y!
  millSource.position.set(1.25, 0.62, 0);
  g.add(millSource);

  // GM tube above sheet at x = 1.25 pointing straight DOWN (-Y)
  millGM = createGMTube({ length: 1.5, radius: 0.28, cutaway: true, mountHeight: 0 });
  millGM.rotation.z = Math.PI / 2; // -X mica window faces -Y!
  millGM.position.set(1.25, 3.6, 0);
  g.add(millGM);

  // Digital thickness controller & feedback cable back to servo
  millMeter = createDigitalMeter({ title: 'β Thickness Gauge', accent: '#38bdf8', width: 2.5, height: 1.48 });
  millMeter.position.set(4.5, LAB_CONSTANTS.TABLE_Y, 1.45);
  millMeter.rotation.y = -0.35;
  g.add(millMeter);

  const fbCable = createTubeWire(
    [
      new THREE.Vector3(1.25, 4.5, 0),
      new THREE.Vector3(0.4, 4.75, -0.55),
      new THREE.Vector3(-1.4, 4.75, -0.55),
      new THREE.Vector3(-2.8, 4.45, 0),
    ],
    0.04,
    0x38bdf8,
    32
  );
  g.add(fbCable);

  // Particle pool shooting upward from source through sheet to GM window
  millParticles = [];
  const pGeom = new THREE.SphereGeometry(0.06, 8, 8);
  for (let i = 0; i < 28; i++) {
    const mat = makeEmissiveMat(RAD_COLORS.BETA_MINUS, 1.4);
    const m = new THREE.Mesh(pGeom, mat);
    m.visible = false;
    g.add(m);
    millParticles.push({
      mesh: m,
      mat,
      y: 1.2,
      phase: i / 28,
      absorbed: false,
    });
  }

  return g;
}

function buildSmokeScene() {
  const g = new THREE.Group();

  // Pedestal supporting cutaway ceiling smoke detector at eye-level (y = 2.3)
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.24, 24), makeAnodizedMat(0x1e293b));
  stand.position.set(-1.1, 0.12, 0);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.15, 16), makeMetalMat(0x64748b));
  post.position.set(-1.1, 0.72, 0);
  g.add(stand, post);

  const housing = new THREE.Group();
  housing.position.set(-1.1, 2.35, 0);
  g.add(housing);

  // Cutaway cylindrical outer casing (open front half)
  const shellGeom = new THREE.CylinderGeometry(2.15, 2.3, 1.85, 36, 1, true, Math.PI * 0.22, Math.PI * 1.56);
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  const shell = new THREE.Mesh(shellGeom, shellMat);
  shell.castShadow = true;
  housing.add(shell);

  // Top & bottom housing caps
  const capMat = makeAnodizedMat(0x334155, 0.4, 0.55);
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.16, 32), capMat);
  topCap.position.y = 0.96;
  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.18, 32), capMat);
  botCap.position.y = -0.96;
  housing.add(topCap, botCap);

  // Translucent front protective glass viewpane
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.24, 1.82, 24, 1, true, -Math.PI * 0.22, Math.PI * 0.44),
    makeGlassMat({ color: 0xbae6fd, opacity: 0.18, transmission: 0.5 })
  );
  housing.add(glass);

  // Two parallel ionization electrode plates inside chamber
  const plateGeom = new THREE.CylinderGeometry(1.45, 1.45, 0.08, 28);
  const upperPlate = new THREE.Mesh(plateGeom, makeBrassMat(0xf59e0b));
  upperPlate.position.y = 0.58;
  const lowerPlate = new THREE.Mesh(plateGeom, makeMetalMat(0x60a5fa, 0.3, 0.85));
  lowerPlate.position.y = -0.58;
  housing.add(upperPlate, lowerPlate);

  // Central Am-241 alpha source pellet on lower plate
  const amCup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.16, 18), makeLeadMat());
  amCup.position.y = -0.48;
  const amPellet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), makeEmissiveMat(RAD_COLORS.ALPHA, 1.5));
  amPellet.position.y = -0.38;
  housing.add(amCup, amPellet);

  // Flashing Red Alarm LED + acoustic pulse ring on top
  smokeAlarmLedMat = makeEmissiveMat(0x22c55e, 0.5);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 14), smokeAlarmLedMat);
  led.position.set(1.2, 1.14, 0.9);
  housing.add(led);

  smokeAlarmRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.045, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.0, toneMapped: false })
  );
  smokeAlarmRing.rotation.x = Math.PI / 2;
  smokeAlarmRing.position.set(0, 1.25, 0);
  housing.add(smokeAlarmRing);

  // Ion pairs (electrons + positive air ions drifting between plates)
  ionParticles = [];
  const ionGeom = new THREE.SphereGeometry(0.055, 8, 8);
  const eMat = makeEmissiveMat(0x38bdf8, 1.2);
  const posMat = makeEmissiveMat(0xf43f5e, 1.1);
  for (let i = 0; i < 24; i++) {
    const isElec = i % 2 === 0;
    const m = new THREE.Mesh(ionGeom, isElec ? eMat : posMat);
    const angle = (i / 24) * Math.PI * 2;
    const rad = 0.25 + (i % 5) * 0.22;
    m.userData = { isElec, angle, rad, phase: (i * 0.19) % 1 };
    housing.add(m);
    ionParticles.push(m);
  }

  // Translucent grey smoke cloud particles entering chamber
  smokePuffs = [];
  const puffGeom = new THREE.SphereGeometry(0.24, 10, 10);
  const puffMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  for (let i = 0; i < 28; i++) {
    const m = new THREE.Mesh(puffGeom, puffMat);
    m.userData = {
      phase: i / 28,
      yOff: ((i % 7) - 3) * 0.14,
      zOff: ((Math.floor(i / 7) % 4) - 1.5) * 0.45,
      scale: 0.65 + (i % 4) * 0.22,
    };
    housing.add(m);
    smokePuffs.push(m);
  }

  // Digital Ionization Ammeter on right
  smokeMeter = createDigitalMeter({ title: 'Ion Chamber Current', accent: '#f43f5e', width: 2.65, height: 1.55 });
  smokeMeter.position.set(3.5, LAB_CONSTANTS.TABLE_Y, 0.35);
  smokeMeter.rotation.y = -0.22;
  g.add(smokeMeter);

  const wire = createTubeWire(
    [
      new THREE.Vector3(1.0, 2.35, 0),
      new THREE.Vector3(2.1, 2.1, 0.2),
      new THREE.Vector3(2.6, 1.1, 0.3),
    ],
    0.036,
    0xf59e0b,
    24
  );
  g.add(wire);

  return g;
}

function buildLeakScene() {
  const g = new THREE.Group();

  // Translucent soil cutaway cross-section slab (-5.5 to +5.5, y = 0 to 2.0)
  const soilMat = new THREE.MeshPhysicalMaterial({
    color: 0x5c3d24,
    roughness: 0.85,
    metalness: 0.02,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const soil = new THREE.Mesh(new THREE.BoxGeometry(11.2, 1.95, 2.4), soilMat);
  soil.position.set(0, 0.98, 0);
  g.add(soil);

  // Surface grass/asphalt strip at y = 1.98
  const groundTop = new THREE.Mesh(
    new THREE.BoxGeometry(11.2, 0.1, 2.45),
    new THREE.MeshStandardMaterial({ color: 0x2f4f38, roughness: 0.82 })
  );
  groundTop.position.set(0, 2.0, 0);
  groundTop.receiveShadow = true;
  g.add(groundTop);

  // Distance tick markers along ground surface (-5 m to +5 m)
  const tickMat = makeEmissiveMat(0x94a3b8, 0.25);
  for (let m = -5; m <= 5; m++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.38), tickMat);
    tick.position.set(m, 2.07, 1.05);
    g.add(tick);
  }

  // Buried steel/PVC water main pipe at y = 0.78
  const pipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 11.4, 24),
    makeGlassMat({ color: 0x60a5fa, opacity: 0.36, transmission: 0.5 })
  );
  pipe.rotation.z = Math.PI / 2;
  pipe.position.set(0, 0.78, 0);
  g.add(pipe);

  // Pipe end flanges
  for (const sx of [-5.6, 5.6]) {
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 20), makeMetalMat(0x475569));
    fl.rotation.z = Math.PI / 2;
    fl.position.set(sx, 0.78, 0);
    g.add(fl);
  }

  // Pipe fracture / crack glow collar at x = LEAK_X_M
  const crackRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.045, 10, 20),
    makeEmissiveMat(RAD_COLORS.GAMMA, 1.1)
  );
  crackRing.rotation.y = Math.PI / 2;
  crackRing.position.set(LEAK_X_M, 0.78, 0);
  g.add(crackRing);

  // Flowing Na-24 gamma tracer beads inside pipe
  pipeBeads = [];
  const beadGeom = new THREE.SphereGeometry(0.075, 8, 8);
  const beadMat = makeEmissiveMat(RAD_COLORS.GAMMA, 1.3);
  for (let i = 0; i < 22; i++) {
    const m = new THREE.Mesh(beadGeom, beadMat);
    m.userData = { phase: i / 22, yOff: ((i % 3) - 1) * 0.07, zOff: ((i % 5) - 2) * 0.04 };
    g.add(m);
    pipeBeads.push(m);
  }

  // Underground leaking radioactive tracer plume seeping into soil around LEAK_X_M
  leakPlumeParticles = [];
  const plumeGeom = new THREE.SphereGeometry(0.07, 8, 8);
  const plumeMat = makeEmissiveMat(0xc084fc, 1.35);
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(plumeGeom, plumeMat);
    m.userData = {
      phase: i / 20,
      angle: (i / 20) * Math.PI * 2,
      spread: 0.22 + (i % 5) * 0.14,
    };
    g.add(m);
    leakPlumeParticles.push(m);
  }

  // Draggable Surface GM Survey Probe
  leakProbeGroup = new THREE.Group();
  leakProbeGroup.position.set(-2.0, 2.08, 0);
  g.add(leakProbeGroup);

  const sled = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.9), makeAnodizedMat(0x1e293b));
  sled.position.y = 0.07;
  sled.castShadow = true;
  leakProbeGroup.add(sled);

  leakGM = createGMTube({ length: 1.25, radius: 0.24, cutaway: false, mountHeight: 0 });
  leakGM.rotation.z = Math.PI / 2; // Mica window faces straight DOWN into soil
  leakGM.position.set(0, 0.82, 0);
  leakProbeGroup.add(leakGM);

  leakDragHandle = createDragHandle(0xfacc15, 0.28);
  leakDragHandle.position.set(0, 1.88, 0);
  leakProbeGroup.add(leakDragHandle);

  // Digital Survey Ratemeter on front-right bench corner (clear of probe rail!)
  leakMeter = createDigitalMeter({ title: 'γ Leak Ratemeter', accent: '#a78bfa', width: 2.55, height: 1.48 });
  leakMeter.position.set(4.3, LAB_CONSTANTS.TABLE_Y, 2.05);
  leakMeter.rotation.y = -0.25;
  g.add(leakMeter);

  return g;
}

function updateGraphAndHUD() {
  if (!uiRef) return;
  const mode = params.appMode || 'thickness';
  const bgOn = uiRef.isBgEnabled();

  if (mode === 'thickness') {
    const src = params.sourceType || 'beta';
    const thick = clamp(Number(params.sheetThicknessMm) || 1.6, 0.2, 8.0);
    const trans = calcThicknessTransmission(src, thick);
    const transPct = trans * 100;
    const errMm = thick - TARGET_THICKNESS_MM;
    const goodSensor = src === 'beta';

    const alphaPts = [];
    const betaPts = [];
    const gammaPts = [];
    for (let i = 0; i <= 80; i++) {
      const mm = (i / 80) * 8.0;
      alphaPts.push({ x: mm, y: calcThicknessTransmission('alpha', mm) * 100 });
      betaPts.push({ x: mm, y: calcThicknessTransmission('beta', mm) * 100 });
      gammaPts.push({ x: mm, y: calcThicknessTransmission('gamma', mm) * 100 });
    }

    uiRef.setGraph({
      title: 'Sheet Transmission vs Thickness (α, β, γ)',
      subtitle: 'β particles have ideal sensitivity for paper & Al rolling mills',
      xLabel: 'Sheet Thickness x (mm)',
      yLabel: 'Transmission I/I₀ (%)',
      xMin: 0,
      xMax: 8,
      yMin: 0,
      yMax: 105,
      xTicks: 4,
      yTicks: 5,
      formatX: (v) => v.toFixed(0),
      formatY: (v) => v.toFixed(0),
      badgeText: `${src.toUpperCase()}: I/I₀ = ${transPct.toFixed(1)}% at ${thick.toFixed(1)} mm`,
      guides: [{ x: TARGET_THICKNESS_MM, label: 'Target 1.6 mm', color: 'rgba(52,211,153,0.75)', dash: [4, 3] }],
      series: [
        { points: alphaPts, color: '#f43f5e', width: 1.8, dash: [3, 3] },
        { points: betaPts, color: '#38bdf8', width: 2.5, fill: 'rgba(56,189,248,0.12)' },
        { points: gammaPts, color: '#a78bfa', width: 1.8, dash: [5, 3] },
      ],
      currentPoint: {
        x: thick,
        y: transPct,
        color: src === 'alpha' ? '#f43f5e' : src === 'beta' ? '#38bdf8' : '#a78bfa',
      },
    });

    let servoStatus = 'Manual';
    let badge = { text: 'Ideal β Thickness Control', tone: 'good' };
    if (src === 'alpha') {
      servoStatus = 'BLIND (0% Signal)';
      badge = { text: 'α Completely Blocked!', tone: 'alert' };
    } else if (src === 'gamma') {
      servoStatus = 'INSENSITIVE (~96%)';
      badge = { text: 'γ Too Penetrating!', tone: 'warn' };
    } else if (params.autoFeedback) {
      if (Math.abs(errMm) < 0.15) {
        servoStatus = 'On Target';
      } else if (errMm > 0) {
        servoStatus = 'Squeeze Rollers ↓';
        badge = { text: 'Too Thick → Increasing Pressure', tone: 'warn' };
      } else {
        servoStatus = 'Open Rollers ↑';
        badge = { text: 'Too Thin → Reducing Pressure', tone: 'info' };
      }
    }

    uiRef.setHUD({
      formulaLatex: `I = I_0 e^{-\\mu x}, \\quad \\text{Target } x_0 = ${TARGET_THICKNESS_MM}\\text{ mm}`,
      metrics: [
        { label: 'Source', value: src === 'alpha' ? 'α (²⁴¹Am)' : src === 'beta' ? 'β (⁹⁰Sr)' : 'γ (⁶⁰Co)', tone: 'accent' },
        { label: 'Sheet Thickness', value: `${thick.toFixed(1)} mm`, tone: 'amber' },
        { label: 'Transmission I/I₀', value: `${transPct.toFixed(1)} %`, tone: goodSensor ? 'emerald' : 'rose' },
        { label: 'Thickness Error', value: `${errMm >= 0 ? '+' : ''}${errMm.toFixed(1)} mm`, tone: Math.abs(errMm) < 0.15 ? 'emerald' : 'amber' },
        { label: 'Servo Feedback', value: servoStatus, tone: goodSensor ? 'accent' : 'rose' },
      ],
      badge,
      note:
        src === 'alpha'
          ? 'α particles are completely stopped by even a thin sheet of paper (I = 0), so the feedback loop cannot detect thickness changes.'
          : src === 'gamma'
          ? 'γ rays penetrate thin paper/Al sheets almost completely (I ≈ I₀), producing negligible count-rate change when thickness varies.'
          : 'β particles from long-lived ⁹⁰Sr (t½ = 28.8 yr) are partially absorbed by the sheet: thicker sheet → lower GM count rate → servo squeezes rollers tighter!',
    });
  } else if (mode === 'smoke') {
    const dens = clamp(Number(params.smokeDensity) || 0, 0, 100);
    const currentPa = calcSmokeCurrentPa(dens);
    const alarmOn = currentPa < SMOKE_ALARM_PA;

    const pts = [];
    for (let i = 0; i <= 100; i += 2) {
      pts.push({ x: i, y: calcSmokeCurrentPa(i) });
    }
    uiRef.setGraph({
      title: 'Ionization Current vs Smoke Density',
      subtitle: '²⁴¹Am α source (t½ = 432 yr) ionizes air inside the chamber',
      xLabel: 'Smoke Density (%)',
      yLabel: 'Ion Current I (pA)',
      xMin: 0,
      xMax: 100,
      yMin: 0,
      yMax: 110,
      xTicks: 5,
      yTicks: 5,
      formatX: (v) => v.toFixed(0),
      formatY: (v) => v.toFixed(0),
      badgeText: alarmOn ? 'ALARM TRIGGERED (I < 45 pA)!' : `Safe Standby: ${currentPa.toFixed(1)} pA`,
      guides: [{ y: SMOKE_ALARM_PA, label: 'Alarm Threshold (45 pA)', color: 'rgba(239,68,68,0.85)', dash: [4, 3] }],
      series: [{ points: pts, color: '#f43f5e', width: 2.3, fill: 'rgba(244,63,94,0.12)' }],
      currentPoint: { x: dens, y: currentPa, color: alarmOn ? '#ef4444' : '#34d399' },
    });

    uiRef.setHUD({
      formulaLatex: `\\alpha + \\text{Air} \\rightarrow e^- + \\text{Ion}^+, \\quad I < I_{\\text{thresh}} \\Rightarrow \\text{ALARM}`,
      metrics: [
        { label: 'Isotope', value: '²⁴¹Am (α, 432 yr)', tone: 'rose' },
        { label: 'Smoke Density', value: `${dens.toFixed(0)} %`, tone: alarmOn ? 'rose' : 'amber' },
        { label: 'Ion Current I', value: `${currentPa.toFixed(1)} pA`, tone: alarmOn ? 'rose' : 'emerald' },
        { label: 'Alarm Threshold', value: `${SMOKE_ALARM_PA} pA`, tone: '' },
        { label: 'Alarm Status', value: alarmOn ? 'ACTIVE ALARM!' : 'Normal Standby', tone: alarmOn ? 'rose' : 'emerald' },
      ],
      badge: alarmOn
        ? { text: 'SMOKE ALARM SOUNDING!', tone: 'alert' }
        : { text: 'Ion Current Normal', tone: 'good' },
      note: 'Why α? High ionizing power produces a steady current across the tiny chamber, yet α is completely stopped by the plastic casing (safe for homes!). Smoke particles neutralize the ions, dropping current and triggering the buzzer.',
    });
  } else {
    const posM = clamp(Number(params.probePosM) || 0, -5, 5);
    const cps = calcLeakRateCps(posM, bgOn);
    const distToLeak = Math.abs(posM - LEAK_X_M);
    const found = distToLeak <= 0.45;

    const pts = [];
    for (let i = 0; i <= 100; i++) {
      const xm = -5 + (i / 100) * 10;
      pts.push({ x: xm, y: calcLeakRateCps(xm, bgOn) });
    }
    uiRef.setGraph({
      title: 'Surface γ Count Rate vs Pipe Position',
      subtitle: 'Short-half-life ²⁴Na γ tracer (t½ = 15 h) escapes into soil at leak',
      xLabel: 'Horizontal Position x (m)',
      yLabel: 'Count Rate (cps)',
      xMin: -5,
      xMax: 5,
      yMin: 0,
      yMax: 800,
      xTicks: 5,
      yTicks: 4,
      formatX: (v) => `${v >= 0 ? '+' : ''}${v.toFixed(0)}`,
      formatY: (v) => v.toFixed(0),
      badgeText: found ? `LEAK PINPOINTED at x = +${LEAK_X_M.toFixed(1)} m!` : `Probe at ${posM >= 0 ? '+' : ''}${posM.toFixed(1)} m`,
      guides: [{ x: LEAK_X_M, label: 'Leak Site', color: 'rgba(167,139,250,0.8)', dash: [4, 3] }],
      series: [{ points: pts, color: '#a78bfa', width: 2.3, fill: 'rgba(167,139,250,0.14)' }],
      currentPoint: { x: posM, y: cps, color: found ? '#facc15' : '#38bdf8' },
    });

    uiRef.setHUD({
      formulaLatex: `\\text{Tracer: } ^{24}\\text{Na } (\\gamma,\\; t_{1/2} = 15\\text{ h}) \\quad\\text{penetrating soil}`,
      metrics: [
        { label: 'Probe Position x', value: `${posM >= 0 ? '+' : ''}${posM.toFixed(1)} m`, tone: 'amber' },
        { label: 'Surface Count Rate', value: `${Math.round(cps)} cps`, tone: found ? 'rose' : 'accent' },
        { label: 'Leak Offset |Δx|', value: `${distToLeak.toFixed(1)} m`, tone: found ? 'emerald' : '' },
        { label: 'Tracer t½', value: '15 hours (²⁴Na)', tone: 'accent' },
      ],
      badge: found
        ? { text: 'LEAK DETECTED DIRECTLY BELOW!', tone: 'alert' }
        : { text: 'Drag Yellow Probe Along Ground', tone: 'info' },
      note: 'Why γ with short t½? Only γ rays can penetrate soil to reach the surface GM detector (α and β would be completely absorbed underground), and a short ~15 h half-life ensures radioactivity quickly decays away safely!',
    });
  }
}

export default {
  id: 'industrialIsotopes',
  title: 'Industrial Isotopes: Thickness, Smoke & Leaks',
  shortTitle: 'Industrial Isotopes',
  formulaPreview: 'β Gauge · α Smoke · γ Leak',
  hasAudio: true,
  iconSvg: ICON_SVG,
  description:
    'Explore three classic industrial applications of radioactivity: a β-ray automated sheet thickness rolling mill, an ²⁴¹Am α ionization smoke detector, and a draggable γ survey probe hunting an underground pipe leak.',
  cameraPreset: {
    pos3D: [1.6, 5.2, 12.8],
    target3D: [0.2, 2.0, 0],
    view2D: 'side',
    orthoHeight: 8.8,
    target2D: [0.2, 2.0, 0],
  },
  defaultParams: {
    appMode: 'thickness',
    sourceType: 'beta',
    sheetThicknessMm: 1.6,
    autoFeedback: true,
    smokeDensity: 20,
    probePosM: -2.0,
  },
  controls: [
    {
      type: 'segmented',
      key: 'appMode',
      label: 'Industrial Application',
      options: [
        { value: 'thickness', label: 'Thickness' },
        { value: 'smoke', label: 'Smoke Alarm' },
        { value: 'leak', label: 'Pipe Leak' },
      ],
    },
    {
      type: 'segmented',
      key: 'sourceType',
      label: 'Gauge Source Type',
      options: [
        { value: 'alpha', label: 'α (²⁴¹Am)' },
        { value: 'beta', label: 'β (⁹⁰Sr)' },
        { value: 'gamma', label: 'γ (⁶⁰Co)' },
      ],
      enabledWhen: (p) => p.appMode === 'thickness',
    },
    {
      type: 'range',
      key: 'sheetThicknessMm',
      label: 'Sheet Thickness',
      min: 0.2,
      max: 8.0,
      step: 0.2,
      unit: 'mm',
      decimals: 1,
      enabledWhen: (p) => p.appMode === 'thickness',
    },
    {
      type: 'toggle',
      key: 'autoFeedback',
      label: 'Auto Roller Feedback',
      enabledWhen: (p) => p.appMode === 'thickness',
      hint: 'Servo squeezes rollers if β count drops (sheet too thick).',
    },
    {
      type: 'range',
      key: 'smokeDensity',
      label: 'Chamber Smoke Density',
      min: 0,
      max: 100,
      step: 5,
      unit: '%',
      decimals: 0,
      enabledWhen: (p) => p.appMode === 'smoke',
    },
    {
      type: 'range',
      key: 'probePosM',
      label: 'Surface GM Probe x',
      min: -5.0,
      max: 5.0,
      step: 0.2,
      unit: 'm',
      decimals: 1,
      enabledWhen: (p) => p.appMode === 'leak',
      hint: 'Drag the yellow probe handle directly in the 3D scene to find the leak!',
    },
  ],

  init(parentGroup, ui) {
    uiRef = ui;
    labelMap = new Map();
    pulseGlow = 0;
    clickAccum = 0;
    alarmAccum = 0;

    root = new THREE.Group();
    parentGroup.add(root);

    thicknessGroup = buildThicknessScene();
    smokeGroup = buildSmokeScene();
    leakGroup = buildLeakScene();

    root.add(thicknessGroup, smokeGroup, leakGroup);
    ui.setImagePreview(null);
  },

  update(nextParams) {
    if (!root) return;
    params = { ...nextParams };
    const mode = params.appMode || 'thickness';

    thicknessGroup.visible = mode === 'thickness';
    smokeGroup.visible = mode === 'smoke';
    leakGroup.visible = mode === 'leak';

    // Clear all mode-specific floating labels first
    for (const key of labelMap.keys()) hideLabel(labelMap, key);

    if (mode === 'thickness') {
      const src = params.sourceType || 'beta';
      const thick = clamp(Number(params.sheetThicknessMm) || 1.6, 0.2, 8.0);
      const trans = calcThicknessTransmission(src, thick);
      const errMm = thick - TARGET_THICKNESS_MM;

      // Visual sheet thickness scaling
      const visualH = 0.05 + (thick / 8.0) * 0.32;
      sheetMesh.scale.y = visualH / 0.14;
      for (const s of sheetStripes) s.scale.y = (visualH + 0.03) / 0.18;

      // Feedback servo position & roller squeeze indicator
      const activeFB = params.autoFeedback && src === 'beta';
      const squeezeOffset = activeFB ? clamp(-errMm * 0.055, -0.18, 0.18) : 0;
      topRoller.position.y = 2.55 + visualH * 0.5 + squeezeOffset;
      botRoller.position.y = 1.38 - visualH * 0.5;
      servoRod.position.y = topRoller.position.y + 0.65;

      if (activeFB && Math.abs(errMm) >= 0.15) {
        const dirY = errMm > 0 ? -0.62 : 0.62;
        servoArrow.setEndpoints(
          new THREE.Vector3(-2.8, 4.7, 0.45),
          new THREE.Vector3(-2.8, 4.7 + dirY, 0.45),
          1.0,
          errMm > 0 ? 0xfbbf24 : 0x38bdf8
        );
      } else {
        servoArrow.visible = false;
      }

      const srcHex =
        src === 'alpha' ? RAD_COLORS.ALPHA : src === 'beta' ? RAD_COLORS.BETA_MINUS : RAD_COLORS.GAMMA;
      millSource.setSourceColor(srcHex);

      millMeter.setReading(
        `${(trans * 100).toFixed(1)} %`,
        src === 'beta' ? `x = ${thick.toFixed(1)} mm` : src === 'alpha' ? 'BLOCKED!' : 'NO CONTRAST',
        trans
      );

      setDynamicLabel(labelMap, root, 'tRoller', 'Feedback Servo Rollers', new THREE.Vector3(-2.8, 5.1, 0), {
        fontSize: 22,
        color: '#38bdf8',
        scale: 0.0072,
      });
      setDynamicLabel(labelMap, root, 'tGM', 'GM Detector', new THREE.Vector3(1.25, 4.55, 0), {
        fontSize: 21,
        color: '#facc15',
        scale: 0.007,
      });
      setDynamicLabel(
        labelMap,
        root,
        'tSrc',
        src === 'alpha' ? 'α Source' : src === 'beta' ? '⁹⁰Sr β Source' : '⁶⁰Co γ Source',
        new THREE.Vector3(1.25, 0.25, 0.85),
        { fontSize: 21, color: '#e2e8f0', scale: 0.007 }
      );
    } else if (mode === 'smoke') {
      const dens = clamp(Number(params.smokeDensity) || 0, 0, 100);
      const currentPa = calcSmokeCurrentPa(dens);
      const alarmOn = currentPa < SMOKE_ALARM_PA;
      smokeMeter.setReading(
        `${currentPa.toFixed(1)} pA`,
        alarmOn ? 'ALARM ON!' : 'Normal Standby',
        currentPa / 100
      );
      smokeMeter.flashLed(alarmOn ? 2.2 : 0.4, alarmOn ? RAD_COLORS.DANGER : RAD_COLORS.SAFE);

      setDynamicLabel(labelMap, root, 'sTop', '+ Electrode Plate', new THREE.Vector3(-1.1, 3.65, 0), {
        fontSize: 21,
        color: '#fbbf24',
        scale: 0.0072,
      });
      setDynamicLabel(labelMap, root, 'sAm', '²⁴¹Am α Pellet', new THREE.Vector3(-1.1, 1.5, 1.25), {
        fontSize: 21,
        color: '#fb7185',
        scale: 0.0072,
      });
    } else {
      const posM = clamp(Number(params.probePosM) || 0, -5, 5);
      const cps = calcLeakRateCps(posM, uiRef?.isBgEnabled() ?? true);
      const found = Math.abs(posM - LEAK_X_M) <= 0.45;

      leakProbeGroup.position.x = posM;
      leakMeter.setReading(
        `${Math.round(cps)} cps`,
        found ? 'LEAK FOUND!' : `x = ${posM >= 0 ? '+' : ''}${posM.toFixed(1)} m`,
        clamp(cps / 750, 0, 1)
      );
      leakMeter.flashLed(found ? 2.2 : 0.5, found ? RAD_COLORS.DANGER : RAD_COLORS.GAMMA);

      setDynamicLabel(
        labelMap,
        root,
        'lProbe',
        `GM Probe (${posM >= 0 ? '+' : ''}${posM.toFixed(1)} m)`,
        new THREE.Vector3(posM, 4.45, 0),
        { fontSize: 21, color: '#facc15', scale: 0.0072 }
      );
      setDynamicLabel(labelMap, root, 'lPipe', 'Buried Pipe · ²⁴Na γ Tracer', new THREE.Vector3(-3.3, 0.25, 1.35), {
        fontSize: 21,
        color: '#c084fc',
        scale: 0.0072,
      });
    }

    updateGraphAndHUD();
  },

  tick(elapsed, dt) {
    if (!root) return;
    const mode = params.appMode || 'thickness';

    if (mode === 'thickness') {
      // Spin steel rollers and move sheet stripes left-to-right
      topRoller.rotation.z -= dt * 2.2;
      botRoller.rotation.z += dt * 2.2;
      for (const s of sheetStripes) {
        s.position.x += dt * 1.9;
        if (s.position.x > 4.45) s.position.x -= 10.2;
      }

      const src = params.sourceType || 'beta';
      const thick = clamp(Number(params.sheetThicknessMm) || 1.6, 0.2, 8.0);
      const trans = calcThicknessTransmission(src, thick);
      const srcHex =
        src === 'alpha' ? RAD_COLORS.ALPHA : src === 'beta' ? RAD_COLORS.BETA_MINUS : RAD_COLORS.GAMMA;

      for (let i = 0; i < millParticles.length; i++) {
        const p = millParticles[i];
        p.phase = (p.phase + dt * 1.15) % 1;
        const y = lerp(1.18, 2.86, p.phase);
        const stoppedBySheet = i / millParticles.length >= trans;
        if (stoppedBySheet && y > 1.93) {
          p.mesh.visible = false;
        } else {
          p.mesh.visible = true;
          p.mat.color.setHex(srcHex);
          p.mat.emissive.setHex(srcHex);
          p.mesh.position.set(1.25 + Math.sin(i * 1.7) * 0.16, y, Math.cos(i * 2.3) * 0.14);
        }
      }

      // Geiger clicks proportional to transmitted rate
      const rate = 0.6 + trans * 15;
      clickAccum += dt * rate;
      if (clickAccum >= 1) {
        clickAccum = 0;
        pulseGlow = 1.0;
        uiRef?.audio?.playGeigerClick({ gain: 0.2, pitch: 2450 });
      }
      pulseGlow = Math.max(0, pulseGlow - dt * 5.5);
      millGM.setPulseGlow(pulseGlow * 0.55, srcHex);
      millMeter.flashLed(0.25 + pulseGlow * 1.8, srcHex);
    } else if (mode === 'smoke') {
      const dens = clamp(Number(params.smokeDensity) || 0, 0, 100);
      const currentPa = calcSmokeCurrentPa(dens);
      const alarmOn = currentPa < SMOKE_ALARM_PA;
      const survivalFrac = currentPa / 100;

      // Animate ionized air charges drifting between electrodes (fewer survive at high smoke)
      for (let i = 0; i < ionParticles.length; i++) {
        const m = ionParticles[i];
        const visible = i / ionParticles.length <= Math.max(0.14, survivalFrac);
        m.visible = visible;
        if (!visible) continue;
        const t = (elapsed * 0.95 + m.userData.phase) % 1;
        const y = m.userData.isElec ? lerp(-0.35, 0.54, t) : lerp(0.5, -0.52, t);
        const ang = m.userData.angle + elapsed * 0.4;
        m.position.set(Math.cos(ang) * m.userData.rad, y, Math.sin(ang) * m.userData.rad);
      }

      // Animate smoke puffs entering through chamber louvers
      const visiblePuffs = Math.round((dens / 100) * smokePuffs.length);
      for (let i = 0; i < smokePuffs.length; i++) {
        const m = smokePuffs[i];
        m.visible = i < visiblePuffs;
        if (!m.visible) continue;
        const t = (elapsed * 0.24 + m.userData.phase) % 1;
        m.position.set(
          lerp(-2.2, 2.0, t),
          m.userData.yOff + Math.sin(elapsed * 1.5 + i) * 0.08,
          m.userData.zOff
        );
        const s = m.userData.scale * Math.sin(t * Math.PI);
        m.scale.setScalar(Math.max(0.01, s));
      }

      // Alarm LED + acoustic ring + Web Audio chirp
      if (alarmOn) {
        const flash = Math.sin(elapsed * 14) > 0 ? 1 : 0;
        smokeAlarmLedMat.color.setHex(0xef4444);
        smokeAlarmLedMat.emissive.setHex(0xef4444);
        smokeAlarmLedMat.emissiveIntensity = flash ? 2.4 : 0.25;
        const ringT = (elapsed * 2.2) % 1;
        smokeAlarmRing.scale.setScalar(0.7 + ringT * 2.4);
        smokeAlarmRing.material.opacity = (1 - ringT) * 0.78;

        alarmAccum += dt;
        if (alarmAccum >= 0.48) {
          alarmAccum = 0;
          uiRef?.audio?.playAlarmChirp({ freq: 2950, gain: 0.14 });
        }
      } else {
        smokeAlarmLedMat.color.setHex(0x34d399);
        smokeAlarmLedMat.emissive.setHex(0x34d399);
        smokeAlarmLedMat.emissiveIntensity = 0.45 + Math.sin(elapsed * 2) * 0.15;
        smokeAlarmRing.material.opacity = 0;
        alarmAccum = 0.35;
      }
    } else {
      // Pipe leak mode: stream tracer beads in pipe & seep plume at leak coordinate
      for (const b of pipeBeads) {
        const t = (elapsed * 0.22 + b.userData.phase) % 1;
        b.position.set(lerp(-5.5, 5.5, t), 0.78 + b.userData.yOff, b.userData.zOff);
      }
      for (const p of leakPlumeParticles) {
        const t = (elapsed * 0.35 + p.userData.phase) % 1;
        const r = t * p.userData.spread * 1.7;
        p.position.set(
          LEAK_X_M + Math.cos(p.userData.angle) * r,
          0.95 + t * 0.95,
          Math.sin(p.userData.angle) * r * 0.7
        );
        p.scale.setScalar(0.45 + (1 - t) * 0.75);
      }

      // Geiger clicks spike dramatically when dragged directly over leak!
      const posM = clamp(Number(params.probePosM) || 0, -5, 5);
      const cps = calcLeakRateCps(posM, uiRef?.isBgEnabled() ?? true);
      const clickRate = clamp(cps / 26, 0.8, 28);
      const hits = Math.min(3, samplePoisson(dt * clickRate));
      if (hits > 0) {
        pulseGlow = 1.0;
        uiRef?.audio?.playGeigerClick({ gain: 0.24, pitch: 2200 + clamp(cps, 0, 700) });
      }
      pulseGlow = Math.max(0, pulseGlow - dt * 6);
      leakGM.setPulseGlow(pulseGlow * 0.6, RAD_COLORS.GAMMA);
    }
  },

  getDragHandles() {
    if (!root || params.appMode !== 'leak' || !leakDragHandle) return [];
    return [{ id: 'leakProbe', object: leakDragHandle, plane: 'xz', axis: 'x', cursor: 'ew-resize' }];
  },

  onDrag(id, worldPoint) {
    if (id !== 'leakProbe' || !uiRef) return;
    const xSnapped = Math.round(clamp(worldPoint.x, -5.0, 5.0) * 5) / 5;
    if (Math.abs(xSnapped - (params.probePosM ?? 0)) >= 0.05) {
      uiRef.setParams({ probePosM: xSnapped });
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
    millParticles = [];
    sheetStripes = [];
    ionParticles = [];
    smokePuffs = [];
    pipeBeads = [];
    leakPlumeParticles = [];
    thicknessGroup = null;
    smokeGroup = null;
    leakGroup = null;
    leakDragHandle = null;
    uiRef = null;
  },
};
