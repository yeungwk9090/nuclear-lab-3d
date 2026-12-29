/**
 * Trilingual i18n layer for the 3D High School Physics Radioactivity & Nuclear Lab.
 * Languages: 'en' (English), 'zh-Hant' (繁體中文), 'zh-Hans' (简体中文).
 */

const STORAGE_KEY = 'nuclear-lab-lang';
const VALID_LANGS = new Set(['en', 'zh-Hant', 'zh-Hans']);
const listeners = new Set();

let currentLang = (() => {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && VALID_LANGS.has(saved)) return saved;
    }
  } catch {}
  return 'en';
})();

if (typeof window !== 'undefined') {
  window.__nuclearLang = currentLang;
}

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  if (!VALID_LANGS.has(lang) || lang === currentLang) return;
  currentLang = lang;
  if (typeof window !== 'undefined') {
    window.__nuclearLang = lang;
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = lang === 'zh-Hant' ? 'zh-Hant' : lang === 'zh-Hans' ? 'zh-Hans' : 'en';
  }
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, lang);
    }
  } catch {}
  for (const cb of listeners) cb(lang);
}

export function onLangChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

const DICT = {
  // ─── App Shell & Chrome ───────────────────────────────────────────
  'NUCLEAR LAB': ['放射與核物理實驗室', '放射与核物理实验室'],
  'Unit: MeV': ['單位：MeV', '单位：MeV'],
  'Unit: SI (J)': ['單位：SI (J)', '单位：SI (J)'],
  'BG: On': ['本底：開', '本底：开'],
  'BG: Off': ['本底：關', '本底：关'],
  'Pause': ['暫停', '暂停'],
  'Resume': ['繼續', '继续'],
  '3D Lab View': ['3D 實驗視角', '3D 实验视角'],
  '2D Schematic': ['2D 平面示意', '2D 平面示意'],
  '2D Schematic (Top-Down)': ['2D 平面示意（俯視）', '2D 平面示意（俯视）'],
  '2D Schematic (Side View)': ['2D 平面示意（側視）', '2D 平面示意（侧视）'],
  'Top-Down': ['俯視', '俯视'],
  'Side View': ['側視', '侧视'],
  'Audio Off': ['靜音', '静音'],
  'Audio On': ['音效開啟', '音效开启'],
  'Animation Speed': ['動畫速度', '动画速度'],
  'Play Sound Effect': ['播放音效', '播放音效'],
  'Sound Effect: ON (Click to Mute)': ['音效：開啟（點擊靜音）', '音效：开启（点击静音）'],
  'Theory & Guide': ['原理與導覽', '原理与导览'],
  'Theory & Walkthrough': ['原理與操作導覽', '原理与操作导览'],
  'T/F Quiz': ['是非題測驗', '是非题测验'],
  'Concept Check (T/F)': ['概念檢查（是非題）', '概念检查（是非题）'],
  'Calculation Practice': ['計算題練習', '计算题练习'],
  'True': ['正確 (T)', '正确 (T)'],
  'False': ['錯誤 (F)', '错误 (F)'],
  'Correct!': ['答對了！', '答对了！'],
  'Not quite.': ['再想想！', '再想想！'],
  'Reset Quiz': ['重設測驗', '重置测验'],
  'Check Answer': ['核對答案', '核对答案'],
  'Show Hint': ['顯示提示', '显示提示'],
  'Hide Hint': ['隱藏提示', '隐藏提示'],
  'Worked Solution': ['詳解步驟', '详解步骤'],
  'Hide Solution': ['隱藏詳解', '隐藏详解'],
  'Expected': ['參考答案', '参考答案'],
  'Enter number…': ['輸入數值…', '输入数值…'],
  'No calculation problems available yet.': ['暫無計算練習題。', '暂无计算练习题。'],
  'Check your formula, units, and significant figures, or reveal the hint / worked solution.': [
    '請檢查公式、單位與有效數字，或查看提示／詳解。',
    '请检查公式、单位与有效数字，或查看提示／详解。',
  ],
  'Solve each numerical problem and check your answer against the simulator.': [
    '完成以下計算題，並可配合模擬器核對物理數值。',
    '完成以下计算题，并可配合模拟器核对物理数值。',
  ],
  'Verify each statement directly in the simulator before checking.': [
    '先在模擬器中操作驗證，再點選判斷對錯。',
    '先在模拟器中操作验证，再点选判断对错。',
  ],
  'Lab Graph': ['實驗圖表', '实验图表'],
  'Share Link': ['分享連結', '分享链接'],
  'Copied!': ['已複製！', '已复制！'],
  'Link Updated': ['連結已更新', '链接已更新'],
  'Projector': ['投影白底', '投影白底'],
  'Dark Lab': ['暗室模式', '暗室模式'],
  'Search experiments…': ['搜尋實驗…', '搜索实验…'],
  'No experiments match': ['沒有符合的實驗', '没有匹配的实验'],
  'Experiments': ['實驗列表', '实验列表'],
  'Drag': ['拖曳', '拖动'],
  'Orbit': ['旋轉', '旋转'],
  'Scroll': ['滾輪', '滚轮'],
  'Zoom': ['縮放', '缩放'],
  'Graph': ['圖表', '图表'],
  'Parameters': ['參數控制', '参数控制'],
  'Reset Defaults': ['重設預設值', '重置默认值'],
  'Quick View': ['快速視角', '快速视角'],
  '3D Perspective': ['3D 透視', '3D 透视'],
  'Recenter': ['置中視角', '居中视角'],
  'Governing Equation': ['核心物理公式', '核心物理公式'],
  '3D Lab Perspective · Orbit Active': ['3D 實驗透視 · 可自由旋轉', '3D 实验透视 · 可自由旋转'],
  '2D Orthographic · Top-Down Schematic': ['2D 正交投影 · 俯視裝置示意圖', '2D 正交投影 · 俯视装置示意图'],
  '2D Orthographic · Side View Schematic': ['2D 正交投影 · 側視裝置示意圖', '2D 正交投影 · 侧视装置示意图'],
  '+ Point': ['+ 記錄點', '+ 记录点'],
  'Clear': ['清除', '清除'],
  'CSV': ['CSV', 'CSV'],
  'PNG': ['PNG', 'PNG'],
  'Loading nuclear apparatus…': ['正在載入核物理儀器…', '正在加载核物理仪器…'],
  'Key Equations': ['核心公式', '核心公式'],
  'Theory & Physical Intuition': ['物理原理與概念推導', '物理原理与概念推导'],
  'Interactive Walkthrough': ['互動實驗步驟導覽', '互动实验步骤导览'],
  'Exam Tips & Common Pitfalls': ['考試重點與常見錯誤', '考试重点与常见错误'],
  'Live Monitor': ['即時監測', '实时监测'],

  // ─── Thematic Groups ──────────────────────────────────────────────
  'Radiation Detection & Properties': ['輻射探測與性質', '辐射探测与性质'],
  'Atomic Structure & Decay Laws': ['原子結構與衰變定律', '原子结构与衰变定律'],
  'Nuclear Energy, Fission & Fusion': ['核能、核裂變與核聚變', '核能、核裂变与核聚变'],
  'Applications, Medical & Safety': ['應用、醫學物理與安全', '应用、医学物理与安全'],

  // ─── Experiment Titles & Short Titles ─────────────────────────────
  'GM Tube, Plateau & Background Radiation': ['蓋革－彌勒管、坪台與本底輻射', '盖革－弥勒管、坪台与本底辐射'],
  'GM Tube & Background': ['GM 管與本底輻射', 'GM 管与本底辐射'],
  'Spark Counter & Alpha Range in Air': ['火花計數器與 α 射線空氣射程', '火花计数器与 α 射线空气射程'],
  'Spark Counter & α Range': ['火花計數器與 α 射程', '火花计数器与 α 射程'],
  'Diffusion Cloud Chamber & Radiation Tracks': ['擴散雲室與輻射徑跡', '扩散云室与辐射径迹'],
  'Cloud Chamber Tracks': ['雲室徑跡', '云室径迹'],
  'Penetrating Power & Mystery Source ID': ['穿透能力與未知放射源鑑別', '穿透能力与未知放射源鉴别'],
  'Penetration & Mystery ID': ['穿透力與未知源鑑別', '穿透力与未知源鉴别'],
  'Deflection of α, β & γ in E and B Fields': ['α、β、γ 在電場與磁場中的偏轉', 'α、β、γ 在电场与磁场中的偏转'],
  'E & B Field Deflection': ['電場與磁場偏轉', '电场与磁场偏转'],
  'Inverse-Square Law & Gamma Attenuation (HVL)': ['γ 射線平方反比定律與半值層', 'γ 射线平方反比定律与半值层'],
  'Inverse-Square & γ HVL': ['平方反比與 γ 半值層', '平方反比与 γ 半值层'],

  "Rutherford's Alpha-Particle Scattering": ['盧瑟福 α 粒子散射實驗', '卢瑟福 α 粒子散射实验'],
  'Rutherford Scattering': ['盧瑟福散射', '卢瑟福散射'],
  'Nuclear Stability, Isotopes & N–Z Chart': ['原子核穩定性、同位素與 N–Z 圖', '原子核稳定性、同位素与 N–Z 图'],
  'Nuclides & N–Z Chart': ['核素與 N–Z 穩定帶', '核素与 N–Z 稳定带'],
  'Dice & Coin Decay Analogue': ['骰子與硬幣衰變模擬實驗', '骰子与硬币衰变模拟实验'],
  'Dice Decay Analogue': ['骰子衰變模擬', '骰子衰变模拟'],
  'Protactinium-234m Generator & Half-Life': ['鏷-234m 產生器與半衰期測量', '镤-234m 发生器与半衰期测量'],
  'Protactinium Half-Life': ['鏷-234m 半衰期', '镤-234m 半衰期'],
  'Exponential Decay & Activity (A = λN)': ['指數衰變、放射活度與衰變常數', '指数衰变、放射活度与衰变常数'],
  'Decay Law & Activity': ['指數衰變與活度', '指数衰变与活度'],
  'Radioactive Decay Series & Equilibrium': ['放射衰變系與長期平衡', '放射衰变系与长期平衡'],
  'Decay Series Chain': ['放射衰變系', '放射衰变系'],

  'Mass Defect, Binding Energy & E = Δmc²': ['質量虧損、結合能與質能方程', '质量亏损、结合能与质能方程'],
  'Mass Defect & Binding E': ['質量虧損與結合能', '质量亏损与结合能'],
  'Nuclear Fission & Chain Reaction': ['核裂變與鏈式反應模擬', '核裂变与链式反应模拟'],
  'Fission Chain Reaction': ['核裂變與鏈式反應', '核裂变与链式反应'],
  'Pressurized Water Reactor (PWR) Power Plant': ['壓水式核反應堆（PWR）發電廠', '压水式核反应堆（PWR）发电厂'],
  'PWR Nuclear Reactor': ['壓水式核電廠', '压水式核电厂'],
  'Nuclear Fusion, Coulomb Barrier & Tokamak': ['核聚變、庫侖勢壘與托卡馬克', '核聚变、库仑势垒与托卡马克'],
  'Fusion & Tokamak': ['核聚變與托卡馬克', '核聚变与托卡马克'],
  'Stellar Nucleosynthesis (p–p Chain)': ['恆星核聚變（質子－質子鏈）', '恒星核聚变（质子－质子链）'],
  'Stellar p–p Fusion': ['恆星 p–p 聚變', '恒星 p–p 聚变'],
  'Nuclear Reaction Kinematics & Q-Value': ['核反應動力學與 Q 值計算', '核反应动力学与 Q 值计算'],
  'Reactions & Q-Value': ['核反應與 Q 值', '核反应与 Q 值'],

  'Radiocarbon (¹⁴C) & Radiometric Dating': ['碳-14 與放射性岩石定年法', '碳-14 与放射性岩石定年法'],
  'Carbon-14 & Rock Dating': ['碳-14 與定年法', '碳-14 与定年法'],
  'Industrial Isotopes: Thickness, Smoke & Leaks': ['工業應用：測厚、煙霧探測與查漏', '工业应用：测厚、烟雾探测与查漏'],
  'Industrial Isotopes': ['工業放射性應用', '工业放射性应用'],
  'X-Ray Tube, Spectrum & Medical Radiography': ['X 射線管、能譜與醫學造影', 'X 射线管、能谱与医学造影'],
  'X-Ray & Radiography': ['X 射線與造影', 'X 射线与造影'],
  'Medical Tracers, Gamma Camera & Effective t½': ['醫學示蹤劑、γ 相機與有效半衰期', '医学示踪剂、γ 相机与有效半衰期'],
  'Gamma Camera & Tracers': ['醫學示蹤與 γ 相機', '医学示踪与 γ 相机'],
  'PET Scan & Electron–Positron Annihilation': ['PET 掃描與正負電子湮滅', 'PET 扫描与正负电子湮灭'],
  'PET Scan & Annihilation': ['PET 與正負電子湮滅', 'PET 与正负电子湮灭'],
  'Radiation Dosimetry, Film Badge & ALARA Safety': ['輻射劑量、膠片徽章與 ALARA 防護', '辐射剂量、胶片徽章与 ALARA 防护'],
  'Dosimetry & ALARA': ['劑量與輻射防護', '剂量与辐射防护'],

  // ─── Common Controls, Options & HUD Metrics ───────────────────────
  'EHT Supply Voltage (V)': ['高壓電源電壓 (V)', '高压电源电压 (V)'],
  'EHT Voltage': ['高壓電壓', '高压电压'],
  'Radioactive Source Unshielded': ['打開放射源鉛閘', '打开放射源铅闸'],
  'Background Environment': ['本底輻射環境', '本底辐射环境'],
  'Normal Lab': ['普通實驗室', '普通实验室'],
  'Granite Area': ['花崗岩地區', '花岗岩地区'],
  'High Altitude': ['高海拔地區', '高海拔地区'],
  'Lead Vault': ['鉛屏蔽室', '铅屏蔽室'],
  'True Source Rate (n)': ['真實源計數率 (n)', '真实源计数率 (n)'],
  'Tube Dead Time (τ)': ['計數管死時間 (τ)', '计数管死时间 (τ)'],
  'Reset Scaler Counter': ['重設計數器', '重置计数器'],
  'Observed Rate': ['觀測計數率', '观测计数率'],
  'Observed Rate C': ['觀測計數率 C', '观测计数率 C'],
  'Observed C_obs': ['觀測值 C_obs', '观测值 C_obs'],
  'Corrected C_corr': ['校正計數率 C_corr', '校正计数率 C_corr'],
  'Background C_bg': ['本底計數率 C_bg', '本底计数率 C_bg'],
  'Dead-Time Loss': ['死時間損失', '死时间损失'],
  'Scaler Total': ['累計總計數', '累计总计数'],
  'Radiation Source': ['放射源種類', '放射源种类'],
  'Source Distance (d)': ['源至網距離 (d)', '源至网距离 (d)'],
  'Distance d': ['距離 d', '距离 d'],
  'Insert Paper Sheet': ['插入一張紙', '插入一张纸'],
  'Air Pressure (P)': ['氣壓 (P)', '气压 (P)'],
  'Spark Rate': ['火花速率', '火花速率'],
  'α Range R_α': ['α 空氣射程 R_α', 'α 空气射程 R_α'],
  'Ionizing Power': ['電離能力', '电离能力'],
  'Source Mode': ['放射源模式', '放射源模式'],
  'Vertical B-Field (B)': ['垂直磁場 (B)', '垂直磁场 (B)'],
  'Vertical B-Field': ['垂直磁場', '垂直磁场'],
  'Vapour Supersaturation': ['蒸氣過飽和度', '蒸气过饱和度'],
  'Supersaturation': ['過飽和度', '过饱和度'],
  'Clear Tracks': ['清除徑跡', '清除径迹'],
  'Mixed': ['混合', '混合'],
  'Mystery ?': ['未知源 ?', '未知源 ?'],
  'Aluminium Plate': ['鋁板厚度', '铝板厚度'],
  'Lead Shield': ['鉛塊厚度', '铅块厚度'],
  'Lead Shield Thickness': ['鉛屏蔽厚度', '铅屏蔽厚度'],
  'Reveal Mystery Composition': ['揭曉未知源成分', '揭晓未知源成分'],
  'New Mystery Source': ['隨機新未知源', '随机新未知源'],
  'Absorbers': ['吸收體', '吸收体'],
  'Deflecting Field': ['偏轉場類型', '偏转场类型'],
  'Electric (E)': ['電場 (E)', '电场 (E)'],
  'Magnetic (B)': ['磁場 (B)', '磁场 (B)'],
  'Field Strength & Polarity': ['場強與極性', '场强与极性'],
  'Include Positron (β⁺)': ['加入正電子 (β⁺)', '加入正电子 (β⁺)'],
  'β Continuous Energy Spectrum': ['β 連續能譜展寬', 'β 连续能谱展宽'],
  'Show Force Vectors (F)': ['顯示受力矢量 (F)', '显示受力矢量 (F)'],
  'α Deflection': ['α 偏轉量', 'α 偏转量'],
  'β⁻ Median Defl.': ['β⁻ 中位偏轉', 'β⁻ 中位偏转'],
  'γ Deflection': ['γ 偏轉量', 'γ 偏转量'],
  'Experiment Mode': ['實驗模式', '实验模式'],
  'Inverse-Square (1/d²)': ['平方反比 (1/d²)', '平方反比 (1/d²)'],
  'γ Attenuation (HVL)': ['γ 衰減與半值層', 'γ 衰减与半值层'],
  'Rail Distance (d)': ['導軌距離 (d)', '导轨距离 (d)'],
  'Rail Distance d': ['導軌距離 d', '导轨距离 d'],
  'Hidden Offset (d₀)': ['隱藏偏移量 (d₀)', '隐藏偏移量 (d₀)'],
  'Offset d₀': ['偏移量 d₀', '偏移量 d₀'],
  'Shielding Material': ['屏蔽材料', '屏蔽材料'],
  'Lead (Pb)': ['鉛 (Pb)', '铅 (Pb)'],
  'Steel (Fe)': ['鋼 (Fe)', '钢 (Fe)'],
  'Concrete': ['混凝土', '混凝土'],
  'Shield Thickness (x)': ['屏蔽厚度 (x)', '屏蔽厚度 (x)'],
  'Thickness x': ['厚度 x', '厚度 x'],
  'Half-Value Layer': ['半值層 (HVL)', '半值层 (HVL)'],
  'Coeff. μ': ['衰減係數 μ', '衰减系数 μ'],
  'Transmission I/I₀': ['穿透率 I/I₀', '穿透率 I/I₀'],
  'Apparatus View': ['裝置視角', '装置视角'],
  'Macro Chamber': ['宏觀散射室', '宏观散射室'],
  'Micro Nucleus': ['微觀金核碰撞', '微观金核碰撞'],
  'Detector Angle θ': ['探測器角度 θ', '探测器角度 θ'],
  'Scattering Angle θ': ['散射角 θ', '散射角 θ'],
  'Target Foil Element': ['金屬箔元素', '金属箔元素'],
  'Alpha Energy E_k': ['α 粒子動能 E_k', 'α 粒子动能 E_k'],
  'Alpha Kinetic Energy E_k': ['α 粒子動能 E_k', 'α 粒子动能 E_k'],
  'Foil Thickness t': ['金屬箔厚度 t', '金属箔厚度 t'],
  'Closest Approach r_min': ['最近距離 r_min', '最近距离 r_min'],
  'Count Rate N(θ)': ['計數率 N(θ)', '计数率 N(θ)'],
  'Back-scatter (>90°)': ['大角度背散射 (>90°)', '大角度背散射 (>90°)'],
  'Protons Z': ['質子數 Z', '质子数 Z'],
  'Neutrons N': ['中子數 N', '中子数 N'],
  'Mass Number A': ['質量數 A', '质量数 A'],
  'Famous Nuclide Presets': ['經典核素預設', '经典核素预设'],
  'Trigger Radioactive Decay': ['觸發放射性衰變', '触发放射性衰变'],
  'Nuclide': ['核素', '核素'],
  'N / Z Ratio': ['中質比 N/Z', '中质比 N/Z'],
  'Decay Mode': ['衰變方式', '衰变方式'],
  'Initial Number N₀': ['初始數量 N₀', '初始数量 N₀'],
  'Die / Coin Type (Decay Prob p)': ['骰子／硬幣類型（衰變機率 p）', '骰子／硬币类型（衰变概率 p）'],
  'Coin (1/2)': ['硬幣 (1/2)', '硬币 (1/2)'],
  '6-Side (1/6)': ['六面骰 (1/6)', '六面骰 (1/6)'],
  '8-Side (1/8)': ['八面骰 (1/8)', '八面骰 (1/8)'],
  '12-Side (1/12)': ['十二面骰 (1/12)', '十二面骰 (1/12)'],
  'External Condition': ['外界環境條件', '外界环境条件'],
  'Room': ['室溫', '室温'],
  'Acid': ['強酸', '强酸'],
  'Liq N₂': ['液氮', '液氮'],
  'Roll Tray Once': ['搖動一次', '摇动一次'],
  'Auto-Roll Every 1.2 s': ['每 1.2 秒自動搖動', '每 1.2 秒自动摇动'],
  'Reset Tray (n = 0)': ['重設托盤 (n = 0)', '重置托盘 (n = 0)'],
  'Throw Number n': ['擲骰次數 n', '掷骰次数 n'],
  'Remaining N': ['剩餘數量 N', '剩余数量 N'],
  'Decayed (Last)': ['本次衰變數', '本次衰变数'],
  'Decay Prob p': ['衰變機率 p', '衰变概率 p'],
  'Clock Acceleration': ['時間加速倍率', '时间加速倍率'],
  'True Half-Life t½': ['真實半衰期 t½', '真实半衰期 t½'],
  'Subtract Background C_bg': ['扣除本底輻射 C_bg', '扣除本底辐射 C_bg'],
  'Shake Bottle & Restart (t = 0)': ['搖晃瓶子並重新計時 (t = 0)', '摇晃瓶子并重新计时 (t = 0)'],
  'Elapsed Time t': ['經過時間 t', '经过时间 t'],
  'Measured t½': ['測得半衰期 t½', '测得半衰期 t½'],
  'Half-Life t½': ['半衰期 t½', '半衰期 t½'],
  'Sample A Isotope': ['樣本 A 同位素', '样本 A 同位素'],
  'Custom': ['自訂', '自定义'],
  'Custom Half-Life t½A': ['自訂半衰期 t½A', '自定义半衰期 t½A'],
  'Compare Two Samples (A vs B)': ['雙樣本對比 (A 與 B)', '双样本对比 (A 与 B)'],
  'Sample B Half-Life Ratio (t½B / t½A)': ['樣本 B 半衰期倍數 (t½B / t½A)', '样本 B 半衰期倍数 (t½B / t½A)'],
  'Reset Crystal Samples (t = 0)': ['重設晶體樣本 (t = 0)', '重置晶体样本 (t = 0)'],
  'Decay Chain / Model': ['衰變系／平衡模型', '衰变系／平衡模型'],
  'Chain Step Index': ['衰變步數索引', '衰变步数索引'],
  'Auto-Step / Animate': ['自動逐步演示', '自动逐步演示'],
  'Daughter Ratio (t½B / t½A)': ['子核半衰期比 (t½B / t½A)', '子核半衰期比 (t½B / t½A)'],
  'Emitted So Far': ['已釋放粒子', '已释放粒子'],
  'Remaining to Pb': ['至穩定鉛剩餘', '至稳定铅剩余'],
  'Equilibrium': ['平衡狀態', '平衡状态'],
  'Target Nuclide': ['目標原子核', '目标原子核'],
  'Nucleon Assembly Fraction': ['核子結合進度', '核子结合进度'],
  'Show Mass-Defect Beam Tilt': ['顯示質量虧損天平傾斜', '显示质量亏损天平倾斜'],
  'Mass Defect Δm': ['質量虧損 Δm', '质量亏损 Δm'],
  'Binding Energy BE': ['總結合能 BE', '总结合能 BE'],
  'Left Pan Mass': ['左盤（原子核）', '左盘（原子核）'],
  'Separated (Zp+Nn)': ['右盤（分離核子）', '右盘（分离核子）'],
  '²³⁵U Enrichment': ['²³⁵U 濃縮度', '²³⁵U 浓缩度'],
  'Control Rod Insertion': ['控制棒插入深度', '控制棒插入深度'],
  'Control Rod Depth': ['控制棒深度', '控制棒深度'],
  'Moderator (H₂O / Graphite)': ['慢化劑（水／石墨）', '慢化剂（水／石墨）'],
  'Moderator': ['慢化劑', '慢化剂'],
  'Fuel Core Size': ['反應堆堆芯尺寸', '反应堆堆芯尺寸'],
  'Small': ['小型', '小型'],
  'Medium': ['中型', '中型'],
  'Large': ['大型', '大型'],
  'Fire Thermal Neutron': ['發射熱中子', '发射热中子'],
  'Reset Fuel Core': ['重設燃料堆芯', '重置燃料堆芯'],
  'Factor k_eff': ['增殖因數 k_eff', '增殖因数 k_eff'],
  'Active Neutrons': ['活躍中子數', '活跃中子数'],
  'Fissions': ['裂變次數', '裂变次数'],
  'Primary Coolant Flow': ['一迴路冷卻劑流量', '一回路冷却剂流量'],
  'Thermal Efficiency η': ['發電熱效率 η', '发电热效率 η'],
  'SCRAM (Emergency Shutdown)': ['緊急停堆 (SCRAM)', '紧急停堆 (SCRAM)'],
  'Restart Normal Operation': ['恢復正常運行', '恢复正常运行'],
  'Thermal P_th': ['熱功率 P_th', '热功率 P_th'],
  'Electric P_el': ['電功率 P_el', '电功率 P_el'],
  'Core Temp T': ['堆芯溫度 T', '堆芯温度 T'],
  'Core Temperature T_c': ['核心溫度 T_c', '核心温度 T_c'],
  'Micro Collision': ['微觀聚變碰撞', '微观聚变碰撞'],
  '3D Tokamak': ['3D 托卡馬克', '3D 托卡马克'],
  'Plasma Temperature T': ['等離子體溫度 T', '等离子体温度 T'],
  'Toroidal B-Field': ['環向磁場 B', '环向磁场 B'],
  'Fusion Reaction': ['核聚變反應', '核聚变反应'],
  'Trigger Collision': ['觸發粒子碰撞', '触发粒子碰撞'],
  'Energy Yield Q': ['釋放能量 Q', '释放能量 Q'],
  'Coulomb Barrier U_B': ['庫侖勢壘 U_B', '库仑势垒 U_B'],
  'Mean Thermal KE': ['平均熱動能', '平均热动能'],
  'Sun p–p Chain': ['太陽 p–p 鏈', '太阳 p–p 链'],
  'Massive Star Shells': ['大質量恆星洋蔥殼', '大质量恒星洋葱壳'],
  'Stellar Mass M': ['恆星質量 M', '恒星质量 M'],
  'Open 3D Cutaway': ['開啟 3D 剖面', '开启 3D 剖面'],
  'Luminosity L': ['恆星光度 L', '恒星光度 L'],
  'Mass Loss dm/dt': ['每秒質量虧損', '每秒质量亏损'],
  'Lifetime τ': ['主序星壽命 τ', '主序星寿命 τ'],
  'Dominant Cycle': ['主導聚變循環', '主导聚变循环'],
  'Nuclear Reaction': ['核反應類型', '核反应类型'],
  'Incident Kinetic Energy K_i': ['入射粒子動能 K_i', '入射粒子动能 K_i'],
  'Replay Reaction': ['重播核反應', '重播核反应'],
  'Reaction Q-Value': ['反應 Q 值', '反应 Q 值'],
  'Threshold K_th': ['吸熱閾值 K_th', '吸热阈值 K_th'],
  'Total Final KE': ['產物總動能', '产物总动能'],
  'Radiometric Method': ['放射性定年法', '放射性定年法'],
  'Specimen Preset': ['樣本預設', '样本预设'],
  'Living': ['現代活體', '现代活体'],
  'Scroll': ['古卷軸', '古卷轴'],
  'Mammoth': ['猛獁象骨', '猛犸象骨'],
  'Organic Sample Age': ['有機樣本年齡', '有机样本年龄'],
  'Volcanic Rock Age': ['火山岩年齡', '火山岩年龄'],
  'Carbon / Sample Mass': ['碳／樣本質量', '碳／样本质量'],
  'Sample Age t': ['樣本年齡 t', '样本年龄 t'],
  'Rock Age t': ['岩石年齡 t', '岩石年龄 t'],
  'Net ¹⁴C Activity': ['淨 ¹⁴C 活度', '净 ¹⁴C 活度'],
  'Remaining ¹⁴C': ['剩餘 ¹⁴C 比例', '剩余 ¹⁴C 比例'],
  'Industrial Application': ['工業應用模式', '工业应用模式'],
  'Thickness': ['自動測厚儀', '自动测厚仪'],
  'Smoke Alarm': ['煙霧探測器', '烟雾探测器'],
  'Pipe Leak': ['喉管查漏', '管道查漏'],
  'Gauge Source Type': ['測厚放射源', '测厚放射源'],
  'Sheet Thickness': ['薄片厚度', '薄片厚度'],
  'Auto Roller Feedback': ['滾筒自動反饋控制', '滚筒自动反馈控制'],
  'Chamber Smoke Density': ['室腔煙霧濃度', '室腔烟雾浓度'],
  'Smoke Density': ['煙霧濃度', '烟雾浓度'],
  'Surface GM Probe x': ['地表探頭位置 x', '地表探头位置 x'],
  'Probe Position x': ['探頭位置 x', '探头位置 x'],
  'Ion Current I': ['電離電流 I', '电离电流 I'],
  'Alarm Status': ['警報狀態', '警报状态'],
  'Surface Count Rate': ['地表計數率', '地表计数率'],
  'Accelerating Voltage': ['加速管電壓 (kV)', '加速管电压 (kV)'],
  'Filament Tube Current': ['燈絲管電流 (mA)', '灯丝管电流 (mA)'],
  'Anode Target Metal': ['陽極靶金屬', '阳极靶金属'],
  'Tungsten (W)': ['鎢靶 (W)', '钨靶 (W)'],
  'Molybdenum (Mo)': ['鉬靶 (Mo)', '钼靶 (Mo)'],
  'Medical Phantom': ['醫學體模部位', '医学体模部位'],
  'Arm & Bone': ['前臂骨骼', '前臂骨骼'],
  'Chest / Ribs': ['胸腔肋骨', '胸腔肋骨'],
  'Barium GI': ['鋇餐消化道', '钡餐消化道'],
  'Bone / Contrast Thickness': ['骨骼／造影劑厚度', '骨骼／造影剂厚度'],
  'Cutoff λ_min': ['最短波長 λ_min', '最短波长 λ_min'],
  'Max Photon E': ['最高光子能量', '最高光子能量'],
  'Tube Power (VI)': ['射線管功率 (VI)', '射线管功率 (VI)'],
  'Bone Transmission': ['骨骼穿透率', '骨骼穿透率'],
  'Medical Radioisotope': ['醫學放射性同位素', '医学放射性同位素'],
  'Biological Half-Life t_b': ['生物半衰期 t_b', '生物半衰期 t_b'],
  'Biological t_b': ['生物半衰期 t_b', '生物半衰期 t_b'],
  'Physical t_p': ['物理半衰期 t_p', '物理半衰期 t_p'],
  'Effective t_eff': ['有效半衰期 t_eff', '有效半衰期 t_eff'],
  'Time Since Injection': ['注射後經過時間', '注射后经过时间'],
  'Lead Parallel-Hole Collimator': ['鉛平行孔準直器', '铅平行孔准直器'],
  'Hotspot Position X': ['病灶橫坐標 X', '病灶横坐标 X'],
  'Hotspot Position Z': ['病灶縱坐標 Z', '病灶纵坐标 Z'],
  'Coincidence Window τ': ['符合時間窗 τ', '符合时间窗 τ'],
  'Show Lines of Response (LORs)': ['顯示符合響應線 (LOR)', '显示符合响应线 (LOR)'],
  'Clear PET Scan': ['清除掃描累積', '清除扫描累积'],
  'Each γ Energy': ['單光子能量', '单光子能量'],
  'Total 2γ Energy': ['雙光子總能量', '双光子总能量'],
  'Max TOF Δt': ['最大飛行時間差 Δt', '最大飞行时间差 Δt'],
  'Safety Apparatus': ['安全實驗裝置', '安全实验装置'],
  'ALARA Bench': ['ALARA 防護台', 'ALARA 防护台'],
  'Film Badge': ['膠片劑量徽章', '胶片剂量徽章'],
  'Radiation Type': ['輻射類型', '辐射类型'],
  'Exposure Pathway': ['照射途徑', '照射途径'],
  'External': ['體外照射', '体外照射'],
  'Internal (Ingested)': ['體內攝入', '体内摄入'],
  'Worker Distance d': ['人員操作距離 d', '人员操作距离 d'],
  'Exposure Duration': ['暴露時間', '暴露时间'],
  'Absorbed Dose D': ['吸收劑量 D', '吸收剂量 D'],
  'Weighting w_R': ['輻射權重因數 w_R', '辐射权重因数 w_R'],
  'Equivalent Dose H': ['當量劑量 H', '当量剂量 H'],
  'Dose Rate': ['劑量率', '剂量率'],
  'Open Window': ['開窗區', '开窗区'],
  'Plastic (1 mm)': ['塑膠濾片 (1 mm)', '塑料滤片 (1 mm)'],
  'Al (2 mm)': ['鋁濾片 (2 mm)', '铝滤片 (2 mm)'],
  'Lead (2 mm)': ['鉛濾片 (2 mm)', '铅滤片 (2 mm)'],
};

