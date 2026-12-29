# Interactive 3D Radioactivity & Nuclear Physics Lab — High School Physics

An interactive 3D high school physics radioactivity & nuclear energy laboratory built with **Three.js**, **KaTeX**, and the **Web Audio API**, aligned with **HKDSE / A-Level / IB / AP Physics** (trilingual: **English / 繁體中文 / 简体中文**).

- **Live Website:** https://yeungwk9090.github.io/nuclear-lab-3d/
- **Companion Optics Lab:** https://yeungwk9090.github.io/optics-lab-3d/
- **Companion Waves Lab:** https://yeungwk9090.github.io/waves-lab-3d/
- **Companion Electromagnetism Lab:** https://yeungwk9090.github.io/em-lab-3d/
- **Companion Heat & Gases Lab:** https://yeungwk9090.github.io/heat-gases-lab-3d/

## Features

- **24 Interactive 3D Experiments** across 4 thematic groups:
  - **Radiation Detection & Properties (6):** GM Tube, Plateau & Background Radiation; Spark Counter & Alpha Range in Air; Diffusion Cloud Chamber & Tracks; Penetrating Power & Mystery Source Identification; Deflection of $\alpha, \beta, \gamma$ in Electric & Magnetic Fields; Inverse-Square Law & Gamma-Ray Attenuation (HVL).
  - **Atomic Structure & Radioactive Decay Laws (6):** Rutherford's Alpha-Particle Scattering; Nuclear Stability, Isotopes & the $N\text{–}Z$ (Segrè) Chart; Dice & Coin Decay Analogue (Random & Spontaneous Nature); Protactinium-234m Generator & Half-Life Measurement; Exponential Decay, Activity ($A = \lambda N$) & Decay Constant; Radioactive Decay Series & Secular Equilibrium.
  - **Nuclear Energy, Fission & Fusion (6):** Mass Defect, Binding Energy & $E = \Delta m c^2$ Balance; Nuclear Fission & Chain Reaction Simulator; Pressurized Water Reactor (PWR) & Nuclear Power Plant; Nuclear Fusion, Coulomb Barrier & Tokamak Plasma; Stellar Nucleosynthesis (p–p Chain & Core Shells); Nuclear Reaction Kinematics & $Q$-Value Lab.
  - **Applications, Medical Physics & Radiation Safety (6):** Radiocarbon ($^{14}\text{C}$) & Radiometric Rock Dating; Industrial Radioisotopes (Thickness Gauge, Smoke Detector & Leak Tracer); X-Ray Tube, Spectrum & Medical Radiography; Medical Tracers, Gamma Camera & Effective Half-Life; PET Scan & Electron–Positron Annihilation; Radiation Dosimetry, Film Badge & ALARA Safety Lab.
- **Global Energy / Mass Unit Toggle (`U`):** Instant switch between **Nuclear units ($\text{MeV}, \text{u}$)** and **SI units ($\text{J}, \text{kg}$)** across readouts.
- **Global Background & Poisson Noise Toggle (`B`):** Toggle realistic ambient background ($C_{\text{bg}}$) and Poisson count fluctuations on/off for clean derivations vs. authentic lab data.
- **Play / Pause (`Space`) & Speed Control (`0.1×`–`2.5×`):** Inspect cloud-chamber tracks and fission bursts in slow motion or speed through half-life decay measurements.
- **Dual Camera View (`V`):** Smooth switch between **3D Lab Perspective** (orbit/zoom + draggable 3D handles) and **2D Orthographic Schematic**.
- **Procedural Web Audio (`M`):** Muted by default—Poisson-timed Geiger–Müller clicks, high-voltage spark snaps, wooden dice rattles, scintillation pings, smoke alarm chirps, reactor/plasma hums, and dosimeter alerts.
- **Lab Graph & Data Export (`G`):** Live theoretical curves, `+ Point` logging with automatic OLS linear regression ($1/\sqrt{C_{\text{corr}}}$ vs $d$, $\ln C_{\text{corr}}$ vs $x$, $\ln C_{\text{corr}}$ vs $t$, $\ln N$ vs $n$), data tables, and CSV / PNG export.
- **Learning Suite (`T` / `Q` / `C`):** Trilingual Theory & Walkthrough guides, 96 simulator-verifiable True/False concept questions, and 48 auto-gradable numerical calculation challenges.
- **Dark Lab & Classroom Projector Themes** + shareable parameter deep links.

## Running Locally

No build step required — serve the directory over any static HTTP server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.
