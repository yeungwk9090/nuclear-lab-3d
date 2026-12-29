/**
 * 2 auto-gradable numerical calculation challenges for EACH of the 24 Nuclear Lab experiments
 * (48 calculation challenges total).
 *
 * Categories:
 * - Radiation Detection & Properties (6): gmTubeBackground, sparkCounterAlpha,
 *   cloudChamber, penetrationMysterySource, fieldDeflection, gammaInverseSquareHvl
 * - Atomic Structure & Radioactive Decay Laws (6): rutherfordScattering,
 *   nuclideStabilityChart, diceDecayAnalogue, protactiniumHalfLife,
 *   exponentialDecayActivity, decaySeriesChain
 * - Nuclear Energy, Fission & Fusion (6): massDefectBindingEnergy,
 *   fissionChainReaction, nuclearPowerReactor, nuclearFusionTokamak,
 *   stellarFusionChain, nuclearReactionQValue
 * - Applications, Medical Physics & Radiation Safety (6): radiometricDating,
 *   industrialIsotopes, xrayRadiography, medicalTracerGammaCamera,
 *   petScanAnnihilation, radiationSafetyDosimetry
 *
 * Locales:
 * - en: English (HKDSE / A-Level / IB Physics)
 * - zh-Hant: 繁體中文（HKDSE／台灣高中物理標準術語）
 * - zh-Hans: 简体中文（高中物理标准术语）
 */