const EXP_DESCS = {
  gmTubeBackground: [
    '剖開觀察蓋革－彌勒管內的電子雪崩電離過程，量度高壓坪台曲線、本底輻射來源與死時間效應。',
    '剖开观察盖革－弥勒管内的电子雪崩电离过程，测量高压坪台曲线、本底辐射来源与死时间效应。',
  ],
  sparkCounterAlpha: [
    '沿刻度尺拖動 α 放射源靠近高壓金屬網與細導線，觀察空氣電離火花隨距離在 3–5 cm 處驟降。',
    '沿刻度尺拖动 α 放射源靠近高压金属网与细导线，观察空气电离火花随距离在 3–5 cm 处骤降。',
  ],
  cloudChamber: [
    '在乾冰冷卻的過飽和酒精蒸氣擴散雲室中，對比 α 的粗直徑跡、β 的細長曲折徑跡與 γ 的微弱散射徑跡。',
    '在干冰冷却的过饱和酒精蒸气扩散云室中，对比 α 的粗直径迹、β 的细长曲折径迹与 γ 的微弱散射径迹。',
  ],
  penetrationMysterySource: [
    '在放射源與 GM 管之間插入紙張、鋁片與鉛塊以檢驗穿透力，並在扣除本底後鑑別未知或混合放射源。',
    '在放射源与 GM 管之间插入纸张、铝片与铅块以检验穿透力，并在扣除本底后鉴别未知或混合放射源。',
  ],
  fieldDeflection: [
    '讓 α、β⁻、β⁺ 與 γ 同時射入均勻電場或磁場，對比偏轉方向、曲率半徑及 β 連續能譜展寬。',
    '让 α、β⁻、β⁺ 与 γ 同时射入均匀电场或磁场，对比偏转方向、曲率半径及 β 连续能谱展宽。',
  ],
  gammaInverseSquareHvl: [
    '拖動導軌上的 GM 管以線性擬合 1/√C 對距離 d 求偏移量 d₀，並疊加鉛板量度 γ 射線衰減係數 μ 與半值層。',
    '拖动导轨上的 GM 管以线性拟合 1/√C 对距离 d 求偏移量 d₀，并叠加铅板测量 γ 射线衰减系数 μ 与半值层。',
  ],
  rutherfordScattering: [
    '旋轉真空室內的硫化鋅熒光屏顯微鏡，量度金箔大角度 α 粒子散射分布並估算原子核最近距離。',
    '旋转真空室内的硫化锌荧光屏显微镜，测量金箔大角度 α 粒子散射分布并估算原子核最近距离。',
  ],
  nuclideStabilityChart: [
    '自由組裝質子與中子並對照三維 N–Z 核素穩定帶，觸發 α、β⁻、β⁺ 與 γ 躍遷並平衡核衰變方程。',
    '自由组装质子与中子并对照三维 N–Z 核素稳定带，触发 α、β⁻、β⁺ 与 γ 跃迁并配平核衰变方程。',
  ],
  diceDecayAnalogue: [
    '搖動最多 400 粒三維骰子或硬幣模擬隨機自發衰變，對比小樣本漲落與大樣本指數定律，驗證外界條件不影響衰變率。',
    '摇动最多 400 粒三维骰子或硬币模拟随机自发衰变，对比小样本涨落与大样本指数定律，验证外界条件不影响衰变率。',
  ],
  protactiniumHalfLife: [
    '搖晃鏷-234m 產生器提取短半衰期同位素（約 70 s），配合即時 ln(C−C_bg) 線性回歸量度 λ 與 t½。',
    '摇晃镤-234m 发生器提取短半衰期同位素（约 70 s），配合实时 ln(C−C_bg) 线性回归测量 λ 与 t½。',
  ],
  exponentialDecayActivity: [
    '在三維晶格中同時觀察數百個母核隨機衰變為子核，對比不同半衰期同位素的數量 N(t) 與放射活度 A = λN。',
    '在三维晶格中同时观察数百个母核随机衰变为子核，对比不同半衰期同位素的数量 N(t) 与放射活度 A = λN。',
  ],
  decaySeriesChain: [
    '沿三維 A–Z 階梯追蹤鈾-238 與釷-232 衰變系至穩定鉛核，計算 α 與 β 總數並觀察長期平衡。',
    '沿三维 A–Z 阶梯追踪铀-238 与钍-232 衰变系至稳定铅核，计算 α 与 β 总数并观察长期平衡。',
  ],
  massDefectBindingEnergy: [
    '用三維核質量天平對比完整原子核與分離核子的總質量虧損 Δm，並在結合能曲線（BE/A 對 A）上比較裂變與聚變。',
    '用三维核质量天平对比完整原子核与分离核子的总质量亏损 Δm，并在结合能曲线（BE/A 对 A）上比较裂变与聚变。',
  ],
  fissionChainReaction: [
    '在三維鈾燃料點陣中發射中子，調節濃縮度、慢化劑與控制棒深度以控制增殖因數 k 與鏈式反應功率。',
    '在三维铀燃料点阵中发射中子，调节浓缩度、慢化剂与控制棒深度以控制增殖因数 k 与链式反应功率。',
  ],
  nuclearPowerReactor: [
    '探索壓水式核電廠剖面：控制棒、一迴路高壓水、蒸氣發生器、渦輪發電機與緊急停堆（SCRAM）系統。',
    '探索压水式核电厂剖面：控制棒、一回路高压水、蒸汽发生器、涡轮发电机与紧急停堆（SCRAM）系统。',
  ],
  nuclearFusionTokamak: [
    '微觀對比氘－氚聚變克服庫侖勢壘與量子穿隧，並切換至三維托卡馬克環形磁約束高溫等離子體。',
    '微观对比氘－氚聚变克服库仑势垒与量子隧穿，并切换至三维托卡马克环形磁约束高温等离子体。',
  ],
  stellarFusionChain: [
    '剖視恆星核心質子－質子聚變鏈與洋蔥殼層結構，根據太陽光度計算每秒轉化為能量的質量虧損。',
    '剖视恒星核心质子－质子聚变链与洋葱壳层结构，根据太阳光度计算每秒转化为能量的质量亏损。',
  ],
  nuclearReactionQValue: [
    '模擬經典核反應與 α 衰變反衝碰撞，計算放熱／吸熱反應 Q 值與動量守恆下的動能分配比例。',
    '模拟经典核反应与 α 衰变反冲碰撞，计算放热／吸热反应 Q 值与动量守恒下的动能分配比例。',
  ],
  radiometricDating: [
    '用低本底計數器測定文物碳-14 殘餘活度並了解約五萬年測年上限，再以鈾－鉛定年法測算十億年岩石年齡。',
    '用低本底计数器测定文物碳-14 残余活度并了解约五万年测年上限，再以铀－铅定年法测算十亿年岩石年龄。',
  ],
  industrialIsotopes: [
    '切換三套工業實景裝置：自動滾筒測厚儀、鎇-241 離子煙霧探測器，以及拖曳地表探頭追查地下喉管滲漏。',
    '切换三套工业实景装置：自动滚筒测厚仪、镅-241 离子烟雾探测器，以及拖动地表探头追查地下管道渗漏。',
  ],
  xrayRadiography: [
    '調節 X 射線管電壓 kV 與燈絲電流 mA，觀察連續韌致譜、特徵峰及骨骼／軟組織／鋇餐造影對比度。',
    '调节 X 射线管电压 kV 与灯丝电流 mA，观察连续韧致谱、特征峰及骨骼／软组织／钡餐造影对比度。',
  ],
  medicalTracerGammaCamera: [
    '模擬 γ 相機準直器與閃爍晶體對 ⁹⁹ᵐTc／¹³¹I 示蹤成像，對比物理半衰期、生物半衰期與有效半衰期。',
    '模拟 γ 相机准直器与闪烁晶体对 ⁹⁹ᵐTc／¹³¹I 示踪成像，对比物理半衰期、生物半衰期与有效半衰期。',
  ],
  petScanAnnihilation: [
    '在三維探測環內拖動 ¹⁸F-FDG 病灶，觀察正負電子湮滅產生背對背 511 keV γ 光子對與符合線重建。',
    '在三维探测环内拖动 ¹⁸F-FDG 病灶，观察正负电子湮灭产生背对背 511 keV γ 光子对与符合线重建。',
  ],
  radiationSafetyDosimetry: [
    '拆解膠片劑量徽章各濾片對 α/β/γ 的響應，並在 ALARA 安全實驗台調節時間、距離與鉛屏蔽控制當量劑量。',
    '拆解胶片剂量徽章各滤片对 α/β/γ 的响应，并在 ALARA 安全实验台调节时间、距离与铅屏蔽控制当量剂量。',
  ],
};

export function registerTranslations(extraDict = {}, extraDescs = {}) {
  Object.assign(DICT, extraDict);
  Object.assign(EXP_DESCS, extraDescs);
}

export function translateText(text) {
  if (!text || currentLang === 'en') return text;
  const entry = DICT[text];
  if (entry) {
    return currentLang === 'zh-Hant' ? entry[0] : entry[1];
  }
  return text;
}

export function translateExpDesc(expId, fallback) {
  if (currentLang === 'en') return fallback;
  const entry = EXP_DESCS[expId];
  if (entry) {
    return currentLang === 'zh-Hant' ? entry[0] : entry[1];
  }
  return fallback;
}
