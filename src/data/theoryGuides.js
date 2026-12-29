/**
 * Structured, student-friendly physics theory guides for all 24 Interactive 3D Radioactivity & Nuclear Physics Lab experiments.
 * Targeted at HKDSE / A-Level / IB / AP Physics standard with KaTeX-ready equations.
 */

export const THEORY_GUIDES = {
  // ─── Group 1: Radiation Detection & Properties ───────────────────────

  gmTubeBackground: {
    title: 'GM Tube, Plateau & Background Radiation',
    category: 'Radiation Detection & Properties',
    summary:
      'Explores the internal electron-avalanche mechanism of a Geiger–Müller (GM) tube, maps its count-rate plateau versus anode operating voltage, breaks down natural and artificial background radiation sources, and quantifies detector dead time at high count rates.',
    equations: [
      {
        label: 'Corrected (Net) Count Rate',
        latex: 'C_{\\text{net}} = C_{\\text{measured}} - C_{\\text{bg}}',
        note: 'Always subtract the mean background count rate C_bg (measured with no source present) before analysing any radiation experiment.'
      },
      {
        label: 'Poisson Counting Uncertainty',
        latex: '\\sigma_N = \\sqrt{N}, \\qquad \\frac{\\sigma_N}{N} = \\frac{1}{\\sqrt{N}}',
        note: 'Radioactive counts follow Poisson statistics; counting for a longer time T increases total counts N and shrinks the fractional random uncertainty.'
      },
      {
        label: 'Dead-Time Correction (Non-Paralyzable)',
        latex: 'n_{\\text{true}} = \\frac{n_{\\text{obs}}}{1 - n_{\\text{obs}}\\,\\tau}',
        note: 'During the dead time τ (typically 100–300 μs), the positive-ion sheath suppresses the electric field so incoming ionizing events go uncounted.'
      },
      {
        label: 'Count Rate Definition',
        latex: 'C = \\frac{N}{t} \\quad (\\text{counts s}^{-1}\\text{ or cpm})',
        note: 'Measured count rate C is proportional to source activity A, but ALWAYS smaller than A because of solid-angle geometry, absorption, and finite detector efficiency.'
      }
    ],
    concepts: [
      'A GM tube consists of a cylindrical metal cathode and a central thin wire anode filled with low-pressure inert gas (typically argon) plus a halogen or alcohol quenching vapour, sealed at the front by a very thin mica window so α particles can enter.',
      'When a single α, β, or γ ray ionizes a gas atom, the intense radial electric field near the anode accelerates the freed electron into a Townsend electron avalanche, creating a large, uniform voltage pulse regardless of the incident particle’s type or energy.',
      'Plotting count rate against applied high voltage reveals three regimes: below threshold (no counts), the rising knee, a flat OPERATING PLATEAU (typically 350–500 V) where count rate is insensitive to voltage drift, and continuous self-discharge breakdown above the plateau.',
      'Background radiation is ever-present even with all lab sources locked away; its dominant natural contributors are radon gas (²²²Rn) from rocks and building concrete, terrestrial gamma emitters, cosmic rays from space, and trace isotopes (⁴⁰K, ¹⁴C) inside food and the human body, plus minor medical X-ray contributions.',
      'Quenching gas neutralizes slow-moving argon ions before they strike the cathode and release spurious secondary electrons; nevertheless, for ~200 μs after each pulse (dead time τ) the tube cannot register a new arrival, causing severe under-counting at very high count rates.'
    ],
    walkthrough: [
      {
        step: 'Sweep Anode Voltage Across the GM Plateau',
        instruction:
          'Open Lab Graph (G) and gradually sweep the anode high voltage from 200 V up to 650 V. Locate the starting threshold, identify the flat operating plateau where a small voltage change barely alters the count rate, and observe runaway continuous discharge above the upper knee.'
      },
      {
        step: 'Inspect the Electron Avalanche & Audio Clicks',
        instruction:
          'Enable Audio (M) to hear authentic random Geiger clicks and zoom into the cutaway tube to watch incoming radiation trigger an electron avalanche toward the central anode followed by the slower positive-ion sheath.'
      },
      {
        step: 'Isolate Background Radiation & Poisson Fluctuations',
        instruction:
          'Remove the test source and inspect the background breakdown (radon, cosmic rays, rocks/building materials, food/medical). Toggle BG (B) off and on to see how real background noise introduces unavoidable random jitter even over repeated equal intervals.'
      },
      {
        step: 'Test Dead-Time Saturation at High Activity',
        instruction:
          'Bring a strong source close to the thin mica window and increase activity until the observed count rate bends below the ideal linear curve on Lab Graph (G), demonstrating missed counts during dead time τ.'
      }
    ],
    examTips: [
      'ALWAYS subtract background count rate C_bg before computing ratios, half-lives, or inverse-square plots—forgetting background subtraction is the #1 mark-loser in radioactivity data-analysis questions.',
      'A standard GM tube CANNOT directly distinguish α, β, and γ or measure particle energy because every ionizing event triggers a saturated avalanche pulse of identical height; you must use absorbers or E/B fields to identify radiation types.',
      'Because radioactive emission is random, ALWAYS measure background over a long interval (e.g. 5–10 minutes) and repeat readings to average out statistical Poisson fluctuations.',
      'Know the role of the thin mica end-window: thick glass or metal walls would completely absorb α particles before they could enter the argon gas chamber.'
    ]
  },

  sparkCounterAlpha: {
    title: 'Spark Counter & Alpha Range in Air',
    category: 'Radiation Detection & Properties',
    summary:
      'Demonstrates the high-voltage wire-and-gauze spark counter as a selective α-particle detector and measures the sharp 3–5 cm range of α particles in air along an optical ruler.',
    equations: [
      {
        label: 'Uniform-Gap Breakdown Condition',
        latex: 'E = \\frac{V}{d} \\lesssim E_{\\text{breakdown}} \\approx 3 \\times 10^6\\text{ V m}^{-1}',
        note: 'The operating EHT voltage (~4–5 kV) is tuned just below spontaneous air breakdown so only dense α-induced ion columns bridge the gap with a visible spark.'
      },
      {
        label: 'Ionization Energy Loss per Pair in Air',
        latex: 'N_{\\text{pairs}} \\approx \\frac{E_\\alpha}{W_{\\text{air}}}, \\qquad W_{\\text{air}} \\approx 34\\text{ eV}',
        note: 'A single 5 MeV α particle produces ~1.5 × 10⁵ ion pairs across just ~4 cm of air, giving an enormous specific ionization (~4 × 10⁴ pairs cm⁻¹).'
      },
      {
        label: 'Alpha Kinetic Energy & Range Scaling',
        latex: 'R_{\\text{air}} \\propto E_\\alpha^{3/2} \\quad (\\text{Geiger rule for } 4\\text{–}7\\text{ MeV } \\alpha)',
        note: 'Higher-energy α emitters travel slightly farther in air, yet every monoenergetic α source exhibits a sharply defined maximum range.'
      }
    ],
    concepts: [
      'A spark counter places a fine horizontal anode wire a few millimetres below a grounded metal gauze cathode; its EHT supply is raised until spontaneous sparking begins, then turned slightly down so the air gap sits right on the brink of electrical breakdown.',
      'Because α particles (⁴He²⁺) carry double charge (+2e) and move relatively slowly (~0.05c), they interact strongly with air molecules and generate a dense trail of positive ions and free electrons along a short track—creating a conducting path that triggers an audible, visible spark.',
      'Neither β particles nor γ rays can trigger a spark counter: their ionizing power in air is ~100 to ~10,000 times weaker than α, so they produce too few ion pairs in the narrow wire-to-gauze gap to initiate avalanche breakdown.',
      'Since all α particles from a given nuclide are emitted with nearly identical discrete kinetic energy and lose energy continuously over ~10⁵ gentle collisions without large deflections, the spark rate remains high up to a sharp cutoff distance (~3–5 cm) and then plunges abruptly to zero.',
      'Increasing air pressure or humidity reduces the α range in air because higher molecular density means more ionizing collisions per centimetre; conversely, evacuating the air lets α particles travel much farther.'
    ],
    walkthrough: [
      {
        step: 'Tune the EHT Voltage Just Below Spontaneous Sparking',
        instruction:
          'Raise the high-voltage slider with no source nearby until spontaneous sparks jump across the wire and gauze, then back the voltage down slightly until spontaneous sparking just ceases.'
      },
      {
        step: 'Drag the α Source Along the Ruler to Measure Range',
        instruction:
          'Enable Audio (M) for crackle sound effects and drag the α source slowly away from the gauze along the centimetre scale. Watch Lab Graph (G) plot spark rate versus distance d and note the sharp cliff drop around 3–5 cm.'
      },
      {
        step: 'Verify Selectivity Against β and γ Sources',
        instruction:
          'Switch the mounted source from α to β⁻ and then to γ at the closest distance (1 cm). Confirm that the spark rate stays at zero even though both sources are intensely active, proving the spark counter responds exclusively to α radiation.'
      },
      {
        step: 'Insert a Sheet of Paper or Toggle Unit Mode',
        instruction:
          'Place a single sheet of thin paper between the close α source and the gauze to extinguish sparks instantly, and press Unit Toggle (U) to compare the α particle’s kinetic energy in MeV versus Joules.'
      }
    ],
    examTips: [
      'CLASSIC EXAM QUESTION: Why does a spark counter NOT detect β or γ radiation? State clearly that β and γ have MUCH LOWER IONIZING POWER than α, producing too few ion pairs in the air gap to cause electrical breakdown.',
      'When describing the operating setup of a spark counter, ALWAYS mention lowering the EHT voltage JUST BELOW the threshold for spontaneous sparking—otherwise continuous sparking occurs even with no α source!',
      'Notice the contrast in distance dependence: α intensity drops sharply to ZERO at a fixed range (~4–5 cm in air), whereas γ intensity follows the smooth 1/d² inverse-square law and never has a sharp cutoff in air.',
      'Do NOT confuse the short range of α in air with low kinetic energy! α particles often carry MORE energy (~5 MeV) than β or γ rays (~1 MeV); they stop quickly because they dump that energy rapidly via intense ionization.'
    ]
  },

  cloudChamber: {
    title: 'Diffusion Cloud Chamber & Radiation Tracks',
    category: 'Radiation Detection & Properties',
    summary:
      'Visualizes supersaturated alcohol-vapour condensation trails inside a dry-ice-cooled diffusion cloud chamber to contrast the ionizing power, mass, momentum, and scattering signatures of α, β, and γ radiation.',
    equations: [
      {
        label: 'Momentum Comparison at Similar Kinetic Energy',
        latex: 'p = \\sqrt{2m E_k} \\implies \\frac{p_\\alpha}{p_\\beta} \\sim \\sqrt{\\frac{m_\\alpha}{m_e}} \\approx 85',
        note: 'Because an α particle is ~7300 times more massive than an electron, it carries vastly more momentum and ploughs straight through air molecules.'
      },
      {
        label: 'Track Radius in an Applied Magnetic Field',
        latex: 'r = \\frac{p}{qB} = \\frac{mv}{qB}',
        note: 'Adding a perpendicular magnetic field bends β tracks into tight spirals while α tracks curve only barely, allowing charge-sign and momentum determination.'
      },
      {
        label: 'Ionizing Power Hierarchy',
        latex: '\\text{Ionizing power: } \\alpha \\gg \\beta \\gg \\gamma',
        note: 'Thicker, brighter vapour trails directly signify higher linear ionization density along the particle path.'
      }
    ],
    concepts: [
      'In a diffusion cloud chamber, warm felt soaked with ethanol/isopropanol sits near the top while dry ice (solid CO₂ at −78 °C) chills the black metal base; vapour diffuses downward and forms a thin supersaturated layer just above the floor.',
      'When ionizing radiation zips through this supersaturated layer, the ions it leaves behind serve as condensation nuclei on which microscopic alcohol droplets instantly form, illuminated by a side lamp against the dark floor.',
      'α tracks are SHORT (a few cm), THICK, BRIGHT, STRAIGHT, and nearly EQUAL IN LENGTH—reflecting very strong ionizing power, huge mass/momentum (deflecting air molecules without being deflected itself), and monoenergetic emission.',
      'β tracks are LONGER, THINNER, FAINTER, and TORTUOUS (crooked/zig-zag)—reflecting weaker ionizing power, tiny electron mass (easily scattered by collisions with atomic electrons), and a continuous range of initial kinetic energies.',
      'γ rays are uncharged photons and do NOT leave direct continuous tracks; instead, they occasionally eject Compton or photoelectrons from air atoms, producing faint, short, wispy, randomly scattered secondary electron tracks.'
    ],
    walkthrough: [
      {
        step: 'Inspect α Tracks in Top-Down 2D Schematic View',
        instruction:
          'Select the α emitter and press V to switch to 2D Top-Down view. Observe the thick, straight, dense condensation streaks radiating out to a uniform range, occasionally showing a rare forked collision with a helium/air nucleus.'
      },
      {
        step: 'Compare Against β⁻ Tortuous Tracks',
        instruction:
          'Switch the source to β⁻ and note how the trails become noticeably thinner, fainter, longer, and noticeably jagged as lightweight electrons ricochet off air electrons.'
      },
      {
        step: 'Observe Indirect γ Tracks & Background Cosmic Muons',
        instruction:
          'Select the γ source to see sparse, disconnected wispy electron trails appearing throughout the chamber rather than emerging directly from the needle tip. Toggle BG (B) on to spot occasional crisp straight cosmic-ray tracks crossing the whole chamber.'
      },
      {
        step: 'Apply a Magnetic Field to Separate Charges',
        instruction:
          'Enable the vertical magnetic field (if available in controls) and compare track curvature directions and radii on Lab Graph (G) to see fast vs slow β electrons spiral tightly compared to heavy α particles.'
      }
    ],
    examTips: [
      'Memorize the exact exam-marking adjectives for cloud chamber tracks: α = thick, short, straight, nearly equal length; β = thin, long, twisted/tortuous, varying lengths; γ = very faint, short, wispy, randomly located secondary electron tracks.',
      'If an exam asks WHY α tracks are straight while β tracks are crooked, cite MASS / MOMENTUM: α particles are ~7300 times heavier than electrons, so colliding with atomic electrons barely deflects an α particle, whereas an incoming β electron is strongly scattered.',
      'Why do all α tracks from a single pure source have almost the SAME length? Because α decay is a two-body decay, so α particles are emitted with a DISCRETE (fixed) kinetic energy, whereas β decay is three-body (with an antineutrino) giving a continuous energy spectrum.',
      'Don’t say alcohol vapour condenses directly on the α particle itself—condensation occurs on the AIR IONS created along the particle’s path!'
    ]
  },

  penetrationMysterySource: {
    title: 'Penetrating Power & Mystery Source ID',
    category: 'Radiation Detection & Properties',
    summary:
      'Tests absorption of α, β, and γ radiation by paper, aluminium sheets, and lead blocks in front of a GM tube, training systematic deduction of unknown single and mixed radioactive sources after background subtraction.',
    equations: [
      {
        label: 'Net Transmitted Count Rate',
        latex: 'C_{\\text{net}}(x) = C_{\\text{total}}(x) - C_{\\text{bg}}',
        note: 'Always compare C_net with no absorber, with paper, with ~3–5 mm aluminium, and with thick lead to isolate α, β, and γ components.'
      },
      {
        label: 'Component Decomposition of a Mixed Source',
        latex: 'C_{\\text{net,0}} = C_\\alpha + C_\\beta + C_\\gamma',
        note: 'Drop when inserting paper ≈ C_α; further drop when adding 5 mm Al ≈ C_β; residual rate penetrating Al (and strongly reduced by Pb) ≈ C_γ.'
      },
      {
        label: 'Penetrating Power vs. Ionizing Power Trade-off',
        latex: '\\text{Penetration: } \\gamma \\gg \\beta \\gg \\alpha \\quad \\Longleftrightarrow \\quad \\text{Ionization: } \\alpha \\gg \\beta \\gg \\gamma',
        note: 'Radiation that ionizes strongly loses its energy quickly over a short distance, so high ionizing power directly causes low penetrating power.'
      }
    ],
    concepts: [
      'α particles are stopped completely by a single sheet of paper (~0.1 mm), dead outer skin, or ~3–5 cm of air because their large +2e charge and slow speed cause rapid energy loss via dense ionization.',
      'β particles pass through paper easily and travel ~0.5–1 m in air, but are completely absorbed by a few millimetres of aluminium (~3–5 mm Al) or Perspex; higher-energy β emitters need slightly thicker aluminium.',
      'γ rays are high-frequency electromagnetic photons with zero charge and zero rest mass; they penetrate paper and thin aluminium almost unchanged and are NEVER 100% stopped by a finite thickness—instead they are exponentially attenuated by dense, high-Z materials like thick lead (several cm) or metres of concrete.',
      'To identify a mystery or mixed source reliably, you MUST first record the mean background count rate C_bg with no source present, then step sequentially through: Air (no absorber, d < 2 cm) → Paper → 5 mm Aluminium → Thick Lead.',
      'If placing paper causes NO significant drop (within Poisson fluctuations), α is absent (or the source is placed too far away, > 5 cm in air!). If count rate remains well above C_bg even behind 5 mm aluminium, γ radiation MUST be present.'
    ],
    walkthrough: [
      {
        step: 'Measure Background Count Rate First',
        instruction:
          'Remove the source (or toggle BG (B) to inspect the baseline count rate) and record C_bg. Keep Audio (M) on to hear the baseline random clicking rate.'
      },
      {
        step: 'Test Known α, β, and γ Reference Sources',
        instruction:
          'Place the GM tube close to the source (< 3 cm so α can reach the mica window) and insert Paper, Aluminium, and Lead absorbers one by one. Compare the bar chart on Lab Graph (G) for pure α, pure β, and pure γ.'
      },
      {
        step: 'Deduce a Mystery Mixed Source Systematically',
        instruction:
          'Switch to Mystery Source mode. Record C_total with No Absorber, Paper, 5 mm Aluminium, and Thick Lead, subtract C_bg from each reading, and identify whether the source emits α, β, γ, or a combination (such as α + γ or β + γ).'
      },
      {
        step: 'Explore the Source-Distance Trap for α Detection',
        instruction:
          'Move an α + γ mixed source to 8 cm from the GM tube and repeat the paper test. Observe why α disappears into air before reaching the paper—causing a careless student to misidentify α + γ as pure γ!'
      }
    ],
    examTips: [
      'CRITICAL EXPERIMENTAL CONDITION: To test for α radiation, the source MUST be placed within ~2–3 cm of the GM tube mica window; if placed 10 cm away, air absorbs the α particles before they reach the detector!',
      'NEVER write that "lead completely stops γ rays" unless qualified as "greatly reduces to near background"; because γ attenuation is exponential, lead reduces intensity strongly but technically never reaches absolute zero.',
      'Watch out for small random fluctuations: if C_no_absorber = 420 cpm and C_paper = 416 cpm with C_bg = 20 cpm, that 4 cpm difference is normal Poisson noise (√420 ≈ 20), NOT evidence of α emission!',
      'When a table shows count rate dropping from 800 → 500 with paper, 500 → 500 with 5 mm Al, and 500 → 80 with 2 cm Pb (given C_bg = 20), deduce α + γ ONLY (β is absent because aluminium caused no drop!).'
    ]
  },

  fieldDeflection: {
    title: 'Deflection of α, β & γ in E and B Fields',
    category: 'Radiation Detection & Properties',
    summary:
      'Fires α, β⁻, β⁺, and γ simultaneously through uniform electric and magnetic fields to compare charge signs, Fleming’s left-hand rule trajectories, curvature radii controlled by charge-to-mass ratio q/m, and β continuous energy dispersion.',
    equations: [
      {
        label: 'Uniform Electric Field Deflection',
        latex: 'F_E = qE, \\qquad a_\\perp = \\frac{qE}{m}, \\qquad y = \\frac{1}{2}\\frac{qE}{m}\\left(\\frac{x}{v_0}\\right)^2',
        note: 'Charged particles trace parabolic arcs in a uniform E-field: α and β⁺ curve toward the negative plate, β⁻ curves sharply toward the positive plate, and γ passes straight through.'
      },
      {
        label: 'Uniform Magnetic Field Circular Radius',
        latex: 'qvB = \\frac{mv^2}{r} \\implies r = \\frac{mv}{qB} = \\frac{p}{qB}',
        note: 'Perpendicular magnetic force does zero work (constant speed) and steers charged particles along circular arcs; smaller momentum-to-charge ratio p/q means sharper curvature.'
      },
      {
        label: 'Curvature Ratio: β⁻ vs. α',
        latex: '\\frac{r_\\alpha}{r_\\beta} = \\frac{p_\\alpha / (2e)}{p_\\beta / e} = \\frac{p_\\alpha}{2p_\\beta} \\sim 30\\text{–}100',
        note: 'Even though α carries twice the charge (+2e) of β⁻ (−e), its huge mass (~7300 m_e) gives it far larger momentum, so β⁻ bends MUCH more sharply than α!'
      }
    ],
    concepts: [
      'In a uniform electric field between parallel plates, positive particles (α = ⁴He²⁺ and positrons β⁺ = e⁺) experience force along E toward the negative plate, negative electrons (β⁻ = e⁻) accelerate opposite to E toward the positive plate, while uncharged γ photons experience zero force and continue straight.',
      'In a uniform magnetic field perpendicular to the beam, apply Fleming’s Left-Hand Rule carefully: the middle finger points along CONVENTIONAL CURRENT—which is the velocity direction for α and β⁺, but OPPOSITE to the velocity direction for negatively charged β⁻!',
      'Despite α having double the charge (+2e) and hence twice the electric force (2eE) of β⁻, its acceleration a = qE/m is thousands of times smaller because m_α ≈ 7300 m_e; likewise in a B-field, r = mv/(qB) is vastly smaller for β⁻ than for α, making β curves dramatically tighter.',
      'All α particles from a given nuclide share essentially one velocity and trace a single crisp curve, whereas β⁻ particles are emitted with a continuous spectrum of energies (sharing decay energy with antineutrinos), causing the β beam to fan out into a spread of radii.',
      'Because magnetic force F = qv × B is always perpendicular to velocity v, a magnetic field changes ONLY the direction of the particle and never its speed or kinetic energy, whereas an electric field does work and accelerates the particle.'
    ],
    walkthrough: [
      {
        step: 'Compare Parabolic Deflections in a Uniform Electric Field',
        instruction:
          'Select Electric Field mode and switch to 2D Side View (V). Observe γ travel undeflected, α bend gently toward the negative plate, and β⁻ sweep sharply toward the positive plate; then reverse plate polarity to verify symmetry.'
      },
      {
        step: 'Apply Fleming’s Left-Hand Rule in a Uniform Magnetic Field',
        instruction:
          'Switch to Magnetic Field mode (B into or out of the page). Check with your left hand that α and β⁺ deflect to one side while β⁻ deflects to the opposite side, and verify that β⁺ curves just as sharply as β⁻ in the α direction.'
      },
      {
        step: 'Inspect the β Continuous Energy Spread vs. Monoenergetic α',
        instruction:
          'Vary the field strength E or B and open Lab Graph (G) to compare deflection radius r versus particle energy. Notice how slower β electrons curl into tight loops while faster relativistic β electrons have larger radii, fanning the β beam out.'
      },
      {
        step: 'Compare Particle Energies in MeV vs. SI Units',
        instruction:
          'Press Unit Toggle (U) to switch between MeV and Joules, then verify r = p/(qB) directly against the HUD telemetry for both α and β particles.'
      }
    ],
    examTips: [
      'CLASSIC DRAWING TRAP: When sketching α, β, and γ tracks in an E or B field, ALWAYS draw β⁻ curving MUCH MORE SHARPLY than α (in the opposite direction) and γ strictly straight—drawing symmetric curves for α and β loses marks!',
      'Fleming’s Left-Hand Rule trap for β⁻: remember that a beam of β⁻ electrons moving to the RIGHT corresponds to conventional current to the LEFT!',
      'Inside a uniform B-field the path is a CIRCULAR ARC (not a parabola), and once the particle exits the field region it continues along a STRAIGHT TANGENT line—never keep curving outside the field boundary!',
      'Don’t forget positrons (β⁺): they deflect in the SAME direction as α particles, yet with the TIGHT curvature radius of a β particle because their mass is m_e, not 4 u.'
    ]
  },

  gammaInverseSquareHvl: {
    title: 'Inverse-Square Law & Gamma Attenuation (HVL)',
    category: 'Radiation Detection & Properties',
    summary:
      'Verifies the inverse-square law for a point γ source in air—including linearizing 1/√C against ruler distance to reveal hidden zero-error offset d₀—and measures exponential lead attenuation, linear attenuation coefficient μ, and half-value layer (HVL).',
    equations: [
      {
        label: 'Inverse-Square Law with Zero-Error Offset d₀',
        latex: 'I = \\frac{P}{4\\pi r^2}, \\qquad C_{\\text{net}} = \\frac{k}{(d + d_0)^2}',
        note: 'd is the scale reading between source housing and tube front; d₀ accounts for the recessed source capsule and the effective detection plane inside the GM tube.'
      },
      {
        label: 'Linearization to Find Offset d₀',
        latex: '\\frac{1}{\\sqrt{C_{\\text{net}}}} = \\frac{1}{\\sqrt{k}}\\,d + \\frac{d_0}{\\sqrt{k}}',
        note: 'Plotting 1/√C_net against d yields a straight line whose horizontal intercept is −d₀, revealing the hidden systematic distance offset.'
      },
      {
        label: 'Exponential Gamma Attenuation in Matter',
        latex: 'I(x) = I_0 e^{-\\mu x}, \\qquad \\ln I = \\ln I_0 - \\mu x',
        note: 'μ is the linear attenuation coefficient (cm⁻¹ or m⁻¹), which increases strongly with absorber density and atomic number Z (e.g. lead > steel > concrete).'
      },
      {
        label: 'Half-Value Layer (Half-Value Thickness, HVL)',
        latex: 'x_{1/2} = \\text{HVL} = \\frac{\\ln 2}{\\mu} \\approx \\frac{0.693}{\\mu}, \\qquad \\frac{I}{I_0} = \\left(\\frac{1}{2}\\right)^{x / x_{1/2}}',
        note: 'Every additional thickness equal to 1 HVL halves the transmitted narrow-beam γ intensity, exactly analogous to radioactive half-life in time.'
      }
    ],
    concepts: [
      'A point γ emitter radiates photons isotropically into full 4π steradians; at distance r, the same number of photons spreads across a spherical surface of area 4πr², so intensity and net count rate drop as 1/r² (doubling distance cuts intensity to 1/4, tripling cuts it to 1/9).',
      'In a real laboratory rail, the measured ruler reading d between the front of the source holder and the front of the GM tube is ALWAYS shorter than the true source-to-sensitive-volume distance r = d + d₀; plotting 1/√C_net vs d exposes d₀ as a negative x-intercept.',
      'The inverse-square law applies cleanly to γ rays in air because γ absorption over ~1 m of air is negligible; it FAILS for α particles (abrupt ~4 cm range) and deviates for β particles (strong air scattering and absorption).',
      'When γ photons pass through a dense absorber like lead of thickness x, each millimetre removes a constant FRACTION of remaining photons (via photoelectric effect, Compton scattering, and pair production), producing exponential decay I = I₀ e^(−μx) with a constant half-value thickness x₁/₂ = ln 2 / μ.',
      'If a γ beam contains multiple photon energies (polychromatic beam), the softer (lower-energy) photons are preferentially absorbed first (“beam hardening”), causing the apparent HVL to increase slightly with depth.'
    ],
    walkthrough: [
      {
        step: 'Drag the GM Tube Along the Rail & Subtract Background',
        instruction:
          'In Inverse-Square mode, make sure BG (B) is on, record C_bg, and drag the GM tube across multiple distances d on the rail. Open Lab Graph (G) to compare the curved C_net vs d plot with the straight-line 1/√C_net vs d fit.'
      },
      {
        step: 'Read the Hidden Systematic Offset d₀',
        instruction:
          'Inspect the horizontal intercept of the 1/√C_net vs d straight line on Lab Graph (G). Notice how omitting d₀ makes C_net · d² appear non-constant at short distances, while C_net · (d + d₀)² remains strictly constant!'
      },
      {
        step: 'Stack Lead Plates to Measure HVL and μ',
        instruction:
          'Switch to Gamma Attenuation (HVL) mode and progressively add lead absorbers of known thickness x. Check on Lab Graph (G) that I(x) halves every HVL and that ln(C_net) vs x forms a straight line of gradient −μ.'
      },
      {
        step: 'See How Ignoring Background Corrupts the Log Fit',
        instruction:
          'Compare the ln(C) vs x curve with background subtracted versus unsubtracted (using BG Toggle B): unsubtracted background creates a flat tail at large lead thickness, bending the semi-log graph upward.'
      }
    ],
    examTips: [
      'ALWAYS check whether C_bg has been subtracted BEFORE applying C₁ r₁² = C₂ r₂² or I = I₀(½)^(x/HVL)! For example, if C_total = 100 cpm at 1 m with C_bg = 20 cpm, C_net = 80 cpm → at 2 m, C_net = 20 cpm → C_total = 40 cpm (NOT 25 cpm!).',
      'Know the classic A-Level / HKDSE systematic error question: Why does a graph of 1/√C_net against ruler distance d NOT pass through the origin? Because the radioactive source is recessed inside its casing and the GM tube’s effective detecting plane lies behind its mica window (true distance = d + d₀).',
      'To test inverse-square law cleanly, use a PURE γ emitter (or place an aluminium absorber in front of a β + γ source) so that air absorption of β rays does not ruin the 1/r² relationship.',
      'Quick mental check for HVL problems: 3 HVLs reduce intensity to (½)³ = 1/8 = 12.5%; 10 HVLs reduce it by 2¹⁰ = 1024 ≈ a factor of 1000.'
    ]
  },

  // ─── Group 2: Atomic Structure & Decay Laws ──────────────────────────

  rutherfordScattering: {
    title: "Rutherford's Alpha-Particle Scattering",
    category: 'Atomic Structure & Decay Laws',
    summary:
      'Recreates the Geiger–Marsden gold-foil experiment inside an evacuated chamber with a rotatable ZnS scintillation microscope, deducing the tiny, massive, positively charged nucleus and estimating nuclear size from distance of closest approach.',
    equations: [
      {
        label: 'Distance of Closest Approach (Head-On Collision)',
        latex: 'E_{k,\\alpha} = \\frac{1}{4\\pi\\varepsilon_0}\\frac{(2e)(Ze)}{r_{\\min}} \\implies r_{\\min} = \\frac{2Ze^2}{4\\pi\\varepsilon_0 E_{k,\\alpha}}',
        note: 'At the turning point of a head-on (180°) collision, all initial α kinetic energy converts into electrostatic potential energy; r_min gives an UPPER BOUND on the nuclear radius.'
      },
      {
        label: 'Coulomb Repulsive Force',
        latex: 'F = \\frac{1}{4\\pi\\varepsilon_0}\\frac{q_\\alpha Q_{\\text{nuc}}}{r^2} = \\frac{2Ze^2}{4\\pi\\varepsilon_0 r^2}',
        note: 'The inverse-square electrostatic repulsion deflects α particles along hyperbolic trajectories around the stationary heavy gold nucleus.'
      },
      {
        label: 'Rutherford Differential Scattering Law',
        latex: 'N(\\theta) \\propto \\frac{Z^2}{E_{k,\\alpha}^2 \\sin^4(\\theta / 2)}',
        note: 'Scattering rate drops dramatically with angle θ, scales as Z² of the target nucleus, and decreases as 1/E_k² for faster α particles.'
      },
      {
        label: 'Empirical Nuclear Radius Scaling',
        latex: 'R = R_0 A^{1/3}, \\qquad R_0 \\approx 1.2\\text{ fm} = 1.2 \\times 10^{-15}\\text{ m}',
        note: 'Since nuclear volume (4/3)πR³ is proportional to nucleon number A, all nuclei share a nearly constant nuclear density (~2.3 × 10¹⁷ kg m⁻³).'
      }
    ],
    concepts: [
      'Before 1909, Thomson’s “plum-pudding” model pictured positive charge smeared thinly across the entire ~10⁻¹⁰ m atom; such a diffuse electric field could never deflect a fast, heavy α particle by more than a fraction of a degree.',
      'Geiger and Marsden observed three landmark facts: (1) >99.9% of α particles passed straight through with negligible deflection → the atom is mostly empty space; (2) a small fraction deflected through moderate angles → positive charge is concentrated; (3) ~1 in 8000 bounced back (>90°) → the positive charge and almost all the mass reside in a tiny, dense nucleus (~10⁻¹⁵ m across, 10⁻⁵ of atomic diameter).',
      'The chamber MUST be evacuated so air molecules do not absorb or scatter the α beam before it strikes the gold foil; likewise, the gold foil must be ultra-thin (~10⁻⁶ m, a few thousand atoms thick) so each α particle undergoes at most ONE single nuclear scattering event.',
      'Atomic electrons (~7300 times lighter than an α particle) exert negligible deflection on incoming α particles—like a bowling ball ploughing through ping-pong balls.',
      'Head-on α scattering yields an UPPER LIMIT r_min (~30 fm for 5 MeV α on Au) for the nuclear radius because the α particle turns around before touching the nucleus; if α energy is raised high enough to penetrate inside the strong-force range, deviations from Rutherford’s sin⁻⁴(θ/2) formula reveal the true nuclear radius.'
    ],
    walkthrough: [
      {
        step: 'Sweep the ZnS Microscope Angle from 0° to 170°',
        instruction:
          'Rotate the zinc sulphide (ZnS) scintillation microscope around the evacuated chamber while listening to scintillation audio (M). Watch the flash rate plummet by orders of magnitude as θ increases, and inspect the angular distribution on Lab Graph (G).'
      },
      {
        step: 'Zoom into Hyperbolic Trajectories & Impact Parameter',
        instruction:
          'Switch to 2D Top-Down schematic view (V) to observe α particles at varying impact parameters b: large b trajectories pass virtually straight through, whereas near-zero b trajectories reverse sharply near the gold nucleus.'
      },
      {
        step: 'Vary α Kinetic Energy and Target Atomic Number Z',
        instruction:
          'Increase α kinetic energy E_k and watch large-angle scattering shrink while r_min decreases (faster α particles penetrate closer to the nucleus). Then replace Gold (Z = 79) with Aluminium (Z = 13) to verify weaker Coulomb deflection.'
      },
      {
        step: 'Check Energy Conversion in MeV vs. Joules',
        instruction:
          'Press Unit Toggle (U) to view E_k in Joules (SI) and verify r_min = 2Ze² / (4πε₀ E_k) directly against the live HUD readout.'
      }
    ],
    examTips: [
      'Always pair EACH observation cleanly with its EXACT deduction in structured exam questions: (1) Most pass straight through → atom is mostly empty space; (2) Few deflect through >90° → positive charge AND almost all atomic mass are concentrated in a tiny dense nucleus.',
      'Why use GOLD foil? Gold is extremely malleable (can be hammered into ultra-thin sheets a few atoms thick to prevent multiple scattering) and has a high atomic number (Z = 79, heavy nucleus that barely recoils).',
      'Why evacuate the chamber? Because α particles have a short range (~4 cm) in air and would be absorbed or scattered by air molecules before reaching the foil or ZnS screen.',
      'Remember r_min gives an UPPER BOUND on nuclear radius (assuming the gold nucleus stays stationary and no strong nuclear force acts yet). Don’t forget to convert E_k from MeV to Joules (× 1.60 × 10⁻¹³ J) before plugging into Coulomb’s formula!'
    ]
  },

  nuclideStabilityChart: {
    title: 'Nuclear Stability, Isotopes & N–Z Chart',
    category: 'Atomic Structure & Decay Laws',
    summary:
      'Constructs atomic nuclei proton by proton and neutron by neutron on a 3D N–Z Segrè stability chart, revealing why the strong nuclear force requires N > Z in heavy nuclei and how unstable nuclides decay via α, β⁻, β⁺, or γ transitions toward the belt of stability.',
    equations: [
      {
        label: 'Alpha Decay Nuclear Equation',
        latex: '{}^{A}_{Z}\\text{X} \\longrightarrow {}^{A-4}_{Z-2}\\text{Y} + {}^{4}_{2}\\text{He} \\quad (\\Delta N = -2,\\; \\Delta Z = -2)',
        note: 'Dominant for very heavy nuclei (Z > 82): moves 2 steps down and 2 steps left on the N–Z chart while conserving nucleon number A and charge Z.'
      },
      {
        label: 'Beta-Minus (β⁻) Decay Equation',
        latex: '{}^{A}_{Z}\\text{X} \\longrightarrow {}^{A}_{Z+1}\\text{Y} + {}^{0}_{-1}e + \\bar{\\nu}_e \\quad (n \\to p + e^- + \\bar{\\nu}_e)',
        note: 'Occurs in neutron-rich nuclei ABOVE the stability belt: a neutron converts into a proton, decreasing N by 1 and increasing Z by 1 (moving down-right at constant A).'
      },
      {
        label: 'Beta-Plus (β⁺) Decay Equation',
        latex: '{}^{A}_{Z}\\text{X} \\longrightarrow {}^{A}_{Z-1}\\text{Y} + {}^{0}_{+1}e + \\nu_e \\quad (p \\to n + e^+ + \\nu_e)',
        note: 'Occurs in proton-rich nuclei BELOW the stability belt: a proton converts into a neutron, emitting a positron and electron neutrino (moving up-left at constant A).'
      },
      {
        label: 'Gamma (γ) De-excitation',
        latex: '{}^{A}_{Z}\\text{X}^* \\longrightarrow {}^{A}_{Z}\\text{X} + \\gamma \\quad (\\Delta A = 0,\\; \\Delta Z = 0)',
        note: 'An excited daughter nucleus drops to a lower nuclear energy state by emitting a high-energy γ photon; neither Z nor N changes.'
      }
    ],
    concepts: [
      'A nuclide ^{A}_{Z}X is uniquely specified by its proton number (atomic number) Z and nucleon number (mass number) A = Z + N; ISOTOPES share the same Z (identical chemical properties) but differ in neutron number N and nuclear stability.',
      'Inside a nucleus, two opposing forces compete: long-range electrostatic (Coulomb) repulsion acts between ALL pairs of protons, whereas the short-range STRONG NUCLEAR FORCE (~1–3 fm) attracts every nucleon (p–p, p–n, n–n) ONLY to its immediate neighbours.',
      'For light stable nuclei (Z ≤ 20), N ≈ Z provides optimal stability; for heavier nuclei (Z > 20), growing long-range proton–proton repulsion demands extra “nuclear glue” neutrons (N/Z rising up to ~1.5 for ²⁰⁸Pb) to keep the nucleus bound.',
      'Above Z = 82 (lead) / Z = 83 (bismuth), the nucleus becomes wider than the short range of the strong force, so NO completely stable nuclides exist—all heavy nuclei decay (typically starting with α emission).',
      'Neutrinos (ν_e) and antineutrinos (ν̄_e) have zero charge and virtually zero mass, yet they are essential to conserve energy, linear momentum, angular momentum (spin), and lepton number—and explain why β particles emerge with a CONTINUOUS energy spectrum.'
    ],
    walkthrough: [
      {
        step: 'Explore the Belt of Stability vs. the N = Z Line',
        instruction:
          'Orbit the 3D N–Z chart (or view it in 2D via V) and compare the stable nuclide valley against the dashed N = Z diagonal. Note how the belt bends progressively upward toward higher N/Z above Z ≈ 20.'
      },
      {
        step: 'Build Neutron-Rich vs. Proton-Rich Isotopes',
        instruction:
          'Add extra neutrons to a stable carbon-12 core to form ¹⁴C (above the stability belt) and trigger β⁻ decay into ¹⁴N. Next, remove neutrons to create proton-rich ¹¹C (below the belt) and watch β⁺ decay convert a proton into a neutron.'
      },
      {
        step: 'Trigger Heavy-Nucleus α Decay and γ De-excitation',
        instruction:
          'Select a heavy unstable nuclide with Z > 82 (such as ²²⁶Ra or ²³⁸U) and trigger α emission, tracking the (−2, −2) jump on Lab Graph (G). Observe how an excited daughter nucleus subsequently releases a γ photon with no change in Z or A.'
      },
      {
        step: 'Check Conservation Laws Across Every Decay Mode',
        instruction:
          'Inspect the live balanced nuclear equation in the HUD for α, β⁻, β⁺, and γ transitions, verifying that total nucleon number A and total charge Z balance strictly on both sides.'
      }
    ],
    examTips: [
      'Always double-check BOTH superscripts (nucleon number A) and subscripts (proton/charge number Z) when balancing nuclear equations; remember that an electron β⁻ has A = 0, Z = −1 and a positron β⁺ has A = 0, Z = +1.',
      'When asked WHY heavy stable nuclei have more neutrons than protons (N > Z), explicitly contrast the SHORT RANGE of the attractive strong nuclear force with the LONG RANGE of electrostatic Coulomb repulsion between all protons.',
      'Remember the movement vectors on an N (vertical) vs Z (horizontal) chart: α moves (−2, −2) down-left; β⁻ moves (−1, +1) down-right; β⁺ moves (+1, −1) up-left; γ stays at (0, 0).',
      'Do NOT say “electrons exist inside the nucleus before β⁻ decay”—the electron and antineutrino are CREATED at the instant a neutron transforms into a proton via the weak nuclear interaction.'
    ]
  },

  diceDecayAnalogue: {
    title: 'Dice & Coin Decay Analogue',
    category: 'Atomic Structure & Decay Laws',
    summary:
      'Models spontaneous, random radioactive decay by rolling up to 400 3D dice or coins across discrete throws, linking single-die decay probability p to discrete half-life and demonstrating why small samples fluctuate wildly while large samples obey smooth exponential decay.',
    equations: [
      {
        label: 'Discrete Survival Law per Throw',
        latex: 'N_n = N_0 (1 - p)^n',
        note: 'If each die has decay probability p per roll (e.g. p = 1/6 for a 6-sided die, p = 1/2 for a coin), the fraction surviving after n throws is (1 − p)ⁿ.'
      },
      {
        label: 'Discrete-to-Continuous Decay Constant',
        latex: 'N_n = N_0 e^{-\\lambda n} \\implies \\lambda = -\\ln(1 - p) \\approx p \\quad (\\text{for } p \\ll 1)',
        note: 'For small p (like a 20-sided die), λ ≈ p; for a 6-sided die (p = 1/6 ≈ 0.167), exact λ = −ln(5/6) ≈ 0.1823 per throw.'
      },
      {
        label: 'Theoretical Half-Life in Throws',
        latex: 'n_{1/2} = \\frac{\\ln 2}{-\\ln(1 - p)} = \\frac{\\ln 2}{\\lambda}',
        note: 'A fair coin (p = 1/2) has n₁/₂ = 1.00 throw; a 6-sided die (p = 1/6) has n₁/₂ = ln 2 / ln(6/5) ≈ 3.80 throws.'
      },
      {
        label: 'Expected Decays & Relative Fluctuation',
        latex: '\\Delta N = -p N, \\qquad \\frac{\\sigma_{\\Delta N}}{\\Delta N} \\approx \\frac{1}{\\sqrt{p N}}',
        note: 'Smaller remaining populations N exhibit much larger percentage random scatter around the smooth exponential curve.'
      }
    ],
    concepts: [
      'Radioactive decay is both RANDOM (it is impossible to predict WHICH individual nucleus will decay next, or exactly WHEN it will decay) and SPONTANEOUS (decay probability per unit time λ is completely unaffected by external temperature, pressure, magnetic fields, or chemical bonding).',
      'Throwing a tray of dice captures this physics cleanly: each die represents one undecayed parent nucleus, each roll represents one fixed time interval Δt, and removing dice that land on a designated face (e.g. “6”) represents irreversible decay with constant probability p.',
      'Even though every single die’s outcome is completely unpredictable, the Law of Large Numbers guarantees that a large ensemble (N₀ = 400) closely hugs the smooth exponential curve N(n) = N₀(1 − p)ⁿ.',
      'When N₀ is small (e.g. 20 dice) or late in a run when few dice remain, random statistical fluctuations become prominent—sometimes zero dice decay on one throw, then several decay at once on the next.',
      'Switching from coins (p = 1/2, n₁/₂ = 1 throw) to 6-sided dice (p = 1/6, n₁/₂ ≈ 3.8 throws) or higher-sided dice mirrors isotopes with smaller decay constants λ and correspondingly longer half-lives.'
    ],
    walkthrough: [
      {
        step: 'Compare Small Sample vs. Large Sample Fluctuations',
        instruction:
          'Start with a small sample (e.g. N₀ = 30 dice), roll repeatedly, and inspect the jagged experimental points against the smooth theoretical curve on Lab Graph (G). Then reset with N₀ = 400 dice and verify how closely the curve hugs theory.'
      },
      {
        step: 'Verify Half-Life Independence of Initial Sample Size',
        instruction:
          'Use Lab Graph (G) to read the throw number needed for remaining 6-sided dice to drop from 400 → 200, from 200 → 100, and from 100 → 50. Confirm every halving takes approximately 3.8 throws regardless of starting N.'
      },
      {
        step: 'Change Decay Probability p (Coins vs. Dice)',
        instruction:
          'Switch between 2-sided coins (p = 1/2), 6-sided dice (p = 1/6), and multi-sided dice, observing that larger decay probability p yields a steeper exponential curve and shorter half-life n₁/₂.'
      },
      {
        step: 'Confirm Linearity on a Semi-Log Plot',
        instruction:
          'Switch Lab Graph (G) to ln(N) versus throw number n and observe how the data falls along a straight line of slope −λ = ln(1 − p), confirming exponential decay.'
      }
    ],
    examTips: [
      'Know the exact exam distinction between RANDOM and SPONTANEOUS: RANDOM means you cannot predict which nucleus decays next or when; SPONTANEOUS means decay cannot be triggered or altered by external physical/chemical conditions (heat, pressure, catalysts).',
      'Watch out for the common 6-sided die half-life mistake: using the small-p approximation t₁/₂ ≈ 0.693 / (1/6) = 4.16 throws is slightly too high because p = 1/6 is finite; the exact discrete half-life is ln(2) / ln(6/5) = 3.80 throws!',
      'Why does the real experimental dice curve deviate MORE near the end of the experiment? Because as N gets small, the fractional random fluctuation (~1/√N) becomes much larger.',
      'When asked to suggest ONE improvement to make the dice analogue match smooth exponential decay more accurately, answer: use a MUCH LARGER initial number of dice N₀ (or pool/average results from multiple trials).'
    ]
  },

  protactiniumHalfLife: {
    title: 'Protactinium-234m Generator & Half-Life',
    category: 'Atomic Structure & Decay Laws',
    summary:
      'Simulates the classic school-lab sealed protactinium-234m (²³⁴ᵐPa) generator bottle, extracting short-lived ²³⁴ᵐPa (t½ ≈ 70 s) into an upper organic solvent layer and measuring λ and t½ via both direct decay curves and ln(C − C_bg) linear regression.',
    equations: [
      {
        label: 'Net Count Rate Exponential Law',
        latex: 'C_{\\text{net}}(t) = C(t) - C_{\\text{bg}} = C_0 e^{-\\lambda t}',
        note: 'Count rate detected above the upper solvent layer decays exponentially as the extracted ²³⁴ᵐPa undergoes β⁻ decay to ²³⁴U.'
      },
      {
        label: 'Semi-Log Linearization',
        latex: '\\ln(C - C_{\\text{bg}}) = \\ln C_0 - \\lambda t',
        note: 'Plotting ln(C − C_bg) versus time t gives a straight line of slope m = −λ and vertical intercept ln C₀.'
      },
      {
        label: 'Half-Life from Decay Constant',
        latex: 't_{1/2} = \\frac{\\ln 2}{\\lambda} \\approx \\frac{0.693}{\\lambda} \\approx 70\\text{ s}\\;(\\text{for } {}^{234\\text{m}}\\text{Pa})',
        note: 'Accepted physical half-life of ²³⁴ᵐPa is 1.17 min (70.2 s), short enough to measure multiple half-lives within a single 5-minute lab session.'
      },
      {
        label: 'Parent–Daughter Nuclear Chain in the Bottle',
        latex: '{}^{238}_{92}\\text{U} \\xrightarrow{\\alpha} {}^{234}_{90}\\text{Th} \\xrightarrow{\\beta^-} {}^{234\\text{m}}_{91}\\text{Pa} \\xrightarrow{\\beta^-,\\; 70\\text{ s}} {}^{234}_{92}\\text{U}',
        note: 'Shaking dissolves ²³⁴ᵐPa preferentially into the upper organic solvent while ²³⁸U and ²³⁴Th stay in the denser lower aqueous acid layer.'
      }
    ],
    concepts: [
      'A protactinium generator is a sealed plastic bottle containing two immiscible liquids: a lower aqueous layer of acidified uranyl nitrate (²³⁸U in secular equilibrium with ²³⁴Th and ²³⁴ᵐPa) and a lighter upper organic solvent layer (amyl acetate or MIBK).',
      'Shaking the bottle vigorously extracts ONLY the protactinium-234m chemically into the upper organic phase; as soon as the layers separate (within ~5 s), the GM tube positioned beside the upper layer detects β⁻ particles emitted solely by the isolated ²³⁴ᵐPa (the plastic bottle wall blocks α particles and shields the lower layer).',
      'Wait 10–15 minutes after an experiment and shake the bottle again—the upper layer becomes radioactive all over again! This happens because long-lived ²³⁴Th (t½ = 24.1 days) in the lower layer continuously regenerates fresh ²³⁴ᵐPa until secular equilibrium is restored.',
      'To determine t½ reliably, you MUST first record C_bg away from the bottle (or from the settled unshaken bottle), then count over successive short bins (e.g. 10 s intervals) and plot ln(C − C_bg) versus midpoint time t.',
      'If you forget to subtract C_bg, the count rate levels off at C_bg instead of zero—making the apparent halving time get longer and longer and bending the ln(C) vs t graph concave-upward!'
    ],
    walkthrough: [
      {
        step: 'Record the Unshaken Background Baseline',
        instruction:
          'Before shaking the generator, verify BG (B) is active and observe the steady low background count rate C_bg on the GM scaler (turn Audio (M) on to hear the clicks).'
      },
      {
        step: 'Shake the Bottle to Extract ²³⁴ᵐPa into the Upper Layer',
        instruction:
          'Click Shake Generator and watch the two liquid layers mix and quickly separate, sending the count rate beside the upper organic layer soaring. Open Lab Graph (G) to track C_net(t) in real time.'
      },
      {
        step: 'Measure λ and t½ from the ln(C − C_bg) Regression Line',
        instruction:
          'Allow 3–4 half-lives (~4 minutes of sim time, speeding up animation speed if desired) and inspect the ln(C − C_bg) vs t straight-line fit on Lab Graph (G). Confirm that t½ = ln 2 / |slope| matches ~70 s.'
      },
      {
        step: 'Witness the Unsubtracted-Background Pitfall',
        instruction:
          'Compare the fitted half-life with background subtracted versus unsubtracted (toggle BG (B) or compare raw vs corrected curves on Lab Graph (G)) to see directly how omitting C_bg inflates the measured half-life.'
      }
    ],
    examTips: [
      'THE #1 HALF-LIFE EXAM TRAP: Forgetting to subtract background radiation C_bg makes the measured count rate level off above zero, which ARTIFICIALLY INFLATES the calculated half-life and makes a ln(C) vs t graph curve UPWARD instead of forming a straight line!',
      'Why does the ²³⁴ᵐPa generator still work years after purchase despite its 70-second half-life? Because ²³⁸U (t½ = 4.5 × 10⁹ years) and ²³⁴Th (t½ = 24.1 days) remain in the lower layer and continuously replenish ²³⁴ᵐPa.',
      'When using discrete counting bins (e.g. 10 s count intervals), plot each average count rate at the MIDPOINT of the time interval (5 s, 15 s, 25 s…)—not the start or end—to avoid a systematic shift in intercept.',
      'Why must the counting interval Δt (e.g. 10 s) be much shorter than the half-life (~70 s), yet not too short (e.g. 1 s)? Too long means activity changes noticeably within one bin; too short gives tiny counts with huge relative Poisson error (1/√N).'
    ]
  },

  exponentialDecayActivity: {
    title: 'Exponential Decay & Activity (A = λN)',
    category: 'Atomic Structure & Decay Laws',
    summary:
      'Links microscopic random decay in a 3D nuclear lattice to the macroscopic differential law dN/dt = −λN, activity A = λN (in Becquerels), decay constant λ, half-life t½, and mean lifetime τ across isotopes spanning seconds to millennia.',
    equations: [
      {
        label: 'Activity & Fundamental Decay Law',
        latex: 'A = -\\frac{dN}{dt} = \\lambda N \\quad (1\\text{ Bq} = 1\\text{ decay s}^{-1})',
        note: 'Activity A is the number of nuclear disintegrations per second; λ is the probability of decay of a single nucleus per unit time (s⁻¹).'
      },
      {
        label: 'Exponential Decay Equations',
        latex: 'N(t) = N_0 e^{-\\lambda t}, \\qquad A(t) = A_0 e^{-\\lambda t}, \\qquad m(t) = m_0 e^{-\\lambda t}',
        note: 'Number of undecayed parent nuclei N, activity A, remaining parent mass m, and net count rate C_net all decay with the exact same exponential factor.'
      },
      {
        label: 'Half-Life, Decay Constant & Mean Lifetime',
        latex: 't_{1/2} = \\frac{\\ln 2}{\\lambda}, \\qquad \\tau = \\frac{1}{\\lambda} = \\frac{t_{1/2}}{\\ln 2} \\approx 1.443\\,t_{1/2}',
        note: 'After one mean lifetime τ, remaining nuclei fall to 1/e ≈ 36.8%; after n half-lives, the remaining fraction is (1/2)ⁿ.'
      },
      {
        label: 'Number of Nuclei from Sample Mass',
        latex: 'N = \\frac{m}{M} N_A \\quad (N_A = 6.022 \\times 10^{23}\\text{ mol}^{-1})',
        note: 'Connects macroscopic mass m (g) and molar mass M (g mol⁻¹) directly to microscopic nucleus count N so you can calculate activity A = λN.'
      }
    ],
    concepts: [
      'The decay constant λ is the fraction of remaining nuclei that decay per unit time (probability per second per nucleus); a large λ means unstable nuclei that decay rapidly (short half-life), while a tiny λ means nearly stable nuclei (long half-life).',
      'Because activity A = λN is directly proportional to the number of undecayed parent nuclei N, a huge mass of a very long-lived isotope (like ²³⁸U) can have a LOWER activity than a microscopic trace of a short-lived isotope (like ²¹⁰Po or ⁹⁹ᵐTc).',
      'Half-life t½ is the average time for HALF the undecayed parent nuclei—and equivalently half the activity—to decay; it is a fixed nuclear constant completely independent of initial sample size N₀, temperature, pressure, or chemical compound.',
      'As parent nuclei decay into stable daughter nuclei, total nucleons in the crystal stay constant: N_parent(t) + N_daughter(t) = N₀, so N_daughter(t) = N₀(1 − e^(−λt)) rises asymptotically toward N₀.',
      'Notice the crucial difference between ACTIVITY A (total disintegrations per second inside the source, in Bq) and MEASURED COUNT RATE C (counts per second recorded by a detector, in s⁻¹ or cpm): usually C ≪ A because the detector intercepts only a small solid angle and has efficiency < 100%.'
    ],
    walkthrough: [
      {
        step: 'Watch Parent-to-Daughter Lattice Decay in Real Time',
        instruction:
          'Observe the 3D crystal lattice as glowing parent nuclei stochastically flip into stable daughter nuclei while Audio (M) plays clicks proportional to instantaneous activity A(t). Verify on Lab Graph (G) that N_parent + N_daughter stays strictly constant.'
      },
      {
        step: 'Compare Isotopes with Short vs. Long Half-Lives',
        instruction:
          'Adjust the half-life t½ (or pick different preset isotopes) while keeping N₀ fixed. Observe immediately that halving t½ DOUBLES the decay constant λ and DOUBLES the initial activity A₀ = λN₀.'
      },
      {
        step: 'Verify Equal Halving Intervals on Both Linear & Semi-Log Graphs',
        instruction:
          'Open Lab Graph (G) and check that the time for A(t) to drop from A₀ → ½A₀ equals the time from ½A₀ → ¼A₀ and ¼A₀ → ⅛A₀. Switch to the ln(A) vs t graph to confirm a straight line of gradient −λ.'
      },
      {
        step: 'Inspect Realistic Detector Noise with BG Toggle',
        instruction:
          'Toggle BG (B) on and off to contrast idealized smooth theoretical activity A(t) against real count-rate measurements overlaid with background radiation and Poisson counting scatter.'
      }
    ],
    examTips: [
      'UNIT CONVERSION ALERT: To obtain activity A in Becquerels (Bq = s⁻¹) from A = λN, you MUST convert t½ into SECONDS before computing λ = ln 2 / t½! Leaving t½ in minutes, hours, or years is one of the most frequent calculation errors.',
      'Never confuse “remaining fraction” with “decayed fraction”: after 3 half-lives, (½)³ = 1/8 of the parent REMAINS, meaning 7/8 = 87.5% HAS DECAYED!',
      'Total mass of a solid radioactive sample does NOT drop by half after one half-life! The decayed parent atoms turn into daughter atoms of nearly identical mass—only the mass of the PARENT isotope halves.',
      'When solving for non-integer half-lives (e.g. time for activity to drop to 30% of A₀), take natural logs directly: t = (t₁/₂ / ln 2) · ln(A₀ / A) rather than guessing between integer powers of 2.'
    ]
  },

  decaySeriesChain: {
    title: 'Radioactive Decay Series & Equilibrium',
    category: 'Atomic Structure & Decay Laws',
    summary:
      'Traces natural radioactive decay chains (such as ²³⁸U → ²⁰⁶Pb and ²³²Th → ²⁰⁸Pb) step-by-step down a 3D A–Z staircase, calculates total α and β⁻ emissions using nucleon/charge conservation, and models parent–daughter transient and secular equilibrium.',
    equations: [
      {
        label: 'Counting α Decays from Nucleon Change ΔA',
        latex: 'n_\\alpha = \\frac{A_{\\text{parent}} - A_{\\text{end}}}{4}',
        note: 'Only α decay changes nucleon number A (by −4 each); β⁻ and γ decays leave A unchanged, so ΔA uniquely fixes n_α.'
      },
      {
        label: 'Counting β⁻ Decays from Proton Change ΔZ',
        latex: 'Z_{\\text{end}} = Z_{\\text{parent}} - 2n_\\alpha + n_{\\beta^-} \\implies n_{\\beta^-} = 2n_\\alpha - (Z_{\\text{parent}} - Z_{\\text{end}})',
        note: 'Each α lowers Z by 2 while each β⁻ raises Z by 1; once n_α is found from ΔA, this equation gives n_β⁻ immediately.'
      },
      {
        label: 'Bateman Daughter Population Equation',
        latex: 'N_2(t) = \\frac{\\lambda_1}{\\lambda_2 - \\lambda_1} N_{1,0}\\left(e^{-\\lambda_1 t} - e^{-\\lambda_2 t}\\right)',
        note: 'Describes a daughter nuclide growing from an initially pure parent (N₂(0) = 0), rising to a peak before decaying.'
      },
      {
        label: 'Secular Equilibrium Condition (λ₁ ≪ λ₂)',
        latex: 'A_1 = A_2 \\implies \\lambda_1 N_1 = \\lambda_2 N_2 \\implies \\frac{N_2}{N_1} = \\frac{\\lambda_1}{\\lambda_2} = \\frac{t_{1/2,2}}{t_{1/2,1}}',
        note: 'When the parent is much longer-lived than the daughter (t₁/₂,₁ ≫ t₁/₂,₂), the daughter’s activity settles equal to the parent’s activity after ~7 daughter half-lives.'
      }
    ],
    concepts: [
      'Heavy naturally occurring radioactive isotopes like ²³⁸U (4n + 2 series), ²³⁵U (4n + 3 series), and ²³²Th (4n series) cannot reach stability in a single hop; instead they cascade through 10–14 successive α and β⁻ decays until terminating at a stable isotope of lead (²⁰⁶Pb, ²⁰⁷Pb, or ²⁰⁸Pb).',
      'Notice the zig-zag staircase geometry on an A vs Z (or N vs Z) diagram: α decays drop steeply down-left (ΔA = −4, ΔZ = −2), pushing the nucleus into the neutron-rich zone above the stability belt, so β⁻ decays step horizontally right (ΔA = 0, ΔZ = +1) back into the valley of stability.',
      'Even when a chain includes branching points (where a nuclide can undergo either α then β⁻, or β⁻ then α), the TOTAL number of α and β⁻ particles emitted between the start and end nuclides is path-independent and fixed strictly by ΔA and ΔZ.',
      'In a multi-step chain where a long-lived parent feeds a much shorter-lived daughter (t₁/₂,₁ ≫ t₁/₂,₂), the daughter builds up until its decay rate matches its production rate (λ₂N₂ = λ₁N₁)—this state is SECULAR EQUILIBRIUM, where every member of the chain shares the exact same activity A₁.',
      'If the daughter has a LONGER half-life than the parent (t₁/₂,₂ > t₁/₂,₁), no equilibrium occurs: the parent swiftly converts into daughter nuclei, which then decay independently at their own slower rate.'
    ],
    walkthrough: [
      {
        step: 'Step Along the ²³⁸U → ²⁰⁶Pb 3D Staircase',
        instruction:
          'Select the Uranium-238 series and animate the cascade down the 3D A–Z staircase (use 2D view V for a clear chart). Count the 8 α drops (ΔA = −4 each, total ΔA = 32) and 6 β⁻ steps (ΔZ = −16 + 6 = −10, from Z = 92 to Z = 82).'
      },
      {
        step: 'Compare Against the ²³²Th → ²⁰⁸Pb Series',
        instruction:
          'Switch to the Thorium-232 series and verify using ΔA = 24 → 6 α decays and ΔZ = 90 − 82 = 8 → n_β⁻ = 2(6) − 8 = 4 β⁻ decays.'
      },
      {
        step: 'Observe Secular Equilibrium on the Lab Graph',
        instruction:
          'Open Lab Graph (G) in Parent–Daughter Equilibrium mode with t₁/₂(parent) ≫ t₁/₂(daughter). Watch daughter activity A₂(t) climb from zero and lock asymptotically onto parent activity A₁(t), verifying A₁ = A₂.'
      },
      {
        step: 'Contrast Transient Equilibrium & No-Equilibrium Regimes',
        instruction:
          'Adjust the daughter-to-parent half-life ratio until t₁/₂(daughter) > t₁/₂(parent) and watch A₂(t) peak and eventually exceed A₁(t) rather than settling into secular equilibrium.'
      }
    ],
    examTips: [
      'FAST EXAM METHOD for counting α and β⁻ in ANY decay chain: ALWAYS find n_α FIRST from ΔA / 4 (since β⁻ does not change A!), then plug n_α into ΔZ = 2n_α − n_β⁻ to get n_β⁻. Never guess by trial and error!',
      'Remember that in SECULAR EQUILIBRIUM, it is the ACTIVITIES (λ₁N₁ = λ₂N₂) that become equal—NOT the numbers of atoms N₁ and N₂! The shorter-lived daughter is present in far smaller quantity (N₂/N₁ = t₁/₂,₂ / t₁/₂,₁).',
      'Why do natural uranium ores contain detectable radium-226 (t½ = 1600 y) and radon-222 (t½ = 3.8 days) even though Earth is 4.5 billion years old? Because both are continually regenerated in secular equilibrium by ²³⁸U (t½ = 4.5 × 10⁹ y)!',
      'Watch for γ decays in a chain question: γ emission changes neither A nor Z, so you cannot deduce the number of γ photons from ΔA and ΔZ alone.'
    ]
  },

  // ─── Group 3: Nuclear Energy, Fission & Fusion ───────────────────────

  massDefectBindingEnergy: {
    title: 'Mass Defect, Binding Energy & E = Δmc²',
    category: 'Nuclear Energy, Fission & Fusion',
    summary:
      'Weighs an intact atomic nucleus against its separated constituent protons and neutrons on a 3D mass balance to visualize mass defect Δm, links mass loss to nuclear binding energy via E = Δmc², and maps binding energy per nucleon (BE/A) across the periodic table to explain why both fission and fusion release energy.',
    equations: [
      {
        label: 'Nuclear Mass Defect Δm',
        latex: '\\Delta m = Z m_p + (A - Z) m_n - M_{\\text{nuc}}',
        note: 'A bound nucleus is ALWAYS lighter than the sum of its separated nucleons; using neutral atomic masses (Z m_H + N m_n − M_atom) automatically cancels electron masses.'
      },
      {
        label: 'Mass–Energy Equivalence & Atomic Mass Unit',
        latex: 'E_B = \\Delta m\\,c^2, \\qquad 1\\text{ u} \\equiv 1.6605 \\times 10^{-27}\\text{ kg} \\iff 931.5\\text{ MeV}',
        note: 'Using 1 u = 931.5 MeV/c² lets you convert mass defects in unified atomic mass units directly into MeV without large powers of ten.'
      },
      {
        label: 'Binding Energy per Nucleon (Stability Metric)',
        latex: '\\frac{E_B}{A} = \\frac{\\Delta m\\,c^2}{A} \\quad (\\text{peaks near } {}^{56}_{26}\\text{Fe at } \\approx 8.79\\text{ MeV/nucleon})',
        note: 'A HIGHER binding energy per nucleon means a MORE tightly bound, MORE stable nucleus—and a LOWER mass per nucleon.'
      },
      {
        label: 'Energy Released in Any Nuclear Transformation',
        latex: 'Q = \\sum E_{B,\\text{products}} - \\sum E_{B,\\text{reactants}} = (\\sum m_{\\text{reactants}} - \\sum m_{\\text{products}})c^2',
        note: 'Notice the sign reversal: energy is released when products have LESS total mass (Δm > 0) and MORE total binding energy than the reactants!'
      }
    ],
    concepts: [
      'Pulling a bound nucleus apart into individual free protons and neutrons requires positive work against the attractive strong nuclear force; by E = mc², adding that work increases the total rest mass of the separated nucleons—hence the assembled nucleus weighs LESS by the mass defect Δm.',
      'Total binding energy E_B is the minimum energy required to disassemble a nucleus completely into isolated free nucleons (or equivalently, the energy released when those nucleons fuse together from infinity).',
      'Stability is governed NOT by total binding energy E_B (which simply grows with nucleon count A), but by BINDING ENERGY PER NUCLEON (E_B / A), which rises steeply from ²H (1.1 MeV) through a sharp local peak at ⁴He (7.07 MeV), reaches a broad global maximum around Iron-56 (⁵⁶Fe, ~8.79 MeV, and ⁶²Ni at ~8.795 MeV), and gently slopes down to ~7.59 MeV at ²³⁸U.',
      'This single curve unifies ALL nuclear energy: FUSION combines very light nuclei (left of ⁵⁶Fe) up the steep left slope toward higher BE/A, while FISSION splits very heavy nuclei (right of ⁵⁶Fe) up the right slope toward medium-mass fragments with higher BE/A.',
      'Because the left slope (fusion, e.g. ²H + ³H → ⁴He + n jumps from ~2.2 to 7.1 MeV/nucleon) is much steeper than the right slope (²³⁵U fission jumps from ~7.6 to ~8.5 MeV/nucleon), fusion releases MORE energy per nucleon (per kg of fuel) than fission, even though one single ²³⁵U fission event (~200 MeV) releases more energy per reaction than one D–T fusion event (17.6 MeV).'
    ],
    walkthrough: [
      {
        step: 'Weigh an Intact Nucleus vs. Separated Nucleons',
        instruction:
          'Select ⁴He or ¹⁶O on the 3D nuclear mass balance and compare the mass of the bound nucleus against its separated Z protons and N neutrons. Watch the balance tip toward the heavier separated nucleons, revealing the mass defect Δm.'
      },
      {
        step: 'Explore the Binding Energy per Nucleon (BE/A) Curve',
        instruction:
          'Open Lab Graph (G) and sweep across nuclides from ²H and ⁴He up to ⁵⁶Fe and out to ²³⁵U/²³⁸U. Locate the sharp ⁴He magic-number spike and the global stability peak at ⁵⁶Fe (~8.8 MeV/nucleon).'
      },
      {
        step: 'Compare Fission vs. Fusion Gains on the Same Curve',
        instruction:
          'Inspect the energy gain per nucleon when moving uphill from D + T → ⁴He (~3.5 MeV/nucleon) versus splitting ²³⁵U → medium-mass daughters (~0.85 MeV/nucleon), explaining why fusion dominates per unit fuel mass.'
      },
      {
        step: 'Toggle Between Nuclear (MeV, u) and SI (J, kg) Units',
        instruction:
          'Press Unit Toggle (U) to switch all mass defects and binding energies between MeV / u and Joules / kg, verifying 1 u × c² = 1.492 × 10⁻¹⁰ J = 931.5 MeV.'
      }
    ],
    examTips: [
      'MOST COMMON SIGN ERROR: Energy is released when products have HIGHER binding energy (more tightly bound) and LOWER total mass! Formula: Q = BE(products) − BE(reactants), whereas Q = [m(reactants) − m(products)]c². Never mix up the subtraction order!',
      'State carefully WHY the ⁵⁶Fe peak explains BOTH fission and fusion: nuclei heavier than ⁵⁶Fe move toward higher BE/A by SPLITTING (fission), while nuclei lighter than ⁵⁶Fe move toward higher BE/A by JOINING (fusion); in both cases total binding energy increases and mass decreases.',
      'Be sharp about the wording “per reaction” vs “per nucleon / per kg”: ²³⁵U fission releases MORE energy per reaction (~200 MeV vs 17.6 MeV for D–T), whereas D–T fusion releases ~4× MORE energy per nucleon (or per kg of fuel)!',
      'Watch out for atomic vs nuclear masses in tables: if given NEUTRAL ATOMIC masses, use the mass of a ¹H atom (not a bare proton!) for Z, so the Z orbital electron masses cancel cleanly!'
    ]
  },

  fissionChainReaction: {
    title: 'Nuclear Fission & Chain Reaction',
    category: 'Nuclear Energy, Fission & Fusion',
    summary:
      'Simulates neutron-induced fission of ²³⁵U inside a 3D fuel lattice, showing how thermalization by a moderator, ²³⁵U enrichment, critical mass, and neutron-absorbing control rods govern the multiplication factor k and chain-reaction stability.',
    equations: [
      {
        label: 'Representative ²³⁵U Thermal Fission Equation',
        latex: '{}^{235}_{92}\\text{U} + {}^{1}_{0}n \\longrightarrow {}^{236}_{92}\\text{U}^* \\longrightarrow {}^{141}_{56}\\text{Ba} + {}^{92}_{36}\\text{Kr} + 3\\,{}^{1}_{0}n + Q \\;(\\approx 200\\text{ MeV})',
        note: 'Fission fragments vary probabilistically (asymmetrical mass split), emitting on average ν ≈ 2.43 fast neutrons (~2 MeV each) and ~200 MeV of energy.'
      },
      {
        label: 'Neutron Multiplication (Reproduction) Factor k',
        latex: 'k = \\frac{\\text{Number of fissions in generation } n+1}{\\text{Number of fissions in generation } n}',
        note: 'k < 1 is SUBCRITICAL (reaction dies out); k = 1 is CRITICAL (steady power); k > 1 is SUPERCRITICAL (exponentially runaway reaction).'
      },
      {
        label: 'Exponential Generation Growth',
        latex: 'N_g = N_0\\,k^g',
        note: 'Even k = 1.05 causes fission rate to grow exponentially across rapid neutron generations unless delayed neutrons and control rods stabilize k = 1.'
      },
      {
        label: 'Energy Partition of Fission (~200 MeV)',
        latex: 'Q_{\\text{fission}} \\approx 168\\text{ MeV (fragment KE)} + 5\\text{ MeV (neutrons)} + 27\\text{ MeV (}\\gamma, \\beta, \\bar{\\nu}\\text{)}',
        note: 'Over 80% of fission energy initially appears as kinetic energy of the two repelling fission fragments, which immediately heats the fuel pellets.'
      }
    ],
    concepts: [
      'Induced fission begins when a fissile ²³⁵U nucleus absorbs a SLOW (THERMAL, ~0.025 eV) neutron to form an unstable compound nucleus ²³⁶U*, which oscillates like a liquid drop until Coulomb repulsion tears it into two lighter radioactive daughters plus 2–3 fast neutrons.',
      'A self-sustaining CHAIN REACTION is possible ONLY because each fission releases more than one neutron (average ~2.43); if on average exactly 1.00 of those neutrons survives escape and non-fission capture to cause another fission, the system is CRITICAL (k = 1).',
      'The MODERATOR (light water H₂O, heavy water D₂O, or graphite) slows fast (~2 MeV) fission neutrons down to thermal speeds through repeated elastic collisions with light nuclei—dramatically increasing the probability of capture by ²³⁵U (and bypassing resonance capture by ²³⁸U).',
      'CONTROL RODS made of strong neutron absorbers (boron-10 or cadmium) regulate k by absorbing excess neutrons; inserting rods deeper lowers k < 1 to reduce power or shut down, while withdrawing them raises k slightly above 1 to step up power.',
      'Natural uranium contains only ~0.7% fissile ²³⁵U and ~99.3% ²³⁸U; light-water reactors enrich fuel to ~3–5% ²³⁵U and require fuel size above CRITICAL MASS so the surface-area-to-volume ratio is small enough that too many neutrons do not leak out.'
    ],
    walkthrough: [
      {
        step: 'Fire a Neutron into Natural vs. Enriched Fuel',
        instruction:
          'Set enrichment low (~0.7% natural uranium) with no moderator and launch a trigger neutron. Observe fast neutrons either leaking out or getting captured non-fissilely by ²³⁸U so the chain dies out (k < 1).'
      },
      {
        step: 'Enable the Moderator to Thermalize Fast Neutrons',
        instruction:
          'Increase ²³⁵U enrichment to ~3–5% and activate the moderator. Watch fast fission neutrons slow down via elastic collisions into thermal neutrons that readily split neighbouring ²³⁵U nuclei, driving k ≥ 1.'
      },
      {
        step: 'Steer k = 1.00 Using Boron/Cadmium Control Rods',
        instruction:
          'Open Lab Graph (G) to monitor fission rate and multiplication factor k over time, and turn Audio (M) on. Insert and withdraw the control rods to compare subcritical (k < 1), steady critical (k = 1), and supercritical (k > 1) power trajectories.'
      },
      {
        step: 'Check Energy Release per Fission in MeV vs. Joules',
        instruction:
          'Press Unit Toggle (U) to switch between MeV and Joules, verifying that ~200 MeV ≈ 3.2 × 10⁻¹¹ J per fission means ~3.1 × 10¹⁹ fissions per second are needed to produce 1 GW of thermal power.'
      }
    ],
    examTips: [
      'THE #1 REACTOR DISTINCTION: NEVER confuse the MODERATOR with CONTROL RODS! The moderator SLOWS DOWN fast neutrons (via elastic collisions with light nuclei so ²³⁵U can absorb them); control rods ABSORB excess neutrons (boron/cadmium) to regulate the reaction rate!',
      'Why must a moderator consist of LOW-MASS nuclei (like H in water or C in graphite) rather than heavy lead? By elastic-collision mechanics, a neutron transfers the maximum kinetic energy per collision to a target nucleus of similar mass; bouncing off heavy lead barely slows a neutron!',
      'Explain CRITICAL MASS using geometry: a small lump of fuel has a high surface-area-to-volume ratio, so too many neutrons escape through the surface before hitting another ²³⁵U nucleus (k < 1).',
      'Always mention that most of the ~200 MeV fission energy starts as KINETIC ENERGY of the two positively charged fission fragments driven apart by intense Coulomb repulsion, which turns into thermal energy via collisions inside the fuel rods.'
    ]
  },

  nuclearPowerReactor: {
    title: 'Pressurized Water Reactor (PWR) Power Plant',
    category: 'Nuclear Energy, Fission & Fusion',
    summary:
      'Explores a cutaway Pressurized Water Reactor (PWR) nuclear power plant from core to cooling tower, linking control-rod reactivity, dual-loop heat transfer, steam turbine electricity generation, thermal efficiency, containment shielding, and emergency SCRAM.',
    equations: [
      {
        label: 'Thermal Power from Fission Rate',
        latex: 'P_{\\text{th}} = \\dot{N}_{\\text{fission}} \\cdot Q_{\\text{fission}} = \\frac{\\Delta m}{\\Delta t}\\,c^2',
        note: 'With Q ≈ 200 MeV = 3.2 × 10⁻¹¹ J per fission, a 3000 MW_th PWR core undergoes nearly 10²⁰ fissions every second.'
      },
      {
        label: 'Electrical Output & Overall Thermal Efficiency',
        latex: '\\eta = \\frac{P_{\\text{elec}}}{P_{\\text{th}}} \\approx 33\\%\\text{–}35\\%, \\qquad \\eta_{\\text{Carnot}} = 1 - \\frac{T_C}{T_H}',
        note: 'Typical PWR electrical output is ~1000 MW_e from ~3000 MW_th because thermodynamic efficiency is bounded by the hot-to-cold steam temperature ratio.'
      },
      {
        label: 'Primary Coolant Heat Removal Rate',
        latex: 'P_{\\text{th}} = \\dot{m}\\,c_{\\text{water}}\\,\\Delta T',
        note: 'Pressurized water (~155 atm, ~300 °C) stays LIQUID without boiling while transferring huge thermal power to the steam generator.'
      }
    ],
    concepts: [
      'A Pressurized Water Reactor (PWR) uses enriched UO₂ fuel rods (3–5% ²³⁵U) inside a thick steel reactor pressure vessel, surrounded by a metres-thick reinforced concrete biological shield that absorbs escaping neutrons and γ rays.',
      'In a PWR, pressurized ordinary water serves a DUAL role: it acts as both the MODERATOR (slowing fast neutrons to thermal energies) and the PRIMARY COOLANT (carrying heat away from the fuel cladding at ~155 atm so it stays liquid even at ~315 °C).',
      'A sealed two-loop (actually three-loop with condenser) design isolates radioactivity: radioactive primary water circulates in a closed loop through the steam generator heat exchanger, boiling clean non-radioactive secondary water into high-pressure steam that spins the turbine and generator.',
      'PWRs possess an inherent NEGATIVE VOID COEFFICIENT safety feature: if the core overheats and primary water boils into steam bubbles, water density drops → moderation weakens → fewer thermal neutrons → fission rate drops automatically!',
      'During an emergency SCRAM, all boron/cadmium control rods drop fully into the core under gravity within seconds to halt the chain reaction (k ≪ 1); however, cooling pumps MUST keep running afterward to remove DECAY HEAT from radioactive fission products.'
    ],
    walkthrough: [
      {
        step: 'Trace the Complete Energy Conversion Chain',
        instruction:
          'Inspect the 3D PWR cutaway from core to grid: Nuclear potential energy → Kinetic energy of fission fragments → Thermal energy in pressurized primary water → Steam kinetic energy in the secondary loop → Rotational KE of turbine → Electrical energy.'
      },
      {
        step: 'Adjust Control Rod Insertion & Primary Pump Flow',
        instruction:
          'Withdraw and insert the control rods slightly while watching Core Temperature, Thermal Power P_th, and Electrical Output P_elec on Lab Graph (G) and Audio (M) turbine pitch. Maintain steady critical output (~1000 MW_e).'
      },
      {
        step: 'Trigger an Emergency SCRAM Shutdown',
        instruction:
          'Activate SCRAM and watch all control rods slam into the fuel assembly. Note on Lab Graph (G) that prompt fission power collapses immediately, yet residual decay heat (~5–7% initially) continues requiring active coolant flow.'
      },
      {
        step: 'Inspect Mass-Loss Rate & Energy Units',
        instruction:
          'Press Unit Toggle (U) to compare daily fuel mass converted to energy (Δm = P_th · t / c² ≈ only ~3 kg of mass per year for a 1 GW_e plant!) against the millions of tonnes of coal required for an equivalent fossil-fuel plant.'
      }
    ],
    examTips: [
      'Know the exact function of EVERY PWR component: Fuel rods (²³⁵U fission source), Moderator (slows fast neutrons to thermal speed), Control rods (boron/cadmium absorbs neutrons to control k), Pressurized primary coolant (transfers heat without boiling), Steam generator (isolates radioactive primary water from turbine loop), Concrete biological shield (absorbs γ & neutrons).',
      'Why does a nuclear plant still need cooling water AFTER control rods are fully inserted (SCRAM)? Because radioactive fission fragments inside the spent fuel continue decaying via β and γ emission, generating intense DECAY HEAT.',
      'Be ready to give balanced pros and cons of nuclear fission power: PROS — virtually zero operational CO₂/greenhouse emissions, enormous energy density, reliable baseload supply; CONS — long-lived high-level radioactive waste requiring secure geological storage, risk of meltdown/leaks, high capital & decommissioning cost.',
      'Do NOT confuse “fissionable fuel mass consumed” with “mass defect Δm converted to energy”: only ~0.09% of the ²³⁵U mass becomes energy (Δm = Q/c²), while ~99.91% stays behind as fission fragment mass!'
    ]
  },

  nuclearFusionTokamak: {
    title: 'Nuclear Fusion, Coulomb Barrier & Tokamak',
    category: 'Nuclear Energy, Fission & Fusion',
    summary:
      'Bridges microscopic deuterium–tritium (D–T) fusion—where high kinetic energy and quantum tunnelling overcome electrostatic Coulomb repulsion—with macroscopic 3D toroidal magnetic confinement of ~1.5 × 10⁸ K plasma inside a Tokamak reactor.',
    equations: [
      {
        label: 'Deuterium–Tritium (D–T) Fusion Reaction',
        latex: '{}^{2}_{1}\\text{H} + {}^{3}_{1}\\text{H} \\longrightarrow {}^{4}_{2}\\text{He}\\,(3.5\\text{ MeV}) + {}^{1}_{0}n\\,(14.1\\text{ MeV}) + 17.6\\text{ MeV}',
        note: 'The lighter neutron carries 4/5 (14.1 MeV) of the released kinetic energy by momentum conservation; the 3.5 MeV α particle stays magnetically trapped to self-heat the plasma.'
      },
      {
        label: 'Electrostatic Coulomb Barrier',
        latex: 'U_C = \\frac{1}{4\\pi\\varepsilon_0}\\frac{Z_1 Z_2 e^2}{r_0} \\approx 0.4\\text{ MeV} \\quad (\\text{at } r_0 \\approx 3.5\\text{ fm})',
        note: 'Two positively charged hydrogen nuclei repel fiercely until brought within the ~2–3 fm range of the attractive strong nuclear force.'
      },
      {
        label: 'Thermal Kinetic Energy of Plasma Ions',
        latex: '\\bar{E}_k = \\frac{3}{2} k_B T \\quad (T \\approx 1.5 \\times 10^8\\text{ K} \\implies \\bar{E}_k \\approx 19\\text{ keV})',
        note: 'Even at 150 million K, mean thermal energy is well below the classical Coulomb barrier—so fusion relies on the high-energy Maxwell–Boltzmann tail AND quantum tunnelling!'
      },
      {
        label: 'Lawson Triple-Product Ignition Criterion',
        latex: 'n\\,T\\,\\tau_E > 3 \\times 10^{21}\\text{ keV s m}^{-3}',
        note: 'Sustained fusion ignition requires simultaneously achieving high plasma density n, extreme temperature T, and long energy confinement time τ_E.'
      }
    ],
    concepts: [
      'Nuclear fusion joins two light nuclei into a heavier, more tightly bound nucleus (moving steeply up the BE/A curve toward ⁴He), converting mass defect Δm directly into ~17.6 MeV of kinetic energy per D–T reaction (~3.5 MeV per nucleon).',
      'Sustained fusion is extraordinarily difficult on Earth because colliding nuclei are both positively charged and repel by Coulomb’s law; overcoming this barrier requires heating hydrogen isotopes to ~10⁸ K (forming a fully ionized PLASMA) while maintaining high density and confinement time.',
      'Even at 150 million K, classical physics would predict almost zero fusion—quantum-mechanical TUNNELLING allows fast ions in the Maxwell–Boltzmann tail to penetrate through the Coulomb barrier into the strong-force well.',
      'No solid container material can survive contact with a 10⁸ K plasma without melting and quenching the plasma; a TOKAMAK uses combined toroidal and poloidal magnetic coils to twist field lines helically so charged ions and electrons spiral indefinitely without hitting the vacuum vessel walls.',
      'D–T fusion is the easiest terrestrial reaction (lowest barrier Z₁ = Z₂ = 1 and highest cross-section), fueled by abundant deuterium from seawater and tritium bred in a lithium blanket using the 14.1 MeV fusion neutrons, with no meltdown risk and no long-lived actinide waste.'
    ],
    walkthrough: [
      {
        step: 'Collide Deuterium and Tritium Across the Coulomb Barrier',
        instruction:
          'Start in Microscopic Collision mode at low ion energy and observe D and T rebound elastically via Coulomb repulsion. Gradually increase ion kinetic energy (toggle Unit (U) between MeV and J) until quantum tunnelling triggers fusion into ⁴He + n.'
      },
      {
        step: 'Switch to the 3D Tokamak Magnetic Confinement View',
        instruction:
          'Switch to Tokamak mode and orbit the donut-shaped plasma torus wrapped in toroidal D-shaped superconducting coils. Observe charged plasma ions spiralling tightly along helical magnetic field lines clear of the vessel walls.'
      },
      {
        step: 'Optimize Plasma Temperature T and Magnetic Field B',
        instruction:
          'Open Lab Graph (G) to inspect the fusion reactivity curve versus plasma temperature (peaking around ~10⁸–2 × 10⁸ K) and adjust magnetic field B and density n to push the Lawson triple product nTτ_E toward ignition (Q_plasma > 1).'
      },
      {
        step: 'Verify Momentum-Conserved Energy Sharing (14.1 vs. 3.5 MeV)',
        instruction:
          'Notice in the HUD that the 1 u neutron escapes the magnetic field carrying ~80% (14.1 MeV) of the energy to heat the breeding blanket, while the 4 u charged α particle retains ~20% (3.5 MeV) to sustain plasma temperature.'
      }
    ],
    examTips: [
      'CLASSIC EXAM QUESTION: Why are extremely high temperature (~10⁸ K) AND high density required for fusion? High temperature gives nuclei enough kinetic energy to overcome (or tunnel through) ELECTROSTATIC COULOMB REPULSION and approach within strong-force range; high density ensures a high COLLISION FREQUENCY.',
      'Explain clearly why a Tokamak uses a MAGNETIC FIELD rather than thick steel walls: a 10⁸ K plasma would instantly vaporize any solid wall (and the wall would instantly cool/quench the plasma); since plasma consists of moving charged particles, the Lorentz force F = qv × B confines them along helical field lines.',
      'Remember why D–T fusion releases ~14.1 MeV to the neutron and only ~3.5 MeV to the ⁴He nucleus: because initial total momentum is nearly zero, p_n = p_α, so E_k = p²/(2m) splits INVERSELY with mass (4 : 1)!',
      'Be ready to compare fission vs fusion honestly: fusion produces no runaway chain-reaction meltdown and minimal short-lived waste with abundant fuel, yet achieving net electricity generation (engineering Q > 1) remains a major technological challenge.'
    ]
  },

  stellarFusionChain: {
    title: 'Stellar Nucleosynthesis (p–p Chain)',
    category: 'Nuclear Energy, Fission & Fusion',
    summary:
      'Slices open the Sun’s core to animate the three-step proton–proton (p–p) fusion chain converting hydrogen into helium, computes the Sun’s mass-to-energy loss rate from its luminosity, and maps advanced onion-shell stellar nucleosynthesis up to iron-56.',
    equations: [
      {
        label: 'Net Proton–Proton (p–p I) Fusion Equation',
        latex: '4\\,{}^{1}_{1}\\text{H} \\longrightarrow {}^{4}_{2}\\text{He} + 2\\,{}^{0}_{+1}e + 2\\nu_e + 2\\gamma \\quad (Q_{\\text{net}} \\approx 26.7\\text{ MeV})',
        note: 'Includes ~2 MeV from the two positrons annihilating immediately with ambient electrons (e⁺ + e⁻ → 2γ); ~2% escapes cleanly via neutrinos.'
      },
      {
        label: 'Three Steps of the p–p I Chain',
        latex: '\\begin{aligned} {}^{1}\\text{H} + {}^{1}\\text{H} &\\to {}^{2}\\text{H} + e^+ + \\nu_e \\\\ {}^{2}\\text{H} + {}^{1}\\text{H} &\\to {}^{3}\\text{He} + \\gamma \\\\ {}^{3}\\text{He} + {}^{3}\\text{He} &\\to {}^{4}\\text{He} + 2\\,{}^{1}\\text{H} \\end{aligned}',
        note: 'Step 1 requires a weak-interaction proton-to-neutron conversion during the fleeting collision—giving the Sun its steady 10-billion-year lifetime!'
      },
      {
        label: 'Solar Mass Conversion Rate from Luminosity',
        latex: 'L_\\odot = \\frac{dE}{dt} = \\frac{dm}{dt}\\,c^2 \\implies \\frac{dm}{dt} = \\frac{3.83 \\times 10^{26}\\text{ W}}{(3.00 \\times 10^8\\text{ m s}^{-1})^2} \\approx 4.26 \\times 10^9\\text{ kg s}^{-1}',
        note: 'The Sun converts ~4.3 million tonnes of mass into radiant energy every single second by fusing ~600 million tonnes of hydrogen into ~595.7 million tonnes of helium.'
      }
    ],
    concepts: [
      'Main-sequence stars like our Sun shine in hydrostatic equilibrium: inward gravitational compression balances outward thermal and radiation pressure generated by hydrogen fusion in the ~1.5 × 10⁷ K core.',
      'Although the solar core temperature (~1.5 × 10⁷ K) is ten times cooler than a terrestrial Tokamak, the Sun’s colossal gravitational pressure creates an enormous density (~1.5 × 10⁵ kg m⁻³) and allows slow quantum-tunnelling p–p fusion to proceed steadily for ~10¹⁰ years.',
      'Step 1 (p + p → ²H + e⁺ + ν_e) is the bottleneck: two protons must simultaneously tunnel past the Coulomb barrier AND undergo weak β⁺ decay into a neutron, explaining why stars burn gently over billions of years rather than exploding instantly like a bomb.',
      'Because solar neutrinos (ν_e) interact only via the weak force, they stream straight out of the solar core in ~2 seconds (whereas photons take ~10⁵ years to random-walk out), providing direct experimental proof of solar fusion.',
      'In massive evolved stars, core contraction raises temperatures enough to fuse successively heavier shells (H → He → C → Ne → O → Si → Fe); fusion STOPS at IRON-56 (⁵⁶Fe) because fusing nuclei heavier than iron is ENDOTHERMIC (moves downhill on the BE/A curve), triggering core-collapse supernovae that forge heavier elements like gold and uranium!'
    ],
    walkthrough: [
      {
        step: 'Trace All Three Steps of the p–p I Chain',
        instruction:
          'In Solar Core mode, animate the p–p chain step by step: watch two protons fuse into deuterium (emitting e⁺ + ν_e), capture a third proton to make ³He, and collide two ³He nuclei to yield ⁴He plus two returned protons.'
      },
      {
        step: 'Calculate the Sun’s Mass-Loss Rate via E = Δmc²',
        instruction:
          'Press Unit Toggle (U) to switch between MeV and SI Joules and inspect the HUD telemetry linking solar luminosity L_☉ = 3.83 × 10²⁶ W to Δm/Δt ≈ 4.26 × 10⁹ kg s⁻¹ (only ~0.7% of fused hydrogen mass turns to energy!).'
      },
      {
        step: 'Explore the Massive-Star Onion-Shell Structure',
        instruction:
          'Switch to Evolved Massive Star cutaway mode to inspect concentric fusion shells (H → He → C → O → Si surrounding an inert ⁵⁶Fe core) and check on Lab Graph (G) how required fusion temperature rises steeply with nuclear charge Z due to stronger Coulomb repulsion.'
      },
      {
        step: 'Link Stellar Nucleosynthesis Back to the BE/A Curve',
        instruction:
          'Inspect the energy-per-nucleon yield across shells on Lab Graph (G) and note why the inert iron core can no longer generate outward pressure once Si burning finishes.'
      }
    ],
    examTips: [
      'COMMON MASS-CONSUMPTION TRAP: Don’t confuse the mass CONVERTED TO ENERGY (~4.3 × 10⁹ kg s⁻¹) with the mass of HYDROGEN FUSED (~6.0 × 10¹¹ kg s⁻¹)! Since only ~0.71% of hydrogen mass becomes energy in 4¹H → ⁴He, hydrogen consumed is ~140 times larger than Δm!',
      'Why does stellar fusion halt at IRON (⁵⁶Fe)? Because ⁵⁶Fe sits at the peak of the binding-energy-per-nucleon curve; fusing nuclei beyond iron decreases BE/A and ABSORBS energy rather than releasing it.',
      'Why do heavier elements (carbon, oxygen, silicon) require MUCH higher core temperatures to fuse than hydrogen? Because higher proton number Z creates a much taller electrostatic Coulomb barrier (U_C ∝ Z₁ Z₂).',
      'Check the stoichiometry carefully when balancing the overall p–p equation: 6 protons enter the chain and 2 protons are returned in Step 3, giving a NET reaction of 4¹H → ⁴He + 2e⁺ + 2ν_e + 2γ.'
    ]
  },

  nuclearReactionQValue: {
    title: 'Nuclear Reaction Kinematics & Q-Value',
    category: 'Nuclear Energy, Fission & Fusion',
    summary:
      'Simulates classic nuclear reactions—including Rutherford’s artificial transmutation ¹⁴N(α, p)¹⁷O, Cockcroft–Walton ⁷Li(p, α)⁴He, and spontaneous α-decay recoil—combining mass–energy Q-value calculation with linear momentum conservation to predict exact kinetic-energy sharing.',
    equations: [
      {
        label: 'Reaction Q-Value from Rest Masses',
        latex: 'Q = \\left(\\sum m_{\\text{initial}} - \\sum m_{\\text{final}}\\right)c^2 = \\sum E_{k,\\text{final}} - \\sum E_{k,\\text{initial}}',
        note: 'Q > 0 means EXOTHERMIC (mass decreases, kinetic energy increases); Q < 0 means ENDOTHERMIC (requires projectile KE to supply the mass increase).'
      },
      {
        label: 'Momentum Conservation in Two-Body Decay at Rest',
        latex: '\\vec{p}_1 + \\vec{p}_2 = \\vec{0} \\implies m_1 v_1 = m_2 v_2 \\implies p_1 = p_2 = p',
        note: 'When a stationary parent nucleus decays into an α particle and a heavy daughter, both recoil in opposite directions with EQUAL momentum magnitudes.'
      },
      {
        label: 'Inverse-Mass Kinetic Energy Split',
        latex: 'E_k = \\frac{p^2}{2m} \\implies \\frac{E_{k,1}}{E_{k,2}} = \\frac{m_2}{m_1}, \\qquad E_{k,1} = \\frac{m_2}{m_1 + m_2} Q',
        note: 'The LIGHTER product carries the LARGER share of kinetic energy! In ²²⁶Ra → ²²²Rn + α, the light α takes 222/226 ≈ 98.2% of Q.'
      },
      {
        label: 'Endothermic Reaction Threshold Energy (Lab Frame)',
        latex: 'E_{\\text{th}} = |Q|\\left(1 + \\frac{m_{\\text{projectile}}}{m_{\\text{target}}}\\right) \\quad (\\text{for } Q < 0)',
        note: 'Because linear momentum must also be conserved, an endothermic projectile MUST carry strictly MORE than |Q| in the lab frame—some KE remains locked in centre-of-mass motion!'
      }
    ],
    concepts: [
      'Every nuclear reaction obeys strict conservation of (1) nucleon number A, (2) electric charge Z, (3) linear momentum p, and (4) total relativistic mass–energy (rest mass energy + kinetic energy).',
      'The Q-value measures the net conversion between rest mass and kinetic energy: in EXOTHERMIC reactions (Q > 0, like Cockcroft–Walton ⁷Li + p → 2⁴He, Q = +17.35 MeV), products are lighter and faster; in ENDOTHERMIC reactions (Q < 0, like Rutherford’s ¹⁴N + α → ¹⁷O + p, Q = −1.19 MeV), incoming kinetic energy creates extra rest mass.',
      'Because momentum is conserved in a two-body decay from rest (p₁ = p₂) and kinetic energy scales as p²/(2m), the lighter fragment ALWAYS takes the lion’s share of the energy: E_k(light) / E_k(heavy) = m_heavy / m_light.',
      'This explains why in spontaneous α decay (e.g. ²³⁸U → ²³⁴Th + α), the 4 u α particle escapes with ~98% of the disintegration energy while the massive 234 u daughter nucleus recoils slowly with only ~2%!',
      'In an endothermic collision against a stationary target, providing incoming KE equal to |Q| is NOT enough to trigger the reaction—because total momentum is non-zero, the final products cannot be created at rest, so the threshold KE must exceed |Q| by the factor (1 + m_proj / m_target).'
    ],
    walkthrough: [
      {
        step: 'Simulate Spontaneous α-Decay Recoil (Q > 0)',
        instruction:
          'Select an α-decay preset (e.g. ²²⁶Ra → ²²²Rn + α) and switch to 2D view (V). Watch the light α shoot away at high speed while the heavy daughter creeps backward with equal and opposite momentum; verify E_k,α / E_k,Rn = 222 / 4 on the HUD.'
      },
      {
        step: 'Test Cockcroft–Walton Exothermic Transmutation',
        instruction:
          'Select ⁷Li(p, α)⁴He, toggle Unit (U) between MeV and SI Joules, and verify how Δm = (m_Li + m_p − 2m_He) yields Q ≈ +17.35 MeV split equally between the two back-to-back α particles.'
      },
      {
        step: 'Probe the Endothermic Threshold of Rutherford’s ¹⁴N(α, p)¹⁷O',
        instruction:
          'Select ¹⁴N + α → ¹⁷O + p (Q = −1.19 MeV) and test incoming α energy at 1.25 MeV (above |Q| yet BELOW threshold E_th ≈ 1.53 MeV!). Observe why the reaction is forbidden until E_k ≥ E_th, then view the energy balance on Lab Graph (G).'
      },
      {
        step: 'Check Mass–Energy Conservation Across All Presets',
        instruction:
          'Use Lab Graph (G) to compare initial vs final rest-mass energy and kinetic energy bars side by side, verifying that Σ(mc² + E_k) remains identically conserved in every case.'
      }
    ],
    examTips: [
      'CLASSIC MOMENTUM + ENERGY QUESTION: In two-body decay from rest, NEVER say the two fragments get equal kinetic energy—they get EQUAL MAGNITUDE OF MOMENTUM, so the lighter particle gets a MUCH larger fraction of KE: E_k1 / E_k2 = m₂ / m₁!',
      'Always keep at least 5–6 significant figures for nuclear/atomic masses in u (e.g. 4.002603 u) before subtracting! Rounding masses to 2 decimal places completely wipes out the tiny mass defect Δm!',
      'Check the sign of Q carefully: Q = (m_reactants − m_products) × 931.5 MeV/u. Positive Q means energy is RELEASED (exothermic); negative Q means energy is ABSORBED (endothermic).',
      'For an endothermic reaction (Q < 0) hitting a stationary target, remember the minimum projectile KE required is GREATER than |Q| because momentum conservation forces the products to keep moving forward.'
    ]
  },

  // ─── Group 4: Applications, Medical & Safety ─────────────────────────

  radiometricDating: {
    title: 'Radiocarbon (¹⁴C) & Radiometric Dating',
    category: 'Applications, Medical & Safety',
    summary:
      'Applies the radioactive decay law to date ancient organic artefacts via residual carbon-14 (t½ = 5730 y) and billion-year-old rocks via uranium–lead (²³⁸U → ²⁰⁶Pb, t½ = 4.47 × 10⁹ y), highlighting background-limited dating horizons and isotope selection rules.',
    equations: [
      {
        label: 'Radiocarbon Age Equation (¹⁴C, t½ = 5730 y)',
        latex: 'A(t) = A_0 e^{-\\lambda t} \\implies t = \\frac{t_{1/2}}{\\ln 2} \\ln\\!\\left(\\frac{A_0}{A}\\right) = \\frac{5730\\text{ y}}{\\ln 2}\\ln\\!\\left(\\frac{A_0}{A}\\right)',
        note: 'A₀ is the specific activity of living carbon (~0.25 Bq g⁻¹ or ~15 cpm g⁻¹); A is the measured specific activity of the dead organic sample.'
      },
      {
        label: 'Uranium–Lead Rock Age Equation',
        latex: '\\frac{N_{\\text{Pb}}}{N_{\\text{U}}} = e^{\\lambda t} - 1 \\implies t = \\frac{t_{1/2}}{\\ln 2}\\ln\\!\\left(1 + \\frac{N_{\\text{Pb}}}{N_{\\text{U}}}\\right)',
        note: 'Applies to closed igneous minerals (such as zircon crystals) where initially N_Pb(0) = 0, so every ²⁰⁶Pb atom present came from decayed ²³⁸U.'
      },
      {
        label: 'Cosmic-Ray Production of ¹⁴C',
        latex: '{}^{14}_{7}\\text{N} + {}^{1}_{0}n \\longrightarrow {}^{14}_{6}\\text{C} + {}^{1}_{1}\\text{p}, \\qquad {}^{14}_{6}\\text{C} \\xrightarrow{\\beta^-,\\; 5730\\text{ y}} {}^{14}_{7}\\text{N} + e^- + \\bar{\\nu}_e',
        note: 'Upper-atmosphere cosmic neutrons continually replenish ¹⁴C, keeping the atmospheric ¹⁴C/¹²C ratio nearly constant (~1.2 × 10⁻¹²).'
      }
    ],
    concepts: [
      'Living plants absorb atmospheric CO₂ (containing a nearly constant ~10⁻¹² fraction of radioactive ¹⁴C) through photosynthesis, and animals ingest it through the food chain—maintaining a steady specific activity A₀ while alive.',
      'The instant an organism dies, carbon uptake stops; the existing ¹⁴C decays by β⁻ emission (t½ = 5730 years) while stable ¹²C stays unchanged, so the ¹⁴C/¹²C ratio (or activity per gram of carbon) acts as an archaeological stopwatch.',
      'Radiocarbon dating has a practical upper limit of ~50,000 years (~8–10 half-lives): beyond that, remaining ¹⁴C drops below (1/2)⁹ < 0.2% of A₀ and becomes drowned out by background radiation and statistical counting noise.',
      'Carbon-14 CANNOT date rocks, metals, or dinosaur fossils! Rocks never absorbed atmospheric organic carbon, and dinosaurs died ~66 million years ago (>11,000 ¹⁴C half-lives, leaving literally zero measurable ¹⁴C atoms).',
      'To date ancient igneous rocks, meteorites, or Earth itself (~4.54 × 10⁹ years), geologists use ultra-long-lived clocks such as ²³⁸U → ²⁰⁶Pb (t½ = 4.47 × 10⁹ y) or ⁴⁰K → ⁴⁰Ar (t½ = 1.25 × 10⁹ y) by measuring the daughter-to-parent atom ratio N_D / N_P inside sealed mineral crystals.'
    ],
    walkthrough: [
      {
        step: 'Date Historical Organic Artefacts with the Low-Background Counter',
        instruction:
          'Select ancient wood, papyrus, or bone artefacts in ¹⁴C mode and measure their specific count rate (listen to Audio (M) and keep BG (B) on). Subtract C_bg and read the sample age directly from the exponential decay curve on Lab Graph (G).'
      },
      {
        step: 'Hit the ~50,000-Year Radiocarbon Ceiling',
        instruction:
          'Load a 60,000-year-old or dinosaur-era specimen and toggle BG (B) on. Observe that the tiny ¹⁴C signal vanishes beneath background fluctuations, illustrating why ¹⁴C fails for multimillion-year fossils.'
      },
      {
        step: 'Switch to Uranium–Lead (²³⁸U / ²⁰⁶Pb) Rock Dating',
        instruction:
          'Switch to Rock Dating mode and inspect a zircon mineral crystal containing parent ²³⁸U and accumulated daughter ²⁰⁶Pb. Vary the N_Pb / N_U ratio and verify on Lab Graph (G) that N_Pb / N_U = 1 corresponds to exactly one half-life (4.47 billion years).'
      },
      {
        step: 'Examine Contamination & Calibration Assumptions',
        instruction:
          'Check how assuming a constant past atmospheric ¹⁴C/¹²C ratio (calibrated in practice with tree rings—dendrochronology) or letting modern carbon contaminate an old sample makes the calculated age appear artificially YOUNGER.'
      }
    ],
    examTips: [
      'CLASSIC EXAM PITFALL: NEVER use ¹⁴C to date rocks or dinosaur bones! State BOTH reasons clearly: (1) rocks are inorganic (never exchanged atmospheric CO₂); (2) dinosaurs lived >65 million years ago, far exceeding the ~50,000-year limit of ¹⁴C (too little ¹⁴C remains above background).',
      'When solving U–Pb rock-dating problems, watch whether the question gives the ratio of N_Pb / N_U (daughter to remaining parent) OR N_U / N_total! Since N_0 = N_U + N_Pb, a ratio N_Pb : N_U = 3 : 1 means N_U / N_0 = 1/4 → TWO half-lives (NOT 3!).',
      'Always compare SPECIFIC activity (activity PER GRAM of carbon, A/m), not raw total activity, when comparing a 10 g ancient wood sample against a 2 g modern reference sample!',
      'State the key assumption of radiocarbon dating: the atmospheric ¹⁴C/¹²C ratio (and hence living specific activity A₀) has remained approximately constant over time—modern fossil-fuel burning (Suess effect) and nuclear tests perturbed recent ratios, requiring calibration.'
    ]
  },

  industrialIsotopes: {
    title: 'Industrial Isotopes: Thickness, Smoke & Leaks',
    category: 'Applications, Medical & Safety',
    summary:
      'Compares three flagship industrial radioisotope engineering systems—automated β/γ sheet-thickness gauging, ²⁴¹Am α ionization smoke detection, and underground pipeline leak tracing—teaching how to choose the optimal radiation type and half-life for every job.',
    equations: [
      {
        label: 'Thickness Gauge Attenuation Control',
        latex: 'C_{\\text{net}}(d) = C_0 e^{-\\mu d} \\implies d = \\frac{1}{\\mu}\\ln\\!\\left(\\frac{C_0}{C_{\\text{net}}}\\right)',
        note: 'If sheet thickness d rises above setpoint, count rate C_net drops, triggering feedback rollers to squeeze harder until C_net returns to target.'
      },
      {
        label: 'Ionization Chamber Current Drop (Smoke Alarm)',
        latex: 'I_{\\text{ion}} = q\\,\\dot{N}_{\\text{pairs}} \\quad \\xrightarrow{\\text{smoke enters}} \\quad I_{\\text{ion}} \\downarrow \\;\\Rightarrow\\; \\text{Alarm!}',
        note: 'Smoke particles attach to ions and neutralize them before reaching the electrodes, causing a sharp drop in the steady micro-current.'
      },
      {
        label: 'Underground Leak Surface Signal',
        latex: 'C_{\\text{surface}}(x) = C_{\\text{bg}} + C_{\\text{leak}}\\frac{e^{-\\mu_{\\text{soil}}\\sqrt{x^2 + h^2}}}{x^2 + h^2}',
        note: 'Scanning a GM probe along the ground above a buried pipe produces a sharp count-rate spike directly above the leak pool at x = 0.'
      }
    ],
    concepts: [
      'Selecting an industrial isotope requires matching TWO properties: (1) PENETRATING POWER (α, β, or γ) must be partially sensitive to the target barrier without being 100% blocked or 100% transmitted; (2) HALF-LIFE must suit operational lifespan vs environmental safety.',
      'THICKNESS GAUGE (Paper / Plastic / Aluminium Foil): Use a β⁻ emitter (e.g. ⁹⁰Sr, t½ = 28.8 y) with a LONG half-life (years) so source strength stays stable without frequent recalibration. α would be 100% blocked even by thin paper; γ would pass straight through foil with negligible change! (Thick steel plates, however, DO require γ rays such as ⁶⁰Co or ¹³⁷Cs.)',
      'IONIZATION SMOKE DETECTOR: Uses a tiny α emitter (²⁴¹Am, t½ = 432 y). α’s intense ionizing power maintains a steady tiny electric current across an air chamber; when smoke drifts in, smoke particles absorb α rays and neutralize air ions, dropping the current and sounding the alarm. Because α has a ~4 cm range and is stopped by the plastic casing, it poses virtually zero external hazard.',
      'UNDERGROUND PIPE LEAK TRACING: Inject a SHORT-LIVED γ (or energetic β⁻/γ) tracer like ²⁴Na (t½ = 15 h) into the liquid flow. Only γ rays can penetrate the pipe wall and soil to reach a surface GM detector above the leak; the short half-life guarantees the water/soil returns safely to background within days!',
      'Food irradiation and medical-instrument sterilization use intense γ beams (⁶⁰Co) to kill bacteria and microbes inside sealed packaging—crucially, γ irradiation does NOT make the food or syringes radioactive!'
    ],
    walkthrough: [
      {
        step: 'Tune an Automated Roller Thickness Gauge',
        instruction:
          'Select Thickness Gauge mode with aluminium foil and a β⁻ source (⁹⁰Sr). Vary sheet thickness and watch the feedback roller controller respond to the GM count rate on Lab Graph (G). Then test switching the source to α (always zero) or γ (barely changes) to see why β is ideal.'
      },
      {
        step: 'Trigger an ²⁴¹Am Ionization Smoke Detector',
        instruction:
          'Switch to Smoke Detector mode, introduce smoke into the ionization chamber, and watch the steady α-maintained ion current fall below the alarm threshold (enable Audio (M) for the buzzer!). Confirm why β/γ would yield too weak an ion current.'
      },
      {
        step: 'Hunt an Underground Pipeline Leak with the Surface GM Probe',
        instruction:
          'Switch to Pipe Leak mode, keep BG (B) on, and drag the handheld GM detector along the ground above the buried pipe. Watch the count rate spike on Lab Graph (G) directly above the hidden leak pool.'
      },
      {
        step: 'Match Source Half-Lives to Engineering Constraints',
        instruction:
          'Compare the three isotopes in the HUD: long-lived ²⁴¹Am (432 y) and ⁹⁰Sr (29 y) for sealed permanent devices versus short-lived ²⁴Na (15 h) for open-environment fluid tracing.'
      }
    ],
    examTips: [
      'MEMORIZE THIS EXAM MATRIX: Paper/Al-foil thickness → β + LONG t½; Thick steel thickness → γ + LONG t½; Smoke detector → α + LONG t½ (²⁴¹Am); Underground pipe leak → γ + SHORT t½ (e.g. hours, like ²⁴Na)!',
      'Always give TWO complete reasons when justifying an isotope choice in an exam: (1) why that RADIATION TYPE works (and why the other two fail), AND (2) why that HALF-LIFE is appropriate (stability/cost vs environmental/patient safety).',
      'Clarify the smoke-detector misconception: smoke does NOT make the detector detect radioactive smoke—smoke REDUCES the steady ion current already created by the α source, and the drop in current triggers the alarm!',
      'Sterilizing syringes or food with ⁶⁰Co γ rays does NOT induce radioactivity in the objects because γ energies (~1.2 MeV) cannot alter atomic nuclei—they only ionize and destroy microbial DNA.'
    ]
  },

  xrayRadiography: {
    title: 'X-Ray Tube, Spectrum & Medical Radiography',
    category: 'Applications, Medical & Safety',
    summary:
      'Operates a medical Coolidge X-ray tube to link tube accelerating voltage (kV) and filament current (mA) to continuous Bremsstrahlung radiation, short-wavelength cutoff λ_min, target-specific characteristic K_α/K_β peaks, and tissue/bone/barium-meal radiographic contrast.',
    equations: [
      {
        label: 'Maximum Photon Energy & Minimum Wavelength (Duane–Hunt Law)',
        latex: 'E_{\\max} = hf_{\\max} = \\frac{hc}{\\lambda_{\\min}} = eV \\implies \\lambda_{\\min} = \\frac{hc}{eV}',
        note: 'λ_min depends ONLY on the accelerating tube voltage V—never on filament current I or target metal!'
      },
      {
        label: 'Characteristic X-Ray Line Energy',
        latex: 'hf_{K_\\alpha} = E_L - E_K \\quad (\\text{inner-shell electron transition})',
        note: 'Sharp K_α and K_β spikes occur at fixed wavelengths determined uniquely by the atomic number Z of the anode target (e.g. tungsten).'
      },
      {
        label: 'X-Ray Tube Power & Efficiency',
        latex: 'P_{\\text{elec}} = V I, \\qquad \\eta_{\\text{X-ray}} \\approx 1\\%\\;(\\sim 99\\%\\text{ becomes anode heat})',
        note: 'Rotating tungsten anodes with oil/water cooling are essential to dissipate the massive ~99% thermal load.'
      },
      {
        label: 'Exponential Tissue Attenuation & Contrast',
        latex: 'I = I_0 e^{-\\mu x}, \\qquad \\mu_{\\text{photoelectric}} \\propto Z^3 \\lambda^3 \\rho',
        note: 'Because photoelectric absorption scales roughly as Z³, calcium-rich bone (Z_eff ≈ 14) and barium/iodine contrast media (Z = 56, 53) attenuate X-rays far more strongly than soft tissue (Z_eff ≈ 7).'
      }
    ],
    concepts: [
      'Inside an evacuated X-ray tube, a heated filament releases electrons by thermionic emission (controlled by filament current in mA); a high DC voltage (30–150 kV) accelerates them onto a heavy rotating tungsten anode target.',
      'The resulting X-ray intensity spectrum has TWO superimposed parts: (1) a smooth CONTINUOUS (Bremsstrahlung / “braking”) background produced as electrons decelerate rapidly near tungsten nuclei, terminating sharply at λ_min = hc/(eV); and (2) sharp CHARACTERISTIC peaks (K_α, K_β) emitted when incoming electrons knock out inner K-shell electrons and outer-shell electrons drop down to fill the vacancy.',
      'Increasing tube voltage V (kV) makes X-rays MORE PENETRATING (“harder”): λ_min shifts LEFT to shorter wavelengths and overall intensity rises steeply (~V²), while characteristic peak wavelengths stay fixed (once V exceeds their K-shell excitation threshold).',
      'Increasing filament current I (mA) emits more electrons per second: intensity rises proportionally at EVERY wavelength, yet λ_min and beam hardness (penetrating power) remain completely UNCHANGED!',
      'Medical radiography creates shadow images based on differential attenuation: high-Z bone absorbs X-rays strongly (casting bright/white shadows on traditional film), soft tissue transmits moderately, and air-filled lungs transmit easily; swallowing high-Z barium sulphate (BaSO₄, Z = 56) gives crisp contrast for the digestive tract.'
    ],
    walkthrough: [
      {
        step: 'Increase Tube Voltage (kV) and Track λ_min on the Spectrum',
        instruction:
          'Open Lab Graph (G) to view the live X-ray intensity spectrum. Raise tube voltage V from 40 kV to 120 kV: watch the sharp short-wavelength cutoff λ_min = hc/(eV) shift LEFT, the continuous area surge, and characteristic K_α/K_β spikes appear once eV exceeds tungsten’s K-shell binding energy (~69.5 keV).'
      },
      {
        step: 'Adjust Filament Current (mA) Independently',
        instruction:
          'Keep tube voltage fixed and double the filament current (mA). Verify on Lab Graph (G) that the entire spectrum scales vertically by 2× (brighter/more intense beam) while λ_min and characteristic peak positions do NOT shift at all!'
      },
      {
        step: 'Compare Bone, Soft Tissue & Barium-Meal Contrast',
        instruction:
          'Switch between anatomical targets (bone/fracture, soft tissue, barium meal) and observe the live radiograph preview. Lower kV to boost soft-tissue contrast (stronger Z³ photoelectric effect) versus higher kV for deep penetration.'
      },
      {
        step: 'Check Photon Energy in keV vs. Joules',
        instruction:
          'Press Unit Toggle (U) to switch E_max = eV between keV/MeV and Joules (SI), confirming λ_min = hc / E_max against the spectrum cutoff.'
      }
    ],
    examTips: [
      'THE #1 X-RAY SPECTRUM DISTINCTION: Tube voltage (kV) controls MAXIMUM PHOTON ENERGY / HARDNESS (shifts λ_min left AND increases total intensity); Filament current (mA) controls ONLY BEAM INTENSITY (scales height vertically without shifting λ_min)!',
      'Never confuse X-rays with γ rays by wavelength alone—their wavelengths overlap! The true physical distinction is ORIGIN: X-rays come from atomic electron transitions or electron deceleration (Bremsstrahlung), whereas γ rays originate from NUCLEAR energy-level transitions.',
      'Why is a thin aluminium FILTER placed across the exit window of a medical X-ray tube? To absorb useless low-energy (“soft”) long-wavelength X-rays that would never reach the detector anyway and would only add unnecessary radiation dose to the patient’s skin!',
      'Why must barium sulphate (BaSO₄) be INSOLUBLE when swallowed as a barium meal? Because soluble barium ions (Ba²⁺) are highly toxic—insoluble BaSO₄ coats the gut safely while its high atomic number (Z = 56) yields strong X-ray contrast.'
    ]
  },

  medicalTracerGammaCamera: {
    title: 'Medical Tracers, Gamma Camera & Effective t½',
    category: 'Applications, Medical & Safety',
    summary:
      'Models diagnostic nuclear medicine imaging with a lead-collimated NaI(Tl) scintillation gamma camera using technetium-99m (⁹⁹ᵐTc) and iodine-131 (¹³¹I), demonstrating how physical half-life and biological clearance combine into the effective half-life inside a patient.',
    equations: [
      {
        label: 'Effective Decay Constant & Effective Half-Life',
        latex: '\\lambda_{\\text{eff}} = \\lambda_p + \\lambda_b \\implies \\frac{1}{t_{\\text{eff}}} = \\frac{1}{t_p} + \\frac{1}{t_b} \\implies t_{\\text{eff}} = \\frac{t_p\\,t_b}{t_p + t_b}',
        note: 'Because radioactive decay AND biological excretion remove tracer simultaneously, t_eff is ALWAYS strictly SHORTER than BOTH t_p and t_b!'
      },
      {
        label: 'Patient Tracer Activity Over Time',
        latex: 'A(t) = A_0\\,e^{-(\\lambda_p + \\lambda_b)t} = A_0\\,2^{-t / t_{\\text{eff}}}',
        note: 'The radiation burden inside the organ falls at the faster effective rate λ_eff.'
      },
      {
        label: 'Technetium-99m Pure Gamma Transition',
        latex: '{}^{99\\text{m}}_{43}\\text{Tc} \\xrightarrow{\\gamma,\\; t_{1/2} = 6.0\\text{ h}} {}^{99}_{43}\\text{Tc} + \\gamma\\;(140\\text{ keV})',
        note: 'Metastable ⁹⁹ᵐTc emits pure 140 keV γ rays—penetrating enough to exit the body and be imaged efficiently, with zero α or β⁻ tissue-damaging particles.'
      }
    ],
    concepts: [
      'Unlike an X-ray scan (which images static anatomy from an external beam), a medical radioisotope TRACER is attached to a biologically active molecule and injected/ingested so doctors image live ORGAN FUNCTION (blood perfusion, kidney clearance, thyroid uptake, bone metabolism).',
      'Technetium-99m (⁹⁹ᵐTc) is the workhorse of >80% of nuclear medicine scans because it meets four ideal criteria: (1) emits PURE γ rays (no α or β⁻ that would dump high local dose inside organs), (2) ideal 140 keV photon energy (exits the body cleanly yet is efficiently absorbed by a NaI crystal), (3) convenient ~6 h physical half-life (long enough to prepare and scan, short enough to clear rapidly), and (4) versatile chemistry (binds easily to many organ-specific pharmaceuticals).',
      'A GAMMA CAMERA consists of four stacked layers: a thick honeycomb LEAD COLLIMATOR (blocks oblique γ rays so only photons travelling straight up reach the crystal, forming a sharp image), a sodium iodide NaI(Tl) SCINTILLATOR crystal (converts each 140 keV γ photon into thousands of visible light photons), an array of PHOTOMULTIPLIER TUBES (PMTs, converting faint flashes into electrical pulses), and a computer that computes each event’s (x, y) centroid.',
      'There is an unavoidable resolution–sensitivity trade-off in the lead collimator: narrower, longer lead holes produce sharper spatial resolution but block >99.9% of emitted γ rays, requiring longer scan times or higher dose.',
      'Radioactive iodine-131 (¹³¹I, t½ = 8 days, β⁻ + γ emitter) concentrates selectively in the thyroid gland; low doses image thyroid function, while high doses deliberately harness the short-range β⁻ particles to destroy overactive or cancerous thyroid cells locally.'
    ],
    walkthrough: [
      {
        step: 'Observe the Lead Collimator & Scintillation Crystal in Action',
        instruction:
          'Select ⁹⁹ᵐTc imaging and inspect how oblique γ rays are absorbed by the honeycomb lead collimator while vertical γ rays strike the NaI(Tl) crystal, flashing light onto the PMT array to build up the live organ image.'
      },
      {
        step: 'Compare Collimator Hole Width: Resolution vs. Sensitivity',
        instruction:
          'Adjust the lead collimator resolution setting (fine vs coarse holes) and compare image sharpness against detected count rate (Audio (M)). Note how wider holes boost count rate at the expense of blurring.'
      },
      {
        step: 'Analyze Physical, Biological & Effective Half-Life on Lab Graph',
        instruction:
          'Open Lab Graph (G) and vary physical half-life t_p and biological clearance half-life t_b. Confirm that the combined patient retention curve decays with t_eff = (t_p t_b)/(t_p + t_b), ALWAYS faster than the shorter of t_p or t_b.'
      },
      {
        step: 'Contrast Diagnostic ⁹⁹ᵐTc Against Therapeutic ¹³¹I',
        instruction:
          'Switch from ⁹⁹ᵐTc (pure γ, 6 h) to ¹³¹I (β⁻ + γ, 8 d) and toggle BG (B) to compare background noise and local organ dose, highlighting why pure γ is preferred for diagnosis while β⁻ is used for targeted therapy.'
      }
    ],
    examTips: [
      'HIGH-FREQUENCY EXAM QUESTION: Give THREE reasons why ⁹⁹ᵐTc is ideal as a medical tracer: (1) PURE γ emitter (exits the body for external detection without causing intense internal α/β ionization); (2) SHORT half-life (~6 h, long enough for the scan yet decays away rapidly to minimize patient dose); (3) easily produced on-site from a ⁹⁹Mo generator and chemically versatile.',
      'EFFECTIVE HALF-LIFE CHECK: Always verify that your calculated t_eff is STRICTLY LESS than BOTH t_p and t_b! For example, if t_p = 6 h and t_b = 12 h, 1/t_eff = 1/6 + 1/12 = 3/12 → t_eff = 4 h (NEVER add them to get 18 h!).',
      'Why does a gamma camera NEED a lead collimator? Because γ rays cannot be focused by glass lenses or mirrors; without parallel lead channels blocking angled photons, every point of the scintillator would receive γ rays from the whole body, giving a uniform grey blur instead of an image!',
      'Explain why an α emitter is NEVER used as a diagnostic imaging tracer: α particles cannot escape the patient’s body to reach the camera AND they deposit massive destructive energy (w_R = 20) inside living tissues.'
    ]
  },

  petScanAnnihilation: {
    title: 'PET Scan & Electron–Positron Annihilation',
    category: 'Applications, Medical & Safety',
    summary:
      'Visualizes Positron Emission Tomography (PET) using ¹⁸F-FDG inside a 3D ring of gamma detectors, connecting β⁺ decay and matter–antimatter electron–positron annihilation into two back-to-back 511 keV γ photons with coincidence Line-of-Response (LOR) image reconstruction.',
    equations: [
      {
        label: 'Fluorine-18 Positron Emission (β⁺ Decay)',
        latex: '{}^{18}_{9}\\text{F} \\longrightarrow {}^{18}_{8}\\text{O} + {}^{0}_{+1}e + \\nu_e \\quad (t_{1/2} = 110\\text{ min})',
        note: '¹⁸F is chemically attached to glucose to form ¹⁸F-FDG, which accumulates strongly in high-metabolism tissues such as tumours and active brain regions.'
      },
      {
        label: 'Electron–Positron Annihilation',
        latex: 'e^- + e^+ \\longrightarrow \\gamma_1 + \\gamma_2',
        note: 'A single photon is FORBIDDEN by momentum conservation; two identical γ photons must fly apart in opposite directions (180°).'
      },
      {
        label: 'Energy & Wavelength of Each Annihilation Photon',
        latex: 'E_\\gamma = m_e c^2 = (9.11 \\times 10^{-31}\\text{ kg})(3.00 \\times 10^8\\text{ m s}^{-1})^2 = 8.19 \\times 10^{-14}\\text{ J} = 511\\text{ keV}',
        note: 'Total rest-mass energy 2m_e c² = 1.022 MeV splits equally between the two photons, giving λ = hc/E_γ = 2.43 × 10⁻¹² m (2.43 pm).'
      },
      {
        label: 'Time-of-Flight (TOF) Localization Along LOR',
        latex: '\\Delta x = \\frac{c\\,\\Delta t}{2}',
        note: 'Measuring the nanosecond arrival-time difference Δt between opposite detectors narrows down WHERE along the Line of Response the annihilation happened.'
      }
    ],
    concepts: [
      'PET scanning injects a patient with a positron-emitting tracer—most commonly fluorodeoxyglucose (¹⁸F-FDG, t½ = 110 min), a glucose analogue rapidly absorbed by metabolically hyperactive cancer cells, heart muscle, and active brain areas.',
      'Each emitted positron (e⁺) travels less than ~1 mm through tissue before slowing nearly to rest and colliding with a nearby atomic electron (e⁻); the particle–antiparticle pair ANNIHILATES completely, converting 100% of their combined rest mass (2m_e) into pure electromagnetic energy.',
      'Because the e⁺–e⁻ pair is essentially at rest before annihilation (net momentum ≈ 0), conservation of linear momentum requires TWO γ photons of equal energy (each E_γ = m_e c² = 511 keV = 0.511 MeV) emitted back-to-back at 180°.',
      'A full 360° ring of scintillation detectors surrounds the patient; whenever two opposite detectors register 511 keV photons within a tiny coincidence window (~5–10 ns), the computer draws a straight LINE OF RESPONSE (LOR) connecting them—electronic collimation that requires NO signal-blocking lead collimator!',
      'Intersecting thousands of LORs from all angles reconstructs a crisp 3D quantitative map of metabolic activity; because ¹⁸F has a short 110-minute half-life, hospitals need a nearby cyclotron to manufacture it fresh each day.'
    ],
    walkthrough: [
      {
        step: 'Drag the ¹⁸F-FDG Lesion Inside the 3D Detector Ring',
        instruction:
          'Drag the glowing metabolic lesion to different off-centre positions inside the PET ring (switch to 2D Top-Down view V for a clean cross-section). Watch pairs of 511 keV γ rays shoot out at 180° and illuminate opposing detector blocks.'
      },
      {
        step: 'Observe Coincidence Lines of Response (LOR) Reconstruct the Tumour',
        instruction:
          'Enable Audio (M) for coincidence pings and watch hundreds of LOR chords intersect cleanly right over the lesion. Check how moving the lesion off-centre shifts the arrival-time difference Δt = 2Δx/c on Lab Graph (G).'
      },
      {
        step: 'Verify E_γ = m_e c² = 511 keV in Both Unit Systems',
        instruction:
          'Press Unit Toggle (U) to switch between MeV/keV and SI Joules, confirming that 2 × 511 keV = 1.022 MeV = 1.637 × 10⁻¹³ J equals 2m_e c².'
      },
      {
        step: 'Test Random Background Coincidences with BG Toggle',
        instruction:
          'Toggle BG (B) on and off to see how stray uncorrelated γ events occasionally trigger false random coincidences, and why tight nanosecond coincidence timing and 511 keV energy windowing filter them out.'
      }
    ],
    examTips: [
      'CLASSIC DERIVATION QUESTION: Why MUST electron–positron annihilation at rest produce TWO photons in OPPOSITE directions rather than one 1.022 MeV photon? Because initial momentum is ZERO; a single photon always carries non-zero momentum p = E/c, which would violate CONSERVATION OF LINEAR MOMENTUM!',
      'Know the exact photon energy by heart: EACH annihilation photon carries m_e c² = 511 keV (0.511 MeV), NOT 1.022 MeV! (1.022 MeV is the TOTAL energy of both photons combined.)',
      'Why does PET achieve higher sensitivity and sharper imaging than a conventional single-photon gamma camera? Because coincidence detection provides ELECTRONIC COLLIMATION along the 180° LOR without needing a thick lead collimator that throws away >99.9% of photons.',
      'Be ready to explain a major logistical drawback of PET scanning: positron emitters like ¹⁸F (110 min), ¹¹C (20 min), and ¹⁵O (2 min) have very short half-lives, requiring an expensive on-site or nearby particle accelerator (cyclotron) to synthesize tracers.'
    ]
  },

  radiationSafetyDosimetry: {
    title: 'Radiation Dosimetry, Film Badge & ALARA Safety',
    category: 'Applications, Medical & Safety',
    summary:
      'Distinguishes absorbed dose (Gray) from biologically weighted equivalent and effective dose (Sievert), dissects how a multi-filter photographic film badge identifies α, β, and γ exposures, and lets you apply the three ALARA principles—Time, Distance, and Shielding.',
    equations: [
      {
        label: 'Absorbed Dose (Gray, Gy)',
        latex: 'D = \\frac{E}{m} \\quad (1\\text{ Gy} = 1\\text{ J kg}^{-1})',
        note: 'Measures raw ionizing energy E (in Joules) deposited per kilogram of absorbing tissue—independent of radiation type.'
      },
      {
        label: 'Equivalent Dose (Sievert, Sv)',
        latex: 'H = w_R \\, D \\quad (w_R = 1 \\text{ for } \\gamma, \\beta, \\text{X-rays};\\; w_R = 20 \\text{ for } \\alpha)',
        note: 'Accounts for biological damage density: 1 Gy of internal α radiation inflicts 20× more severe clustered DNA damage than 1 Gy of γ or β radiation!'
      },
      {
        label: 'Effective Dose Across Organs',
        latex: 'E_{\\text{eff}} = \\sum_T w_T H_T \\quad (\\text{total } \\sum w_T = 1)',
        note: 'Weights each organ’s equivalent dose H_T by its tissue sensitivity w_T (e.g. bone marrow, lungs, gonads are far more radiosensitive than skin).'
      },
      {
        label: 'ALARA Exposure Reduction (Time, Distance, Shielding)',
        latex: 'H \\propto \\frac{t}{r^2}\\,e^{-\\mu x} = \\frac{t}{r^2}\\left(\\frac{1}{2}\\right)^{x / \\text{HVL}}',
        note: 'Keep exposure time t minimal, maximize distance r (inverse-square law), and interpose appropriate high-Z lead/concrete shielding x.'
      }
    ],
    concepts: [
      'Ionizing radiation harms living tissue by breaking chemical bonds and creating reactive free radicals that damage cellular DNA—either killing cells outright (deterministic acute effects at high doses, >1 Sv) or causing mutations/cancer (stochastic probabilistic risk even at low doses).',
      'Crucial INTERNAL vs EXTERNAL hazard asymmetry: outside the body, α radiation is the LEAST hazardous because dead skin (~0.1 mm) and a few cm of air block it completely, while γ is the most hazardous external penetrating beam; INSIDE the body (inhaled radon gas or ingested α emitters), α is by FAR the MOST hazardous (w_R = 20!) because it dumps all its intense ionizing energy directly into living cells within micrometres.',
      'A personal FILM BADGE DOSIMETER encloses photographic film behind a window grid of different filters: Open window (darkened by α, β, γ), Thin plastic (blocks α; darkened by β + γ), Aluminium (blocks α and soft β), and Thick lead/tin (blocks α + β; darkened only by penetrating γ/X-rays)—comparing fogging across windows reveals both total dose and radiation types.',
      'ALARA stands for “As Low As Reasonably Achievable” and rests on three operational pillars: (1) TIME — minimize handling duration; (2) DISTANCE — use long tongs/forceps and stand back (doubling distance quarters dose by 1/r²); (3) SHIELDING — store sources in lead-lined pots and work behind lead glass or concrete barriers.',
      'Context for real-world doses: average natural background radiation is ~2.4 mSv/year (~0.007 mSv/day), a chest X-ray is ~0.05–0.1 mSv, a CT scan is ~5–10 mSv, occupational annual safety limit is typically 20 mSv/year, and acute whole-body doses above ~4–5 Sv (4000–5000 mSv) are potentially lethal without medical care.'
    ],
    walkthrough: [
      {
        step: 'Dissect the Multi-Filter Film Badge Dosimeter',
        instruction:
          'In Film Badge mode, expose the badge separately to α, β, γ, and mixed beams. Inspect the developed film shading behind Open Window, Plastic, Aluminium, and Lead filters to deduce which radiation types hit the worker.'
      },
      {
        step: 'Apply the Three ALARA Controls on the Safety Bench',
        instruction:
          'Switch to the ALARA Bench, keep BG (B) active and Audio (M) on, and vary Exposure Time t, Distance r, and Lead Shield Thickness x. Watch the equivalent dose meter (mSv) and Lab Graph (G) respond cleanly to t, 1/r², and (½)^(x/HVL).'
      },
      {
        step: 'Compare External vs. Internal Hazard for α, β, and γ',
        instruction:
          'Compare Absorbed Dose (Gy) versus Equivalent Dose (Sv = w_R · D) for identical energy depositions from γ (w_R = 1) versus ingested α (w_R = 20), observing the 20-fold biological damage jump.'
      },
      {
        step: 'Verify Safe School-Lab Handling Protocols',
        instruction:
          'Check how combining long forceps (increasing r from 2 cm to 20 cm → 100× dose reduction!) with brief handling time and lead-pot storage keeps student dose far below natural daily background.'
      }
    ],
    examTips: [
      'THE #1 RADIATION SAFETY CONTRAST: Always distinguish EXTERNAL vs INTERNAL hazard! Externally, γ is most dangerous (penetrates skin to deep organs) and α is least dangerous (stopped by dead skin); INTERNALLY (inhaled/ingested), α is MOST dangerous because its massive ionizing power (w_R = 20) destroys living cells right next to the source!',
      'Never confuse Gray (Gy) and Sievert (Sv): Gray (J kg⁻¹) is purely physical energy absorbed per kg; Sievert multiplies Gy by the radiation weighting factor w_R to express BIOLOGICAL harm (1 Gy of α = 20 Sv, whereas 1 Gy of γ = 1 Sv).',
      'Memorize standard HKDSE / A-Level school-lab safety precautions: (1) Always handle sources with long forceps/tongs (NEVER bare fingers); (2) Never point a source at yourself or others; (3) Return sources immediately to locked, lead-lined storage boxes with radiation hazard labels; (4) No eating, drinking, or touching face in the lab (prevents internal ingestion).',
      'Watch units carefully in dose calculations: 1 Sv = 1000 mSv = 10⁶ μSv. Never forget to multiply absorbed dose by w_R when asked for EQUIVALENT dose!'
    ]
  }
};