export const NUMERICAL_CHALLENGES = {
  // ═══════════════════════════════════════════════════════════════════════
  // GROUP 1: RADIATION DETECTION & PROPERTIES (6 experiments)
  // ═══════════════════════════════════════════════════════════════════════

  gmTubeBackground: [
    {
      answer: 7.60,
      tolerance: 0.08,
      unit: 's⁻¹',
      prompt: {
        en: 'With no radioactive source present, a Geiger–Müller (GM) tube records 216 background counts over 6.0 minutes. When a radioactive sample is placed in front of the tube, it records 1476 counts over 3.0 minutes. Calculate the background-corrected count rate of the source (in s⁻¹).',
        'zh-Hant': '在沒有放射源的情況下，一個蓋革－彌勒管（GM 管）在 6.0 分鐘內記錄到 216 次本底計數。放上放射性樣品後，GM 管在 3.0 分鐘內記錄到 1476 次計數。求該放射源扣除本底後的校正計數率（以 s⁻¹ 為單位）。',
        'zh-Hans': '在没有放射源的情况下，一个盖革－弥勒管（GM 管）在 6.0 分钟内记录到 216 次本底计数。放上放射性样品后，GM 管在 3.0 分钟内记录到 1476 次计数。求该放射源扣除本底后的净计数率（以 s⁻¹ 为单位）。',
      },
      hint: {
        en: 'Convert both time intervals to seconds (6.0 min = 360 s, 3.0 min = 180 s), find the average background rate and total rate in s⁻¹, then subtract: C_corr = C_total − C_bg.',
        'zh-Hant': '先把兩個時間間隔換算成秒（6.0 min = 360 s，3.0 min = 180 s），分別計算本底計數率與總計數率（單位 s⁻¹），再相減：C_校正 = C_總 − C_本底。',
        'zh-Hans': '先将两个时间间隔换算为秒（6.0 min = 360 s，3.0 min = 180 s），分别计算本底计数率与总计数率（单位 s⁻¹），再相减：C_净 = C_总 − C_本底。',
      },
      solution: {
        en: 'C_bg = 216 / (6.0 × 60) = 216 / 360 = 0.60 s⁻¹. C_total = 1476 / (3.0 × 60) = 1476 / 180 = 8.20 s⁻¹. Corrected count rate = 8.20 − 0.60 = 7.60 s⁻¹.',
        'zh-Hant': 'C_本底 = 216 / (6.0 × 60) = 216 / 360 = 0.60 s⁻¹；C_總 = 1476 / (3.0 × 60) = 1476 / 180 = 8.20 s⁻¹。校正計數率 = 8.20 − 0.60 = 7.60 s⁻¹。',
        'zh-Hans': 'C_本底 = 216 / (6.0 × 60) = 216 / 360 = 0.60 s⁻¹；C_总 = 1476 / (3.0 × 60) = 1476 / 180 = 8.20 s⁻¹。净计数率 = 8.20 − 0.60 = 7.60 s⁻¹。',
      },
    },
    {
      answer: 1250,
      tolerance: 10,
      unit: 's⁻¹',
      prompt: {
        en: 'A GM tube has a dead time τ = 2.0 × 10⁻⁴ s (200 µs). When measuring an intense source, the tube records an observed count rate R_m = 1000 s⁻¹. Using the dead-time correction formula R_true = R_m / (1 − R_m τ), calculate the true arrival rate R_true (in s⁻¹).',
        'zh-Hant': '一個 GM 管的死時間為 τ = 2.0 × 10⁻⁴ s（200 µs）。量度強放射源時，實測計數率為 R_m = 1000 s⁻¹。利用死時間校正公式 R_true = R_m / (1 − R_m τ)，求真實粒子到達率 R_true（以 s⁻¹ 為單位）。',
        'zh-Hans': '一个 GM 管的死时间为 τ = 2.0 × 10⁻⁴ s（200 µs）。测量强放射源时，实测计数率为 R_m = 1000 s⁻¹。利用死时间修正公式 R_true = R_m / (1 − R_m τ)，求真实粒子到达率 R_true（以 s⁻¹ 为单位）。',
      },
      hint: {
        en: 'First evaluate the dead-time fraction R_m τ = 1000 × 2.0 × 10⁻⁴ = 0.20, then divide R_m by (1 − R_m τ).',
        'zh-Hant': '先計算死時間佔空比 R_m τ = 1000 × 2.0 × 10⁻⁴ = 0.20，再以 R_m 除以 (1 − R_m τ)。',
        'zh-Hans': '先计算死时间占比 R_m τ = 1000 × 2.0 × 10⁻⁴ = 0.20，再用 R_m 除以 (1 − R_m τ)。',
      },
      solution: {
        en: 'R_m τ = 1000 × 2.0 × 10⁻⁴ = 0.20, so the tube is insensitive 20% of the time. R_true = 1000 / (1 − 0.20) = 1000 / 0.80 = 1250 s⁻¹.',
        'zh-Hant': 'R_m τ = 1000 × 2.0 × 10⁻⁴ = 0.20（管子有 20% 時間處於不靈敏狀態）。R_true = 1000 / (1 − 0.20) = 1000 / 0.80 = 1250 s⁻¹。',
        'zh-Hans': 'R_m τ = 1000 × 2.0 × 10⁻⁴ = 0.20（管子有 20% 的时间处于不灵敏状态）。R_true = 1000 / (1 − 0.20) = 1000 / 0.80 = 1250 s⁻¹。',
      },
    },
  ],

  sparkCounterAlpha: [
    {
      answer: 4000,
      tolerance: 40,
      unit: 'mm⁻¹',
      prompt: {
        en: 'An α particle with initial kinetic energy 5.44 MeV travels a range of 4.0 cm (40 mm) in dry air before coming to rest. If creating each ion pair in air requires an average energy of 34.0 eV, calculate the average number of ion pairs produced per millimetre along its track (in mm⁻¹).',
        'zh-Hant': '一個初動能為 5.44 MeV 的 α 粒子在乾燥空氣中行進 4.0 cm（40 mm）射程後完全停下。若在空氣中每產生一對離子平均耗能 34.0 eV，求該 α 粒子沿徑跡平均每毫米產生的離子對數（以 mm⁻¹ 為單位）。',
        'zh-Hans': '一个初动能为 5.44 MeV 的 α 粒子在干燥空气中行进 4.0 cm（40 mm）射程后完全停下。若在空气中每产生一对离子平均耗能 34.0 eV，求该 α 粒子沿径迹平均每毫米产生的离子对数（以 mm⁻¹ 为单位）。',
      },
      hint: {
        en: 'Convert 5.44 MeV to eV (5.44 × 10⁶ eV), divide by 34.0 eV to get total ion pairs, then divide by the range 40 mm.',
        'zh-Hant': '先把 5.44 MeV 換算為 5.44 × 10⁶ eV，除以 34.0 eV 求總離子對數，再除以射程 40 mm。',
        'zh-Hans': '先将 5.44 MeV 换算为 5.44 × 10⁶ eV，除以 34.0 eV 得总离子对数，再除以射程 40 mm。',
      },
      solution: {
        en: 'Total ion pairs = (5.44 × 10⁶ eV) / 34.0 eV = 1.60 × 10⁵. Average ionization density = (1.60 × 10⁵) / 40 mm = 4000 ion pairs mm⁻¹.',
        'zh-Hant': '總離子對數 = (5.44 × 10⁶ eV) / 34.0 eV = 1.60 × 10⁵ 對；平均每毫米電離密度 = (1.60 × 10⁵) / 40 mm = 4000 mm⁻¹。',
        'zh-Hans': '总离子对数 = (5.44 × 10⁶ eV) / 34.0 eV = 1.60 × 10⁵ 对；平均每毫米电离密度 = (1.60 × 10⁵) / 40 mm = 4000 mm⁻¹。',
      },
    },
    {
      answer: 1.63,
      tolerance: 0.03,
      unit: '×10⁷ m s⁻¹',
      prompt: {
        en: 'An α particle emitted by ²⁴¹Am has kinetic energy E_k = 5.49 MeV and mass m_α = 6.64 × 10⁻²⁷ kg. Taking 1 MeV = 1.60 × 10⁻¹³ J, calculate the non-relativistic speed v of the α particle, in units of 10⁷ m s⁻¹.',
        'zh-Hant': '²⁴¹Am 放出的 α 粒子動能為 E_k = 5.49 MeV，質量為 m_α = 6.64 × 10⁻²⁷ kg。取 1 MeV = 1.60 × 10⁻¹³ J，求該 α 粒子的非相對論速率 v（以 10⁷ m s⁻¹ 為單位）。',
        'zh-Hans': '²⁴¹Am 放出的 α 粒子动能为 E_k = 5.49 MeV，质量为 m_α = 6.64 × 10⁻²⁷ kg。取 1 MeV = 1.60 × 10⁻¹³ J，求该 α 粒子的非相对论速率 v（以 10⁷ m s⁻¹ 为单位）。',
      },
      hint: {
        en: 'Convert E_k to joules, then apply E_k = ½ m_α v² ⇒ v = √(2 E_k / m_α) and divide the answer by 10⁷.',
        'zh-Hant': '先把 E_k 換算成焦耳（J），再利用 E_k = ½ m_α v² 得 v = √(2 E_k / m_α)，最後除以 10⁷。',
        'zh-Hans': '先将 E_k 换算为焦耳（J），再由 E_k = ½ m_α v² 得 v = √(2 E_k / m_α)，最后除以 10⁷。',
      },
      solution: {
        en: 'E_k = 5.49 × 1.60 × 10⁻¹³ = 8.784 × 10⁻¹³ J. v = √(2 × 8.784 × 10⁻¹³ / 6.64 × 10⁻²⁷) = √(2.646 × 10¹⁴) = 1.63 × 10⁷ m s⁻¹ (~5.4% of c).',
        'zh-Hant': 'E_k = 5.49 × 1.60 × 10⁻¹³ = 8.784 × 10⁻¹³ J；v = √(2 × 8.784 × 10⁻¹³ / 6.64 × 10⁻²⁷) = 1.63 × 10⁷ m s⁻¹（約為光速的 5.4%）。',
        'zh-Hans': 'E_k = 5.49 × 1.60 × 10⁻¹³ = 8.784 × 10⁻¹³ J；v = √(2 × 8.784 × 10⁻¹³ / 6.64 × 10⁻²⁷) = 1.63 × 10⁷ m s⁻¹（约为光速的 5.4%）。',
      },
    },
  ],

  cloudChamber: [
    {
      answer: 53,
      tolerance: 0.5,
      unit: '°',
      prompt: {
        en: 'In a cloud chamber filled with helium gas, an incident α particle collides elastically with a stationary helium nucleus of equal mass, forming a forked track. If one outgoing branch makes an angle of 37° with the incident direction, what angle θ₂ does the other branch make with the incident direction (in °)?',
        'zh-Hant': '在充滿氦氣的雲室中，一個入射 α 粒子與靜止且質量相等的氦原子核發生彈性碰撞，留下分叉徑跡。若其中一條出射徑跡與原入射方向夾角為 37°，求另一條出射徑跡與原入射方向的夾角 θ₂（以 ° 為單位）。',
        'zh-Hans': '在充满氦气的云室中，一个入射 α 粒子与静止且质量相等的氦原子核发生弹性碰撞，留下分叉径迹。若其中一条出射径迹与原入射方向夹角为 37°，求另一条出射径迹与原入射方向的夹角 θ₂（以 ° 为单位）。',
      },
      hint: {
        en: 'For a non-head-on elastic collision between two equal masses (one initially at rest), conservation of momentum and kinetic energy requires the two outgoing tracks to be perpendicular (θ₁ + θ₂ = 90°).',
        'zh-Hant': '兩個等質量粒子（其一靜止）發生非正面彈性碰撞時，由動量守恆與動能守恆可證兩出射方向互相垂直（θ₁ + θ₂ = 90°）。',
        'zh-Hans': '两个等质量粒子（其一静止）发生非正碰弹性碰撞时，由动量守恒与动能守恒可证两出射方向互相垂直（θ₁ + θ₂ = 90°）。',
      },
      solution: {
        en: 'Momentum conservation gives v₀ = v₁ + v₂ and kinetic energy conservation gives v₀² = v₁² + v₂², so v₁ · v₂ = 0 (a 90° fork). Hence θ₂ = 90° − 37° = 53°.',
        'zh-Hant': '動量守恆得 v₀ = v₁ + v₂，動能守恆得 v₀² = v₁² + v₂²，由勾股定理可知兩出射速度垂直（夾角 90°），故 θ₂ = 90° − 37° = 53°。',
        'zh-Hans': '动量守恒得 v₀ = v₁ + v₂，动能守恒得 v₀² = v₁² + v₂²，由勾股定理可知两出射速度垂直（夹角 90°），故 θ₂ = 90° − 37° = 53°。',
      },
    },
    {
      answer: 4.59,
      tolerance: 0.05,
      unit: 'MeV',
      prompt: {
        en: 'An α-particle track photographed in a diffusion cloud chamber produces a total of 1.35 × 10⁵ ion pairs in air before stopping. Given that an average of 34.0 eV is expended per ion pair, calculate the initial kinetic energy of the α particle (in MeV).',
        'zh-Hant': '擴散雲室拍到的一條 α 粒子徑跡在完全停下前共在空氣中產生了 1.35 × 10⁵ 對離子。若每產生一對離子平均耗能 34.0 eV，求該 α 粒子的初動能（以 MeV 為單位）。',
        'zh-Hans': '扩散云室拍到的一条 α 粒子径迹在完全停下前共在空气中产生了 1.35 × 10⁵ 对离子。若每产生一对离子平均耗能 34.0 eV，求该 α 粒子的初动能（以 MeV 为单位）。',
      },
      hint: {
        en: 'Multiply the number of ion pairs by 34.0 eV, then divide by 10⁶ to express the energy in MeV.',
        'zh-Hant': '將總離子對數乘以 34.0 eV 得到總能量（eV），再除以 10⁶ 換算成 MeV。',
        'zh-Hans': '将总离子对数乘以 34.0 eV 得到总能量（eV），再除以 10⁶ 换算成 MeV。',
      },
      solution: {
        en: 'E_k = (1.35 × 10⁵) × 34.0 eV = 4.59 × 10⁶ eV = 4.59 MeV.',
        'zh-Hant': 'E_k = (1.35 × 10⁵) × 34.0 eV = 4.59 × 10⁶ eV = 4.59 MeV。',
        'zh-Hans': 'E_k = (1.35 × 10⁵) × 34.0 eV = 4.59 × 10⁶ eV = 4.59 MeV。',
      },
    },
  ],

  penetrationMysterySource: [
    {
      answer: 280,
      tolerance: 2,
      unit: 'min⁻¹',
      prompt: {
        en: 'A mixed radioactive source is placed 2 cm from a GM tube in a lab with a background count rate of 30 min⁻¹. Recorded total count rates are: no absorber = 650 min⁻¹; sheet of paper = 410 min⁻¹; 5 mm aluminium plate = 130 min⁻¹; thick lead block = 30 min⁻¹. Calculate the count rate due to β radiation alone (in min⁻¹).',
        'zh-Hant': '一個混合放射源置於距離 GM 管 2 cm 處，實驗室本底計數率為 30 min⁻¹。在不同擋片下測得的總計數率為：無擋片 = 650 min⁻¹；白紙 = 410 min⁻¹；5 mm 鋁片 = 130 min⁻¹；厚鉛塊 = 30 min⁻¹。求單由 β 射線貢獻的計數率（以 min⁻¹ 為單位）。',
        'zh-Hans': '一个混合放射源置于距离 GM 管 2 cm 处，实验室本底计数率为 30 min⁻¹。在不同挡片下测得的总计数率为：无挡片 = 650 min⁻¹；白纸 = 410 min⁻¹；5 mm 铝片 = 130 min⁻¹；厚铅块 = 30 min⁻¹。求单由 β 射线贡献的计数率（以 min⁻¹ 为单位）。',
      },
      hint: {
        en: 'Paper blocks α (leaving β + γ + BG = 410 min⁻¹), while 5 mm aluminium blocks both α and β (leaving γ + BG = 130 min⁻¹). Subtract these two readings.',
        'zh-Hant': '白紙擋住 α（剩下 β + γ + 本底 = 410 min⁻¹），而 5 mm 鋁片同時擋住 α 與 β（剩下 γ + 本底 = 130 min⁻¹），將兩者相減即得 β 計數率。',
        'zh-Hans': '白纸挡住 α（剩下 β + γ + 本底 = 410 min⁻¹），而 5 mm 铝片同时挡住 α 与 β（剩下 γ + 本底 = 130 min⁻¹），将两者相减即得 β 计数率。',
      },
      solution: {
        en: 'With paper: β + γ + BG = 410 min⁻¹. With 5 mm Al: γ + BG = 130 min⁻¹. Therefore β alone = 410 − 130 = 280 min⁻¹. (Check: α = 650 − 410 = 240, γ = 130 − 30 = 100, and 240 + 280 + 100 + 30 = 650 min⁻¹.)',
        'zh-Hant': '插入紙後：β + γ + 本底 = 410 min⁻¹；插入 5 mm 鋁片後：γ + 本底 = 130 min⁻¹。故 β 計數率 = 410 − 130 = 280 min⁻¹（核對：α = 240，γ = 100，240 + 280 + 100 + 30 = 650 min⁻¹）。',
        'zh-Hans': '插入纸后：β + γ + 本底 = 410 min⁻¹；插入 5 mm 铝片后：γ + 本底 = 130 min⁻¹。故 β 计数率 = 410 − 130 = 280 min⁻¹（核对：α = 240，γ = 100，240 + 280 + 100 + 30 = 650 min⁻¹）。',
      },
    },
    {
      answer: 33.3,
      tolerance: 0.5,
      unit: '%',
      prompt: {
        en: 'A mystery source is tested in a room with background rate 0.50 s⁻¹. The GM tube records 18.50 s⁻¹ with no absorber, 18.50 s⁻¹ with a sheet of paper, and 6.50 s⁻¹ with a 5 mm aluminium plate (assume negligible γ attenuation in 5 mm Al). What percentage of the source’s corrected detected count rate is due to γ radiation (in %)?',
        'zh-Hant': '在一個本底計數率為 0.50 s⁻¹ 的實驗室中測試未知放射源：無擋片時 GM 管讀數為 18.50 s⁻¹，插入白紙後仍為 18.50 s⁻¹，換上 5 mm 鋁片後降至 6.50 s⁻¹（假設 5 mm 鋁片對 γ 射線的吸收可忽略）。求該放射源校正總計數率中，γ 射線所佔的百分比（以 % 為單位）。',
        'zh-Hans': '在一个本底计数率为 0.50 s⁻¹ 的实验室中测试未知放射源：无挡片时 GM 管读数为 18.50 s⁻¹，插入白纸后仍为 18.50 s⁻¹，换上 5 mm 铝片后降至 6.50 s⁻¹（假设 5 mm 铝片对 γ 射线的吸收可忽略）。求该放射源净总计数率中，γ 射线所占的百分比（以 % 为单位）。',
      },
      hint: {
        en: 'Subtract the 0.50 s⁻¹ background from both the unshielded reading (total corrected) and the 5 mm Al reading (γ corrected), then compute (C_γ / C_total_corr) × 100%.',
        'zh-Hant': '先把無擋片讀數與鋁片讀數各自減去 0.50 s⁻¹ 本底，求得總校正計數率與 γ 校正計數率，再算 (C_γ / C_總校正) × 100%。',
        'zh-Hans': '先将无挡片读数与铝片读数各自减去 0.50 s⁻¹ 本底，求得总净计数率与 γ 净计数率，再算 (C_γ / C_总净) × 100%。',
      },
      solution: {
        en: 'Total corrected = 18.50 − 0.50 = 18.00 s⁻¹. After 5 mm Al (β stopped), γ corrected = 6.50 − 0.50 = 6.00 s⁻¹. Percentage of γ = (6.00 / 18.00) × 100% = 33.3%.',
        'zh-Hant': '總校正計數率 = 18.50 − 0.50 = 18.00 s⁻¹；5 mm 鋁片擋住 β 後，γ 校正計數率 = 6.50 − 0.50 = 6.00 s⁻¹。γ 佔比 = (6.00 / 18.00) × 100% = 33.3%。',
        'zh-Hans': '总净计数率 = 18.50 − 0.50 = 18.00 s⁻¹；5 mm 铝片挡住 β 后，γ 净计数率 = 6.50 − 0.50 = 6.00 s⁻¹。γ 占比 = (6.00 / 18.00) × 100% = 33.3%。',
      },
    },
  ],

  fieldDeflection: [
    {
      answer: 41.5,
      tolerance: 0.5,
      unit: 'cm',
      prompt: {
        en: 'An α particle (mass m = 6.64 × 10⁻²⁷ kg, charge q = +2e = 3.20 × 10⁻¹⁹ C) enters a uniform magnetic field B = 0.80 T perpendicularly at speed v = 1.60 × 10⁷ m s⁻¹. Calculate the radius of curvature r of its circular path (in cm).',
        'zh-Hant': '一個 α 粒子（質量 m = 6.64 × 10⁻²⁷ kg，電荷 q = +2e = 3.20 × 10⁻¹⁹ C）以速率 v = 1.60 × 10⁷ m s⁻¹ 垂直射入磁感應強度 B = 0.80 T 的均勻磁場。求其圓周運動軌跡的曲率半徑 r（以 cm 為單位）。',
        'zh-Hans': '一个 α 粒子（质量 m = 6.64 × 10⁻²⁷ kg，电荷 q = +2e = 3.20 × 10⁻¹⁹ C）以速率 v = 1.60 × 10⁷ m s⁻¹ 垂直射入磁感应强度 B = 0.80 T 的均匀磁场。求其圆周运动轨迹的曲率半径 r（以 cm 为单位）。',
      },
      hint: {
        en: 'Equate the magnetic Lorentz force to centripetal force: qvB = mv²/r ⇒ r = mv / (qB), then convert metres to centimetres.',
        'zh-Hant': '令洛倫茲力提供向心力：qvB = mv²/r ⇒ r = mv / (qB)，算得米（m）後再換算為厘米（cm）。',
        'zh-Hans': '令洛伦兹力提供向心力：qvB = mv²/r ⇒ r = mv / (qB)，算出米（m）后再换算为厘米（cm）。',
      },
      solution: {
        en: 'r = mv / (qB) = (6.64 × 10⁻²⁷ × 1.60 × 10⁷) / (3.20 × 10⁻¹⁹ × 0.80) = (1.0624 × 10⁻¹⁹) / (2.56 × 10⁻¹⁹) = 0.415 m = 41.5 cm.',
        'zh-Hant': 'r = mv / (qB) = (6.64 × 10⁻²⁷ × 1.60 × 10⁷) / (3.20 × 10⁻¹⁹ × 0.80) = 0.415 m = 41.5 cm。',
        'zh-Hans': 'r = mv / (qB) = (6.64 × 10⁻²⁷ × 1.60 × 10⁷) / (3.20 × 10⁻¹⁹ × 0.80) = 0.415 m = 41.5 cm。',
      },
    },
    {
      answer: 7.03,
      tolerance: 0.12,
      unit: 'mm',
      prompt: {
        en: 'A β⁻ particle (m = 9.11 × 10⁻³¹ kg, |q| = 1.60 × 10⁻¹⁹ C, treated non-relativistically) enters a uniform vertical electric field E = 2.0 × 10⁴ N C⁻¹ horizontally at speed v = 2.0 × 10⁷ m s⁻¹ between plates of length L = 4.0 cm. Calculate its vertical deflection y upon exiting the plates (in mm).',
        'zh-Hant': '一個 β⁻ 粒子（m = 9.11 × 10⁻³¹ kg，|q| = 1.60 × 10⁻¹⁹ C，按非相對論處理）以水平速率 v = 2.0 × 10⁷ m s⁻¹ 射入長度 L = 4.0 cm、場強 E = 2.0 × 10⁴ N C⁻¹ 的均勻豎直電場中。求它飛出極板時的豎直偏轉距離 y（以 mm 為單位）。',
        'zh-Hans': '一个 β⁻ 粒子（m = 9.11 × 10⁻³¹ kg，|q| = 1.60 × 10⁻¹⁹ C，按非相对论处理）以水平速率 v = 2.0 × 10⁷ m s⁻¹ 射入长度 L = 4.0 cm、场强 E = 2.0 × 10⁴ N C⁻¹ 的均匀竖直电场中。求它飞出极板时的竖直偏转距离 y（以 mm 为单位）。',
      },
      hint: {
        en: 'Find transit time t = L/v, vertical acceleration a = eE/m, and parabolic deflection y = ½ a t². Convert metres to mm.',
        'zh-Hant': '先求穿過極板時間 t = L/v，再求豎直加速度 a = eE/m，代入拋體偏轉公式 y = ½ a t²，最後換算為 mm。',
        'zh-Hans': '先求穿过极板时间 t = L/v，再求竖直加速度 a = eE/m，代入类平抛偏转公式 y = ½ a t²，最后换算为 mm。',
      },
      solution: {
        en: 't = 0.040 / (2.0 × 10⁷) = 2.0 × 10⁻⁹ s. a = (1.60 × 10⁻¹⁹ × 2.0 × 10⁴) / (9.11 × 10⁻³¹) = 3.513 × 10¹⁵ m s⁻². y = ½(3.513 × 10¹⁵)(2.0 × 10⁻⁹)² = 7.03 × 10⁻³ m = 7.03 mm.',
        'zh-Hant': 't = 0.040 / (2.0 × 10⁷) = 2.0 × 10⁻⁹ s；a = (1.60 × 10⁻¹⁹ × 2.0 × 10⁴) / (9.11 × 10⁻³¹) = 3.513 × 10¹⁵ m s⁻²；y = ½ a t² = 7.03 × 10⁻³ m = 7.03 mm。',
        'zh-Hans': 't = 0.040 / (2.0 × 10⁷) = 2.0 × 10⁻⁹ s；a = (1.60 × 10⁻¹⁹ × 2.0 × 10⁴) / (9.11 × 10⁻³¹) = 3.513 × 10¹⁵ m s⁻²；y = ½ a t² = 7.03 × 10⁻³ m = 7.03 mm。',
      },
    },
  ],

  gammaInverseSquareHvl: [
    {
      answer: 10.0,
      tolerance: 0.2,
      unit: 'cm',
      prompt: {
        en: 'A sealed γ source sits at an unknown dead-space offset d₀ behind the zero mark of a metre rule. When the GM tube stands at ruler readings d₁ = 20.0 cm and d₂ = 50.0 cm, the background-corrected count rates are C₁ = 400 s⁻¹ and C₂ = 100 s⁻¹ respectively. Using the inverse-square law C ∝ 1 / (d + d₀)², calculate d₀ (in cm).',
        'zh-Hant': '一個密封 γ 放射源凹陷於米尺零刻度線後方一段未知偏移距離 d₀ 處。當 GM 管分別位於米尺讀數 d₁ = 20.0 cm 與 d₂ = 50.0 cm 處時，扣除本底後的校正計數率分別為 C₁ = 400 s⁻¹ 與 C₂ = 100 s⁻¹。利用平方反比定律 C ∝ 1 / (d + d₀)²，求偏移距離 d₀（以 cm 為單位）。',
        'zh-Hans': '一个密封 γ 放射源凹陷于米尺零刻度线后方一段未知偏移距离 d₀ 处。当 GM 管分别位于米尺读数 d₁ = 20.0 cm 与 d₂ = 50.0 cm 处时，扣除本底后的净计数率分别为 C₁ = 400 s⁻¹ 与 C₂ = 100 s⁻¹。利用平方反比定律 C ∝ 1 / (d + d₀)²，求偏移距离 d₀（以 cm 为单位）。',
      },
      hint: {
        en: 'Take the square root of the ratio: √(C₁ / C₂) = (d₂ + d₀) / (d₁ + d₀), and solve the linear equation for d₀.',
        'zh-Hant': '對兩者比值開平方：√(C₁ / C₂) = (d₂ + d₀) / (d₁ + d₀)，再解一次方程求出 d₀。',
        'zh-Hans': '对两者比值开平方：√(C₁ / C₂) = (d₂ + d₀) / (d₁ + d₀)，再解一次方程求出 d₀。',
      },
      solution: {
        en: '√(400 / 100) = 2 = (50.0 + d₀) / (20.0 + d₀) ⇒ 40.0 + 2 d₀ = 50.0 + d₀ ⇒ d₀ = 10.0 cm.',
        'zh-Hant': '√(400 / 100) = 2 = (50.0 + d₀) / (20.0 + d₀) ⇒ 40.0 + 2 d₀ = 50.0 + d₀ ⇒ d₀ = 10.0 cm。',
        'zh-Hans': '√(400 / 100) = 2 = (50.0 + d₀) / (20.0 + d₀) ⇒ 40.0 + 2 d₀ = 50.0 + d₀ ⇒ d₀ = 10.0 cm。',
      },
    },
    {
      answer: 3.78,
      tolerance: 0.06,
      unit: 'cm',
      prompt: {
        en: 'A narrow beam of γ rays produces an unshielded corrected count rate of 800 s⁻¹. If the linear attenuation coefficient of lead for these γ rays is μ = 0.55 cm⁻¹, calculate the thickness x of lead required to reduce the corrected count rate to 100 s⁻¹ (in cm).',
        'zh-Hant': '一束窄 γ 射線在無屏蔽時的校正計數率為 800 s⁻¹。若鉛對該 γ 射線的線性衰減係數為 μ = 0.55 cm⁻¹，求使校正計數率降至 100 s⁻¹ 所需的鉛板厚度 x（以 cm 為單位）。',
        'zh-Hans': '一束窄 γ 射线在无屏蔽时的净计数率为 800 s⁻¹。若铅对该 γ 射线的线性衰减系数为 μ = 0.55 cm⁻¹，求使净计数率降至 100 s⁻¹ 所需的铅板厚度 x（以 cm 为单位）。',
      },
      hint: {
        en: 'Use I = I₀ e^(−μx) ⇒ x = ln(I₀ / I) / μ. (Notice 800 → 100 is also exactly 3 half-value layers, where HVL = ln 2 / μ!)',
        'zh-Hant': '利用衰減公式 I = I₀ e^(−μx) 得 x = ln(I₀ / I) / μ（亦可留意 800 降至 100 正好是 3 個半值層，而 HVL = ln 2 / μ）。',
        'zh-Hans': '利用衰减公式 I = I₀ e^(−μx) 得 x = ln(I₀ / I) / μ（也可留意 800 降至 100 正好是 3 个半值层，而 HVL = ln 2 / μ）。',
      },
      solution: {
        en: 'I₀ / I = 800 / 100 = 8 = 2³. x = ln(8) / 0.55 = (3 × 0.6931) / 0.55 = 2.0794 / 0.55 = 3.78 cm.',
        'zh-Hant': 'I₀ / I = 800 / 100 = 8 = 2³，故 x = ln(8) / 0.55 = (3 × 0.6931) / 0.55 = 3.78 cm。',
        'zh-Hans': 'I₀ / I = 800 / 100 = 8 = 2³，故 x = ln(8) / 0.55 = (3 × 0.6931) / 0.55 = 3.78 cm。',
      },
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP 2: ATOMIC STRUCTURE & RADIOACTIVE DECAY LAWS (6 experiments)
  // ═══════════════════════════════════════════════════════════════════════

  rutherfordScattering: [
    {
      answer: 45.5,
      tolerance: 0.6,
      unit: 'fm',
      prompt: {
        en: 'An α particle (charge +2e) with initial kinetic energy E_k = 5.00 MeV approaches a stationary gold nucleus (¹⁹⁷₇₉Au, charge +79e) head-on. Taking k = 8.99 × 10⁹ N m² C⁻² and e = 1.60 × 10⁻¹⁹ C, calculate the distance of closest approach d_min in femtometres (fm, where 1 fm = 10⁻¹⁵ m).',
        'zh-Hant': '一個初動能為 E_k = 5.00 MeV 的 α 粒子（電荷 +2e）正面射向靜止的金原子核（¹⁹⁷₇₉Au，電荷 +79e）。取 k = 8.99 × 10⁹ N m² C⁻² 與 e = 1.60 × 10⁻¹⁹ C，求兩者的最近距離 d_min（以飛米 fm 為單位，1 fm = 10⁻¹⁵ m）。',
        'zh-Hans': '一个初动能为 E_k = 5.00 MeV 的 α 粒子（电荷 +2e）正面射向静止的金原子核（¹⁹⁷₇₉Au，电荷 +79e）。取 k = 8.99 × 10⁹ N m² C⁻² 与 e = 1.60 × 10⁻¹⁹ C，求两者的最近距离 d_min（以飞米 fm 为单位，1 fm = 10⁻¹⁵ m）。',
      },
      hint: {
        en: 'At closest approach, all kinetic energy converts into electric potential energy: E_k = k(2e)(79e) / d_min. Remember to convert 5.00 MeV to joules (5.00 × 10⁶ × e).',
        'zh-Hant': '在最近距離處，初動能完全轉化為靜電勢能：E_k = k(2e)(79e) / d_min。記得把 5.00 MeV 換算成焦耳（5.00 × 10⁶ e）。',
        'zh-Hans': '在最近距离处，初动能完全转化为静电势能：E_k = k(2e)(79e) / d_min。注意将 5.00 MeV 换算成焦耳（5.00 × 10⁶ e）。',
      },
      solution: {
        en: 'd_min = k(2e)(79e) / (5.00 × 10⁶ e) = (158 × 8.99 × 10⁹ × 1.60 × 10⁻¹⁹) / (5.00 × 10⁶) = 4.55 × 10⁻¹⁴ m = 45.5 fm.',
        'zh-Hant': 'd_min = k(2e)(79e) / (5.00 × 10⁶ e) = (158 × 8.99 × 10⁹ × 1.60 × 10⁻¹⁹) / (5.00 × 10⁶) = 4.55 × 10⁻¹⁴ m = 45.5 fm。',
        'zh-Hans': 'd_min = k(2e)(79e) / (5.00 × 10⁶ e) = (158 × 8.99 × 10⁹ × 1.60 × 10⁻¹⁹) / (5.00 × 10⁶) = 4.55 × 10⁻¹⁴ m = 45.5 fm。',
      },
    },
    {
      answer: 20,
      tolerance: 0.5,
      unit: 'min⁻¹',
      prompt: {
        en: 'In a Rutherford α-scattering experiment, a ZnS detector positioned at scattering angle θ₁ = 60° records 180 flashes per minute. Using the Rutherford scattering relation N(θ) ∝ 1 / sin⁴(θ/2), calculate the predicted count rate at θ₂ = 120° (in min⁻¹).',
        'zh-Hant': '在盧瑟福 α 散射實驗中，位於散射角 θ₁ = 60° 的硫化鋅探測器每分鐘記錄到 180 次閃光。根據盧瑟福散射公式 N(θ) ∝ 1 / sin⁴(θ/2)，預測散射角 θ₂ = 120° 處的計數率（以 min⁻¹ 為單位）。',
        'zh-Hans': '在卢瑟福 α 散射实验中，位于散射角 θ₁ = 60° 的硫化锌探测器每分钟记录到 180 次闪光。根据卢瑟福散射公式 N(θ) ∝ 1 / sin⁴(θ/2)，预测散射角 θ₂ = 120° 处的计数率（以 min⁻¹ 为单位）。',
      },
      hint: {
        en: 'Take the ratio N(120°) / N(60°) = [sin(30°) / sin(60°)]⁴, where sin 30° = 1/2 and sin 60° = √3 / 2.',
        'zh-Hant': '列出比例 N(120°) / N(60°) = [sin(30°) / sin(60°)]⁴，代入 sin 30° = 1/2 與 sin 60° = √3 / 2。',
        'zh-Hans': '列出比例 N(120°) / N(60°) = [sin(30°) / sin(60°)]⁴，代入 sin 30° = 1/2 与 sin 60° = √3 / 2。',
      },
      solution: {
        en: 'sin(30°) / sin(60°) = (1/2) / (√3/2) = 1 / √3. Raising to the 4th power gives (1 / √3)⁴ = 1/9. Thus N(120°) = 180 / 9 = 20 min⁻¹.',
        'zh-Hant': 'sin(30°) / sin(60°) = (1/2) / (√3/2) = 1 / √3，四次方得 (1 / √3)⁴ = 1/9，故 N(120°) = 180 / 9 = 20 min⁻¹。',
        'zh-Hans': 'sin(30°) / sin(60°) = (1/2) / (√3/2) = 1 / √3，四次方得 (1 / √3)⁴ = 1/9，故 N(120°) = 180 / 9 = 20 min⁻¹。',
      },
    },
  ],

  nuclideStabilityChart: [
    {
      answer: 7.50,
      tolerance: 0.08,
      unit: 'fm',
      prompt: {
        en: 'Nuclear radii obey the empirical relation R = R₀ A^(1/3), where R₀ = 1.25 fm and A is the nucleon number. Calculate the approximate radius R of a polonium-216 nucleus (²¹⁶₈₄Po) (in fm).',
        'zh-Hant': '原子核半徑遵循經驗公式 R = R₀ A^(1/3)，其中 R₀ = 1.25 fm，A 為核子數（質量數）。求釙-216（²¹⁶₈₄Po）原子核的近似半徑 R（以 fm 為單位）。',
        'zh-Hans': '原子核半径遵循经验公式 R = R₀ A^(1/3)，其中 R₀ = 1.25 fm，A 为核子数（质量数）。求钋-216（²¹⁶₈₄Po）原子核的近似半径 R（以 fm 为单位）。',
      },
      hint: {
        en: 'Find the cube root of 216 (note that 6³ = 216) and multiply by R₀ = 1.25 fm.',
        'zh-Hant': '先求 216 的立方根（注意 6³ = 216），再乘以 R₀ = 1.25 fm。',
        'zh-Hans': '先求 216 的立方根（注意 6³ = 216），再乘以 R₀ = 1.25 fm。',
      },
      solution: {
        en: '216^(1/3) = 6.00, so R = 1.25 × 6.00 = 7.50 fm.',
        'zh-Hant': '216^(1/3) = 6.00，因此 R = 1.25 × 6.00 = 7.50 fm。',
        'zh-Hans': '216^(1/3) = 6.00，因此 R = 1.25 × 6.00 = 7.50 fm。',
      },
    },
    {
      answer: 137,
      tolerance: 0,
      unit: 'neutrons',
      prompt: {
        en: 'A thorium-232 nucleus (²³²₉₀Th) undergoes 2 successive α decays followed by 1 β⁻ decay. Calculate the neutron number N of the resulting daughter nucleus.',
        'zh-Hant': '一個釷-232 原子核（²³²₉₀Th）連續發生 2 次 α 衰變與 1 次 β⁻ 衰變。求最終所得子核的中子數 N。',
        'zh-Hans': '一个钍-232 原子核（²³²₉₀Th）连续发生 2 次 α 衰变与 1 次 β⁻ 衰变。求最终所得子核的中子数 N。',
      },
      hint: {
        en: 'Each α decay changes (A, Z) by (−4, −2) and each β⁻ decay changes (A, Z) by (0, +1). Find final A and Z, then compute N = A − Z.',
        'zh-Hant': '每次 α 衰變使 (A, Z) 改變 (−4, −2)，每次 β⁻ 衰變使 (A, Z) 改變 (0, +1)。求出最終 A 與 Z 後，算 N = A − Z。',
        'zh-Hans': '每次 α 衰变使 (A, Z) 改变 (−4, −2)，每次 β⁻ 衰变使 (A, Z) 改变 (0, +1)。求出最终 A 与 Z 后，算 N = A − Z。',
      },
      solution: {
        en: 'A_final = 232 − 2(4) = 224; Z_final = 90 − 2(2) + 1 = 87 (francium-224). Neutron number N = A − Z = 224 − 87 = 137.',
        'zh-Hant': 'A_終 = 232 − 2×4 = 224；Z_終 = 90 − 2×2 + 1 = 87（鈁-224）。中子數 N = A − Z = 224 − 87 = 137。',
        'zh-Hans': 'A_终 = 232 − 2×4 = 224；Z_终 = 90 − 2×2 + 1 = 87（钫-224）。中子数 N = A − Z = 224 − 87 = 137。',
      },
    },
  ],

  diceDecayAnalogue: [
    {
      answer: 3.80,
      tolerance: 0.06,
      unit: 'throws',
      prompt: {
        en: 'In a radioactive decay analogue, 400 fair 6-sided dice are thrown repeatedly and every die showing a "6" is removed (decay probability p = 1/6 per throw). Using the discrete decay law N_n = N₀(1 − p)ⁿ, calculate the exact theoretical half-life n₁/₂ (in throws).',
        'zh-Hant': '在放射性衰變模擬實驗中，反覆投擲 400 粒均勻六面骰子並移走每次擲出「6」的骰子（單次衰變機率 p = 1/6）。利用離散衰變公式 N_n = N₀(1 − p)ⁿ，求精確的理論半衰期 n₁/₂（以投擲次數 throws 為單位）。',
        'zh-Hans': '在放射性衰变模拟实验中，反复投掷 400 粒均匀六面骰子并移走每次掷出“6”的骰子（单次衰变概率 p = 1/6）。利用离散衰变公式 N_n = N₀(1 − p)ⁿ，求精确的理论半衰期 n₁/₂（以投掷次数 throws 为单位）。',
      },
      hint: {
        en: 'Set (1 − 1/6)ⁿ = (5/6)ⁿ = 0.5 and take natural logarithms: n₁/₂ = ln(0.5) / ln(5/6).',
        'zh-Hant': '令 (1 − 1/6)ⁿ = (5/6)ⁿ = 0.5，兩邊取自然對數得 n₁/₂ = ln(0.5) / ln(5/6)。',
        'zh-Hans': '令 (1 − 1/6)ⁿ = (5/6)ⁿ = 0.5，两边取自然对数得 n₁/₂ = ln(0.5) / ln(5/6)。',
      },
      solution: {
        en: '(5/6)^n₁/₂ = 0.5 ⇒ n₁/₂ = ln(0.5) / ln(5/6) = (−0.69315) / (−0.18232) = 3.80 throws.',
        'zh-Hant': '(5/6)^n₁/₂ = 0.5 ⇒ n₁/₂ = ln(0.5) / ln(5/6) = (−0.69315) / (−0.18232) = 3.80 次投擲。',
        'zh-Hans': '(5/6)^n₁/₂ = 0.5 ⇒ n₁/₂ = ln(0.5) / ln(5/6) = (−0.69315) / (−0.18232) = 3.80 次投掷。',
      },
    },
    {
      answer: 250,
      tolerance: 1,
      unit: 'dice',
      prompt: {
        en: 'A student starts a decay analogue with N₀ = 432 fair 6-sided dice, removing any die showing a "6" after each throw (p = 1/6). Calculate the expected number of undecayed dice remaining immediately after n = 3 throws.',
        'zh-Hant': '一名學生以 N₀ = 432 粒均勻六面骰子進行衰變模擬，每輪移走擲出「6」的骰子（p = 1/6）。求第 n = 3 輪投擲後期望剩餘的未衰變骰子數。',
        'zh-Hans': '一名学生以 N₀ = 432 粒均匀六面骰子进行衰变模拟，每轮移走掷出“6”的骰子（p = 1/6）。求第 n = 3 轮投掷后期望剩余的未衰变骰子数。',
      },
      hint: {
        en: 'The survival probability per throw is 5/6, so after 3 throws the expected remaining count is N₃ = N₀ × (5/6)³.',
        'zh-Hant': '每次投擲的留存機率為 5/6，故 3 輪後期望剩餘數為 N₃ = N₀ × (5/6)³。',
        'zh-Hans': '每次投掷的留存概率为 5/6，故 3 轮后期望剩余数为 N₃ = N₀ × (5/6)³。',
      },
      solution: {
        en: 'N₃ = 432 × (5/6)³ = 432 × (125 / 216) = 2 × 125 = 250 dice.',
        'zh-Hant': 'N₃ = 432 × (5/6)³ = 432 × (125 / 216) = 2 × 125 = 250 粒骰子。',
        'zh-Hans': 'N₃ = 432 × (5/6)³ = 432 × (125 / 216) = 2 × 125 = 250 粒骰子。',
      },
    },
  ],

  protactiniumHalfLife: [
    {
      answer: 69.3,
      tolerance: 0.8,
      unit: 's',
      prompt: {
        en: 'In a protactinium-234m half-life experiment, plotting ln(C − C_bg) against time t (in seconds) gives a best-fit straight line passing through (0 s, 4.60) and (120 s, 3.40). Calculate the experimental half-life t₁/₂ of ²³⁴ᵐPa (in s).',
        'zh-Hant': '在鏷-234m 半衰期實驗中，以 ln(C − C_bg) 對時間 t（單位：秒）作圖所得的最佳擬合直線經過 (0 s, 4.60) 與 (120 s, 3.40) 兩點。求 ²³⁴ᵐPa 的實驗半衰期 t₁/₂（以 s 為單位）。',
        'zh-Hans': '在镤-234m 半衰期实验中，以 ln(C − C_bg) 对时间 t（单位：秒）作图得到的最佳拟合直线经过 (0 s, 4.60) 与 (120 s, 3.40) 两点。求 ²³⁴ᵐPa 的实验半衰期 t₁/₂（以 s 为单位）。',
      },
      hint: {
        en: 'From ln(C − C_bg) = ln(C₀) − λt, find λ = −slope = (4.60 − 3.40) / 120, then evaluate t₁/₂ = ln(2) / λ.',
        'zh-Hant': '由 ln(C − C_bg) = ln(C₀) − λt 求得衰變常數 λ = −斜率 = (4.60 − 3.40) / 120，再計算 t₁/₂ = ln(2) / λ。',
        'zh-Hans': '由 ln(C − C_bg) = ln(C₀) − λt 求得衰变常数 λ = −斜率 = (4.60 − 3.40) / 120，再计算 t₁/₂ = ln(2) / λ。',
      },
      solution: {
        en: 'λ = −(3.40 − 4.60) / (120 − 0) = 1.20 / 120 = 0.0100 s⁻¹. t₁/₂ = ln(2) / 0.0100 = 0.6931 / 0.0100 = 69.3 s.',
        'zh-Hant': 'λ = −(3.40 − 4.60) / 120 = 0.0100 s⁻¹；t₁/₂ = ln(2) / 0.0100 = 69.3 s。',
        'zh-Hans': 'λ = −(3.40 − 4.60) / 120 = 0.0100 s⁻¹；t₁/₂ = ln(2) / 0.0100 = 69.3 s。',
      },
    },
    {
      answer: 45,
      tolerance: 0.5,
      unit: 's⁻¹',
      prompt: {
        en: 'A freshly shaken ²³⁴ᵐPa generator (t₁/₂ = 70.0 s) initially gives a total GM tube count rate of 185 s⁻¹ in a lab where the constant background count rate is 25 s⁻¹. Calculate the expected TOTAL count rate recorded by the GM tube after 210 s (in s⁻¹).',
        'zh-Hant': '剛搖晃好的 ²³⁴ᵐPa 產生器（t₁/₂ = 70.0 s）最初令 GM 管錄得 185 s⁻¹ 的總計數率，而實驗室恆定本底計數率為 25 s⁻¹。求 210 s 後 GM 管預期錄得的「總」計數率（以 s⁻¹ 為單位）。',
        'zh-Hans': '刚摇晃好的 ²³⁴ᵐPa 发生器（t₁/₂ = 70.0 s）最初使 GM 管录得 185 s⁻¹ 的总计数率，而实验室恒定本底计数率为 25 s⁻¹。求 210 s 后 GM 管预期录得的“总”计数率（以 s⁻¹ 为单位）。',
      },
      hint: {
        en: 'First subtract background (185 − 25 = 160 s⁻¹), decay that corrected rate over 210 / 70.0 = 3 half-lives, and finally ADD the constant 25 s⁻¹ background back!',
        'zh-Hant': '必須先扣除本底（185 − 25 = 160 s⁻¹），令校正計數率衰變 210 / 70.0 = 3 個半衰期，最後再加回恆定的 25 s⁻¹ 本底！',
        'zh-Hans': '必须先扣除本底（185 − 25 = 160 s⁻¹），使净计数率衰变 210 / 70.0 = 3 个半衰期，最后再加回恒定的 25 s⁻¹ 本底！',
      },
      solution: {
        en: 'Initial corrected rate = 185 − 25 = 160 s⁻¹. Number of half-lives n = 210 / 70.0 = 3. Corrected rate at 210 s = 160 / 2³ = 20 s⁻¹. Total recorded rate = 20 + 25 = 45 s⁻¹.',
        'zh-Hant': '初始校正計數率 = 185 − 25 = 160 s⁻¹；經歷半衰期數 n = 210 / 70.0 = 3；210 s 時校正計數率 = 160 / 2³ = 20 s⁻¹；最終總計數率 = 20 + 25 = 45 s⁻¹。',
        'zh-Hans': '初始净计数率 = 185 − 25 = 160 s⁻¹；经历半衰期数 n = 210 / 70.0 = 3；210 s 时净计数率 = 160 / 2³ = 20 s⁻¹；最终总计数率 = 20 + 25 = 45 s⁻¹。',
      },
    },
  ],

  exponentialDecayActivity: [
    {
      answer: 41.8,
      tolerance: 0.6,
      unit: 'GBq',
      prompt: {
        en: 'Calculate the initial activity A (in GBq, where 1 GBq = 10⁹ Bq) of a 1.00 mg pure sample of cobalt-60 (⁶⁰Co, molar mass 60.0 g mol⁻¹, half-life t₁/₂ = 5.27 years). Take 1 year = 3.156 × 10⁷ s and N_A = 6.02 × 10²³ mol⁻¹.',
        'zh-Hant': '求一份質量為 1.00 mg 的純鈷-60 樣品（⁶⁰Co，摩爾質量 60.0 g mol⁻¹，半衰期 t₁/₂ = 5.27 年）的初始放射活度 A（以 GBq 為單位，1 GBq = 10⁹ Bq）。取 1 年 = 3.156 × 10⁷ s，N_A = 6.02 × 10²³ mol⁻¹。',
        'zh-Hans': '求一份质量为 1.00 mg 的纯钴-60 样品（⁶⁰Co，摩尔质量 60.0 g mol⁻¹，半衰期 t₁/₂ = 5.27 年）的初始放射性活度 A（以 GBq 为单位，1 GBq = 10⁹ Bq）。取 1 年 = 3.156 × 10⁷ s，N_A = 6.02 × 10²³ mol⁻¹。',
      },
      hint: {
        en: 'Find N = (m / M) N_A (remember 1.00 mg = 1.00 × 10⁻³ g), convert t₁/₂ to seconds to find λ = ln(2) / t₁/₂, and compute A = λN in Bq, then divide by 10⁹.',
        'zh-Hant': '先由 N = (m / M) N_A 求核數（注意 1.00 mg = 1.00 × 10⁻³ g），再把 t₁/₂ 換成秒求 λ = ln(2) / t₁/₂，算 A = λN 後除以 10⁹ 得 GBq。',
        'zh-Hans': '先由 N = (m / M) N_A 求核数（注意 1.00 mg = 1.00 × 10⁻³ g），再将 t₁/₂ 换算成秒求 λ = ln(2) / t₁/₂，算 A = λN 后除以 10⁹ 得 GBq。',
      },
      solution: {
        en: 'N = (1.00 × 10⁻³ / 60.0) × 6.02 × 10²³ = 1.003 × 10¹⁹ nuclei. t₁/₂ = 5.27 × 3.156 × 10⁷ = 1.663 × 10⁸ s ⇒ λ = ln(2) / (1.663 × 10⁸) = 4.167 × 10⁻⁹ s⁻¹. A = λN = 4.18 × 10¹⁰ Bq = 41.8 GBq.',
        'zh-Hant': 'N = (1.00 × 10⁻³ / 60.0) × 6.02 × 10²³ = 1.003 × 10¹⁹；t₁/₂ = 5.27 × 3.156 × 10⁷ = 1.663 × 10⁸ s ⇒ λ = 4.167 × 10⁻⁹ s⁻¹。A = λN = 4.18 × 10¹⁰ Bq = 41.8 GBq。',
        'zh-Hans': 'N = (1.00 × 10⁻³ / 60.0) × 6.02 × 10²³ = 1.003 × 10¹⁹；t₁/₂ = 5.27 × 3.156 × 10⁷ = 1.663 × 10⁸ s ⇒ λ = 4.167 × 10⁻⁹ s⁻¹。A = λN = 4.18 × 10¹⁰ Bq = 41.8 GBq。',
      },
    },
    {
      answer: 32.1,
      tolerance: 0.4,
      unit: 'h',
      prompt: {
        en: 'The activity of a radioactive sample with half-life t₁/₂ = 12.0 h falls from 6.40 MBq to 1.00 MBq. Calculate the time elapsed t (in h).',
        'zh-Hant': '一份半衰期為 t₁/₂ = 12.0 h 的放射性樣品，其放射活度由 6.40 MBq 衰減至 1.00 MBq。求所經過的時間 t（以 h 為單位）。',
        'zh-Hans': '一份半衰期为 t₁/₂ = 12.0 h 的放射性样品，其放射性活度由 6.40 MBq 衰减至 1.00 MBq。求所经过的时间 t（以 h 为单位）。',
      },
      hint: {
        en: 'Use A = A₀ e^(−λt) with λ = ln(2) / t₁/₂, which rearranges directly to t = t₁/₂ × ln(A₀ / A) / ln(2).',
        'zh-Hant': '利用 A = A₀ e^(−λt) 與 λ = ln(2) / t₁/₂，整理可得 t = t₁/₂ × ln(A₀ / A) / ln(2)。',
        'zh-Hans': '利用 A = A₀ e^(−λt) 与 λ = ln(2) / t₁/₂，整理可得 t = t₁/₂ × ln(A₀ / A) / ln(2)。',
      },
      solution: {
        en: 't = 12.0 × ln(6.40 / 1.00) / ln(2) = 12.0 × (1.8563 / 0.69315) = 12.0 × 2.678 = 32.1 h.',
        'zh-Hant': 't = 12.0 × ln(6.40 / 1.00) / ln(2) = 12.0 × 2.678 = 32.1 h。',
        'zh-Hans': 't = 12.0 × ln(6.40 / 1.00) / ln(2) = 12.0 × 2.678 = 32.1 h。',
      },
    },
  ],

  decaySeriesChain: [
    {
      answer: 6,
      tolerance: 0,
      unit: 'β⁻ decays',
      prompt: {
        en: 'In the natural uranium-238 decay series, ²³⁸₉₂U transforms through a sequence of α and β⁻ emissions into stable lead-206 (²⁰⁶₈₂Pb). Calculate the total number of β⁻ particles emitted across the entire chain.',
        'zh-Hant': '在天然鈾-238 放射衰變系中，²³⁸₉₂U 經過一連串 α 與 β⁻ 衰變後成為穩定的鉛-206（²⁰⁶₈₂Pb）。求整個衰變系中共放出了多少個 β⁻ 粒子。',
        'zh-Hans': '在天然铀-238 放射衰变系中，²³⁸₉₂U 经过一连串 α 与 β⁻ 衰变后变成稳定的铅-206（²⁰⁶₈₂Pb）。求整个衰变系中共放出了多少个 β⁻ 粒子。',
      },
      hint: {
        en: 'First find the number of α decays from mass number conservation: 4 n_α = 238 − 206. Then balance atomic number: 92 − 2 n_α + n_β = 82.',
        'zh-Hant': '先由質量數守恆求 α 衰變次數：4 n_α = 238 − 206；再由原子序數守恆列式 92 − 2 n_α + n_β = 82 解出 n_β。',
        'zh-Hans': '先由质量数守恒求 α 衰变次数：4 n_α = 238 − 206；再由电荷数守恒列式 92 − 2 n_α + n_β = 82 解出 n_β。',
      },
      solution: {
        en: 'n_α = (238 − 206) / 4 = 32 / 4 = 8 α decays. Charge balance: 92 − 2(8) + n_β = 82 ⇒ 76 + n_β = 82 ⇒ n_β = 6 β⁻ decays.',
        'zh-Hant': 'n_α = (238 − 206) / 4 = 8 次 α 衰變；由電荷守恆 92 − 2(8) + n_β = 82，解得 n_β = 6 次 β⁻ 衰變。',
        'zh-Hans': 'n_α = (238 − 206) / 4 = 8 次 α 衰变；由电荷守恒 92 − 2(8) + n_β = 82，解得 n_β = 6 次 β⁻ 衰变。',
      },
    },
    {
      answer: 3.20,
      tolerance: 0.05,
      unit: '×10¹⁵ nuclei',
      prompt: {
        en: 'In an ancient uranium ore at secular equilibrium, ²³⁸U (t₁/₂ = 4.50 × 10⁹ years) and its daughter ²²⁶Ra (t₁/₂ = 1600 years) have equal activities (A_U = A_Ra). If the ore contains 9.00 × 10²¹ nuclei of ²³⁸U, calculate the number of ²²⁶Ra nuclei present, in units of 10¹⁵ nuclei.',
        'zh-Hant': '在達到長期平衡的古老鈾礦石中，²³⁸U（t₁/₂ = 4.50 × 10⁹ 年）與其子核 ²²⁶Ra（t₁/₂ = 1600 年）的放射活度相等（A_U = A_Ra）。若礦石中含有 9.00 × 10²¹ 個 ²³⁸U 原子核，求其中 ²²⁶Ra 的原子核數（以 10¹⁵ 個核為單位）。',
        'zh-Hans': '在达到长期平衡的古老铀矿石中，²³⁸U（t₁/₂ = 4.50 × 10⁹ 年）与其子核 ²²⁶Ra（t₁/₂ = 1600 年）的放射性活度相等（A_U = A_Ra）。若矿石中含有 9.00 × 10²¹ 个 ²³⁸U 原子核，求其中 ²²⁶Ra 的原子核数（以 10¹⁵ 个核为单位）。',
      },
      hint: {
        en: 'At secular equilibrium, λ_U N_U = λ_Ra N_Ra ⇒ N_Ra / N_U = t₁/₂,Ra / t₁/₂,U.',
        'zh-Hant': '長期平衡時 λ_U N_U = λ_Ra N_Ra，故 N_Ra / N_U = t₁/₂,Ra / t₁/₂,U。',
        'zh-Hans': '长期平衡时 λ_U N_U = λ_Ra N_Ra，故 N_Ra / N_U = t₁/₂,Ra / t₁/₂,U。',
      },
      solution: {
        en: 'N_Ra = N_U × (t₁/₂,Ra / t₁/₂,U) = 9.00 × 10²¹ × (1600 / 4.50 × 10⁹) = 2.00 × 10¹² × 1600 = 3.20 × 10¹⁵ nuclei.',
        'zh-Hant': 'N_Ra = N_U × (t₁/₂,Ra / t₁/₂,U) = 9.00 × 10²¹ × (1600 / 4.50 × 10⁹) = 3.20 × 10¹⁵ 個原子核。',
        'zh-Hans': 'N_Ra = N_U × (t₁/₂,Ra / t₁/₂,U) = 9.00 × 10²¹ × (1600 / 4.50 × 10⁹) = 3.20 × 10¹⁵ 个原子核。',
      },
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP 3: NUCLEAR ENERGY, FISSION & FUSION (6 experiments)
  // ═══════════════════════════════════════════════════════════════════════

  massDefectBindingEnergy: [
    {
      answer: 7.07,
      tolerance: 0.05,
      unit: 'MeV',
      prompt: {
        en: 'Given proton mass m_p = 1.00728 u, neutron mass m_n = 1.00866 u, nuclear mass of ⁴₂He = 4.00151 u, and 1 u ≡ 931.5 MeV/c², calculate the binding energy per nucleon (BE/A) of a ⁴₂He nucleus (in MeV).',
        'zh-Hant': '已知質子質量 m_p = 1.00728 u、中子質量 m_n = 1.00866 u、⁴₂He 的原子核質量為 4.00151 u，且 1 u ≡ 931.5 MeV/c²。求 ⁴₂He 原子核的每核子平均結合能（BE/A，以 MeV 為單位）。',
        'zh-Hans': '已知质子质量 m_p = 1.00728 u、中子质量 m_n = 1.00866 u、⁴₂He 的原子核质量为 4.00151 u，且 1 u ≡ 931.5 MeV/c²。求 ⁴₂He 原子核的比结合能（BE/A，以 MeV 为单位）。',
      },
      hint: {
        en: 'Compute mass defect Δm = (2 m_p + 2 m_n) − m(⁴He), multiply by 931.5 MeV/u to get total binding energy, then divide by A = 4 nucleons.',
        'zh-Hant': '先算質量虧損 Δm = (2 m_p + 2 m_n) − m(⁴He)，乘以 931.5 MeV/u 得總結合能，再除以核子數 A = 4。',
        'zh-Hans': '先算质量亏损 Δm = (2 m_p + 2 m_n) − m(⁴He)，乘以 931.5 MeV/u 得总结合能，再除以核子数 A = 4。',
      },
      solution: {
        en: 'Mass of nucleons = 2(1.00728) + 2(1.00866) = 4.03188 u. Δm = 4.03188 − 4.00151 = 0.03037 u. Total BE = 0.03037 × 931.5 = 28.29 MeV. BE/A = 28.29 / 4 = 7.07 MeV.',
        'zh-Hant': '核子總質量 = 2(1.00728) + 2(1.00866) = 4.03188 u；Δm = 4.03188 − 4.00151 = 0.03037 u；總結合能 = 0.03037 × 931.5 = 28.29 MeV；BE/A = 28.29 / 4 = 7.07 MeV。',
        'zh-Hans': '核子总质量 = 2(1.00728) + 2(1.00866) = 4.03188 u；Δm = 4.03188 − 4.00151 = 0.03037 u；总结合能 = 0.03037 × 931.5 = 28.29 MeV；BE/A = 28.29 / 4 = 7.07 MeV。',
      },
    },
    {
      answer: 203.4,
      tolerance: 1.5,
      unit: 'MeV',
      prompt: {
        en: 'The binding energy per nucleon of ²³⁵U is 7.59 MeV. When ²³⁵U absorbs a thermal neutron and fissions into two fragments of mass numbers 141 and 92 plus 3 free neutrons (free neutrons have 0 binding energy), the fragments have binding energies per nucleon of 8.39 MeV and 8.74 MeV respectively. Calculate the energy released in this fission (in MeV).',
        'zh-Hant': '²³⁵U 的每核子平均結合能為 7.59 MeV。當 ²³⁵U 吸收一個熱中子後裂變為質量數分別為 141 與 92 的兩個碎片及 3 個自由中子（自由中子結合能為零），兩碎片的每核子平均結合能分別為 8.39 MeV 與 8.74 MeV。求這次裂變釋放的總能量（以 MeV 為單位）。',
        'zh-Hans': '²³⁵U 的比结合能为 7.59 MeV。当 ²³⁵U 吸收一个热中子后裂变为质量数分别为 141 与 92 的两个碎片及 3 个自由中子（自由中子结合能为零），两碎片的比结合能分别为 8.39 MeV 与 8.74 MeV。求此次裂变释放的总能量（以 MeV 为单位）。',
      },
      hint: {
        en: 'Energy released equals the increase in total binding energy: E = BE_products − BE_reactants = (141 × 8.39 + 92 × 8.74) − (235 × 7.59).',
        'zh-Hant': '釋放能量等於產物總結合能減去反應物總結合能：E = BE_產物 − BE_反應物 = (141 × 8.39 + 92 × 8.74) − (235 × 7.59)。',
        'zh-Hans': '释放能量等于产物总结合能减去反应物总结合能：E = BE_产物 − BE_反应物 = (141 × 8.39 + 92 × 8.74) − (235 × 7.59)。',
      },
      solution: {
        en: 'BE_initial = 235 × 7.59 = 1783.65 MeV. BE_final = (141 × 8.39) + (92 × 8.74) = 1182.99 + 804.08 = 1987.07 MeV. Energy released = 1987.07 − 1783.65 = 203.4 MeV.',
        'zh-Hant': 'BE_初 = 235 × 7.59 = 1783.65 MeV；BE_終 = 141 × 8.39 + 92 × 8.74 = 1182.99 + 804.08 = 1987.07 MeV；釋能 = 1987.07 − 1783.65 = 203.4 MeV。',
        'zh-Hans': 'BE_初 = 235 × 7.59 = 1783.65 MeV；BE_终 = 141 × 8.39 + 92 × 8.74 = 1182.99 + 804.08 = 1987.07 MeV；释能 = 1987.07 − 1783.65 = 203.4 MeV。',
      },
    },
  ],

  fissionChainReaction: [
    {
      answer: 173.2,
      tolerance: 1.0,
      unit: 'MeV',
      prompt: {
        en: 'Consider the uranium fission reaction ²³⁵₉₂U + ¹₀n → ¹⁴¹₅₆Ba + ⁹²₃₆Kr + 3 ¹₀n. Given atomic masses m(²³⁵U) = 235.0439 u, m(¹⁴¹Ba) = 140.9144 u, m(⁹²Kr) = 91.9262 u, m_n = 1.0087 u, and 1 u ≡ 931.5 MeV/c², calculate the energy released per fission (in MeV).',
        'zh-Hant': '考慮鈾核裂變反應 ²³⁵₉₂U + ¹₀n → ¹⁴¹₅₆Ba + ⁹²₃₆Kr + 3 ¹₀n。已知原子質量 m(²³⁵U) = 235.0439 u、m(¹⁴¹Ba) = 140.9144 u、m(⁹²Kr) = 91.9262 u、中子質量 m_n = 1.0087 u，且 1 u ≡ 931.5 MeV/c²。求每次裂變釋放的能量（以 MeV 為單位）。',
        'zh-Hans': '考虑铀核裂变反应 ²³⁵₉₂U + ¹₀n → ¹⁴¹₅₆Ba + ⁹²₃₆Kr + 3 ¹₀n。已知原子质量 m(²³⁵U) = 235.0439 u、m(¹⁴¹Ba) = 140.9144 u、m(⁹²Kr) = 91.9262 u、中子质量 m_n = 1.0087 u，且 1 u ≡ 931.5 MeV/c²。求每次裂变释放的能量（以 MeV 为单位）。',
      },
      hint: {
        en: 'Find Δm = [m(²³⁵U) + m_n] − [m(¹⁴¹Ba) + m(⁹²Kr) + 3 m_n] = m(²³⁵U) − m(¹⁴¹Ba) − m(⁹²Kr) − 2 m_n, then multiply by 931.5 MeV/u.',
        'zh-Hant': '求質量虧損 Δm = [m(²³⁵U) + m_n] − [m(¹⁴¹Ba) + m(⁹²Kr) + 3 m_n] = m(²³⁵U) − m(¹⁴¹Ba) − m(⁹²Kr) − 2 m_n，再乘以 931.5 MeV/u。',
        'zh-Hans': '求质量亏损 Δm = [m(²³⁵U) + m_n] − [m(¹⁴¹Ba) + m(⁹²Kr) + 3 m_n] = m(²³⁵U) − m(¹⁴¹Ba) − m(⁹²Kr) − 2 m_n，再乘以 931.5 MeV/u。',
      },
      solution: {
        en: 'Left = 235.0439 + 1.0087 = 236.0526 u. Right = 140.9144 + 91.9262 + 3(1.0087) = 235.8667 u. Δm = 0.1859 u. E = 0.1859 × 931.5 = 173.2 MeV.',
        'zh-Hant': '反應前總質量 = 236.0526 u；反應後總質量 = 140.9144 + 91.9262 + 3.0261 = 235.8667 u；Δm = 0.1859 u；E = 0.1859 × 931.5 = 173.2 MeV。',
        'zh-Hans': '反应前总质量 = 236.0526 u；反应后总质量 = 140.9144 + 91.9262 + 3.0261 = 235.8667 u；Δm = 0.1859 u；E = 0.1859 × 931.5 = 173.2 MeV。',
      },
    },
    {
      answer: 2488,
      tolerance: 5,
      unit: 'neutrons',
      prompt: {
        en: 'In a supercritical fission assembly with effective neutron multiplication factor k = 1.20, generation 0 starts with N₀ = 1000 neutrons. Calculate the number of neutrons present after 5 generations (N₅ = N₀ k⁵), rounded to the nearest integer.',
        'zh-Hant': '在一個有效中子增殖因數為 k = 1.20 的超臨界裂變系統中，第 0 代起始中子數為 N₀ = 1000。求經過 5 代後的中子數 N₅（N₅ = N₀ k⁵，四捨五入至最接近整數）。',
        'zh-Hans': '在一个有效中子增殖因数为 k = 1.20 的超临界裂变系统中，第 0 代起始中子数为 N₀ = 1000。求经过 5 代后的中子数 N₅（N₅ = N₀ k⁵，四舍五入至最接近整数）。',
      },
      hint: {
        en: 'Each generation multiplies the neutron population by k = 1.20, so compute 1000 × 1.20⁵.',
        'zh-Hant': '每一代中子數量均乘以 k = 1.20，直接計算 1000 × 1.20⁵。',
        'zh-Hans': '每一代中子数量均乘以 k = 1.20，直接计算 1000 × 1.20⁵。',
      },
      solution: {
        en: '1.20⁵ = 2.48832, so N₅ = 1000 × 2.48832 = 2488.3 ≈ 2488 neutrons.',
        'zh-Hant': '1.20⁵ = 2.48832，故 N₅ = 1000 × 2.48832 = 2488.3 ≈ 2488 個中子。',
        'zh-Hans': '1.20⁵ = 2.48832，故 N₅ = 1000 × 2.48832 = 2488.3 ≈ 2488 个中子。',
      },
    },
  ],

  nuclearPowerReactor: [
    {
      answer: 9.38,
      tolerance: 0.10,
      unit: '×10¹⁹ s⁻¹',
      prompt: {
        en: 'A Pressurized Water Reactor (PWR) produces 960 MW of electrical power at an overall thermal-to-electrical efficiency of 32.0%. If each ²³⁵U fission releases 200 MeV (3.20 × 10⁻¹¹ J) of thermal energy, calculate the required fission rate in units of 10¹⁹ s⁻¹.',
        'zh-Hant': '一座壓水式核電廠（PWR）以 32.0% 的熱電轉換效率輸出 960 MW 電功率。若每次 ²³⁵U 裂變釋放 200 MeV（3.20 × 10⁻¹¹ J）熱能，求每秒所需的裂變次數（以 10¹⁹ s⁻¹ 為單位）。',
        'zh-Hans': '一座压水式核电站（PWR）以 32.0% 的热电转换效率输出 960 MW 电功率。若每次 ²³⁵U 裂变释放 200 MeV（3.20 × 10⁻¹¹ J）热能，求每秒所需的裂变次数（以 10¹⁹ s⁻¹ 为单位）。',
      },
      hint: {
        en: 'First find total thermal power P_th = P_elec / η = 960 MW / 0.320, then divide P_th (in watts) by 3.20 × 10⁻¹¹ J per fission.',
        'zh-Hant': '先由 P_熱 = P_電 / η = 960 MW / 0.320 求出反應堆熱功率，再將其（單位 W）除以每次裂變能量 3.20 × 10⁻¹¹ J。',
        'zh-Hans': '先由 P_热 = P_电 / η = 960 MW / 0.320 求出反应堆热功率，再将其（单位 W）除以每次裂变能量 3.20 × 10⁻¹¹ J。',
      },
      solution: {
        en: 'P_th = 960 MW / 0.320 = 3000 MW = 3.00 × 10⁹ W. Fission rate = (3.00 × 10⁹) / (3.20 × 10⁻¹¹) = 9.375 × 10¹⁹ s⁻¹ ≈ 9.38 × 10¹⁹ s⁻¹.',
        'zh-Hant': 'P_熱 = 960 / 0.320 = 3000 MW = 3.00 × 10⁹ W；裂變率 = (3.00 × 10⁹) / (3.20 × 10⁻¹¹) = 9.375 × 10¹⁹ s⁻¹ ≈ 9.38 × 10¹⁹ s⁻¹。',
        'zh-Hans': 'P_热 = 960 / 0.320 = 3000 MW = 3.00 × 10⁹ W；裂变率 = (3.00 × 10⁹) / (3.20 × 10⁻¹¹) = 9.375 × 10¹⁹ s⁻¹ ≈ 9.38 × 10¹⁹ s⁻¹。',
      },
    },
    {
      answer: 3.16,
      tolerance: 0.05,
      unit: 'kg',
      prompt: {
        en: 'A nuclear power reactor runs steadily at a thermal power of 3000 MW for 24.0 hours (86 400 s). Each fission of ²³⁵U (molar mass 235 g mol⁻¹, N_A = 6.02 × 10²³ mol⁻¹) releases 3.20 × 10⁻¹¹ J. Calculate the total mass of ²³⁵U fissioned in one day (in kg).',
        'zh-Hant': '一座核反應堆以 3000 MW 恆定熱功率連續運作 24.0 小時（86 400 s）。已知每次 ²³⁵U（摩爾質量 235 g mol⁻¹，N_A = 6.02 × 10²³ mol⁻¹）裂變釋放 3.20 × 10⁻¹¹ J，求一天內發生裂變消耗的 ²³⁵U 總質量（以 kg 為單位）。',
        'zh-Hans': '一座核反应堆以 3000 MW 恒定热功率连续运行 24.0 小时（86 400 s）。已知每次 ²³⁵U（摩尔质量 235 g mol⁻¹，N_A = 6.02 × 10²³ mol⁻¹）裂变释放 3.20 × 10⁻¹¹ J，求一天内发生裂变消耗的 ²³⁵U 总质量（以 kg 为单位）。',
      },
      hint: {
        en: 'Compute daily thermal energy E = P t, divide by 3.20 × 10⁻¹¹ J to get total fissions N, then convert to mass via m = (N / N_A) × 0.235 kg.',
        'zh-Hant': '先算一天總熱能 E = P t，除以 3.20 × 10⁻¹¹ J 得總裂變核數 N，再由 m = (N / N_A) × 0.235 kg 換算成公斤。',
        'zh-Hans': '先算一天总热能 E = P t，除以 3.20 × 10⁻¹¹ J 得总裂变核数 N，再由 m = (N / N_A) × 0.235 kg 换算成千克。',
      },
      solution: {
        en: 'E = 3.00 × 10⁹ × 86 400 = 2.592 × 10¹⁴ J. N = (2.592 × 10¹⁴) / (3.20 × 10⁻¹¹) = 8.10 × 10²⁴ nuclei. Moles = 8.10 × 10²⁴ / 6.02 × 10²³ = 13.46 mol. Mass = 13.46 × 0.235 = 3.16 kg.',
        'zh-Hant': 'E = 3.00 × 10⁹ × 86 400 = 2.592 × 10¹⁴ J；N = 2.592 × 10¹⁴ / 3.20 × 10⁻¹¹ = 8.10 × 10²⁴ 個核；摩爾數 = 13.46 mol；質量 = 13.46 × 0.235 = 3.16 kg。',
        'zh-Hans': 'E = 3.00 × 10⁹ × 86 400 = 2.592 × 10¹⁴ J；N = 2.592 × 10¹⁴ / 3.20 × 10⁻¹¹ = 8.10 × 10²⁴ 个核；物质的量 = 13.46 mol；质量 = 13.46 × 0.235 = 3.16 kg。',
      },
    },
  ],

  nuclearFusionTokamak: [
    {
      answer: 17.6,
      tolerance: 0.15,
      unit: 'MeV',
      prompt: {
        en: 'In a tokamak reactor, deuterium and tritium fuse according to ²₁H + ³₁H → ⁴₂He + ¹₀n. Given atomic masses m(²H) = 2.01410 u, m(³H) = 3.01605 u, m(⁴He) = 4.00260 u, m_n = 1.00866 u, and 1 u ≡ 931.5 MeV/c², calculate the energy released per fusion event (in MeV).',
        'zh-Hant': '在托卡馬克反應堆中，氘與氚發生聚變 ²₁H + ³₁H → ⁴₂He + ¹₀n。已知質量 m(²H) = 2.01410 u、m(³H) = 3.01605 u、m(⁴He) = 4.00260 u、m_n = 1.00866 u，且 1 u ≡ 931.5 MeV/c²。求每次聚變釋放的能量（以 MeV 為單位）。',
        'zh-Hans': '在托卡马克反应堆中，氘与氚发生聚变 ²₁H + ³₁H → ⁴₂He + ¹₀n。已知质量 m(²H) = 2.01410 u、m(³H) = 3.01605 u、m(⁴He) = 4.00260 u、m_n = 1.00866 u，且 1 u ≡ 931.5 MeV/c²。求每次聚变释放的能量（以 MeV 为单位）。',
      },
      hint: {
        en: 'Find Δm = [m(²H) + m(³H)] − [m(⁴He) + m_n] in u, then multiply by 931.5 MeV/u.',
        'zh-Hant': '先算質量虧損 Δm = [m(²H) + m(³H)] − [m(⁴He) + m_n]（單位 u），再乘以 931.5 MeV/u。',
        'zh-Hans': '先算质量亏损 Δm = [m(²H) + m(³H)] − [m(⁴He) + m_n]（单位 u），再乘以 931.5 MeV/u。',
      },
      solution: {
        en: 'Initial mass = 2.01410 + 3.01605 = 5.03015 u. Final mass = 4.00260 + 1.00866 = 5.01126 u. Δm = 0.01889 u. Q = 0.01889 × 931.5 = 17.6 MeV.',
        'zh-Hant': '反應前 = 5.03015 u；反應後 = 5.01126 u；Δm = 0.01889 u；Q = 0.01889 × 931.5 = 17.6 MeV。',
        'zh-Hans': '反应前 = 5.03015 u；反应后 = 5.01126 u；Δm = 0.01889 u；Q = 0.01889 × 931.5 = 17.6 MeV。',
      },
    },
    {
      answer: 0.400,
      tolerance: 0.010,
      unit: 'MeV',
      prompt: {
        en: 'Estimate the electrostatic Coulomb barrier energy U (in MeV) between a deuteron (+e) and a triton (+e) when their centres reach a touching separation of r = 3.60 fm (3.60 × 10⁻¹⁵ m). Take k = 8.99 × 10⁹ N m² C⁻² and e = 1.60 × 10⁻¹⁹ C.',
        'zh-Hant': '估算一個氘核（+e）與一個氚核（+e）在中心相距 r = 3.60 fm（3.60 × 10⁻¹⁵ m）接觸時的庫侖靜電勢壘高度 U（以 MeV 為單位）。取 k = 8.99 × 10⁹ N m² C⁻² 與 e = 1.60 × 10⁻¹⁹ C。',
        'zh-Hans': '估算一个氘核（+e）与一个氚核（+e）在中心相距 r = 3.60 fm（3.60 × 10⁻¹⁵ m）接触时的库仑静电势垒高度 U（以 MeV 为单位）。取 k = 8.99 × 10⁹ N m² C⁻² 与 e = 1.60 × 10⁻¹⁹ C。',
      },
      hint: {
        en: 'Compute U = k e² / r in joules, then divide by 1.60 × 10⁻¹³ J MeV⁻¹ (equivalently U_MeV = k e / (r × 10⁶)).',
        'zh-Hant': '先算靜電勢能 U = k e² / r（單位 J），再除以 1.60 × 10⁻¹³ J MeV⁻¹（即 U_MeV = k e / (r × 10⁶)）。',
        'zh-Hans': '先算静电势能 U = k e² / r（单位 J），再除以 1.60 × 10⁻¹³ J MeV⁻¹（即 U_MeV = k e / (r × 10⁶)）。',
      },
      solution: {
        en: 'U = k e² / r = (8.99 × 10⁹ × (1.60 × 10⁻¹⁹)²) / (3.60 × 10⁻¹⁵) = 6.39 × 10⁻¹⁴ J. Converting to MeV: 6.39 × 10⁻¹⁴ / (1.60 × 10⁻¹³) = 0.400 MeV (400 keV).',
        'zh-Hant': 'U = k e² / r = (8.99 × 10⁹ × (1.60 × 10⁻¹⁹)²) / (3.60 × 10⁻¹⁵) = 6.39 × 10⁻¹⁴ J = 0.400 MeV（400 keV）。',
        'zh-Hans': 'U = k e² / r = (8.99 × 10⁹ × (1.60 × 10⁻¹⁹)²) / (3.60 × 10⁻¹⁵) = 6.39 × 10⁻¹⁴ J = 0.400 MeV（400 keV）。',
      },
    },
  ],

  stellarFusionChain: [
    {
      answer: 4.27,
      tolerance: 0.06,
      unit: '×10⁹ kg s⁻¹',
      prompt: {
        en: 'The Sun radiates electromagnetic energy at a luminosity of L_☉ = 3.84 × 10²⁶ W. Using Einstein’s mass–energy relation E = Δm c² (c = 3.00 × 10⁸ m s⁻¹), calculate the rate at which solar mass is converted into radiated energy, in units of 10⁹ kg s⁻¹.',
        'zh-Hant': '太陽向外輻射電磁能量的光度為 L_☉ = 3.84 × 10²⁶ W。根據愛因斯坦質能方程 E = Δm c²（c = 3.00 × 10⁸ m s⁻¹），求太陽每秒轉化為輻射能量的質量虧損率（以 10⁹ kg s⁻¹ 為單位）。',
        'zh-Hans': '太阳向外辐射电磁能量的光度为 L_☉ = 3.84 × 10²⁶ W。根据爱因斯坦质能方程 E = Δm c²（c = 3.00 × 10⁸ m s⁻¹），求太阳每秒转化为辐射能量的质量亏损率（以 10⁹ kg s⁻¹ 为单位）。',
      },
      hint: {
        en: 'Power is energy per second, so Δm / Δt = L_☉ / c². Divide the result by 10⁹.',
        'zh-Hant': '光度即每秒輻射能量，故 Δm / Δt = L_☉ / c²，將結果除以 10⁹ 即得答案。',
        'zh-Hans': '光度即每秒辐射能量，故 Δm / Δt = L_☉ / c²，将结果除以 10⁹ 即得答案。',
      },
      solution: {
        en: 'Δm / Δt = (3.84 × 10²⁶ W) / (3.00 × 10⁸ m s⁻¹)² = (3.84 × 10²⁶) / (9.00 × 10¹⁶) = 4.27 × 10⁹ kg s⁻¹ (4.27 million tonnes every second!).',
        'zh-Hant': 'Δm / Δt = (3.84 × 10²⁶) / (3.00 × 10⁸)² = 4.27 × 10⁹ kg s⁻¹（相當於每秒轉化 427 萬公噸質量！）。',
        'zh-Hans': 'Δm / Δt = (3.84 × 10²⁶) / (3.00 × 10⁸)² = 4.27 × 10⁹ kg s⁻¹（相当于每秒转化 427 万吨质量！）。',
      },
    },
    {
      answer: 26.75,
      tolerance: 0.15,
      unit: 'MeV',
      prompt: {
        en: 'Including electron–positron annihilation, the net stellar proton–proton chain converts four ¹H atoms (atomic mass 1.00783 u each) into one ⁴He atom (atomic mass 4.00260 u) plus two nearly massless neutrinos. Using 1 u ≡ 931.5 MeV/c², calculate the total energy released per ⁴He nucleus formed (in MeV).',
        'zh-Hant': '計入正負電子湮滅後，恆星質子－質子鏈的淨過程相當於把四個 ¹H 原子（每個原子質量 1.00783 u）聚變為一個 ⁴He 原子（原子質量 4.00260 u）及兩個質量近乎為零的微中子。取 1 u ≡ 931.5 MeV/c²，求每合成一個 ⁴He 核釋放的總能量（以 MeV 為單位）。',
        'zh-Hans': '计入正负电子湮灭后，恒星质子－质子链的净过程相当于将四个 ¹H 原子（每个原子质量 1.00783 u）聚变为一个 ⁴He 原子（原子质量 4.00260 u）及两个质量近乎为零的中微子。取 1 u ≡ 931.5 MeV/c²，求每合成一个 ⁴He 核释放的总能量（以 MeV 为单位）。',
      },
      hint: {
        en: 'Compute Δm = 4 × m(¹H) − m(⁴He) in atomic mass units, then multiply by 931.5 MeV/u.',
        'zh-Hant': '計算 Δm = 4 × m(¹H) − m(⁴He)（單位 u），再乘以 931.5 MeV/u。',
        'zh-Hans': '计算 Δm = 4 × m(¹H) − m(⁴He)（单位 u），再乘以 931.5 MeV/u。',
      },
      solution: {
        en: 'Δm = 4(1.00783) − 4.00260 = 4.03132 − 4.00260 = 0.02872 u. Total energy E = 0.02872 × 931.5 = 26.75 MeV.',
        'zh-Hant': 'Δm = 4(1.00783) − 4.00260 = 0.02872 u；總釋能 E = 0.02872 × 931.5 = 26.75 MeV。',
        'zh-Hans': 'Δm = 4(1.00783) − 4.00260 = 0.02872 u；总释能 E = 0.02872 × 931.5 = 26.75 MeV。',
      },
    },
  ],

  nuclearReactionQValue: [
    {
      answer: -1.20,
      tolerance: 0.05,
      unit: 'MeV',
      prompt: {
        en: 'Calculate the Q-value (in MeV, including its + or − sign) of Rutherford’s historic 1919 artificial transmutation: ¹⁴₇N + ⁴₂He → ¹⁷₈O + ¹₁H. Given atomic masses: m(¹⁴N) = 14.00307 u, m(⁴He) = 4.00260 u, m(¹⁷O) = 16.99913 u, m(¹H) = 1.00783 u, and 1 u ≡ 931.5 MeV/c².',
        'zh-Hant': '計算盧瑟福於 1919 年首次人工核嬗變反應 ¹⁴₇N + ⁴₂He → ¹⁷₈O + ¹₁H 的反應能 Q 值（以 MeV 為單位，須包含正負號）。已知原子質量：m(¹⁴N) = 14.00307 u、m(⁴He) = 4.00260 u、m(¹⁷O) = 16.99913 u、m(¹H) = 1.00783 u，且 1 u ≡ 931.5 MeV/c²。',
        'zh-Hans': '计算卢瑟福于 1919 年首次人工核转变反应 ¹⁴₇N + ⁴₂He → ¹⁷₈O + ¹₁H 的反应能 Q 值（以 MeV 为单位，须包含正负号）。已知原子质量：m(¹⁴N) = 14.00307 u、m(⁴He) = 4.00260 u、m(¹⁷O) = 16.99913 u、m(¹H) = 1.00783 u，且 1 u ≡ 931.5 MeV/c²。',
      },
      hint: {
        en: 'Use Q = (m_reactants − m_products) × 931.5 MeV/u. Notice the products are slightly HEAVIER than the reactants, so Q is negative (endothermic)!',
        'zh-Hant': '套用 Q = (m_反應物 − m_產物) × 931.5 MeV/u。留意產物總質量略重於反應物，故 Q 為負值（吸熱反應）！',
        'zh-Hans': '套用 Q = (m_反应物 − m_产物) × 931.5 MeV/u。留意产物总质量略重于反应物，故 Q 为负值（吸热反应）！',
      },
      solution: {
        en: 'm_i = 14.00307 + 4.00260 = 18.00567 u; m_f = 16.99913 + 1.00783 = 18.00696 u. Δm = m_i − m_f = −0.00129 u. Q = −0.00129 × 931.5 = −1.20 MeV.',
        'zh-Hant': 'm_初 = 18.00567 u；m_終 = 18.00696 u；Δm = m_初 − m_終 = −0.00129 u；Q = −0.00129 × 931.5 = −1.20 MeV（吸熱反應）。',
        'zh-Hans': 'm_初 = 18.00567 u；m_终 = 18.00696 u；Δm = m_初 − m_终 = −0.00129 u；Q = −0.00129 × 931.5 = −1.20 MeV（吸热反应）。',
      },
    },
    {
      answer: 4.78,
      tolerance: 0.04,
      unit: 'MeV',
      prompt: {
        en: 'A stationary radium-226 nucleus (²²⁶₈₈Ra) undergoes α decay to radon-222 (²²²₈₆Rn) + ⁴₂He, releasing a total kinetic energy of Q = 4.87 MeV. Using conservation of linear momentum (approximate the mass ratio as 222 : 4), calculate the kinetic energy carried away by the α particle (in MeV).',
        'zh-Hant': '一個靜止的鐳-226 原子核（²²⁶₈₈Ra）發生 α 衰變成為氡-222（²²²₈₆Rn）與 ⁴₂He，總共釋放動能 Q = 4.87 MeV。利用線動量守恆（質量比取 222 : 4），求 α 粒子帶走的動能（以 MeV 為單位）。',
        'zh-Hans': '一个静止的镭-226 原子核（²²⁶₈₈Ra）发生 α 衰变生成氡-222（²²²₈₆Rn）与 ⁴₂He，共释放总动能 Q = 4.87 MeV。利用动量守恒（质量比取 222 : 4），求 α 粒子带走的动能（以 MeV 为单位）。',
      },
      hint: {
        en: 'Since |p_α| = |p_Rn| and E_k = p²/(2m), kinetic energy splits inversely with mass: E_α = Q × [m_Rn / (m_Rn + m_α)] = Q × (222 / 226).',
        'zh-Hant': '因兩者動量大小相等且 E_k = p²/(2m)，動能與質量成反比：E_α = Q × [m_Rn / (m_Rn + m_α)] = Q × (222 / 226)。',
        'zh-Hans': '因两者动量大小相等且 E_k = p²/(2m)，动能与质量成反比：E_α = Q × [m_Rn / (m_Rn + m_α)] = Q × (222 / 226)。',
      },
      solution: {
        en: 'E_α = 4.87 × (222 / 226) = 4.784 MeV ≈ 4.78 MeV (while the recoiling ²²²Rn nucleus receives only 0.086 MeV).',
        'zh-Hant': 'E_α = 4.87 × (222 / 226) = 4.78 MeV（反衝的 ²²²Rn 子核僅分得約 0.09 MeV）。',
        'zh-Hans': 'E_α = 4.87 × (222 / 226) = 4.78 MeV（反冲的 ²²²Rn 子核仅分得约 0.09 MeV）。',
      },
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP 4: APPLICATIONS, MEDICAL PHYSICS & RADIATION SAFETY (6 experiments)
  // ═══════════════════════════════════════════════════════════════════════

  radiometricDating: [
    {
      answer: 7740,
      tolerance: 70,
      unit: 'years',
      prompt: {
        en: 'Fresh living wood has a ¹⁴C specific activity of 15.3 counts min⁻¹ g⁻¹. A 2.00 g carbon sample extracted from an ancient wooden beam gives a background-corrected count rate of 12.0 counts min⁻¹. Given t₁/₂(¹⁴C) = 5730 years, calculate the age of the wooden beam (in years).',
        'zh-Hant': '新鮮活木的碳-14 比活度為 15.3 counts min⁻¹ g⁻¹。從古木橫樑提取的一份 2.00 g 碳樣品錄得扣除本底後的計數率為 12.0 counts min⁻¹。已知 ¹⁴C 半衰期為 5730 年，求古木橫樑的年代（以年 years 為單位）。',
        'zh-Hans': '新鲜活木的碳-14 比活度为 15.3 counts min⁻¹ g⁻¹。从古木横梁提取的一份 2.00 g 碳样品测得扣除本底后的净计数率为 12.0 counts min⁻¹。已知 ¹⁴C 半衰期为 5730 年，求古木横梁的年代（以年 years 为单位）。',
      },
      hint: {
        en: 'First divide 12.0 counts min⁻¹ by 2.00 g to get the ancient specific activity (6.00 counts min⁻¹ g⁻¹), then use t = t₁/₂ × ln(A₀ / A) / ln(2).',
        'zh-Hant': '先把 12.0 counts min⁻¹ 除以 2.00 g 得到古木比活度（6.00 counts min⁻¹ g⁻¹），再套用 t = t₁/₂ × ln(A₀ / A) / ln(2)。',
        'zh-Hans': '先将 12.0 counts min⁻¹ 除以 2.00 g 得到古木比活度（6.00 counts min⁻¹ g⁻¹），再套用 t = t₁/₂ × ln(A₀ / A) / ln(2)。',
      },
      solution: {
        en: 'Ancient specific activity A = 12.0 / 2.00 = 6.00 min⁻¹ g⁻¹. t = 5730 × ln(15.3 / 6.00) / ln(2) = 5730 × ln(2.55) / 0.69315 = 5730 × 1.3505 = 7738 ≈ 7740 years.',
        'zh-Hant': '古木比活度 A = 12.0 / 2.00 = 6.00 min⁻¹ g⁻¹；t = 5730 × ln(15.3 / 6.00) / ln(2) = 5730 × 1.3505 ≈ 7740 年。',
        'zh-Hans': '古木比活度 A = 12.0 / 2.00 = 6.00 min⁻¹ g⁻¹；t = 5730 × ln(15.3 / 6.00) / ln(2) = 5730 × 1.3505 ≈ 7740 年。',
      },
    },
    {
      answer: 3.05,
      tolerance: 0.05,
      unit: 'Gyr',
      prompt: {
        en: 'A zircon crystal in an igneous rock formed with ²³⁸U (t₁/₂ = 4.50 Gyr) and zero ²⁰⁶Pb. Today, mass spectrometry reveals an atomic ratio N(²⁰⁶Pb) : N(²³⁸U) = 3 : 5. Calculate the age of the rock in gigayears (Gyr, where 1 Gyr = 10⁹ years).',
        'zh-Hant': '一塊火成岩中的鋯石晶體形成時僅含 ²³⁸U（t₁/₂ = 4.50 Gyr）而不含 ²⁰⁶Pb。現今質譜分析測得其原子數比為 N(²⁰⁶Pb) : N(²³⁸U) = 3 : 5。求該岩石的年齡（以十億年 Gyr 為單位，1 Gyr = 10⁹ 年）。',
        'zh-Hans': '一块火成岩中的锆石晶体形成时仅含 ²³⁸U（t₁/₂ = 4.50 Gyr）而不含 ²⁰⁶Pb。现今质谱分析测得其原子数比为 N(²⁰⁶Pb) : N(²³⁸U) = 3 : 5。求该岩石的年龄（以十亿年 Gyr 为单位，1 Gyr = 10⁹ 年）。',
      },
      hint: {
        en: 'Remember initial uranium was N₀ = N_U + N_Pb = 5 + 3 = 8 parts, so the fraction of ²³⁸U remaining is N_U / N₀ = 5/8. Then evaluate t = 4.50 × ln(8/5) / ln(2).',
        'zh-Hant': '留意最初的 ²³⁸U 總量為 N₀ = N_U + N_Pb = 5 + 3 = 8 份，故剩餘比例 N_U / N₀ = 5/8，再算 t = 4.50 × ln(8/5) / ln(2)。',
        'zh-Hans': '留意最初的 ²³⁸U 总量为 N₀ = N_U + N_Pb = 5 + 3 = 8 份，故剩余比例 N_U / N₀ = 5/8，再算 t = 4.50 × ln(8/5) / ln(2)。',
      },
      solution: {
        en: 'N₀ / N_U = (5 + 3) / 5 = 8/5 = 1.60. t = 4.50 × ln(1.60) / ln(2) = 4.50 × (0.4700 / 0.69315) = 3.05 Gyr.',
        'zh-Hant': 'N₀ / N_U = (5 + 3) / 5 = 1.60；t = 4.50 × ln(1.60) / ln(2) = 4.50 × 0.6781 = 3.05 Gyr。',
        'zh-Hans': 'N₀ / N_U = (5 + 3) / 5 = 1.60；t = 4.50 × ln(1.60) / ln(2) = 4.50 × 0.6781 = 3.05 Gyr。',
      },
    },
  ],

  industrialIsotopes: [
    {
      answer: 1.34,
      tolerance: 0.02,
      unit: 'mm',
      prompt: {
        en: 'A ⁹⁰Sr β-ray thickness gauge monitors rolled aluminium foil whose β attenuation coefficient is μ = 1.40 mm⁻¹. At the target thickness x₁ = 1.00 mm, the detector reads 240 s⁻¹. Later the reading drops to 150 s⁻¹. Using I = I₀ e^(−μx), calculate the new foil thickness x₂ (in mm).',
        'zh-Hant': '一台 ⁹⁰Sr β 射線測厚儀監測軋製鋁箔，鋁對該 β 射線的衰減係數為 μ = 1.40 mm⁻¹。當鋁箔為目標厚度 x₁ = 1.00 mm 時探測器讀數為 240 s⁻¹；稍後讀數降至 150 s⁻¹。利用 I = I₀ e^(−μx)，求新的鋁箔厚度 x₂（以 mm 為單位）。',
        'zh-Hans': '一台 ⁹⁰Sr β 射线测厚仪监测轧制铝箔，铝对该 β 射线的衰减系数为 μ = 1.40 mm⁻¹。当铝箔为目标厚度 x₁ = 1.00 mm 时探测器读数为 240 s⁻¹；稍后读数降至 150 s⁻¹。利用 I = I₀ e^(−μx)，求新的铝箔厚度 x₂（以 mm 为单位）。',
      },
      hint: {
        en: 'Take the ratio I₁ / I₂ = e^(μ(x₂ − x₁)), solve Δx = ln(240 / 150) / 1.40, and add Δx to x₁ = 1.00 mm.',
        'zh-Hant': '由比值 I₁ / I₂ = e^(μ(x₂ − x₁)) 解得厚度增量 Δx = ln(240 / 150) / 1.40，再加上原厚度 x₁ = 1.00 mm。',
        'zh-Hans': '由比值 I₁ / I₂ = e^(μ(x₂ − x₁)) 解得厚度增量 Δx = ln(240 / 150) / 1.40，再加上原厚度 x₁ = 1.00 mm。',
      },
      solution: {
        en: 'Δx = ln(240 / 150) / 1.40 = ln(1.60) / 1.40 = 0.4700 / 1.40 = 0.336 mm. Hence x₂ = 1.00 + 0.336 = 1.34 mm.',
        'zh-Hant': 'Δx = ln(240 / 150) / 1.40 = 0.4700 / 1.40 = 0.336 mm；故新厚度 x₂ = 1.00 + 0.336 = 1.34 mm。',
        'zh-Hans': 'Δx = ln(240 / 150) / 1.40 = 0.4700 / 1.40 = 0.336 mm；故新厚度 x₂ = 1.00 + 0.336 = 1.34 mm。',
      },
    },
    {
      answer: 396,
      tolerance: 5,
      unit: 'pA',
      prompt: {
        en: 'Inside a household smoke detector, 1.65 × 10⁴ α particles enter the sensing chamber every second from an ²⁴¹Am source. Each α particle produces 1.50 × 10⁵ singly charged ion pairs (e = 1.60 × 10⁻¹⁹ C) that are completely collected by the electrodes. Calculate the steady ionization current in picoamperes (pA, where 1 pA = 10⁻¹² A).',
        'zh-Hant': '家用離子煙霧探測器中，²⁴¹Am 源每秒有 1.65 × 10⁴ 個 α 粒子進入感應室。每個 α 粒子產生 1.50 × 10⁵ 對帶單電荷的離子（e = 1.60 × 10⁻¹⁹ C）並全部被電極收集。求穩態電離電流（以皮安 pA 為單位，1 pA = 10⁻¹² A）。',
        'zh-Hans': '家用离子烟雾探测器中，²⁴¹Am 源每秒有 1.65 × 10⁴ 个 α 粒子进入感应室。每个 α 粒子产生 1.50 × 10⁵ 对带单电荷的离子（e = 1.60 × 10⁻¹⁹ C）并全部被电极收集。求稳态电离电流（以皮安 pA 为单位，1 pA = 10⁻¹² A）。',
      },
      hint: {
        en: 'Current equals charge collected per second: I = (α rate) × (ion pairs per α) × e. Multiply by 10¹² to convert A to pA.',
        'zh-Hant': '電流等於每秒收集的總電荷量：I = (每秒 α 數) × (每粒子離子對數) × e，再乘以 10¹² 換算成 pA。',
        'zh-Hans': '电流等于每秒收集的总电荷量：I = (每秒 α 数) × (每粒子离子对数) × e，再乘以 10¹² 换算成 pA。',
      },
      solution: {
        en: 'I = (1.65 × 10⁴ s⁻¹) × (1.50 × 10⁵) × (1.60 × 10⁻¹⁹ C) = 3.96 × 10⁻¹⁰ A = 396 pA.',
        'zh-Hant': 'I = (1.65 × 10⁴) × (1.50 × 10⁵) × (1.60 × 10⁻¹⁹) = 3.96 × 10⁻¹⁰ A = 396 pA。',
        'zh-Hans': 'I = (1.65 × 10⁴) × (1.50 × 10⁵) × (1.60 × 10⁻¹⁹) = 3.96 × 10⁻¹⁰ A = 396 pA。',
      },
    },
  ],

  xrayRadiography: [
    {
      answer: 15.5,
      tolerance: 0.25,
      unit: 'pm',
      prompt: {
        en: 'A medical diagnostic X-ray tube operates at an accelerating tube voltage of V = 80.0 kV. Taking h = 6.63 × 10⁻³⁴ J s, c = 3.00 × 10⁸ m s⁻¹, and e = 1.60 × 10⁻¹⁹ C, calculate the shortest (cut-off) X-ray wavelength λ_min emitted, in picometres (pm, where 1 pm = 10⁻¹² m).',
        'zh-Hant': '一台醫用診斷 X 射線管的工作加速電壓為 V = 80.0 kV。取 h = 6.63 × 10⁻³⁴ J s、c = 3.00 × 10⁸ m s⁻¹ 與 e = 1.60 × 10⁻¹⁹ C，求管子發出的最短（截止）X 射線波長 λ_min（以皮米 pm 為單位，1 pm = 10⁻¹² m）。',
        'zh-Hans': '一台医用诊断 X 射线管的工作加速电压为 V = 80.0 kV。取 h = 6.63 × 10⁻³⁴ J s、c = 3.00 × 10⁸ m s⁻¹ 与 e = 1.60 × 10⁻¹⁹ C，求管子发出的最短（截止）X 射线波长 λ_min（以皮米 pm 为单位，1 pm = 10⁻¹² m）。',
      },
      hint: {
        en: 'Equate maximum photon energy to electron kinetic energy: hc / λ_min = eV ⇒ λ_min = hc / (eV), then convert metres to pm (× 10¹²).',
        'zh-Hant': '令最高光子能量等於電子動能：hc / λ_min = eV ⇒ λ_min = hc / (eV)，再乘以 10¹² 換算為 pm。',
        'zh-Hans': '令最高光子能量等于电子动能：hc / λ_min = eV ⇒ λ_min = hc / (eV)，再乘以 10¹² 换算为 pm。',
      },
      solution: {
        en: 'λ_min = (6.63 × 10⁻³⁴ × 3.00 × 10⁸) / (1.60 × 10⁻¹⁹ × 8.00 × 10⁴) = (1.989 × 10⁻²⁵) / (1.280 × 10⁻¹⁴) = 1.55 × 10⁻¹¹ m = 15.5 pm.',
        'zh-Hant': 'λ_min = (6.63 × 10⁻³⁴ × 3.00 × 10⁸) / (1.60 × 10⁻¹⁹ × 8.00 × 10⁴) = 1.55 × 10⁻¹¹ m = 15.5 pm。',
        'zh-Hans': 'λ_min = (6.63 × 10⁻³⁴ × 3.00 × 10⁸) / (1.60 × 10⁻¹⁹ × 8.00 × 10⁴) = 1.55 × 10⁻¹¹ m = 15.5 pm。',
      },
    },
    {
      answer: 2475,
      tolerance: 5,
      unit: 'W',
      prompt: {
        en: 'An X-ray tube operates at a tube voltage of 100 kV and a tube current of 25.0 mA. Only 1.0% of the electron beam power is converted into X-rays, while the remaining 99.0% heats the rotating tungsten anode. Calculate the rate of heat generation at the anode (in W).',
        'zh-Hant': '一台 X 射線管在 100 kV 管電壓與 25.0 mA 管電流下運作。電子束功率中僅有 1.0% 轉化為 X 射線，其餘 99.0% 全部在旋轉鎢陽極產生熱量。求陽極的生熱功率（以 W 為單位）。',
        'zh-Hans': '一台 X 射线管在 100 kV 管电压与 25.0 mA 管电流下工作。电子束功率中仅有 1.0% 转化为 X 射线，其余 99.0% 全部在旋转钨阳极转化为热量。求阳极的发热功率（以 W 为单位）。',
      },
      hint: {
        en: 'Calculate total electrical input power P = VI (remember 100 kV = 10⁵ V and 25.0 mA = 0.025 A), then multiply by 0.990.',
        'zh-Hant': '先算總電功率 P = VI（100 kV = 10⁵ V，25.0 mA = 0.025 A），再乘以 99.0%。',
        'zh-Hans': '先算总电功率 P = VI（100 kV = 10⁵ V，25.0 mA = 0.025 A），再乘以 99.0%。',
      },
      solution: {
        en: 'P_total = (100 × 10³ V) × (25.0 × 10⁻³ A) = 2500 W. Heat rate = 0.990 × 2500 = 2475 W.',
        'zh-Hant': 'P_總 = (100 × 10³ V) × (25.0 × 10⁻³ A) = 2500 W；生熱功率 = 0.990 × 2500 = 2475 W。',
        'zh-Hans': 'P_总 = (100 × 10³ V) × (25.0 × 10⁻³ A) = 2500 W；发热功率 = 0.990 × 2500 = 2475 W。',
      },
    },
  ],

  medicalTracerGammaCamera: [
    {
      answer: 2.00,
      tolerance: 0.05,
      unit: 'h',
      prompt: {
        en: 'Technetium-99m (⁹⁹ᵐTc) has a physical half-life t_p = 6.0 h. When tagged to a renal imaging tracer, its biological half-life in the patient’s body is t_b = 3.0 h. Calculate the effective half-life t_eff of the tracer in the patient (in h).',
        'zh-Hant': '鍀-99m（⁹⁹ᵐTc）的物理半衰期為 t_p = 6.0 h。將其標記於腎臟顯影劑後，在病人體內的生物半衰期為 t_b = 3.0 h。求該示蹤劑在體內的有效半衰期 t_eff（以 h 為單位）。',
        'zh-Hans': '锝-99m（⁹⁹ᵐTc）的物理半衰期为 t_p = 6.0 h。将其标记于肾脏显像剂后，在病人体内的生物半衰期为 t_b = 3.0 h。求该示踪剂在体内的有效半衰期 t_eff（以 h 为单位）。',
      },
      hint: {
        en: 'Use 1 / t_eff = 1 / t_p + 1 / t_b (equivalently t_eff = (t_p × t_b) / (t_p + t_b)).',
        'zh-Hant': '套用 1 / t_eff = 1 / t_p + 1 / t_b，即 t_eff = (t_p × t_b) / (t_p + t_b)。',
        'zh-Hans': '套用 1 / t_eff = 1 / t_p + 1 / t_b，即 t_eff = (t_p × t_b) / (t_p + t_b)。',
      },
      solution: {
        en: '1 / t_eff = 1 / 6.0 + 1 / 3.0 = 3 / 6.0 = 1 / 2.0 ⇒ t_eff = 2.00 h.',
        'zh-Hant': '1 / t_eff = 1 / 6.0 + 1 / 3.0 = 3 / 6.0 = 1 / 2.0 ⇒ t_eff = 2.00 h。',
        'zh-Hans': '1 / t_eff = 1 / 6.0 + 1 / 3.0 = 3 / 6.0 = 1 / 2.0 ⇒ t_eff = 2.00 h。',
      },
    },
    {
      answer: 100,
      tolerance: 1,
      unit: 'MBq',
      prompt: {
        en: 'A patient receives 400 MBq of iodine-131 (¹³¹I) for thyroid treatment. In the thyroid, ¹³¹I has a physical half-life t_p = 8.0 days and a biological half-life t_b = 24.0 days. Calculate the activity remaining in the patient’s thyroid after 12.0 days (in MBq).',
        'zh-Hant': '一名病人接受 400 MBq 的碘-131（¹³¹I）甲狀腺治療。已知 ¹³¹I 的物理半衰期為 t_p = 8.0 天，在甲狀腺內的生物半衰期為 t_b = 24.0 天。求 12.0 天後病人甲狀腺內剩餘的放射活度（以 MBq 為單位）。',
        'zh-Hans': '一名病人接受 400 MBq 的碘-131（¹³¹I）甲状腺治疗。已知 ¹³¹I 的物理半衰期为 t_p = 8.0 天，在甲状腺内的生物半衰期为 t_b = 24.0 天。求 12.0 天后病人甲状腺内剩余的放射性活度（以 MBq 为单位）。',
      },
      hint: {
        en: 'First find t_eff from 1/t_eff = 1/8.0 + 1/24.0, then see how many effective half-lives fit into 12.0 days.',
        'zh-Hant': '先由 1/t_eff = 1/8.0 + 1/24.0 求有效半衰期 t_eff，再看 12.0 天相當於多少個有效半衰期。',
        'zh-Hans': '先由 1/t_eff = 1/8.0 + 1/24.0 求有效半衰期 t_eff，再看 12.0 天相当于多少个有效半衰期。',
      },
      solution: {
        en: '1 / t_eff = 1 / 8.0 + 1 / 24.0 = 4 / 24.0 = 1 / 6.0 ⇒ t_eff = 6.0 days. After 12.0 days = 2 t_eff, A = 400 / 2² = 100 MBq.',
        'zh-Hant': '1 / t_eff = 1 / 8.0 + 1 / 24.0 = 1 / 6.0 ⇒ t_eff = 6.0 天；12.0 天正好是 2 個有效半衰期，故 A = 400 / 2² = 100 MBq。',
        'zh-Hans': '1 / t_eff = 1 / 8.0 + 1 / 24.0 = 1 / 6.0 ⇒ t_eff = 6.0 天；12.0 天正好是 2 个有效半衰期，故 A = 400 / 2² = 100 MBq。',
      },
    },
  ],

  petScanAnnihilation: [
    {
      answer: 2.43,
      tolerance: 0.04,
      unit: 'pm',
      prompt: {
        en: 'In a PET scan, a positron (e⁺) annihilates essentially at rest with an electron (e⁻), each of rest mass m_e = 9.11 × 10⁻³¹ kg, producing two identical opposite γ photons. Taking h = 6.63 × 10⁻³⁴ J s and c = 3.00 × 10⁸ m s⁻¹, calculate the wavelength λ of each γ photon in picometres (pm, where 1 pm = 10⁻¹² m).',
        'zh-Hant': '在 PET 掃描中，正電子（e⁺）與電子（e⁻，靜止質量各為 m_e = 9.11 × 10⁻³¹ kg）幾乎靜止地湮滅，產生兩個完全相同、方向相反的 γ 光子。取 h = 6.63 × 10⁻³⁴ J s 與 c = 3.00 × 10⁸ m s⁻¹，求每個 γ 光子的波長 λ（以皮米 pm 為單位，1 pm = 10⁻¹² m）。',
        'zh-Hans': '在 PET 扫描中，正电子（e⁺）与电子（e⁻，静止质量各为 m_e = 9.11 × 10⁻³¹ kg）几乎静止地湮灭，产生两个完全相同、方向相反的 γ 光子。取 h = 6.63 × 10⁻³⁴ J s 与 c = 3.00 × 10⁸ m s⁻¹，求每个 γ 光子的波长 λ（以皮米 pm 为单位，1 pm = 10⁻¹² m）。',
      },
      hint: {
        en: 'Total rest energy 2 m_e c² is shared equally between the two photons, so each photon has E = m_e c² = hc / λ ⇒ λ = h / (m_e c).',
        'zh-Hant': '總靜止能量 2 m_e c² 平分給兩個光子，故每個光子能量 E = m_e c² = hc / λ ⇒ λ = h / (m_e c)。',
        'zh-Hans': '总静止能量 2 m_e c² 平分给两个光子，故每个光子能量 E = m_e c² = hc / λ ⇒ λ = h / (m_e c)。',
      },
      solution: {
        en: 'Each photon carries E = m_e c² (511 keV), giving λ = h / (m_e c) = (6.63 × 10⁻³⁴) / (9.11 × 10⁻³¹ × 3.00 × 10⁸) = 2.43 × 10⁻¹² m = 2.43 pm.',
        'zh-Hant': '每個光子能量為 m_e c²（511 keV），故 λ = h / (m_e c) = (6.63 × 10⁻³⁴) / (9.11 × 10⁻³¹ × 3.00 × 10⁸) = 2.43 × 10⁻¹² m = 2.43 pm。',
        'zh-Hans': '每个光子能量为 m_e c²（511 keV），故 λ = h / (m_e c) = (6.63 × 10⁻³⁴) / (9.11 × 10⁻³¹ × 3.00 × 10⁸) = 2.43 × 10⁻¹² m = 2.43 pm。',
      },
    },
    {
      answer: 12.0,
      tolerance: 0.2,
      unit: 'cm',
      prompt: {
        en: 'In a Time-of-Flight (TOF) PET detector ring of diameter 90.0 cm, an annihilation occurs along a diameter passing through the ring centre. One 511 keV photon arrives at Detector A 0.80 ns (8.0 × 10⁻¹⁰ s) earlier than the opposite photon reaches Detector B (c = 3.00 × 10⁸ m s⁻¹). How far from the ring centre did the annihilation occur (in cm)?',
        'zh-Hant': '在直徑為 90.0 cm 的飛行時間（TOF）PET 探測環內，一次湮滅發生在通過環心的直徑上。其中一個 511 keV 光子比對側光子早 0.80 ns（8.0 × 10⁻¹⁰ s）抵達探測器 A（c = 3.00 × 10⁸ m s⁻¹）。求湮滅點距離探測環中心的距離（以 cm 為單位）。',
        'zh-Hans': '在直径为 90.0 cm 的飞行时间（TOF）PET 探测环内，一次湮灭发生在通过环心的直径上。其中一个 511 keV 光子比对侧光子早 0.80 ns（8.0 × 10⁻¹⁰ s）到达探测器 A（c = 3.00 × 10⁸ m s⁻¹）。求湮灭点距离探测环中心的距离（以 cm 为单位）。',
      },
      hint: {
        en: 'If the source is offset by x toward Detector A, the two paths are (R − x) and (R + x), giving a path difference of 2x = c Δt ⇒ x = ½ c Δt!',
        'zh-Hant': '設湮滅點偏離環心朝 A 移動距離 x，兩光子路程分別為 (R − x) 與 (R + x)，路程差為 2x = c Δt，故 x = ½ c Δt！',
        'zh-Hans': '设湮灭点偏离环心朝 A 移动距离 x，两光子路程分别为 (R − x) 与 (R + x)，路程差为 2x = c Δt，故 x = ½ c Δt！',
      },
      solution: {
        en: 'Path difference Δd = 2x = c Δt ⇒ x = ½ c Δt = 0.5 × (3.00 × 10⁸) × (8.0 × 10⁻¹⁰) = 0.120 m = 12.0 cm toward Detector A.',
        'zh-Hant': '路程差 Δd = 2x = c Δt ⇒ x = ½ c Δt = 0.5 × 3.00 × 10⁸ × 8.0 × 10⁻¹⁰ = 0.120 m = 12.0 cm（偏向探測器 A）。',
        'zh-Hans': '路程差 Δd = 2x = c Δt ⇒ x = ½ c Δt = 0.5 × 3.00 × 10⁸ × 8.0 × 10⁻¹⁰ = 0.120 m = 12.0 cm（偏向探测器 A）。',
      },
    },
  ],

  radiationSafetyDosimetry: [
    {
      answer: 4.00,
      tolerance: 0.05,
      unit: 'mSv',
      prompt: {
        en: 'A 60.0 kg radiation technician absorbs 0.120 J of γ radiation (radiation weighting factor w_R = 1) and 0.0060 J of internal α radiation (w_R = 20) distributed across the body. Calculate the technician’s total equivalent dose H in millisieverts (mSv).',
        'zh-Hant': '一名體重 60.0 kg 的輻射技術員意外吸收了 0.120 J 的 γ 射線（輻射權重因數 w_R = 1）與 0.0060 J 的體內 α 射線（w_R = 20）。求該技術員所受的總當量劑量 H（以毫希沃特 mSv 為單位）。',
        'zh-Hans': '一名体重 60.0 kg 的辐射技术员意外吸收了 0.120 J 的 γ 射线（辐射权重因数 w_R = 1）与 0.0060 J 的体内 α 射线（w_R = 20）。求该技术员所受的总当量剂量 H（以毫希沃特 mSv 为单位）。',
      },
      hint: {
        en: 'Compute absorbed dose D = E / m (in Gy) for each radiation type separately, multiply each by its w_R to get equivalent dose in Sv, sum them, and convert to mSv (× 1000).',
        'zh-Hant': '先分別計算兩種射線的吸收劑量 D = E / m（單位 Gy），各自乘以其權重因數 w_R 後相加（單位 Sv），再乘以 1000 換算為 mSv。',
        'zh-Hans': '先分别计算两种射线的吸收剂量 D = E / m（单位 Gy），各自乘以其权重因数 w_R 后相加（单位 Sv），再乘以 1000 换算为 mSv。',
      },
      solution: {
        en: 'D_γ = 0.120 / 60.0 = 0.0020 Gy ⇒ H_γ = 0.0020 × 1 = 2.00 mSv. D_α = 0.0060 / 60.0 = 0.00010 Gy ⇒ H_α = 0.00010 × 20 = 2.00 mSv. Total H = 2.00 + 2.00 = 4.00 mSv.',
        'zh-Hant': 'D_γ = 0.120 / 60.0 = 0.0020 Gy ⇒ H_γ = 2.00 mSv；D_α = 0.0060 / 60.0 = 0.00010 Gy ⇒ H_α = 0.00010 × 20 = 2.00 mSv；總當量劑量 H = 2.00 + 2.00 = 4.00 mSv。',
        'zh-Hans': 'D_γ = 0.120 / 60.0 = 0.0020 Gy ⇒ H_γ = 2.00 mSv；D_α = 0.0060 / 60.0 = 0.00010 Gy ⇒ H_α = 0.00010 × 20 = 2.00 mSv；总当量剂量 H = 2.00 + 2.00 = 4.00 mSv。',
      },
    },
    {
      answer: 10.0,
      tolerance: 0.2,
      unit: 'µSv',
      prompt: {
        en: 'A point γ source produces an unshielded equivalent dose rate of 320 µSv h⁻¹ at a distance of 1.0 m. A radiographer works at 2.0 m from the source behind a lead barrier of thickness 2 half-value layers (2 HVL) for 30 minutes (0.50 h). Calculate the equivalent dose received by the radiographer (in µSv).',
        'zh-Hant': '一個點狀 γ 放射源在 1.0 m 處無屏蔽時的當量劑量率為 320 µSv h⁻¹。一名放射技師在距離該源 2.0 m、且有厚度為 2 個半值層（2 HVL）鉛屏防護的位置工作了 30 分鐘（0.50 h）。求該技師受到的當量劑量（以 µSv 為單位）。',
        'zh-Hans': '一个点状 γ 放射源在 1.0 m 处无屏蔽时的当量剂量率为 320 µSv h⁻¹。一名放射技师在距离该源 2.0 m、且有厚度为 2 个半值层（2 HVL）铅屏防护的位置工作了 30 分钟（0.50 h）。求该技师受到的当量剂量（以 µSv 为单位）。',
      },
      hint: {
        en: 'Apply all three ALARA factors: doubling distance cuts rate by 1/2² = 1/4, 2 HVLs of lead cut rate by (1/2)² = 1/4, then multiply the reduced dose rate by t = 0.50 h.',
        'zh-Hant': '依序套用 ALARA 三大因素：距離加倍使劑量率乘以 1/2² = 1/4；2 個半值層鉛屏再乘以 (1/2)² = 1/4；最後乘以時間 0.50 h。',
        'zh-Hans': '依次套用 ALARA 三大因素：距离加倍使剂量率乘以 1/2² = 1/4；2 个半值层铅屏再乘以 (1/2)² = 1/4；最后乘以时间 0.50 h。',
      },
      solution: {
        en: 'Distance (1.0 m → 2.0 m): 320 / 2² = 80 µSv h⁻¹. Shielding (2 HVL): 80 / 2² = 20 µSv h⁻¹. Exposure for 0.50 h: H = 20 × 0.50 = 10.0 µSv.',
        'zh-Hant': '距離加倍：320 / 2² = 80 µSv h⁻¹；2 HVL 鉛屏蔽：80 / 2² = 20 µSv h⁻¹；工作 0.50 h 的劑量：H = 20 × 0.50 = 10.0 µSv。',
        'zh-Hans': '距离加倍：320 / 2² = 80 µSv h⁻¹；2 HVL 铅屏蔽：80 / 2² = 20 µSv h⁻¹；工作 0.50 h 的剂量：H = 20 × 0.50 = 10.0 µSv。',
      },
    },
  ],
};
