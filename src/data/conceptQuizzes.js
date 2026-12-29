/**
 * 4 concise, simulator-verifiable True/False concept-check questions
 * for each of the 24 Nuclear Lab experiments (96 questions total).
 *
 * Locales:
 * - en: English (HKDSE / A-Level / IB / AP Physics)
 * - zh-Hant: 繁體中文（HKDSE／台灣高中物理標準術語）
 * - zh-Hans: 简体中文（高中物理标准术语）
 */

export const CONCEPT_QUIZZES = {
  // ─── Group 1: Radiation Detection & Properties (6) ───────────────────

  gmTubeBackground: [
    {
      answer: false,
      q: {
        en: 'When a Geiger–Müller (GM) tube operates inside its plateau region, the height of each electrical pulse is proportional to the energy of the incoming radiation, allowing the GM tube to distinguish α, β, and γ directly by pulse size.',
        'zh-Hant': '當蓋革－彌勒管（GM 管）工作在坪台區時，每個電脈衝的幅度均與入射輻射能量成正比，因此 GM 管可直接憑脈衝大小分辨 α、β 與 γ 射線。',
        'zh-Hans': '当盖革－弥勒管（GM 管）工作在坪台区时，每个电脉冲的幅度都与入射辐射能量成正比，因此 GM 管可直接凭脉冲大小区分 α、β 与 γ 射线。',
      },
      verify: {
        en: 'Try: Set the high-voltage (EHT) slider inside the plateau region, switch between radiation types, and watch the electron avalanche inside the cutaway GM tube.',
        'zh-Hant': '試試：把高壓電源（EHT）調至坪台區內，切換不同放射源，觀察剖面 GM 管內的電子雪崩與脈衝輸出。',
        'zh-Hans': '试试：将高压电源（EHT）调至坪台区内，切换不同放射源，观察剖面 GM 管内的电子雪崩与脉冲输出。',
      },
      explain: {
        en: 'In the Geiger plateau region, even a single ion pair triggers a full gas-wide Townsend avalanche, producing a saturated pulse of virtually identical size regardless of the particle’s energy or identity. A GM tube counts events, not energies.',
        'zh-Hant': '在蓋革坪台區內，即使單一離子對也會觸發貫穿全管的飽和電子雪崩，因此所有輸出脈衝的幅度幾乎相同；GM 管只能計數，無法直接量度粒子能量或分辨射線種類。',
        'zh-Hans': '在盖革坪台区内，即使单个离子对也会触发贯穿全管的饱和电子雪崩，因而输出脉冲幅度几乎一致；GM 管只能计数，不能直接测量粒子能量或区分射线种类。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Background radiation is always present in a laboratory (from radon gas, rocks, cosmic rays, and potassium-40), so its average count rate must be measured and subtracted from every reading to find the corrected count rate of a source.',
        'zh-Hant': '實驗室內永遠存在來自氡氣、岩石、宇宙射線與鉀-40 的本底輻射，因此量度任何放射源時，都必須先測得平均本底計數率並將其扣除，才能得到校正計數率。',
        'zh-Hans': '实验室中始终存在来自氡气、岩石、宇宙射线及钾-40 的本底辐射，因此测量任何放射源时，都必须先测出平均本底计数率并扣除，才能得到净计数率。',
      },
      verify: {
        en: 'Try: Remove the source (or set source activity to zero), toggle BG: On/Off (B), and inspect the random background clicks and fluctuating count rate in the HUD and Lab Graph (G).',
        'zh-Hant': '試試：移走放射源（或把活度設為零），按 B 鍵切換「本底：開／關」，觀察 HUD 與實驗圖表（G）中隨機波動的本底計數。',
        'zh-Hans': '试试：移走放射源（或将活度设为零），按 B 键切换“本底：开／关”，观察 HUD 与实验图表（G）中随机起伏的本底计数。',
      },
      explain: {
        en: 'Natural background radiation enters the GM tube continuously and randomly. Subtracting the time-averaged background rate (C_corrected = C_measured − C_bg) isolates the true contribution of the test source.',
        'zh-Hant': '天然本底輻射會持續隨機進入 GM 管。將實測計數率減去長時間平均的本底計數率（C_校正 = C_實測 − C_本底），才能準確分離出待測放射源的真實計數率。',
        'zh-Hans': '天然本底辐射持续随机进入 GM 管。将实测计数率减去长时间平均的本底计数率（C_净 = C_实测 − C_本底），才能准确分离出待测放射源的真实计数率。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Raising the GM tube operating voltage far above the upper end of the plateau improves counting accuracy without harming the tube.',
        'zh-Hant': '把 GM 管的工作電壓大幅提高至坪台上限以上，可提高計數準確度且不會損害 GM 管。',
        'zh-Hans': '将 GM 管的工作电压大幅提高到坪台上限以上，能提高计数准确度且不会损坏 GM 管。',
      },
      verify: {
        en: 'Try: Drag the GM tube voltage slider past the flat plateau into the continuous-discharge region and observe the plateau curve in the Lab Graph (G).',
        'zh-Hant': '試試：把 GM 管電壓滑桿推過平坦坪台進入連續放電區，並在實驗圖表（G）觀察計數率對電壓的坪台曲線。',
        'zh-Hans': '试试：将 GM 管电压滑块推过平坦坪台进入连续放电区，并在实验图表（G）中观察计数率随电压变化的坪台曲线。',
      },
      explain: {
        en: 'Above the plateau, the quenching gas can no longer stop secondary avalanches, causing spurious counts and continuous self-sustaining discharge that rapidly damages the tube. The optimal operating voltage is near the middle of the plateau.',
        'zh-Hant': '超過坪台上限後，猝滅氣體無法再抑制二次雪崩，管內會產生大量虛假計數甚至連續自持放電，迅速損毀 GM 管；最佳工作點應設在坪台中央。',
        'zh-Hans': '超过坪台上限后，猝灭气体无法继续抑制二次雪崩，管内会出现大量虚假计数甚至连续自持放电，迅速损坏 GM 管；最佳工作电压应选在坪台中央。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Because a GM tube takes a short dead time (~100–300 µs) to clear positive ions after each avalanche, a very intense radioactive source causes the tube to undercount the true arrival rate.',
        'zh-Hant': '由於 GM 管在每次雪崩後需要一段短暫的死時間（約 100–300 µs）清除正離子，面對極強放射源時，實測計數率會低於真實的粒子到達率。',
        'zh-Hans': '由于 GM 管在每次雪崩后需要一段短暂的死时间（约 100–300 µs）清除正离子，面对极强放射源时，实测计数率会低于真实的粒子到达率。',
      },
      verify: {
        en: 'Try: Increase the source activity to a very high value and compare the observed count rate with the dead-time-corrected true rate in the HUD.',
        'zh-Hant': '試試：把放射源活度調至很高，比較 HUD 中的實測計數率與死時間校正後的真實計數率。',
        'zh-Hans': '试试：将放射源活度调至很高，对比 HUD 中的实测计数率与死时间修正后的真实计数率。',
      },
      explain: {
        en: 'During the dead time τ, the positive-ion sheath reduces the electric field near the anode wire so any arriving radiation cannot trigger a new pulse. Consequently, R_measured = R_true / (1 + R_true τ) < R_true.',
        'zh-Hant': '在死時間 τ 內，陽極絲周圍的正離子鞘層削弱了電場，使後續入射粒子無法觸發新雪崩；因此實測計數率 R_m = R_true / (1 + R_true τ) 必然小於真實速率。',
        'zh-Hans': '在死时间 τ 内，阳极丝周围的正离子鞘层削弱了电场，使随后到达的粒子无法触发新雪崩；因此实测计数率 R_m = R_true / (1 + R_true τ) 必然小于真实速率。',
      },
    },
  ],

  sparkCounterAlpha: [
    {
      answer: true,
      q: {
        en: 'A spark counter detects α particles easily in air while remaining almost unresponsive to β and γ radiation because α particles have much higher ionizing power.',
        'zh-Hant': '火花計數器在空氣中很容易探測到 α 粒子，卻幾乎不對 β 與 γ 射線產生火花，這是因為 α 粒子的電離能力遠高於後兩者。',
        'zh-Hans': '火花计数器在空气中很容易探测到 α 粒子，却几乎不对 β 与 γ 射线产生火花，这是因为 α 粒子的电离本领远高于后两者。',
      },
      verify: {
        en: 'Try: Place the α source close to the high-voltage gauze and observe brisk sparking; then switch to β or γ sources and note the near-zero spark rate.',
        'zh-Hant': '試試：把 α 源移近高壓金屬網觀察頻密火花，再切換為 β 或 γ 源，留意火花率幾乎降至零。',
        'zh-Hans': '试试：把 α 源移近高压金属网观察密集火花，再切换为 β 或 γ 源，留意火花率几乎降至零。',
      },
      explain: {
        en: 'A spark requires dense local ionization to bridge the air gap between the fine wire and gauze. Carrying +2e charge and moving relatively slowly, α particles create thousands of ion pairs per millimetre, whereas weakly ionizing β and γ rays rarely trigger breakdown.',
        'zh-Hant': '空氣隙擊穿產生火花需要高密度的局部電離。α 粒子帶 +2e 電荷且速率較慢，每毫米可產生數千對離子；β 與 γ 的電離密度遠不足以引發火花放電。',
        'zh-Hans': '空气隙击穿产生火花需要高密度的局部电离。α 粒子带 +2e 电荷且速率较慢，每毫米可产生数千对离子；β 与 γ 的电离密度远不足以引发火花放电。',
      },
    },
    {
      answer: false,
      q: {
        en: 'As an α source is pulled steadily away from the spark counter in air, the spark rate decreases gradually according to an inverse-square law all the way to 50 cm.',
        'zh-Hant': '當 α 放射源在空氣中逐漸遠離火花計數器時，火花率會一直遵循平方反比定律緩慢下降至 50 cm 處。',
        'zh-Hans': '当 α 放射源在空气中逐渐远离火花计数器时，火花率会一直遵循平方反比定律缓慢下降至 50 cm 处。',
      },
      verify: {
        en: 'Try: Drag the α source slowly away along the ruler from 1 cm to 8 cm and plot spark rate against distance in the Lab Graph (G).',
        'zh-Hant': '試試：沿刻度尺把 α 源由 1 cm 緩慢拉遠至 8 cm，並在實驗圖表（G）觀察火花率對距離的曲線。',
        'zh-Hans': '试试：沿刻度尺将 α 源从 1 cm 缓慢拉远至 8 cm，并在实验图表（G）中观察火花率随距离变化的曲线。',
      },
      explain: {
        en: 'Alpha particles emitted by a given nuclide are nearly monoenergetic and lose energy rapidly through collisions with air molecules, giving them a sharp, well-defined maximum range of only ~3–5 cm in air—beyond which the spark rate drops abruptly to zero.',
        'zh-Hant': '同一核素發出的 α 粒子能量幾乎相同，並透過與空氣分子碰撞迅速耗盡動能，因此在空氣中有非常明確的射程（約 3–5 cm），超過該距離火花率便驟降為零。',
        'zh-Hans': '同一核素发出的 α 粒子能量几乎相同，并通过与空气分子碰撞迅速耗尽动能，因此在空气中具有非常明确的射程（约 3–5 cm），超过该距离火花率便骤降为零。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Inserting a single sheet of ordinary paper between an α source and the spark counter stops the sparking immediately.',
        'zh-Hant': '在 α 放射源與火花計數器之間插入一張普通白紙，火花會立即停止。',
        'zh-Hans': '在 α 放射源与火花计数器之间插入一张普通白纸，火花会立即停止。',
      },
      verify: {
        en: 'Try: Hold the α source at 2 cm so sparks fire rapidly, then insert the paper sheet absorber and watch the spark rate drop to zero.',
        'zh-Hant': '試試：把 α 源置於 2 cm 處讓火花持續跳動，然後插入紙張擋片，觀察火花率瞬間跌至零。',
        'zh-Hans': '试试：将 α 源置于 2 cm 处使火花持续跳动，然后插入纸张挡片，观察火花率瞬间归零。',
      },
      explain: {
        en: 'High ionizing power implies very low penetrating power: α particles surrender all their kinetic energy within a fraction of a millimetre of solid material such as paper or outer dead skin.',
        'zh-Hant': '強電離能力必然伴隨極弱穿透能力：α 粒子在紙張或人體表皮死細胞等固體中只需不到十分之一毫米便會完全耗盡能量而停止。',
        'zh-Hans': '强电离本领必然伴随着极弱穿透本领：α 粒子在纸张或人体表皮死细胞等固体中只需不到十分之一毫米便会耗尽能量而完全被吸收。',
      },
    },
    {
      answer: false,
      q: {
        en: 'To operate a spark counter safely and accurately, the EHT voltage should be increased until continuous sparks jump across the gap even when no radioactive source is nearby.',
        'zh-Hant': '為了使火花計數器運作準確，應把高壓電一直調高，直到沒有放射源靠近時氣隙也能自行連續跳出火花為止。',
        'zh-Hans': '为了使火花计数器工作准确，应将高压一直调高，直到没有放射源靠近时气隙也能自行连续跳出火花为止。',
      },
      verify: {
        en: 'Try: Raise the EHT voltage slider past the spontaneous breakdown threshold without a source, then back it down just below breakdown before bringing the α source near.',
        'zh-Hant': '試試：在無源狀態下調高 EHT 電壓超過自發擊穿閾值，再稍微調低至僅低於擊穿電壓處，比較兩者的探測效果。',
        'zh-Hans': '试试：在无源状态下调高 EHT 电压超过自发击穿阈值，再稍微调低至略低于击穿电压处，对比两者的探测效果。',
      },
      explain: {
        en: 'The correct setup is to raise the voltage until spontaneous sparking just begins, then reduce it slightly so no sparks occur without a source. In that poised state, only the extra ionization from an incoming α particle triggers a spark.',
        'zh-Hant': '正確調校方法是先升高電壓至剛出現自發火花，再稍微調低至無源時完全不跳火花；此時電場處於臨界狀態，只有 α 粒子造成的額外電離才會觸發火花。',
        'zh-Hans': '正确调节方法是先升高电压至刚出现自发火花，再略微调低至无源时完全不跳火花；此时电场处于临界状态，只有 α 粒子造成的额外电离才会触发火花。',
      },
    },
  ],

  cloudChamber: [
    {
      answer: true,
      q: {
        en: 'In a diffusion cloud chamber, radiation tracks become visible because ions created along a particle’s path act as condensation nuclei for supersaturated alcohol vapour.',
        'zh-Hant': '在擴散雲室中，輻射徑跡之所以可見，是因為粒子沿途電離氣體產生的離子充當了過飽和酒精蒸氣的凝結核。',
        'zh-Hans': '在扩散云室中，辐射径迹之所以可见，是因为粒子沿途电离气体产生的离子充当了过饱和酒精蒸气的凝结核。',
      },
      verify: {
        en: 'Try: Adjust the cooling / supersaturation condition in the cloud chamber and observe alcohol droplets condensing into glowing white trails along newly formed ion tracks.',
        'zh-Hant': '試試：調節雲室的冷卻與過飽和條件，觀察酒精小液滴沿新產生的離子路徑凝結成白色亮線。',
        'zh-Hans': '试试：调节云室的冷却与过饱和条件，观察酒精小液滴沿新产生的离子路径凝结成白色亮线。',
      },
      explain: {
        en: 'Dry ice cools the chamber floor so warm alcohol vapour from the top felt ring cools into a supersaturated layer near the bottom. Ions attract polar alcohol molecules, forming tiny droplets that scatter side lighting into visible tracks.',
        'zh-Hant': '乾冰冷卻底板使頂部揮發的酒精蒸氣在底層形成過飽和層；帶電離子吸引極性酒精分子凝結成微細霧滴，經側面強光照射便顯現為清晰徑跡。',
        'zh-Hans': '干冰冷却底板使顶部挥发的酒精蒸气在底层形成过饱和层；带电离子吸引极性酒精分子凝结成微小雾滴，在侧面强光照射下便显现出清晰径迹。',
      },
    },
    {
      answer: false,
      q: {
        en: 'In a cloud chamber, β-particle tracks are thicker, shorter, and straighter than α-particle tracks.',
        'zh-Hant': '在雲室中，β 粒子的徑跡比 α 粒子的徑跡更粗、更短且更筆直。',
        'zh-Hans': '在云室中，β 粒子的径迹比 α 粒子的径迹更粗、更短且更笔直。',
      },
      verify: {
        en: 'Try: Switch between α, β, and γ modes (or the mixed source view) in the cloud chamber and compare the thickness, length, and straightness of the tracks.',
        'zh-Hant': '試試：在雲室中切換 α、β、γ 模式（或混合視圖），直接比較三種徑跡的粗細、長度與彎折程度。',
        'zh-Hans': '试试：在云室中切换 α、β、γ 模式（或混合视图），直接对比三种径迹的粗细、长度与曲折程度。',
      },
      explain: {
        en: 'It is the exact opposite! Heavy, strongly ionizing α particles plough straight ahead leaving thick, short, straight tracks (~4 cm), whereas tiny, fast β particles ionize sparsely and get deflected easily by atomic electrons, producing thin, longer, tortuous (wiggly) tracks.',
        'zh-Hant': '恰恰相反！質量大且電離能力強的 α 粒子幾乎不受電子撞偏，留下粗而短直的徑跡（約 4 cm）；質量極小的 β 粒子電離稀疏且易被原子電子彈偏，形成細長而曲折的徑跡。',
        'zh-Hans': '恰恰相反！质量大且电离本领强的 α 粒子几乎不受电子碰偏，留下粗短而笔直的径迹（约 4 cm）；质量极小的 β 粒子电离稀疏且易被原子电子弹偏，形成细长而曲折的径迹。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Gamma (γ) rays leave long, continuous, straight thick tracks directly along the path of every photon in a cloud chamber.',
        'zh-Hant': 'γ 射線在雲室中會沿每一個光子的路徑直接留下又長又粗的連續直線徑跡。',
        'zh-Hans': 'γ 射线在云室中会沿每一个光子的路径直接留下又长又粗的连续直线径迹。',
      },
      verify: {
        en: 'Try: Select the γ source in the cloud chamber and look closely for scattered, short, wispy secondary electron tracks rather than continuous beams from the source.',
        'zh-Hant': '試試：在雲室選擇 γ 源，細心觀察室中各處零星出現的短細次級電子徑跡，而非由放射源伸出的連續直線。',
        'zh-Hans': '试试：在云室中选择 γ 源，仔细观察室中各处零星出现的短细次级电子径迹，而非从放射源延伸出的连续直线。',
      },
      explain: {
        en: 'Uncharged γ photons rarely interact directly with gas atoms, so the photon path itself is invisible. Only occasional photoelectric or Compton interactions eject secondary electrons, which create faint, short, wispy tracks scattered randomly across the chamber.',
        'zh-Hant': '不帶電的 γ 光子極少直接電離氣體，其本身行進路徑不可見；只有偶爾透過光電效應或康普頓散射撞出次級電子，才會在雲室不同位置留下零散、微弱的短細徑跡。',
        'zh-Hans': '不带电的 γ 光子极少直接电离气体，其自身路径不可见；只有偶尔通过光电效应或康普顿散射打出次级电子，才会在云室不同位置留下零散、微弱的短细径迹。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Because most α particles from a pure nuclide share nearly the same initial kinetic energy, their cloud chamber tracks have nearly equal lengths, whereas rare forked tracks reveal collisions with gas nuclei.',
        'zh-Hant': '同一純核素放出的 α 粒子初動能幾乎一致，故其雲室徑跡長度相若；偶爾出現的分叉徑跡則顯示 α 粒子與氣體原子核發生了碰撞。',
        'zh-Hans': '同一纯核素放出的 α 粒子初动能几乎一致，因此其云室径迹长度相近；偶尔出现的分叉径迹则表明 α 粒子与气体原子核发生了碰撞。',
      },
      verify: {
        en: 'Try: Run the α source in the cloud chamber and notice the uniform radial lengths of the thick tracks; enable collision/fork events if available to spot a forked recoil.',
        'zh-Hant': '試試：在雲室啟用 α 源，觀察多條粗直徑跡長度幾乎相等，並留意偶爾出現的原子核碰撞分叉。',
        'zh-Hans': '试试：在云室启用 α 源，观察多条粗直径迹长度几乎相等，并留意偶尔出现的原子核碰撞分叉。',
      },
      explain: {
        en: 'Two-body α decay gives α particles discrete energies and therefore nearly uniform track lengths. When an α particle collides elastically with a helium nucleus of equal mass, momentum and energy conservation produce a 90° fork!',
        'zh-Hant': '二體 α 衰變使 α 粒子具有分立能量，因此徑跡長度高度一致；若 α 粒子與等質量的氦核發生彈性碰撞，由動量與動能守恆更會形成夾角 90° 的分叉徑跡。',
        'zh-Hans': '二体 α 衰变使 α 粒子具有分立能量，因此径迹长度高度一致；若 α 粒子与等质量的氦核发生弹性碰撞，由动量与动能守恒还会形成夹角 90° 的分叉径迹。',
      },
    },
  ],

  penetrationMysterySource: [
    {
      answer: true,
      q: {
        en: 'If inserting a single sheet of paper between a source and a GM tube drops the count rate significantly, while adding a 5 mm aluminium plate reduces it further down to the background level, the source emits both α and β radiation (with no γ).',
        'zh-Hant': '若在放射源與 GM 管之間插入一張紙後計數率明顯下降，再換上 5 mm 鋁片後計數率進一步降至本底水平，則該源同時放出 α 與 β 射線（不含 γ 射線）。',
        'zh-Hans': '若在放射源与 GM 管之间插入一张纸后计数率明显下降，再换上 5 mm 铝片后计数率进一步降至本底水平，则该源同时放出 α 与 β 射线（不含 γ 射线）。',
      },
      verify: {
        en: 'Try: Select an α + β mixed source (or test Mystery sources), insert Paper and then 5 mm Aluminium, and compare the GM tube count rate against the background reading.',
        'zh-Hant': '試試：選擇 α + β 混合源（或測試未知源），依次插入紙張與 5 mm 鋁片，將 GM 管計數率與本底水平對照。',
        'zh-Hans': '试试：选择 α + β 混合源（或测试未知源），依次插入纸张与 5 mm 铝片，将 GM 管计数率与本底水平对照。',
      },
      explain: {
        en: 'Paper absorbs α (causing the first drop) but transmits β and γ. Aluminium (~5 mm) absorbs β completely, so dropping right to background proves β was present and no detectable γ penetrated the aluminium.',
        'zh-Hant': '紙張可阻擋 α（導致第一次下降）但放行 β 與 γ；5 mm 鋁片可完全阻擋 β，而計數率剛好回落至本底水平，證明源含 β 且沒有可探測的 γ 穿透鋁片。',
        'zh-Hans': '纸张可阻挡 α（导致第一次下降）但透过 β 与 γ；5 mm 铝片可完全阻挡 β，而计数率恰好回落至本底水平，证明源含 β 且没有可探测的 γ 穿透铝片。',
      },
    },
    {
      answer: false,
      q: {
        en: 'A thin lead plate (e.g. 1 cm of lead) completely eliminates 100% of all incoming γ radiation.',
        'zh-Hant': '一塊較薄的鉛板（例如 1 cm 厚的鉛）能 100% 完全阻擋所有入射的 γ 射線。',
        'zh-Hans': '一块较薄的铅板（例如 1 cm 厚的铅）能够 100% 完全阻挡所有入射的 γ 射线。',
      },
      verify: {
        en: 'Try: Select a γ source, insert lead absorbers of increasing thickness, and observe that the corrected count rate decreases exponentially rather than hitting an exact sharp zero.',
        'zh-Hant': '試試：選擇 γ 源並逐步加厚鉛塊，觀察校正計數率呈指數衰減，但薄鉛板後仍有相當比例的 γ 穿透。',
        'zh-Hans': '试试：选择 γ 源并逐步增加铅块厚度，观察净计数率呈指数衰减，薄铅板后仍有相当比例的 γ 射线穿透。',
      },
      explain: {
        en: 'Unlike α and β particles which have finite ranges, γ rays attenuate exponentially according to I = I₀ e^(−μx). Lead greatly reduces γ intensity (typically ~1–1.5 cm per HVL), so thick lead is needed to cut it to safe levels, and mathematically it never reaches absolute zero.',
        'zh-Hant': '不同於有明確射程的 α 與 β 粒子，γ 射線的衰減遵循指數定律 I = I₀ e^(−μx)。約 1–1.5 cm 鉛僅是一個半值層，需厚鉛方能大幅衰減，理論上永遠不會精確歸零。',
        'zh-Hans': '不同于有明确射程的 α 与 β 粒子，γ 射线的衰减遵循指数规律 I = I₀ e^(−μx)。约 1–1.5 cm 铅仅为一个半值层，需厚铅才能大幅减弱，理论上永远不会严格归零。',
      },
    },
    {
      answer: true,
      q: {
        en: 'To test whether a mystery source emits α radiation with a GM tube, the source must be placed within a few centimetres (typically < 3 cm) of the thin mica window.',
        'zh-Hant': '使用 GM 管鑑別未知源是否含有 α 射線時，必須將放射源放置在距離薄雲母窗數厘米以內（通常小於 3 cm）。',
        'zh-Hans': '使用 GM 管鉴别未知源是否含有 α 射线时，必须将放射源放置在距离薄云母窗几厘米以内（通常小于 3 cm）。',
      },
      verify: {
        en: 'Try: Select an α source, move the source farther than 6 cm from the GM window, and notice that even with no absorber, air alone stops the α particles from reaching the tube.',
        'zh-Hant': '試試：選擇 α 源並把距離拉遠至 6 cm 以上，留意即使不放任何擋片，單靠空氣已足以擋住全部 α 粒子。',
        'zh-Hans': '试试：选择 α 源并将距离拉远至 6 cm 以上，留意即使不放任何挡片，仅靠空气就足以挡住全部 α 粒子。',
      },
      explain: {
        en: 'Because α particles only travel ~3–5 cm in air, placing the source 10 cm away would prevent α particles from ever reaching the GM window, leading to a false conclusion that no α radiation is present.',
        'zh-Hant': '由於 α 粒子在空氣中的射程僅約 3–5 cm，若把源放於 10 cm 遠處，α 粒子尚未抵達雲母窗已被空氣完全吸收，會誤判為不含 α 射線。',
        'zh-Hans': '由于 α 粒子在空气中的射程仅约 3–5 cm，若将源置于 10 cm 远处，α 粒子尚未到达云母窗就被空气完全吸收，从而误判为不含 α 射线。',
      },
    },
    {
      answer: false,
      q: {
        en: 'If inserting a 5 mm aluminium sheet causes no measurable drop in count rate at all, the mystery source must be a pure β emitter.',
        'zh-Hant': '如果插入 5 mm 鋁片後計數率完全沒有明顯下降，則該未知放射源必定是純 β 放射源。',
        'zh-Hans': '如果插入 5 mm 铝片后计数率完全没有明显下降，则该未知放射源必定是纯 β 放射源。',
      },
      verify: {
        en: 'Try: Compare a pure β source with a pure γ source when inserting the 5 mm aluminium plate in the penetration bench.',
        'zh-Hant': '試試：在穿透力實驗台分別對純 β 源與純 γ 源插入 5 mm 鋁片，比較兩者的計數率變化。',
        'zh-Hans': '试试：在穿透力实验台分别对纯 β 源与纯 γ 源插入 5 mm 铝片，对比两者的计数率变化。',
      },
      explain: {
        en: 'A 5 mm aluminium sheet stops virtually all β particles (and all α particles), so no measurable drop means the emitted radiation is penetrating γ rays, not β particles!',
        'zh-Hant': '5 mm 鋁片幾乎可以完全阻擋所有 β 粒子（及 α 粒子），因此插入鋁片後計數率幾乎不降，說明該源放出的是高穿透力的 γ 射線，而非 β 射線。',
        'zh-Hans': '5 mm 铝片几乎可以完全阻挡所有 β 粒子（及 α 粒子），因此插入铝片后计数率几乎不降，说明该源放出的是强穿透的 γ 射线，而非 β 射线。',
      },
    },
  ],

  fieldDeflection: [
    {
      answer: false,
      q: {
        en: 'When α and β⁻ particles enter the same uniform electric or magnetic field perpendicularly, α particles deflect through a larger angle (smaller radius of curvature) than β⁻ particles because α carries twice the charge magnitude (+2e vs −e).',
        'zh-Hant': '當 α 與 β⁻ 粒子垂直射入相同的均勻電場或磁場時，由於 α 粒子的電荷量是 β⁻ 的兩倍（+2e 對 −e），因此 α 粒子的偏轉角度更大、曲率半徑更小。',
        'zh-Hans': '当 α 与 β⁻ 粒子垂直射入相同的均匀电场或磁场时，由于 α 粒子的电荷量是 β⁻ 的两倍（+2e 对 −e），因此 α 粒子的偏转角度更大、曲率半径更小。',
      },
      verify: {
        en: 'Try: Switch between Electric Field and Magnetic Field modes in the 2D schematic view (V) and compare the trajectories of α (red) and β⁻ (blue).',
        'zh-Hant': '試試：按 V 鍵切至 2D 平面視角，輪流切換電場與磁場模式，直接對比 α（紅）與 β⁻（藍）的偏轉幅度與彎曲半徑。',
        'zh-Hans': '试试：按 V 键切至 2D 平面视角，轮流切换电场与磁场模式，直接对比 α（红）与 β⁻（蓝）的偏转幅度与弯曲半径。',
      },
      explain: {
        en: 'Deflection depends on charge-to-mass ratio q/m (and momentum p = mv for B-fields: r = mv/(qB)). Although α has twice the charge, its mass is ~7300 times that of a β⁻ electron, so β⁻ has a vastly larger q/m and far smaller momentum, making β⁻ curve much more sharply!',
        'zh-Hant': '偏轉程度取決於荷質比 q/m（磁場中半徑 r = mv/(qB)）。雖然 α 的電荷量是 β⁻ 的兩倍，但質量卻高達電子的約 7300 倍，因此 β⁻ 的荷質比大得多、動量小得多，偏轉反而劇烈得多。',
        'zh-Hans': '偏转程度取决于比荷 q/m（磁场中半径 r = mv/(qB)）。虽然 α 的电荷量是 β⁻ 的两倍，但质量约为电子的 7300 倍，因此 β⁻ 的比荷大得多、动量小得多，偏转反而剧烈得多。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Gamma (γ) rays pass straight through both electric and magnetic fields without any deflection because γ photons have zero electric charge.',
        'zh-Hant': 'γ 射線在電場與磁場中均直線前進而不發生偏轉，因為 γ 光子不帶電荷。',
        'zh-Hans': 'γ 射线在电场与磁场中均沿直线前进而不发生偏转，因为 γ 光子不带电荷。',
      },
      verify: {
        en: 'Try: Increase the E-field or B-field strength to maximum and reverse its polarity—watch the violet γ ray remain completely straight while α, β⁻, and β⁺ bend.',
        'zh-Hant': '試試：把電場或磁場強度調至最大並反轉方向，觀察紫色 γ 射線始終保持筆直，而 α、β⁻ 與 β⁺ 隨之偏轉。',
        'zh-Hans': '试试：将电场或磁场强度调至最大并反转方向，观察紫色 γ 射线始终保持笔直，而 α、β⁻ 与 β⁺ 随之偏转。',
      },
      explain: {
        en: 'Both electric force F_E = qE and magnetic Lorentz force F_B = qv × B are directly proportional to charge q. Since q = 0 for electromagnetic γ photons, they experience zero force in E and B fields.',
        'zh-Hant': '電場力 F_E = qE 與磁場洛倫茲力 F_B = qv × B 皆與電荷量 q 成正比；γ 光子為不帶電的電磁波（q = 0），故不受電場或磁場偏轉。',
        'zh-Hans': '电场力 F_E = qE 与磁场洛伦兹力 F_B = qv × B 均与电荷量 q 成正比；γ 光子为不带电的电磁波（q = 0），因此不受电场或磁场偏转。',
      },
    },
    {
      answer: true,
      q: {
        en: 'In a uniform magnetic field directed into the page, positively charged α and β⁺ particles entering from the left curve upward (using Fleming’s Left-Hand Rule), while negatively charged β⁻ particles curve downward.',
        'zh-Hant': '在垂直紙面向內的均勻磁場中，從左向右射入的正電粒子（α 與 β⁺）依弗萊明左手定則向上彎曲，而帶負電的 β⁻ 粒子則向下彎曲。',
        'zh-Hans': '在垂直纸面向里的均匀磁场中，从左向右射入的带正电粒子（α 与 β⁺）按左手定则向上弯曲，而带负电的 β⁻ 粒子则向下弯曲。',
      },
      verify: {
        en: 'Try: Select Magnetic Field mode with B pointing into the screen (⊗), switch to 2D view (V), and check the upward curves of α / β⁺ versus the downward curve of β⁻.',
        'zh-Hant': '試試：選擇磁場模式並設 B 垂直向內（⊗），切換至 2D 視角（V），驗證 α 與 β⁺ 向上彎、β⁻ 向下彎。',
        'zh-Hans': '试试：选择磁场模式并设 B 垂直向里（⊗），切换至 2D 视角（V），验证 α 与 β⁺ 向上弯、β⁻ 向下弯。',
      },
      explain: {
        en: 'Conventional current points right for moving positive charges (α, β⁺) and left for moving negative charges (β⁻). With B into the page, Fleming’s Left-Hand Rule gives an upward magnetic force on α and β⁺ and a downward force on β⁻.',
        'zh-Hant': '向右運動的正電荷相當於向右的常規電流，而向右的負電荷（β⁻）相當於向左的電流。配合磁場向內，由左手定則立得 α、β⁺ 受向上磁力，β⁻ 受向下磁力。',
        'zh-Hans': '向右运动的正电荷等效于向右的电流，向右运动的负电荷（β⁻）等效于向左的电流。配合磁场向里，由左手定则可知 α、β⁺ 受向上洛伦兹力，β⁻ 受向下洛伦兹力。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Because every β⁻ particle from a given β-decay nuclide is emitted with the exact same kinetic energy, a magnetic field bends all β⁻ particles from that source onto one single razor-thin arc.',
        'zh-Hant': '由於同一核素 β⁻ 衰變放出的每個 β⁻ 粒子動能完全相同，在均勻磁場中它們會全部落在同一條極細的圓弧上。',
        'zh-Hans': '由于同一核素 β⁻ 衰变放出的每个 β⁻ 粒子动能完全相同，在均匀磁场中它们会全部落在同一条极细的圆弧上。',
      },
      verify: {
        en: 'Try: Observe the spread (fan) of the β⁻ trajectories in the magnetic field compared with the tight, nearly single-radius α beam.',
        'zh-Hant': '試試：在磁場模式中比較 β⁻ 射束展開成的扇形分布與 α 射束緊湊的單一弧線。',
        'zh-Hans': '试试：在磁场模式中对比 β⁻ 射束展开成的扇形分布与 α 射束紧凑的单一弧线。',
      },
      explain: {
        en: 'Beta decay is a three-body process emitting both a β particle and an (anti)neutrino that share the decay energy continuously. Because β⁻ particles emerge with a continuous spectrum of speeds and momenta, r = mv/(qB) spreads them into a fan of arcs.',
        'zh-Hant': 'β 衰變是同時放出 β 粒子與反微中子（或微中子）的三體過程，釋放能量在兩者間連續分配；β⁻ 具有連續能譜與不同動量，因此在磁場中展寬成不同半徑的扇形。',
        'zh-Hans': 'β 衰变是同时放出 β 粒子与反中微子（或中微子）的三体过程，衰变能在两者间连续分配；β⁻ 具有连续能谱与不同动量，因此在磁场中展宽成不同半径的扇形。',
      },
    },
  ],

  gammaInverseSquareHvl: [
    {
      answer: true,
      q: {
        en: 'Doubling the true distance from a point γ source in air reduces the background-corrected count rate to one-quarter of its original value.',
        'zh-Hant': '在空氣中把與點狀 γ 放射源之間的真實距離加倍時，扣除本底後的校正計數率會減為原來的四分之一。',
        'zh-Hans': '在空气中将与点状 γ 放射源之间的真实距离加倍时，扣除本底后的净计数率会减小为原来的四分之一。',
      },
      verify: {
        en: 'Try: Set absorber thickness to 0, turn BG off (or subtract background), move the GM tube from a true distance of 20 cm to 40 cm, and check the ratio of corrected count rates.',
        'zh-Hant': '試試：把鉛板厚度設為 0，關閉本底（或手動扣除本底），把 GM 管與放射源真實距離從 20 cm 移至 40 cm，檢驗校正計數率是否降至 1/4。',
        'zh-Hans': '试试：将铅板厚度设为 0，关闭本底（或手动扣除本底），将 GM 管与放射源真实距离从 20 cm 移至 40 cm，检验净计数率是否降至 1/4。',
      },
      explain: {
        en: 'Gamma photons spread uniformly over the surface of a sphere of area 4πr² and suffer negligible absorption in air over lab distances, so intensity and corrected count rate obey the inverse-square law: C ∝ 1/r².',
        'zh-Hant': 'γ 光子向四周球面（面積 4πr²）均勻發散，且在實驗室尺度的空氣中吸收極微，因此輻射強度與校正計數率遵守平方反比定律 C ∝ 1/r²。',
        'zh-Hans': 'γ 光子向四周球面（面积 4πr²）均匀发散，且在实验室尺度的空气中吸收极小，因此辐射强度与净计数率遵守平方反比定律 C ∝ 1/r²。',
      },
    },
    {
      answer: false,
      q: {
        en: 'When plotting 1/√C against ruler distance d for a γ source recessed inside a holder by an offset d₀, the straight-line graph passes strictly through the origin (0, 0).',
        'zh-Hant': '當 γ 放射源凹陷於外殼內側一段未知偏移距離 d₀ 時，以 1/√C 對刻度尺讀數 d 作圖所得的直線必定精確通過原點（0, 0）。',
        'zh-Hans': '当 γ 放射源凹陷于外壳内侧一段未知偏移距离 d₀ 时，以 1/√C 对刻度尺读数 d 作图所得的直线必定精确通过原点（0, 0）。',
      },
      verify: {
        en: 'Try: Record several (d, C) points along the rail in the Lab Graph (G) and inspect the 1/√C vs d linear fit—look where the line intercepts the horizontal d-axis!',
        'zh-Hant': '試試：沿導軌在實驗圖表（G）記錄多組（d, C）數據並觀察 1/√C 對 d 的直線擬合，留意直線與橫軸的交點位置。',
        'zh-Hans': '试试：沿导轨在实验图表（G）记录多组（d, C）数据并观察 1/√C 对 d 的直线拟合，留意直线与横轴的交点位置。',
      },
      explain: {
        en: 'Since C = k / (d + d₀)², taking the inverse square root yields 1/√C = (1/√k)(d + d₀). The line cuts the horizontal d-axis at d = −d₀, providing an accurate graphical method to measure the hidden dead-space offset d₀.',
        'zh-Hant': '由 C = k / (d + d₀)² 可改寫成 1/√C = (1/√k)(d + d₀)，故直線不會過原點，而是與橫軸交於 d = −d₀；此截距正是測量隱藏偏移距離 d₀ 的經典方法。',
        'zh-Hans': '由 C = k / (d + d₀)² 可化为 1/√C = (1/√k)(d + d₀)，因此直线不过原点，而是与横轴交于 d = −d₀；该截距正是测量隐藏偏移距离 d₀ 的经典方法。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Adding three half-value layers (3 HVL) of lead in front of a narrow γ-ray beam reduces its transmitted intensity to one-eighth (12.5%) of the unshielded intensity.',
        'zh-Hant': '在窄 γ 射線束前放置三層半值層（3 HVL）厚度的鉛屏蔽，可把透射強度降至無屏蔽時的八分之一（12.5%）。',
        'zh-Hans': '在窄 γ 射线束前放置三层半值层（3 HVL）厚度的铅屏蔽，可将透射强度降至无屏蔽时的八分之一（12.5%）。',
      },
      verify: {
        en: 'Try: Keep distance fixed, increase lead thickness from 0 to 1 HVL, 2 HVL, and 3 HVL, and verify that the corrected count rate drops to 50%, 25%, and 12.5%.',
        'zh-Hant': '試試：固定距離不變，將鉛板厚度由 0 依序增至 1、2、3 個半值層，核對校正計數率依次降至 50%、25% 與 12.5%。',
        'zh-Hans': '试试：保持距离不变，将铅板厚度由 0 依次增至 1、2、3 个半值层，核对净计数率依次降至 50%、25% 与 12.5%。',
      },
      explain: {
        en: 'Each HVL (x₁/₂ = ln 2 / μ) halves the remaining intensity independently of prior thickness. After n HVLs, I / I₀ = (½)ⁿ, so n = 3 gives (½)³ = 1/8 = 12.5%.',
        'zh-Hant': '每增加一個半值層（x₁/₂ = ln 2 / μ），剩餘強度均減半。經過 n 個半值層後，I / I₀ = (½)ⁿ，故 n = 3 時為 (½)³ = 1/8 = 12.5%。',
        'zh-Hans': '每增加一个半值层（x₁/₂ = ln 2 / μ），剩余强度便减半。经过 n 个半值层后，I / I₀ = (½)ⁿ，因此 n = 3 时为 (½)³ = 1/8 = 12.5%。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Because lead has a much higher linear attenuation coefficient μ than aluminium for γ rays, lead must have a larger half-value thickness (HVL) than aluminium.',
        'zh-Hant': '因為鉛對 γ 射線的線性衰減係數 μ 遠高於鋁，所以鉛的半值層厚度（HVL）必定比鋁更大。',
        'zh-Hans': '因为铅对 γ 射线的线性衰减系数 μ 远高于铝，所以铅的半值层厚度（HVL）必定比铝更大。',
      },
      verify: {
        en: 'Try: Switch the absorber material between Lead and Aluminium (or concrete) and compare both μ and the HVL readout in the HUD.',
        'zh-Hant': '試試：在實驗中把吸收材料於鉛與鋁之間切換，同時比較 HUD 中的 μ 與 HVL 數值。',
        'zh-Hans': '试试：在实验中将吸收材料在铅与铝之间切换，同时对比 HUD 中的 μ 与 HVL 数值。',
      },
      explain: {
        en: 'Half-value thickness is inversely proportional to μ: x₁/₂ = (ln 2) / μ. A larger μ means stronger absorption per unit thickness, so a much thinner layer of lead is needed to halve the beam.',
        'zh-Hant': '半值層與線性衰減係數成反比：x₁/₂ = (ln 2) / μ。μ 越大代表單位厚度吸收越強，因此鉛只需要更薄的厚度就能把 γ 射線強度減半。',
        'zh-Hans': '半值层与线性衰减系数成反比：x₁/₂ = (ln 2) / μ。μ 越大表示单位厚度吸收越强，因此铅只需更薄的厚度就能使 γ 射线强度减半。',
      },
    },
  ],

  // ─── Group 2: Atomic Structure & Radioactive Decay Laws (6) ──────────

  rutherfordScattering: [
    {
      answer: true,
      q: {
        en: 'The observation that the vast majority of α particles pass straight through the thin gold foil with almost zero deflection proves that an atom is mostly empty space.',
        'zh-Hant': '絕大多數 α 粒子幾乎毫無偏轉地直接穿過薄金箔，這證明了原子內部絕大部分是空曠空間。',
        'zh-Hans': '绝大多数 α 粒子几乎毫无偏转地直接穿过薄金箔，这证明了原子内部绝大部分是空旷空间。',
      },
      verify: {
        en: 'Try: Rotate the ZnS microscope detector around 0° versus 90°–150° and compare the flash rate in the HUD and Lab Graph (G).',
        'zh-Hant': '試試：把硫化鋅顯微鏡分別轉至 0° 與 90°–150° 處，對比 HUD 與實驗圖表（G）中的閃光計數率。',
        'zh-Hans': '试试：将硫化锌显微镜分别转至 0° 与 90°–150° 处，对比 HUD 与实验图表（G）中的闪光计数率。',
      },
      explain: {
        en: 'Because over 99.9% of α particles suffer negligible deflection, the dense positive nucleus must occupy only a tiny fraction (~10⁻⁵ in diameter, ~10⁻¹⁵ in volume) of the atom.',
        'zh-Hant': '超過 99.9% 的 α 粒子幾乎不受偏轉，顯示緻密帶正電的原子核只佔原子極微小的體積（線度約為原子的十萬分之一，體積僅約 10⁻¹⁵）。',
        'zh-Hans': '超过 99.9% 的 α 粒子几乎不发生偏转，表明致密带正电的原子核只占原子极微小的体积（线度约为原子的十万分之一，体积仅约 10⁻¹⁵）。',
      },
    },
    {
      answer: false,
      q: {
        en: 'The rare back-scattering of α particles through angles greater than 90° happens because α particles collide head-on with orbital electrons in the gold atoms.',
        'zh-Hant': '極少數 α 粒子發生超過 90° 的大角度反彈，是因為 α 粒子與金原子的核外電子發生了正面碰撞。',
        'zh-Hans': '极少数 α 粒子发生超过 90° 的大角度反弹，是因为 α 粒子与金原子的核外电子发生了正面碰撞。',
      },
      verify: {
        en: 'Try: Zoom into the microscopic gold-nucleus view (or switch to 2D top-down view with V) and watch α trajectories deflecting via strong Coulomb repulsion from the heavy positive nucleus.',
        'zh-Hant': '試試：拉近觀察金原子核微觀散射（或按 V 切至 2D 俯視），觀察 α 粒子在重且帶正電的原子核附近因庫侖斥力而大角度反彈。',
        'zh-Hans': '试试：拉近观察金原子核微观散射（或按 V 切至 2D 俯视），观察 α 粒子在重且带正电的原子核附近因库仑斥力而大角度反弹。',
      },
      explain: {
        en: 'An α particle is ~7300 times heavier than an electron—like a bowling ball hitting a ping-pong ball, electrons cannot reverse an α particle’s motion. Back-scattering requires a tiny, very massive, positively charged nucleus producing an intense Coulomb repulsion.',
        'zh-Hant': 'α 粒子的質量約為電子的 7300 倍，猶如保齡球撞乒乓球，電子絕不可能把 α 粒子撞回；大角度反彈證明原子中心存在質量極大、體積極小且帶正電的原子核。',
        'zh-Hans': 'α 粒子的质量约为电子的 7300 倍，犹如保龄球撞乒乓球，电子绝不可能把 α 粒子反弹回去；大角度散射证明原子中心存在质量极大、体积极小且带正电的原子核。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Increasing the kinetic energy of the incident α particles decreases the distance of closest approach d_min to a gold nucleus.',
        'zh-Hant': '提高入射 α 粒子的動能，會使其接近金原子核的最近距離 d_min 變小。',
        'zh-Hans': '提高入射 α 粒子的动能，会使其接近金原子核的最近距离 d_min 变小。',
      },
      verify: {
        en: 'Try: Raise the α-particle kinetic energy slider and monitor the calculated distance of closest approach d_min and the head-on turning point.',
        'zh-Hant': '試試：調高 α 粒子動能滑桿，觀察 HUD 中的最近距離 d_min 數值與正面散射折返點的變化。',
        'zh-Hans': '试试：调高 α 粒子动能滑块，观察 HUD 中的最近距离 d_min 数值与正碰折返点的变化。',
      },
      explain: {
        en: 'At the turning point of a head-on approach, initial kinetic energy converts completely into electrostatic potential energy: E_k = k(2e)(Ze)/d_min, so d_min ∝ Z / E_k. Higher E_k penetrates closer to the nucleus.',
        'zh-Hant': '在正面接近的折返點，初動能完全轉化為靜電勢能：E_k = k(2e)(Ze)/d_min，故 d_min ∝ Z / E_k；動能越高，α 粒子能逼近原子核越近。',
        'zh-Hans': '在正碰折返点处，初动能完全转化为静电势能：E_k = k(2e)(Ze)/d_min，故 d_min ∝ Z / E_k；动能越高，α 粒子能逼近原子核越近。',
      },
    },
    {
      answer: false,
      q: {
        en: 'The gold foil chamber does not need to be evacuated because air molecules have no effect on α-particle trajectories.',
        'zh-Hant': '盧瑟福散射實驗的金屬腔室不需要抽真空，因為空氣分子不會影響 α 粒子的行進與散射。',
        'zh-Hans': '卢瑟福散射实验的金属腔室不需要抽真空，因为空气分子不会影响 α 粒子的行进与散射。',
      },
      verify: {
        en: 'Try: Note the vacuum chamber housing around the gold foil and recall from the Spark Counter experiment that α particles travel only ~3–5 cm in air.',
        'zh-Hant': '試試：觀察包圍金箔與顯微鏡的真空腔室，並對照火花計數器實驗中 α 粒子在空氣僅有 3–5 cm 射程的事實。',
        'zh-Hans': '试试：观察包围金箔与显微镜的真空腔室，并对照火花计数器实验中 α 粒子在空气中仅有 3–5 cm 射程的事实。',
      },
      explain: {
        en: 'Air strongly absorbs and scatters α particles within a few centimetres. Evacuating the chamber prevents α particles from losing energy or colliding with air molecules before hitting the gold foil and ZnS screen.',
        'zh-Hant': '空氣會在數厘米內吸收並散射 α 粒子；因此整個散射腔室必須抽成真空，避免 α 粒子在抵達金箔與熒光屏前與空氣分子碰撞而耗能或偏轉。',
        'zh-Hans': '空气会在几厘米内吸收并散射 α 粒子；因此整个散射腔室必须抽成真空，避免 α 粒子在到达金箔与荧光屏前与空气分子碰撞而耗能或偏转。',
      },
    },
  ],

  nuclideStabilityChart: [
    {
      answer: true,
      q: {
        en: 'For light stable nuclei (Z ≤ 20), the belt of stability lies close to N = Z, whereas heavier stable nuclei require an increasing excess of neutrons (N > Z) to stay bound.',
        'zh-Hant': '對於輕的穩定原子核（Z ≤ 20），穩定帶大致沿著 N = Z 分佈；但隨著原子序數增大，重穩定核需要越來越多的中子（N > Z）方能維持穩定。',
        'zh-Hans': '对于轻的稳定原子核（Z ≤ 20），稳定带大致沿着 N = Z 分布；但随着原子序数增大，重稳定核需要越来越多的中子（N > Z）才能维持稳定。',
      },
      verify: {
        en: 'Try: Inspect the 3D N–Z chart and compare the stable nuclei ridge against the dashed N = Z line from Carbon-12 up to Lead-208.',
        'zh-Hant': '試試：觀察三維 N–Z 圖，從碳-12 一路對照至鉛-208，比較穩定核帶與 N = Z 虛線的偏離趨勢。',
        'zh-Hans': '试试：观察三维 N–Z 图，从碳-12 一路对照至铅-208，比较稳定核带与 N = Z 虚线的偏离趋势。',
      },
      explain: {
        en: 'The short-range strong nuclear force binds only nearest-neighbour nucleons, whereas long-range electrostatic repulsion acts between every pair of protons. Adding extra neutrons increases strong-force attraction without adding Coulomb repulsion.',
        'zh-Hant': '強核力是短程力，只作用於相鄰核子；而靜電斥力是長程力，作用於核內每一對質子之間。增加中子可在不增加庫侖斥力的情況下增強強核力吸引。',
        'zh-Hans': '强核力是短程力，只作用于相邻核子；而静电斥力是长程力，作用于核内每一对质子之间。增加中子可在不增加库仑斥力的前提下增强强核力吸引。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Neutron-rich nuclei lying above the N–Z stability belt move toward stability by undergoing β⁺ (positron) decay.',
        'zh-Hant': '位於 N–Z 穩定帶上方的富中子原子核，主要透過 β⁺（正電子）衰變來移向穩定帶。',
        'zh-Hans': '位于 N–Z 稳定带上方的富中子原子核，主要通过 β⁺（正电子）衰变来移向稳定带。',
      },
      verify: {
        en: 'Try: Assemble a neutron-rich nuclide above the stability line (e.g. ¹⁴C with Z = 6, N = 8) and trigger its decay to watch the vector step on the N–Z chart.',
        'zh-Hant': '試試：在穩定帶上方組裝一個富中子核素（例如 ¹⁴C，Z = 6、N = 8），觸發衰變並觀察其在 N–Z 圖上的躍遷方向。',
        'zh-Hans': '试试：在稳定带上方组装一个富中子核素（例如 ¹⁴C，Z = 6、N = 8），触发衰变并观察其在 N–Z 图上的跃迁方向。',
      },
      explain: {
        en: 'Neutron-rich nuclei have too many neutrons, so they undergo β⁻ decay (n → p + e⁻ + ν̄_e), decreasing N by 1 and increasing Z by 1 (moving down-right toward the stability belt). Proton-rich nuclei below the belt undergo β⁺ decay.',
        'zh-Hant': '富中子核的中子過多，因而發生 β⁻ 衰變（n → p + e⁻ + ν̄_e），使 N 減 1、Z 加 1（向右下移回穩定帶）；位於穩定帶下方的富質子核才發生 β⁺ 衰變。',
        'zh-Hans': '富中子核的中子过多，因而发生 β⁻ 衰变（n → p + e⁻ + ν̄_e），使 N 减 1、Z 加 1（向右下移回稳定带）；位于稳定带下方的富质子核才发生 β⁺ 衰变。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Isotopes of the same chemical element share the same proton number Z (and therefore virtually identical chemical properties) but differ in neutron number N and mass number A.',
        'zh-Hant': '同一化學元素的不同同位素具有相同的質子數 Z（因此化學性質幾乎相同），但中子數 N 與質量數 A 不同。',
        'zh-Hans': '同一化学元素的不同同位素具有相同的质子数 Z（因此化学性质几乎相同），但中子数 N 与质量数 A 不同。',
      },
      verify: {
        en: 'Try: Hold Z fixed (e.g. Z = 6 for Carbon) while varying N from 6 to 8, observing how the element symbol stays C while nuclear stability changes dramatically.',
        'zh-Hant': '試試：固定質子數 Z（例如 Z = 6 碳元素），把中子數 N 由 6 改為 8，留意元素符號維持為 C 但核穩定性截然不同。',
        'zh-Hans': '试试：固定质子数 Z（例如 Z = 6 碳元素），将中子数 N 从 6 改为 8，留意元素符号仍为 C 但原子核稳定性截然不同。',
      },
      explain: {
        en: 'Chemical bonding is governed by orbital electrons, which match the proton number Z in neutral atoms. Varying N alters nuclear mass and stability (e.g. stable ¹²C vs radioactive ¹⁴C) without changing the element.',
        'zh-Hant': '化學鍵由核外電子排布決定，而中性原子的電子數等於質子數 Z。改變中子數 N 不改變元素種類，卻會顯著改變質量與放射性（如穩定的 ¹²C 與放射性的 ¹⁴C）。',
        'zh-Hans': '化学键由核外电子排布决定，而中性原子的电子数等于质子数 Z。改变中子数 N 不改变元素种类，却会显著改变质量与放射性（如稳定的 ¹²C 与放射性的 ¹⁴C）。',
      },
    },
    {
      answer: false,
      q: {
        en: 'When an excited nucleus emits a γ-ray photon to reach its ground state, its atomic number Z decreases by 1 while its mass number A stays constant.',
        'zh-Hant': '當處於激發態的原子核放出一個 γ 光子躍遷回基態時，其原子序數 Z 會減少 1，而質量數 A 保持不變。',
        'zh-Hans': '当处于激发态的原子核放出一个 γ 光子跃迁回基态时，其原子序数 Z 会减少 1，而质量数 A 保持不变。',
      },
      verify: {
        en: 'Try: Trigger a γ-emission de-excitation in the nuclide builder and check the balanced nuclear equation: both A and Z remain completely unchanged.',
        'zh-Hant': '試試：在核素建構器中觸發 γ 躍遷退激，核對核反應方程式中的質量數 A 與質子數 Z 是否改變。',
        'zh-Hans': '试试：在核素构建器中触发 γ 跃迁退激，核对核反应方程式中的质量数 A 与质子数 Z 是否改变。',
      },
      explain: {
        en: 'A γ photon carries energy (and angular momentum) but zero electric charge and zero nucleons (⁰₀γ). Therefore, γ decay changes neither Z nor A—it only lowers the internal nuclear energy level.',
        'zh-Hant': 'γ 光子只帶走能量，不帶電荷也不含核子（⁰₀γ），因此 γ 衰變完全不會改變質子數 Z 或質量數 A，只使原子核由激發態回到較低能級。',
        'zh-Hans': 'γ 光子只带走能量，不带电荷也不含核子（⁰₀γ），因此 γ 衰变完全不会改变质子数 Z 或质量数 A，只使原子核由激发态跃迁到较低能级。',
      },
    },
  ],

  diceDecayAnalogue: [
    {
      answer: true,
      q: {
        en: 'Increasing the initial number of dice N₀ makes the experimental decay curve smoother and closer to the smooth theoretical exponential curve.',
        'zh-Hant': '增加初始骰子總數 N₀ 會使實驗衰變曲線更加平滑，並更貼近理論上的平滑指數衰變曲線。',
        'zh-Hans': '增加初始骰子总数 N₀ 会使实验衰变曲线更加平滑，并更贴近理论上的平滑指数衰变曲线。',
      },
      verify: {
        en: 'Try: Run the dice simulation first with N₀ = 30 and then with N₀ = 400, comparing the jaggedness of the data points against the theory curve in the Lab Graph (G).',
        'zh-Hant': '試試：先用 N₀ = 30、再用 N₀ = 400 進行擲骰子衰變模擬，在實驗圖表（G）對比兩者的數據起伏與理論曲線貼合度。',
        'zh-Hans': '试试：先用 N₀ = 30、再用 N₀ = 400 进行掷骰子衰变模拟，在实验图表（G）中对比两者的涨落幅度与理论曲线贴合度。',
      },
      explain: {
        en: 'Relative statistical fluctuation scales as ~1/√N. With small N₀, random fluctuations dominate, whereas with large N₀ (or real radioactive samples containing ~10²⁰ nuclei), the law of large numbers yields a smooth exponential curve.',
        'zh-Hant': '相對統計漲落與 1/√N 成正比。樣本小時隨機起伏顯著；樣本很大時（真實放射源含 ~10²⁰ 個核），大數定律使衰變呈現平滑的指數規律。',
        'zh-Hans': '相对统计涨落与 1/√N 成正比。样本小时随机起伏显著；样本很大时（真实放射源含 ~10²⁰ 个核），大数定律使衰变呈现平滑的指数规律。',
      },
    },
    {
      answer: false,
      q: {
        en: 'If a fair 6-sided die has already survived 10 throws without landing on a "6", its probability of landing on a "6" on the 11th throw is higher than 1/6.',
        'zh-Hant': '若一粒均勻的六面骰子已連續投擲 10 次都沒有擲出「6」，則它在第 11 次擲出「6」的機率會大於 1/6。',
        'zh-Hans': '若一粒均匀的六面骰子已连续投掷 10 次都没有掷出“6”，则它在第 11 次掷出“6”的概率会大于 1/6。',
      },
      verify: {
        en: 'Try: Track surviving dice after several throws and note that the fraction decaying per throw stays near p = 1/6 regardless of how many throws have already elapsed.',
        'zh-Hant': '試試：觀察經過多輪投擲後倖存骰子的衰變比例，無論已擲過多少輪，每一輪淘汰的比例始終圍繞 p = 1/6 波動。',
        'zh-Hans': '试试：观察经过多轮投掷后幸存骰子的衰变比例，无论已掷过多少轮，每一轮淘汰的比例始终围绕 p = 1/6 波动。',
      },
      explain: {
        en: 'Both fair dice and radioactive nuclei are "memoryless": an undecayed nucleus does not age. Its decay probability per unit time (λ) remains strictly constant no matter how long it has existed.',
        'zh-Hant': '公平骰子與放射性原子核一樣都具有「無記憶性」：未衰變的原子核不會老化，無論它存在了多久，在單位時間內發生衰變的機率（衰變常數 λ）始終不變。',
        'zh-Hans': '公平骰子与放射性原子核一样都具有“无记忆性”：未衰变的原子核不会老化，无论它存在了多久，在单位时间内发生衰变的概率（衰变常数 λ）始终不变。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Switching from 6-sided dice (decay on "6", p = 1/6) to coins (decay on "Heads", p = 1/2) increases the decay probability per throw and shortens the half-life to exactly 1 throw.',
        'zh-Hant': '把六面骰子（擲出「6」即衰變，p = 1/6）換成硬幣（擲出正面即衰變，p = 1/2）後，單次衰變機率增大，半衰期縮短為精確的 1 次投擲。',
        'zh-Hans': '将六面骰子（掷出“6”即衰变，p = 1/6）换成硬币（掷出正面即衰变，p = 1/2）后，单次衰变概率增大，半衰期缩短为精确的 1 次投掷。',
      },
      verify: {
        en: 'Try: Switch the analogue mode between 6-sided dice and coins, throw repeatedly, and compare the half-life on the Lab Graph (G).',
        'zh-Hant': '試試：把模擬模式在六面骰子與硬幣之間切換並連續投擲，在實驗圖表（G）比較兩者的半衰期。',
        'zh-Hans': '试试：将模拟模式在六面骰子与硬币之间切换并连续投掷，在实验图表（G）中对比两者的半衰期。',
      },
      explain: {
        en: 'Larger decay probability corresponds to a larger decay constant λ and shorter half-life. With coins, (1 − p) = ½, so N_n = N₀(½)ⁿ halves on every single throw (n₁/₂ = 1).',
        'zh-Hant': '單次衰變機率越大，對應的衰變常數 λ 越大而半衰期越短。硬幣每次投擲的留存率為 1 − p = ½，故每擲 1 次數量便減半（n₁/₂ = 1）。',
        'zh-Hans': '单次衰变概率越大，对应的衰变常数 λ 越大而半衰期越短。硬币每次投掷的留存率为 1 − p = ½，因此每掷 1 次数量便减半（n₁/₂ = 1）。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Heating a radioactive sample to a high temperature or combining it into a chemical compound speeds up its radioactive decay and shortens its half-life.',
        'zh-Hant': '將放射性樣品加熱至高溫或使其發生化學反應生成化合物，會加快其放射性衰變並縮短半衰期。',
        'zh-Hans': '将放射性样品加热至高温或使其发生化学反应生成化合物，会加快其放射性衰变并缩短半衰期。',
      },
      verify: {
        en: 'Try: Toggle external condition controls (such as temperature / pressure / chemical state if provided) and confirm that the decay probability and half-life remain completely unaffected.',
        'zh-Hant': '試試：調節模擬器中的外界條件（如溫度／壓強／化學狀態），驗證衰變機率與半衰期完全不受影響。',
        'zh-Hans': '试试：调节模拟器中的外界条件（如温度／压强／化学状态），验证衰变概率与半衰期完全不受影响。',
      },
      explain: {
        en: 'Radioactive decay is a spontaneous nuclear process driven by nuclear energies (~MeV), which are roughly a million times larger than thermal or chemical energies (~eV). External temperature, pressure, and chemical bonding do not change the half-life.',
        'zh-Hant': '放射性衰變是自發的核內過程，涉及 MeV 量級的核能，比熱運動或化學鍵能量（eV 量級）大上百萬倍；故溫度、壓強與化學狀態皆無法改變半衰期。',
        'zh-Hans': '放射性衰变是自发的核内过程，涉及 MeV 量级的核能，比热运动或化学键能量（eV 量级）大上百万倍；因此温度、压强与化学状态均无法改变半衰期。',
      },
    },
  ],

  protactiniumHalfLife: [
    {
      answer: true,
      q: {
        en: 'In a protactinium-234m generator, shaking the sealed bottle transfers short-lived ²³⁴ᵐPa (t₁/₂ ≈ 70 s) into the upper organic solvent layer while leaving long-lived ²³⁸U behind in the lower aqueous layer.',
        'zh-Hant': '在鏷-234m 產生器中，搖晃密封瓶會把短半衰期的 ²³⁴ᵐPa（t₁/₂ ≈ 70 s）萃取至上層有機溶劑中，而長半衰期的 ²³⁸U 則留在下層水溶液中。',
        'zh-Hans': '在镤-234m 发生器中，摇晃密封瓶会将短半衰期的 ²³⁴ᵐPa（t₁/₂ ≈ 70 s）萃取至上层有机溶剂中，而长半衰期的 ²³⁸U 则留在下层水溶液中。',
      },
      verify: {
        en: 'Try: Click Shake Generator and watch the separated upper organic phase near the GM tube emit strong β⁻ radiation that decays noticeably over ~2–3 minutes.',
        'zh-Hant': '試試：點擊搖晃產生器，觀察分離到頂部靠近 GM 管的有機層放出強烈 β⁻ 輻射，並在 2–3 分鐘內明顯衰減。',
        'zh-Hans': '试试：点击摇晃发生器，观察分离到顶部靠近 GM 管的有机层放出强烈 β⁻ 辐射，并在 2–3 分钟内明显衰减。',
      },
      explain: {
        en: 'Because the GM tube sits above the top organic layer, the dense aqueous layer and plastic bottle absorb the α/β from lower nuclides while letting high-energy β⁻ particles from the extracted ²³⁴ᵐPa reach the GM tube cleanly.',
        'zh-Hant': 'GM 管置於上層有機溶劑上方，下層液體與瓶身會吸收母核的 α 射線，讓萃取到上層的 ²³⁴ᵐPa 所放出的高能 β⁻ 粒子能被乾淨地量度。',
        'zh-Hans': 'GM 管置于上层有机溶剂上方，下层液体与瓶身会吸收母核的 α 射线，使萃取到上层的 ²³⁴ᵐPa 所放出的高能 β⁻ 粒子得以清晰测量。',
      },
    },
    {
      answer: false,
      q: {
        en: 'When plotting ln(C − C_bg) against time t for ²³⁴ᵐPa decay, the slope of the straight-line graph equals −t₁/₂.',
        'zh-Hant': '在鏷-234m 衰變實驗中，繪製 ln(C − C_bg) 對時間 t 的直線圖時，該直線的斜率等於 −t₁/₂。',
        'zh-Hans': '在镤-234m 衰变实验中，绘制 ln(C − C_bg) 对时间 t 的直线图时，该直线的斜率等于 −t₁/₂。',
      },
      verify: {
        en: 'Try: Shake the generator, open the Lab Graph (G) to inspect the ln(C − C_bg) vs t linear regression, and compare its gradient magnitude with λ and t₁/₂ = ln 2 / λ.',
        'zh-Hant': '試試：搖晃產生器後開啟實驗圖表（G）查看 ln(C − C_bg) 對 t 的線性回歸，比較斜率絕對值與 λ 及 t₁/₂ = ln 2 / λ 的關係。',
        'zh-Hans': '试试：摇晃发生器后打开实验图表（G）查看 ln(C − C_bg) 对 t 的线性回归，对比斜率绝对值与 λ 及 t₁/₂ = ln 2 / λ 的关系。',
      },
      explain: {
        en: 'Taking the natural log of C_corr = C₀ e^(−λt) gives ln(C_corr) = ln(C₀) − λt. Thus the slope equals −λ (not −t₁/₂), and the half-life is obtained from t₁/₂ = (ln 2) / λ = −(ln 2) / slope.',
        'zh-Hant': '對 C_校正 = C₀ e^(−λt) 兩邊取自然對數得 ln(C_校正) = ln(C₀) − λt，故直線斜率等於 −λ（而非 −t₁/₂），半衰期須由 t₁/₂ = (ln 2) / λ 求得。',
        'zh-Hans': '对 C_净 = C₀ e^(−λt) 两边取自然对数得 ln(C_净) = ln(C₀) − λt，故直线斜率等于 −λ（而非 −t₁/₂），半衰期需由 t₁/₂ = (ln 2) / λ 求得。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Failing to subtract the background count rate before taking ln(C) causes the ln(C) vs t plot to curve upward and flatten out at late times, yielding an overestimated half-life.',
        'zh-Hant': '若未扣除本底計數率就直接繪製 ln(C) 對 t 的線圖，曲線會在後期向上彎曲趨於平緩，從而高估半衰期。',
        'zh-Hans': '若未扣除本底计数率就直接绘制 ln(C) 对 t 的图像，曲线会在后期向上弯曲趋于平缓，从而高估半衰期。',
      },
      verify: {
        en: 'Try: Enable background radiation (B) and compare the straight corrected ln(C − C_bg) plot with the flattening raw total count rate as ²³⁴ᵐPa decays away.',
        'zh-Hant': '試試：開啟本底輻射（B），在 ²³⁴ᵐPa 衰變後期比較扣除本底後的直線與未扣本底曲線趨平的現象。',
        'zh-Hans': '试试：开启本底辐射（B），在 ²³⁴ᵐPa 衰变后期对比扣除本底后的直线与未扣本底曲线趋平的现象。',
      },
      explain: {
        en: 'As the source decays toward zero, total C approaches the constant C_bg rather than zero, so ln(C) levels off at ln(C_bg). A shallower apparent slope |−λ_app| makes t₁/₂ = ln 2 / λ_app appear artificially too large.',
        'zh-Hant': '隨著放射源衰盡，總計數率 C 趨向常數 C_bg 而非零，導致 ln(C) 趨平於 ln(C_bg)；表觀斜率變緩使求得的 λ 偏小，因而高估半衰期。',
        'zh-Hans': '随着放射源衰尽，总计数率 C 趋向常数 C_bg 而非零，导致 ln(C) 趋平于 ln(C_bg)；表观斜率变缓使求得的 λ 偏小，从而高估半衰期。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Once all the ²³⁴ᵐPa in the upper organic layer has decayed away, the generator bottle is permanently exhausted and can never be reused.',
        'zh-Hant': '一旦上層有機溶劑中的 ²³⁴ᵐPa 完全衰變殆盡，這瓶鏷產生器便永久失效，無法再次使用。',
        'zh-Hans': '一旦上层有机溶剂中的 ²³⁴ᵐPa 完全衰变殆尽，这瓶镤发生器便永久报废，无法再次使用。',
      },
      verify: {
        en: 'Try: Wait until the upper layer count rate drops near background, then shake the generator again and observe a fresh full-strength ²³⁴ᵐPa signal.',
        'zh-Hant': '試試：待上層計數率降至接近本底後，再次點擊搖晃產生器，觀察滿額的 ²³⁴ᵐPa 活度重新恢復。',
        'zh-Hans': '试试：待上层计数率降至接近本底后，再次点击摇晃发生器，观察满额的 ²³⁴ᵐPa 活度重新恢复。',
      },
      explain: {
        en: 'Because the parent ²³⁸U (t₁/₂ = 4.5 × 10⁹ years) continuously decays via ²³⁴Th to replenish ²³⁴ᵐPa in the aqueous phase within minutes (secular equilibrium), shaking the bottle again immediately extracts a fresh batch of ²³⁴ᵐPa!',
        'zh-Hant': '下層母核 ²³⁸U（半衰期 45 億年）經 ²³⁴Th 持續衰變，數分鐘內便在水層重新累積平衡濃度的 ²³⁴ᵐPa，因此只要再度搖晃即可反覆使用多年。',
        'zh-Hans': '下层母核 ²³⁸U（半衰期 45 亿年）经 ²³⁴Th 持续衰变，数分钟内便在水层重新补充达到平衡的 ²³⁴ᵐPa，因此只要再次摇晃即可反复使用多年。',
      },
    },
  ],

  exponentialDecayActivity: [
    {
      answer: true,
      q: {
        en: 'Given two radioactive samples containing the same number of parent nuclei N, the isotope with the shorter half-life has the larger decay constant λ and therefore the higher initial activity A.',
        'zh-Hant': '若兩份放射性樣品含有相同數量的母核 N，半衰期較短的同位素具有較大的衰變常數 λ，因此初始放射活度 A 較高。',
        'zh-Hans': '若两份放射性样品含有相同数量的母核 N，半衰期较短的同位素具有较大的衰变常数 λ，因此初始放射性活度 A 较高。',
      },
      verify: {
        en: 'Try: Keep N₀ fixed while shortening the half-life t₁/₂ slider (or switching between isotopes) and watch the initial activity A = λN and decay rate jump upward.',
        'zh-Hant': '試試：固定初始核數 N₀ 並調短半衰期 t₁/₂（或切換不同同位素），觀察初始活度 A = λN 立即攀升。',
        'zh-Hans': '试试：固定初始核数 N₀ 并调短半衰期 t₁/₂（或切换不同同位素），观察初始活度 A = λN 立即升高。',
      },
      explain: {
        en: 'Since λ = (ln 2) / t₁/₂ and A = λN = (ln 2 / t₁/₂) N, a shorter half-life means each nucleus decays at a higher probability per second, giving a higher initial activity A for equal N.',
        'zh-Hant': '由 λ = (ln 2) / t₁/₂ 與 A = λN 可知，在核數 N 相同時，半衰期越短則 λ 越大，每秒衰變次數（活度 A）越高。',
        'zh-Hans': '由 λ = (ln 2) / t₁/₂ 与 A = λN 可知，在核数 N 相同时，半衰期越短则 λ 越大，每秒衰变次数（活度 A）越高。',
      },
    },
    {
      answer: false,
      q: {
        en: 'After two half-lives (t = 2 t₁/₂), 100% of the radioactive parent nuclei have decayed away.',
        'zh-Hant': '經過兩個半衰期（t = 2 t₁/₂）後，樣品中 100% 的放射性母核都會完全衰變完畢。',
        'zh-Hans': '经过两个半衰期（t = 2 t₁/₂）后，样品中 100% 的放射性母核都会完全衰变完毕。',
      },
      verify: {
        en: 'Try: Run the 3D parent–daughter lattice for exactly 2 half-lives and inspect the remaining parent fraction N/N₀ (~25%) and daughter fraction (~75%) in the Lab Graph (G).',
        'zh-Hant': '試試：讓三維母核—子核晶格運行至剛好 2 個半衰期，在實驗圖表（G）檢查剩餘母核比例（約 25%）與子核比例（約 75%）。',
        'zh-Hans': '试试：让三维母核—子核晶格运行至正好 2 个半衰期，在实验图表（G）中检查剩余母核比例（约 25%）与子核比例（约 75%）。',
      },
      explain: {
        en: 'Radioactive decay is exponential, not linear! The first half-life leaves ½, and the second half-life leaves ½ × ½ = ¼ (25%) of the original parent nuclei undecayed.',
        'zh-Hant': '放射性衰變是指數衰減而非線性減少！第一個半衰期剩 1/2，第二個半衰期剩原來的 1/2 × 1/2 = 1/4（25%），仍有四分之一母核未衰變。',
        'zh-Hans': '放射性衰变是指数衰减而非线性减少！第一个半衰期剩 1/2，第二个半衰期剩原来的 1/2 × 1/2 = 1/4（25%），仍有四分之一母核未衰变。',
      },
    },
    {
      answer: true,
      q: {
        en: 'In a sealed sample where unstable parent nuclei decay into stable daughter nuclei, the total number of nuclei (N_parent + N_daughter) remains constant while N_daughter(t) rises as N₀(1 − e^(−λt)).',
        'zh-Hant': '在母核衰變為穩定子核的封閉樣品中，總核數（N_母 + N_子）始終守恆，而子核數依 N_子(t) = N₀(1 − e^(−λt)) 上升。',
        'zh-Hans': '在母核衰变为稳定子核的封闭样品中，总核数（N_母 + N_子）始终守恒，而子核数按 N_子(t) = N₀(1 − e^(−λt)) 上升。',
      },
      verify: {
        en: 'Try: Watch the 3D crystal lattice turn from parent colour to daughter colour and open the Lab Graph (G) to see the N_parent and N_daughter curves cross at t = t₁/₂.',
        'zh-Hant': '試試：觀察三維晶格由母核顏色逐一轉變為子核顏色，並在實驗圖表（G）確認兩條曲線剛好在 t = t₁/₂ 處相交。',
        'zh-Hans': '试试：观察三维晶格由母核颜色逐一转变为子核颜色，并在实验图表（G）中确认两条曲线正好在 t = t₁/₂ 处相交。',
      },
      explain: {
        en: 'Each decaying parent nucleus transforms into one daughter nucleus, so N_parent + N_daughter = N₀ at all times. They cross when N_parent = N_daughter = N₀/2, which occurs precisely at t = t₁/₂.',
        'zh-Hant': '每個衰變的母核都轉化為一個子核，故任意時刻皆滿足 N_母 + N_子 = N₀；當 t = t₁/₂ 時兩者各佔 N₀/2，曲線正好相交。',
        'zh-Hans': '每个衰变的母核都转化为一个子核，故任意时刻都满足 N_母 + N_子 = N₀；当 t = t₁/₂ 时两者各占 N₀/2，曲线正好相交。',
      },
    },
    {
      answer: false,
      q: {
        en: 'One becquerel (1 Bq) is defined as one radioactive decay per minute.',
        'zh-Hant': '1 貝可勒爾（1 Bq）定義為每分鐘發生 1 次放射性衰變。',
        'zh-Hans': '1 贝克勒尔（1 Bq）定义为每分钟发生 1 次放射性衰变。',
      },
      verify: {
        en: 'Try: Inspect the activity unit (Bq = s⁻¹) and governing equation A = −dN/dt = λN displayed in the HUD.',
        'zh-Hant': '試試：查看 HUD 中的活度單位（Bq = s⁻¹）與核心公式 A = −dN/dt = λN。',
        'zh-Hans': '试试：查看 HUD 中的活度单位（Bq = s⁻¹）与核心公式 A = −dN/dt = λN。',
      },
      explain: {
        en: 'The SI unit of activity, 1 becquerel (1 Bq), equals exactly 1 nuclear disintegration per SECOND (1 s⁻¹), so λ must be expressed in s⁻¹ when computing A = λN in Bq.',
        'zh-Hant': '放射活度的國際單位 1 貝可（1 Bq）定義為每秒發生 1 次原子核衰變（1 s⁻¹）；計算以 Bq 為單位的 A = λN 時，λ 必須換算成 s⁻¹。',
        'zh-Hans': '放射性活度的国际单位 1 贝克（1 Bq）定义为每秒发生 1 次原子核衰变（1 s⁻¹）；计算以 Bq 为单位的 A = λN 时，λ 必须换算成 s⁻¹。',
      },
    },
  ],

  decaySeriesChain: [
    {
      answer: true,
      q: {
        en: 'On a plot of mass number A against atomic number Z, each α decay shifts the nuclide down by ΔA = −4 and left by ΔZ = −2, whereas each β⁻ decay shifts it horizontally right by ΔZ = +1 with ΔA = 0.',
        'zh-Hant': '在質量數 A 對原子序數 Z 的階梯圖上，每次 α 衰變使核素向下移 ΔA = −4、向左移 ΔZ = −2；而每次 β⁻ 衰變則保持 ΔA = 0 並向右水平移動 ΔZ = +1。',
        'zh-Hans': '在质量数 A 对原子序数 Z 的阶梯图上，每次 α 衰变使核素向下移 ΔA = −4、向左移 ΔZ = −2；而每次 β⁻ 衰变则保持 ΔA = 0 并向右水平移动 ΔZ = +1。',
      },
      verify: {
        en: 'Try: Step along the 3D A–Z staircase for the ²³⁸U or ²³²Th series and watch the downward-left α arrows alternate with horizontal-right β⁻ arrows.',
        'zh-Hant': '試試：沿三維 A–Z 階梯逐步推進 ²³⁸U 或 ²³²Th 衰變系，觀察斜向下的 α 箭頭與水平向右的 β⁻ 箭頭。',
        'zh-Hans': '试试：沿三维 A–Z 阶梯逐步推进 ²³⁸U 或 ²³²Th 衰变系，观察斜向下的 α 箭头与水平向右的 β⁻ 箭头。',
      },
      explain: {
        en: 'Because an α particle is ⁴₂He, α decay removes 4 nucleons and 2 protons; because β⁻ decay converts a neutron into a proton plus an electron (⁰₋₁e), mass number A stays constant while Z increases by 1.',
        'zh-Hant': 'α 粒子為 ⁴₂He，故 α 衰變減去 4 個核子與 2 個質子；β⁻ 衰變將中子轉為質子並放出電子（⁰₋₁e），因此核子總數 A 不變而質子數 Z 增加 1。',
        'zh-Hans': 'α 粒子为 ⁴₂He，故 α 衰变减少 4 个核子与 2 个质子；β⁻ 衰变将中子转为质子并放出电子（⁰₋₁e），因此核子总数 A 不变而质子数 Z 增加 1。',
      },
    },
    {
      answer: false,
      q: {
        en: 'In a multi-step decay chain, the number of α decays between the parent and final stable nucleus depends on the exact order in which α and β⁻ decays occur.',
        'zh-Hant': '在多步放射衰變系中，從母核到最終穩定核總共發生的 α 衰變次數，取決於中間 α 與 β⁻ 衰變發生的先後順序。',
        'zh-Hans': '在多步放射衰变系中，从母核到最终稳定核总共发生的 α 衰变次数，取决于中间 α 与 β⁻ 衰变发生的先后顺序。',
      },
      verify: {
        en: 'Try: Compare branched paths inside the ²³⁸U or ²³²Th chain (e.g. α then β⁻ vs β⁻ then α) and verify that both branches finish with the exact same total α and β⁻ counts.',
        'zh-Hant': '試試：觀察 ²³⁸U 或 ²³²Th 衰變系中的分支路徑（先 α 後 β⁻ 與先 β⁻ 後 α），核對兩條分支最終的 α 與 β⁻ 總數完全一致。',
        'zh-Hans': '试试：观察 ²³⁸U 或 ²³²Th 衰变系中的分支路径（先 α 后 β⁻ 与先 β⁻ 后 α），核对两条分支最终的 α 与 β⁻ 总数完全一致。',
      },
      explain: {
        en: 'Only α decay changes mass number A (by −4), so n_α = (A_initial − A_final) / 4 is uniquely fixed by the endpoints alone! Once n_α is known, n_β = Z_final − (Z_initial − 2 n_α) is also uniquely determined regardless of order.',
        'zh-Hant': '只有 α 衰變會改變質量數 A（每次減 4），故 n_α = (A_初 − A_終) / 4 僅由起點與終點決定；確定 n_α 後，n_β = Z_終 − (Z_初 − 2n_α) 亦隨之唯一確定，與先後順序無關。',
        'zh-Hans': '只有 α 衰变会改变质量数 A（每次减 4），故 n_α = (A_初 − A_终) / 4 仅由起点与终点决定；确定 n_α 后，n_β = Z_终 − (Z_初 − 2n_α) 也随之唯一确定，与先后顺序无关。',
      },
    },
    {
      answer: true,
      q: {
        en: 'When a very long-lived parent decays into a much shorter-lived daughter (t₁/₂,parent ≫ t₁/₂,daughter), the system eventually reaches secular equilibrium where both parent and daughter have equal activities (λ₁N₁ = λ₂N₂).',
        'zh-Hant': '當極長半衰期的母核衰變為短半衰期的子核（t₁/₂,母 ≫ t₁/₂,子）時，系統最終會達到長期平衡，此時母核與子核的放射活度相等（λ₁N₁ = λ₂N₂）。',
        'zh-Hans': '当极长半衰期的母核衰变为短半衰期的子核（t₁/₂,母 ≫ t₁/₂,子）时，系统最终会达到长期平衡，此时母核与子核的放射性活度相等（λ₁N₁ = λ₂N₂）。',
      },
      verify: {
        en: 'Try: Switch to the Secular Equilibrium view (or Lab Graph G) and observe the daughter activity rising until it matches the steady parent activity.',
        'zh-Hant': '試試：開啟長期平衡視圖（或實驗圖表 G），觀察子核活度隨時間攀升並最終與穩定的母核活度重合。',
        'zh-Hans': '试试：开启长期平衡视图（或实验图表 G），观察子核活度随时间上升并最终与稳定的母核活度重合。',
      },
      explain: {
        en: 'The daughter population grows until its decay rate (A₂ = λ₂N₂) equals its production rate from the parent (A₁ = λ₁N₁). At secular equilibrium, dN₂/dt = A₁ − A₂ = 0, so N₂/N₁ = t₁/₂,2 / t₁/₂,1.',
        'zh-Hant': '子核數量會不斷累積，直到其自身衰變速率（A₂ = λ₂N₂）等於母核生成它的速率（A₁ = λ₁N₁）；達長期平衡時 dN₂/dt = 0，故兩者核數比等於半衰期之比。',
        'zh-Hans': '子核数量会不断累积，直到其自身衰变速率（A₂ = λ₂N₂）等于母核生成它的速率（A₁ = λ₁N₁）；达长期平衡时 dN₂/dt = 0，故两者核数比等于半衰期之比。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Every naturally occurring heavy decay series (such as ²³⁸U and ²³²Th) ends at the exact same stable isotope, ²⁰⁸Pb.',
        'zh-Hant': '自然界所有重元素放射衰變系（包括 ²³⁸U 系與 ²³²Th 系）最終都必定終止於同一種穩定同位素 ²⁰⁸Pb。',
        'zh-Hans': '自然界所有重元素放射衰变系（包括 ²³⁸U 系与 ²³²Th 系）最终都必定终止于同一种稳定同位素 ²⁰⁸Pb。',
      },
      verify: {
        en: 'Try: Toggle between the Uranium-238 series and the Thorium-232 series and compare the mass numbers of their stable Lead (Pb) endpoints.',
        'zh-Hant': '試試：在鈾-238 衰變系與釷-232 衰變系之間切換，比較兩者最終穩定鉛核的質量數。',
        'zh-Hans': '试试：在铀-238 衰变系与钍-232 衰变系之间切换，对比两者最终稳定铅核的质量数。',
      },
      explain: {
        en: 'Because α decay changes A by multiples of 4 and β decay leaves A unchanged, A mod 4 is conserved throughout a series! Thus ²³⁸U (4n + 2) ends at ²⁰⁶Pb, ²³²Th (4n) ends at ²⁰⁸Pb, and ²³⁵U (4n + 3) ends at ²⁰⁷Pb.',
        'zh-Hant': '由於 α 衰變每次使 A 減 4 而 β 衰變不改變 A，整條衰變系中 A 除以 4 的餘數恆定：²³⁸U（4n + 2）終止於 ²⁰⁶Pb，²³²Th（4n）終止於 ²⁰⁸Pb，²³⁵U（4n + 3）終止於 ²⁰⁷Pb。',
        'zh-Hans': '由于 α 衰变每次使 A 减 4 而 β 衰变不改变 A，整条衰变系中 A 除以 4 的余数守恒：²³⁸U（4n + 2）终止于 ²⁰⁶Pb，²³²Th（4n）终止于 ²⁰⁸Pb，²³⁵U（4n + 3）终止于 ²⁰⁷Pb。',
      },
    },
  ],

  // ─── Group 3: Nuclear Energy, Fission & Fusion (6) ───────────────────

  massDefectBindingEnergy: [
    {
      answer: false,
      q: {
        en: 'The mass of a stable bound nucleus is slightly greater than the sum of the masses of its separate free protons and neutrons.',
        'zh-Hant': '一個穩定束縛原子核的質量，會略大於組成它的所有自由質子與自由中子的總質量。',
        'zh-Hans': '一个稳定束缚原子核的质量，会略大于组成它的所有自由质子与自由中子的总质量。',
      },
      verify: {
        en: 'Try: Observe the 3D nuclear mass balance comparing an assembled nucleus (e.g. ⁴He or ⁵⁶Fe) on one pan against its separated protons and neutrons on the other pan.',
        'zh-Hant': '試試：觀察三維核質量天平，比較一側完整原子核（如 ⁴He 或 ⁵⁶Fe）與另一側分離質子、中子總質量的高低傾斜。',
        'zh-Hans': '试试：观察三维核质量天平，对比一侧完整原子核（如 ⁴He 或 ⁵⁶Fe）与另一侧分离质子、中子总质量的高低倾斜。',
      },
      explain: {
        en: 'A bound nucleus has LESS mass than its separate constituent nucleons! Energy (the binding energy E_B = Δm c²) is released when nucleons bind together, reducing the system’s rest mass by the mass defect Δm.',
        'zh-Hant': '穩定原子核的質量必定「小於」其分離核子的總質量！核子結合時向外釋放結合能 E_B = Δm c²，使原子核的靜止質量比自由核子總質量少了質量虧損 Δm。',
        'zh-Hans': '稳定原子核的质量必定“小于”其分离核子的总质量！核子结合时向外释放结合能 E_B = Δm c²，使原子核的静止质量比自由核子总质量少了质量亏损 Δm。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Nuclei near iron-56 and nickel-62 sit at the peak of the binding energy per nucleon (BE/A) curve, making them the most tightly bound and stable nuclei.',
        'zh-Hant': '位於鐵-56 與鎳-62 附近的原子核處於每核子平均結合能（BE/A）曲線的最高峰，是束縛最緊密、最穩定的原子核。',
        'zh-Hans': '位于铁-56 与镍-62 附近的原子核处于比结合能（BE/A）曲线的最高峰，是束缚最紧密、最稳定的原子核。',
      },
      verify: {
        en: 'Try: Inspect the BE/A vs A binding energy curve in the Lab Graph (G) and select ⁴He, ⁵⁶Fe, and ²³⁵U to compare their BE/A values.',
        'zh-Hant': '試試：在實驗圖表（G）檢視 BE/A 對 A 曲線，依次選取 ⁴He、⁵⁶Fe 與 ²³⁵U，比較它們的每核子平均結合能。',
        'zh-Hans': '试试：在实验图表（G）中查看 BE/A 对 A 曲线，依次选取 ⁴He、⁵⁶Fe 与 ²³⁵U，对比它们的比结合能。',
      },
      explain: {
        en: 'BE/A peaks around ~8.8 MeV per nucleon near A ≈ 56–62. Both fusing light nuclei (moving right up the curve) and splitting heavy nuclei (moving left up the curve) climb toward this peak and release energy.',
        'zh-Hant': 'BE/A 在 A ≈ 56–62 處達到約 8.8 MeV 的峰值；無論輕核聚變（沿曲線向右攀升）或重核裂變（沿曲線向左攀升），都是朝著更高 BE/A 移動並釋放巨大核能。',
        'zh-Hans': 'BE/A 在 A ≈ 56–62 处达到约 8.8 MeV 的峰值；无论轻核聚变（沿曲线向右攀升）还是重核裂变（沿曲线向左攀升），都是朝着更高比结合能移动并释放巨大核能。',
      },
    },
    {
      answer: true,
      q: {
        en: 'A nuclear reaction releases energy (exothermic) whenever the total binding energy of the products is greater than the total binding energy of the reactants.',
        'zh-Hant': '只要產物的總結合能大於反應物的總結合能，該核反應就會向外釋放能量（放熱／釋能反應）。',
        'zh-Hans': '只要产物的总结合能大于反应物的总结合能，该核反应就会向外释放能量（放热／释能反应）。',
      },
      verify: {
        en: 'Try: Compare BE/A of ²³⁵U (~7.59 MeV) with medium-mass fission fragments (~8.5 MeV) or compare ²H (~1.11 MeV) with ⁴He (~7.07 MeV) on the curve.',
        'zh-Hant': '試試：在結合能曲線上對比 ²³⁵U（~7.59 MeV）與中等質量裂變碎片（~8.5 MeV），或對比 ²H（~1.11 MeV）與 ⁴He（~7.07 MeV）。',
        'zh-Hans': '试试：在结合能曲线上对比 ²³⁵U（~7.59 MeV）与中等质量裂变碎片（~8.5 MeV），或对比 ²H（~1.11 MeV）与 ⁴He（~7.07 MeV）。',
      },
      explain: {
        en: 'Higher total binding energy means the products are more tightly bound and have less total rest mass than the reactants (Δm = m_reactants − m_products > 0), so Q = BE_products − BE_reactants > 0 is released.',
        'zh-Hant': '總結合能越大代表產物束縛得越緊、靜止總質量越小（Δm = m_反應物 − m_產物 > 0），因此釋放的能量 Q = BE_產物 − BE_反應物 > 0。',
        'zh-Hans': '总结合能越大说明产物束缚得越紧、静止总质量越小（Δm = m_反应物 − m_产物 > 0），因此释放的能量 Q = BE_产物 − BE_反应物 > 0。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Because ²³⁸U has a larger total binding energy than ⁵⁶Fe, ²³⁸U is more tightly bound per nucleon than ⁵⁶Fe.',
        'zh-Hant': '由於 ²³⁸U 的總結合能大於 ⁵⁶Fe，因此 ²³⁸U 每個核子的平均結合能比 ⁵⁶Fe 更高、束縛更緊密。',
        'zh-Hans': '由于 ²³⁸U 的总结合能大于 ⁵⁶Fe，因此 ²³⁸U 的比结合能比 ⁵⁶Fe 更高、束缚更紧密。',
      },
      verify: {
        en: 'Try: Toggle between ⁵⁶Fe and ²³⁸U in the mass defect balance and compare both Total BE and BE/A in the HUD (press U to inspect MeV vs SI Joules).',
        'zh-Hant': '試試：在核質量天平切換 ⁵⁶Fe 與 ²³⁸U，同時比較 HUD 中的總結合能（Total BE）與每核子結合能（BE/A），亦可按 U 切換 MeV／J。',
        'zh-Hans': '试试：在核质量天平中切换 ⁵⁶Fe 与 ²³⁸U，同时对比 HUD 中的总结合能（Total BE）与比结合能（BE/A），还可按 U 切换 MeV／J。',
      },
      explain: {
        en: 'Total binding energy rises with nucleon count A (²³⁸U has ~1802 MeV total vs ~492 MeV for ⁵⁶Fe), but stability depends on binding energy PER NUCLEON: ⁵⁶Fe is 8.79 MeV/nucleon whereas ²³⁸U is only 7.57 MeV/nucleon.',
        'zh-Hant': '總結合能隨核子數 A 增大（²³⁸U 總計約 1802 MeV，⁵⁶Fe 約 492 MeV），但衡量穩定度的是「每核子平均結合能」：⁵⁶Fe 高達 8.79 MeV，而 ²³⁸U 僅 7.57 MeV。',
        'zh-Hans': '总结合能随核子数 A 增大（²³⁸U 总计约 1802 MeV，⁵⁶Fe 约 492 MeV），但衡量稳定度的是“比结合能”：⁵⁶Fe 高达 8.79 MeV，而 ²³⁸U 仅 7.57 MeV。',
      },
    },
  ],

  fissionChainReaction: [
    {
      answer: true,
      q: {
        en: 'In a uranium-235 reactor, slow ("thermal") neutrons induce fission much more readily than fast newly emitted fission neutrons, which is why a moderator is needed.',
        'zh-Hant': '在鈾-235 反應堆中，慢中子（熱中子）比裂變剛產生的快中子更容易誘發 ²³⁵U 裂變，這正是需要慢化劑的原因。',
        'zh-Hans': '在铀-235 反应堆中，慢中子（热中子）比裂变刚产生的快中子更容易诱发 ²³⁵U 裂变，这正是需要慢化剂的原因。',
      },
      verify: {
        en: 'Try: Disable or weaken the moderator while keeping enrichment at reactor grade, fire a neutron, and observe how fast neutrons pass through or get captured without sustaining the chain reaction.',
        'zh-Hant': '試試：在反應堆級濃縮度下關閉或減弱慢化劑再發射中子，觀察快中子難以維持鏈式反應；開啟慢化劑後鏈式反應隨即順利進行。',
        'zh-Hans': '试试：在反应堆级浓缩度下关闭或减弱慢化剂再发射中子，观察快中子难以维持链式反应；开启慢化剂后链式反应随即顺利进行。',
      },
      explain: {
        en: 'Fission neutrons are born at ~2 MeV, whereas ²³⁵U has a vastly higher fission cross-section for thermal neutrons (~0.025 eV). Elastic collisions with light moderator nuclei (water, heavy water, or graphite) slow neutrons down efficiently.',
        'zh-Hant': '裂變放出的快中子動能約 2 MeV，而 ²³⁵U 對熱中子（約 0.025 eV）的裂變截面大上數百倍；慢化劑（水、重水或石墨）透過輕核彈性碰撞有效降低中子速度。',
        'zh-Hans': '裂变放出的快中子动能约 2 MeV，而 ²³⁵U 对热中子（约 0.025 eV）的裂变截面大上数百倍；慢化剂（水、重水或石墨）通过轻核弹性碰撞有效降低中子速度。',
      },
    },
    {
      answer: false,
      q: {
        en: 'For a steady, controlled nuclear power output, the effective neutron multiplication factor k must be kept strictly greater than 1 (k > 1).',
        'zh-Hant': '為了維持核反應堆穩定、受控的恆定功率輸出，有效中子增殖因數 k 必須始終嚴格大於 1（k > 1）。',
        'zh-Hans': '为了维持核反应堆稳定、受控的恒定功率输出，有效中子增殖因数 k 必须始终严格大于 1（k > 1）。',
      },
      verify: {
        en: 'Try: Adjust the control rod insertion depth so k = 1.00 (critical), k < 1 (subcritical), and k > 1 (supercritical), and compare the neutron population curve in the Lab Graph (G).',
        'zh-Hant': '試試：調節控制棒插入深度使 k 分別等於 1.00（臨界）、小於 1（次臨界）與大於 1（超臨界），在實驗圖表（G）觀察中子數隨時間的變化。',
        'zh-Hans': '试试：调节控制棒插入深度使 k 分别等于 1.00（临界）、小于 1（次临界）与大于 1（超临界），在实验图表（G）中观察中子数随时间的变化。',
      },
      explain: {
        en: 'Steady power requires exact criticality: k = 1, meaning on average exactly one neutron from each fission causes another fission. If k > 1 (supercritical), fission rate grows exponentially; if k < 1 (subcritical), the chain dies out.',
        'zh-Hant': '恆定功率需要精確的臨界狀態 k = 1，即每次裂變平均恰有 1 個中子引發下一次裂變。若 k > 1（超臨界）功率會指數暴增；若 k < 1（次臨界）反應會逐漸熄滅。',
        'zh-Hans': '恒定功率需要精确的临界状态 k = 1，即每次裂变平均恰好有 1 个中子引发下一次裂变。若 k > 1（超临界）功率会指数暴增；若 k < 1（次临界）反应会逐渐熄灭。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Inserting boron or cadmium control rods deeper into the fuel lattice lowers k by absorbing surplus neutrons.',
        'zh-Hant': '把含硼或鎘的控制棒更深地插入燃料點陣中，會吸收多餘中子從而降低增殖因數 k。',
        'zh-Hans': '将含硼或镉的控制棒更深地插入燃料点阵中，会吸收多余中子从而降低增殖因数 k。',
      },
      verify: {
        en: 'Try: Start a supercritical chain reaction (k > 1), then push the control rods deeper into the 3D uranium lattice and watch k fall below 1 as neutron tracks terminate on the rods.',
        'zh-Hant': '試試：先啟動超臨界鏈式反應（k > 1），再把控制棒推入三維鈾點陣深處，觀察中子被控制棒吸收且 k 迅速降至 1 以下。',
        'zh-Hans': '试试：先启动超临界链式反应（k > 1），再将控制棒推入三维铀点阵深处，观察中子被控制棒吸收且 k 迅速降至 1 以下。',
      },
      explain: {
        en: 'Boron-10 and cadmium have very high neutron-absorption cross-sections without undergoing fission. Inserting them removes neutrons from circulation, safely throttling or shutting down the chain reaction.',
        'zh-Hant': '硼-10 與鎘具有極高的中子吸收截面且不會發生裂變；將控制棒深入堆芯可吸收多餘中子，平穩調節功率或緊急停堆。',
        'zh-Hans': '硼-10 与镉具有极高的中子吸收截面且不会发生裂变；将控制棒深入堆芯可吸收多余中子，平稳调节功率或紧急停堆。',
      },
    },
    {
      answer: false,
      q: {
        en: 'If a pure lump of ²³⁵U is smaller than its critical mass, no fission events can ever occur inside it.',
        'zh-Hant': '如果一塊純 ²³⁵U 的質量小於臨界質量，其內部便絕對不會發生任何一次核裂變。',
        'zh-Hans': '如果一块纯 ²³⁵U 的质量小于临界质量，其内部便绝对不会发生任何一次核裂变。',
      },
      verify: {
        en: 'Try: Lower the fuel enrichment / lattice size below criticality and fire a neutron—note that individual fissions still occur, but too many neutrons escape through the surface to sustain a self-propagating chain.',
        'zh-Hant': '試試：把濃縮度或燃料尺寸調至次臨界後發射中子，觀察個別裂變依然發生，只是多數中子從表面逃逸而無法維持鏈式反應。',
        'zh-Hans': '试试：将浓缩度或燃料尺寸调至次临界后发射中子，观察个别裂变依然发生，只是多数中子从表面逃逸而无法维持链式反应。',
      },
      explain: {
        en: 'Individual fissions still happen in subcritical fuel; critical mass is simply the minimum mass (for a given geometry and purity) where the surface-to-volume ratio is small enough that neutron leakage does not drop k below 1.',
        'zh-Hant': '次臨界燃料中依然會發生個別裂變；臨界質量是指使表面積與體積之比夠小、中子漏失率足夠低，從而讓增殖因數達到 k ≥ 1 以維持自持鏈式反應的最小質量。',
        'zh-Hans': '次临界燃料中依然会发生个别裂变；临界质量是指使表面积与体积之比足够小、中子漏失率足够低，从而使增殖因数达到 k ≥ 1 以维持自持链式反应的最小质量。',
      },
    },
  ],

  nuclearPowerReactor: [
    {
      answer: true,
      q: {
        en: 'In a Pressurized Water Reactor (PWR), the primary coolant loop is kept under very high pressure (~15 MPa) so the superheated water (~300 °C) stays liquid inside the reactor vessel instead of boiling.',
        'zh-Hant': '在壓水式核反應堆（PWR）中，一迴路冷卻水維持在極高壓強（約 15 MPa）下，使約 300 °C 的高溫水在反應堆壓力容器內保持液態而不沸騰。',
        'zh-Hans': '在压水式核反应堆（PWR）中，一回路冷却水维持在极高压强（约 15 MPa）下，使约 300 °C 的高温水在反应堆压力容器内保持液态而不沸腾。',
      },
      verify: {
        en: 'Try: Inspect the PWR cutaway loops in 3D or 2D schematic view (V) and check the primary-loop temperature and pressure readouts versus the secondary steam loop.',
        'zh-Hant': '試試：在 3D 或 2D 平面視角（V）檢視壓水堆剖面，比較一迴路的高壓液態水溫度／壓強與二迴路蒸汽產生器。',
        'zh-Hans': '试试：在 3D 或 2D 平面视角（V）查看压水堆剖面，对比一回路的高压液态水温度／压强与二回路蒸汽发生器。',
      },
      explain: {
        en: 'High pressure raises water’s boiling point above ~340 °C, keeping the primary water densely liquid so it acts effectively as both coolant and neutron moderator while transferring heat to the secondary loop in the steam generator.',
        'zh-Hant': '高壓大幅提高了水的沸點（高於 340 °C），使一迴路水保持高密度液態，得以同時充當高效的冷卻劑與慢化劑，再於蒸汽發生器內把熱量傳給二迴路。',
        'zh-Hans': '高压大幅提高了水的沸点（高于 340 °C），使一回路水保持高密度液态，得以同时充当高效的冷却剂与慢化剂，再在蒸汽发生器内将热量传给二回路。',
      },
    },
    {
      answer: false,
      q: {
        en: 'In a PWR power plant, radioactive water from the reactor core flows directly into the steam turbine and out of the cooling tower.',
        'zh-Hant': '在壓水式核電廠中，流經反應堆堆芯的放射性水會直接進入汽輪機推動發電機，最後再經冷卻塔排出。',
        'zh-Hans': '在压水式核电站中，流经反应堆堆芯的放射性水会直接进入汽轮机推动发电机，最后再经冷却塔排出。',
      },
      verify: {
        en: 'Try: Trace the three separate closed loops in the PWR schematic—primary (core), secondary (steam generator & turbine), and tertiary (condenser/cooling water)—and note that they never mix physically.',
        'zh-Hant': '試試：在壓水堆剖面中追蹤三個完全獨立的迴路——一迴路（堆芯）、二迴路（蒸汽發生器與汽輪機）、三迴路（冷凝與冷卻水），確認彼此只傳熱不混流。',
        'zh-Hans': '试试：在压水堆剖面中追踪三个完全独立的回路——一回路（堆芯）、二回路（蒸汽发生器与汽轮机）、三回路（冷凝与冷却水），确认彼此只传热不混流。',
      },
      explain: {
        en: 'A key safety feature of a PWR is its closed heat-exchanger isolation: primary radioactive water stays sealed inside the containment building and transfers only thermal energy across metal tubes to clean secondary water that drives the turbine.',
        'zh-Hant': '壓水堆的核心安全設計正是多迴路隔離：帶放射性的一迴路水始終封閉於安全殼內，僅透過蒸汽發生器的金屬管壁將熱能傳給潔淨的二迴路水以產生蒸汽發電。',
        'zh-Hans': '压水堆的核心安全设计正是多回路隔离：带放射性的一回路水始终封闭在安全壳内，仅通过蒸汽发生器的金属管壁将热能传给洁净的二回路水以产生蒸汽发电。',
      },
    },
    {
      answer: true,
      q: {
        en: 'A commercial nuclear power plant typically converts only about 30–35% of its nuclear thermal power into electrical power, with the remainder rejected as low-grade heat in the condenser.',
        'zh-Hant': '商用核電廠通常僅能將約 30–35% 的核熱能轉化為電能，其餘熱量須經冷凝器排向冷卻水。',
        'zh-Hans': '商用核电站通常仅能将约 30–35% 的核热能转化为电能，其余热量需经冷凝器排向冷却水。',
      },
      verify: {
        en: 'Try: Compare the Thermal Power (MW_th) and Electrical Power (MW_e) readouts in the PWR HUD during normal steady operation.',
        'zh-Hant': '試試：在壓水堆穩定運作時，對比 HUD 中的熱功率（MW_th）與發電電功率（MW_e）讀數。',
        'zh-Hans': '试试：在压水堆稳定运行时，对比 HUD 中的热功率（MW_th）与发电电功率（MW_e）读数。',
      },
      explain: {
        en: 'Like any steam heat engine, a nuclear plant is fundamentally bounded by Carnot’s thermodynamic efficiency η ≤ 1 − T_cold/T_hot (~33% for typical ~300 °C steam vs ~30 °C condenser).',
        'zh-Hant': '核電廠本質上仍是蒸汽熱機，受卡諾熱力學效率上限 η ≤ 1 − T_冷/T_熱 制約（蒸汽約 300 °C、冷凝器約 30 °C），因此實際發電效率約為 32–35%。',
        'zh-Hans': '核电站本质上仍是蒸汽热机，受卡诺热力学效率上限 η ≤ 1 − T_冷/T_热 制约（蒸汽约 300 °C、冷凝器约 30 °C），因此实际发电效率约为 32–35%。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Triggering an emergency reactor shutdown (SCRAM) by dropping all control rods fully into the core instantaneously stops 100% of heat production, so cooling pumps can immediately be switched off.',
        'zh-Hant': '觸發緊急停堆（SCRAM）把全部控制棒完全插入堆芯後，堆芯發熱會瞬間歸零，因此可以立即關閉所有冷卻水泵。',
        'zh-Hans': '触发紧急停堆（SCRAM）将全部控制棒完全插入堆芯后，堆芯发热会瞬间归零，因此可以立即关闭所有冷却水泵。',
      },
      verify: {
        en: 'Try: Activate SCRAM in the PWR simulator and observe that while the fission chain reaction halts rapidly, residual decay heat keeps the core hot and still requires ongoing cooling.',
        'zh-Hant': '試試：在壓水堆模擬器中啟動 SCRAM 緊急停堆，觀察裂變鏈式反應雖迅速中止，但堆芯仍因衰變餘熱而持續發熱，必須繼續冷卻。',
        'zh-Hans': '试试：在压水堆模拟器中启动 SCRAM 紧急停堆，观察裂变链式反应虽迅速中止，但堆芯仍因衰变余热而持续发热，必须继续冷却。',
      },
      explain: {
        en: 'Even after fission stops (k ≪ 1), accumulated radioactive fission products in the fuel rods continue undergoing β and γ decay, releasing ~6–7% of full thermal power right after shutdown (decay heat). Continuous cooling is essential to prevent meltdown.',
        'zh-Hant': '即使鏈式裂變立即停止，燃料棒內累積的大量放射性裂變產物仍會持續進行 β 與 γ 衰變，停堆初期釋放約 6–7% 的額定熱功率（衰變餘熱），若斷水冷卻將導致堆芯熔毀。',
        'zh-Hans': '即使链式裂变立即停止，燃料棒内累积的大量放射性裂变产物仍会持续进行 β 与 γ 衰变，停堆初期释放约 6–7% 的额定热功率（衰变余热），若丧失冷却会导致堆芯熔毁。',
      },
    },
  ],

  nuclearFusionTokamak: [
    {
      answer: true,
      q: {
        en: 'Nuclear fusion of two positively charged light nuclei (such as deuterium and tritium) requires extremely high temperatures (~10⁸ K) so the nuclei have enough kinetic energy to overcome—or quantum-tunnel through—their mutual Coulomb repulsion.',
        'zh-Hant': '氘與氚等兩個帶正電的輕原子核發生核聚變時，需要高達約 10⁸ K 的極端高溫，才能讓原子核擁有足夠動能克服（或透過量子穿隧越過）彼此的庫侖靜電斥力。',
        'zh-Hans': '氘与氚等两个带正电的轻原子核发生核聚变时，需要高达约 10⁸ K 的极端高温，才能使原子核具有足够动能克服（或通过量子隧穿穿过）彼此的库仑静电斥力。',
      },
      verify: {
        en: 'Try: In the microscopic D–T fusion view, lower plasma temperature and watch nuclei bounce back off the Coulomb barrier; then raise temperature above 100 million K to trigger fusion.',
        'zh-Hant': '試試：在微觀氘－氚聚變視圖中調低溫度，觀察兩核在庫侖勢壘前相互彈開；再把溫度升至上億開爾文以上以觸發聚變。',
        'zh-Hans': '试试：在微观氘－氚聚变视图中调低温度，观察两核在库仑势垒前相互弹开；再将温度升至上亿开尔文以上以触发聚变。',
      },
      explain: {
        en: 'The short-range attractive strong nuclear force only takes over at separations of ~1–3 fm. Reaching that separation against electrostatic repulsion demands huge thermal kinetic energy (aided significantly by quantum tunnelling).',
        'zh-Hant': '吸引性的強核力只在約 1–3 fm 的極近距離內起作用；要使帶正電的輕核彼此逼近到此距離以克服靜電排斥（並配合量子穿隧效應），必須達到上億度高溫。',
        'zh-Hans': '吸引性的强核力只在约 1–3 fm 的极近距离内起作用；要使带正电的轻核彼此逼近到此距离以克服静电排斥（并借助量子隧穿效应），必须达到上亿度高温。',
      },
    },
    {
      answer: false,
      q: {
        en: 'A tokamak keeps its 150-million-kelvin fusion plasma inside the reactor using solid tungsten walls to press directly against the hot plasma.',
        'zh-Hant': '托卡馬克裝置是靠耐高溫的固體鎢金屬內壁直接接觸並緊壓上億度等離子體來實現約束的。',
        'zh-Hans': '托卡马克装置是依靠耐高温的固体钨金属内壁直接接触并紧压上亿度等离子体来实现约束的。',
      },
      verify: {
        en: 'Try: Switch to the 3D Tokamak mode and inspect how the toroidal and poloidal magnetic field coils suspend the glowing helical plasma ring clear of the vacuum chamber walls.',
        'zh-Hant': '試試：切換至三維托卡馬克視圖，觀察環向與極向磁場線圈如何把螺旋狀高溫等離子體懸浮於真空腔中央、不觸碰器壁。',
        'zh-Hans': '试试：切换至三维托卡马克视图，观察环向与极向磁场线圈如何将螺旋状高温等离子体悬浮在真空腔中央而不触碰器壁。',
      },
      explain: {
        en: 'No solid material can survive direct contact with a ~1.5 × 10⁸ K plasma—and wall contact would also instantly cool and quench the plasma! Because plasma consists of charged ions and electrons, strong helical magnetic fields confine it without touching solid walls.',
        'zh-Hant': '任何固體材料都無法承受上億度等離子體的直接接觸，且碰撞器壁會使等離子體瞬間冷卻熄滅；托卡馬克是利用強大螺旋磁場（磁約束）把帶電粒子懸空拘束在環腔中。',
        'zh-Hans': '任何固体材料都无法承受上亿度等离子体的直接接触，且接触器壁会使等离子体瞬间冷却熄灭；托卡马克是利用强大螺旋磁场（磁约束）将带电粒子悬空约束在环腔中。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Per kilogram of fuel reacted, deuterium–tritium (D–T) nuclear fusion releases several times more energy than uranium-235 nuclear fission.',
        'zh-Hant': '按單位質量的核燃料計算，氘－氚（D–T）核聚變釋放的能量是鈾-235 核裂變的數倍。',
        'zh-Hans': '按单位质量的核燃料计算，氘－氚（D–T）核聚变释放的能量是铀-235 核裂变的数倍。',
      },
      verify: {
        en: 'Try: Compare the energy released per nucleon in D–T fusion (17.6 MeV / 5 ≈ 3.52 MeV/nucleon) with ²³⁵U fission (~200 MeV / 236 ≈ 0.85 MeV/nucleon) in the HUD.',
        'zh-Hant': '試試：對照 HUD 數據比較氘－氚聚變每核子釋能（17.6 MeV / 5 ≈ 3.52 MeV）與 ²³⁵U 裂變每核子釋能（~200 MeV / 236 ≈ 0.85 MeV）。',
        'zh-Hans': '试试：对照 HUD 数据比较氘－氚聚变每核子释能（17.6 MeV / 5 ≈ 3.52 MeV）与 ²³⁵U 裂变每核子释能（~200 MeV / 236 ≈ 0.85 MeV）。',
      },
      explain: {
        en: 'Although a single ²³⁵U fission releases ~200 MeV versus 17.6 MeV for a single D–T fusion, D–T involves only 5 nucleons instead of 236. Thus D–T releases ~3.5 MeV per nucleon—over 4 times more energy per kilogram of fuel!',
        'zh-Hant': '雖然單次 ²³⁵U 裂變釋能（~200 MeV）大於單次 D–T 聚變（17.6 MeV），但 D–T 僅涉及 5 個核子而非 236 個；換算為每公斤燃料能量，聚變是裂變的 4 倍以上。',
        'zh-Hans': '虽然单次 ²³⁵U 裂变释能（~200 MeV）大于单次 D–T 聚变（17.6 MeV），但 D–T 仅涉及 5 个核子而非 236 个；换算为每千克燃料能量，聚变是裂变的 4 倍以上。',
      },
    },
    {
      answer: false,
      q: {
        en: 'In the fusion reaction ²H + ³H → ⁴He + ¹n + 17.6 MeV, the heavier ⁴He nucleus carries away 80% of the kinetic energy while the lighter neutron carries only 20%.',
        'zh-Hant': '在聚變反應 ²H + ³H → ⁴He + ¹n + 17.6 MeV 中，較重的 ⁴He 核帶走 80% 的動能，而較輕的中子只帶走 20% 的動能。',
        'zh-Hans': '在聚变反应 ²H + ³H → ⁴He + ¹n + 17.6 MeV 中，较重的 ⁴He 核带走 80% 的动能，而较轻的中子只带走 20% 的动能。',
      },
      verify: {
        en: 'Try: Inspect the D–T fusion product kinetic energy breakdown in the HUD (14.1 MeV neutron vs 3.5 MeV alpha particle).',
        'zh-Hant': '試試：查看 HUD 中氘－氚聚變產物的動能分配（中子佔 14.1 MeV，α 粒子佔 3.5 MeV）。',
        'zh-Hans': '试试：查看 HUD 中氘－氚聚变产物的动能分配（中子占 14.1 MeV，α 粒子占 3.5 MeV）。',
      },
      explain: {
        en: 'By conservation of momentum, the two products fly apart with equal and opposite momenta p. Since E_k = p²/(2m), kinetic energy splits inversely with mass: the 4× lighter neutron takes 4/5 (80%, 14.1 MeV) and the ⁴He nucleus takes 1/5 (20%, 3.5 MeV).',
        'zh-Hant': '由動量守恆，兩產物動量大小相等、方向相反；因 E_k = p²/(2m)，動能與質量成反比：質量僅為 α 粒子 1/4 的中子帶走 4/5（80%，14.1 MeV），⁴He 僅帶走 1/5（3.5 MeV）。',
        'zh-Hans': '由动量守恒，两产物动量大小相等、方向相反；因 E_k = p²/(2m)，动能与质量成反比：质量仅为 α 粒子 1/4 的中子带走 4/5（80%，14.1 MeV），⁴He 仅带走 1/5（3.5 MeV）。',
      },
    },
  ],

  stellarFusionChain: [
    {
      answer: true,
      q: {
        en: 'In the Sun’s core (~1.5 × 10⁷ K), main-sequence hydrogen burning proceeds primarily via the proton–proton (p–p) chain, whose net effect converts four protons into one helium-4 nucleus plus positrons, neutrinos, and γ rays.',
        'zh-Hant': '在太陽核心（約 1.5 × 10⁷ K）中，主序星的氫燃燒主要透過質子－質子鏈（p–p 鏈）進行，淨反應將四個質子聚變為一個氦-4 核，並放出正電子、微中子與 γ 射線。',
        'zh-Hans': '在太阳核心（约 1.5 × 10⁷ K）中，主序星的氢燃烧主要通过质子－质子链（p–p 链）进行，净反应将四个质子聚变为一个氦-4 核，并放出正电子、中微子与 γ 射线。',
      },
      verify: {
        en: 'Try: Step through the three stages of the p–p chain inside the cutaway solar core and check the net reaction equation in the HUD.',
        'zh-Hant': '試試：在太陽核心剖面中逐步追蹤 p–p 鏈的三個步驟，並核對 HUD 顯示的淨核反應方程。',
        'zh-Hans': '试试：在太阳核心剖面中逐步追踪 p–p 链的三个步骤，并核对 HUD 显示的净核反应方程。',
      },
      explain: {
        en: 'Step 1 fuses two protons into deuterium (¹H + ¹H → ²H + e⁺ + ν_e), Step 2 forms ³He (²H + ¹H → ³He + γ), and Step 3 fuses two ³He into ⁴He + 2 ¹H. Overall: 4 ¹H → ⁴He + 2e⁺ + 2ν_e + ~26.7 MeV.',
        'zh-Hant': '第一步兩質子聚成氘（¹H + ¹H → ²H + e⁺ + ν_e），第二步合成 ³He，第三步兩個 ³He 聚變為 ⁴He 並釋回兩個質子；總淨反應釋放約 26.7 MeV 能量。',
        'zh-Hans': '第一步两质子聚成氘（¹H + ¹H → ²H + e⁺ + ν_e），第二步合成 ³He，第三步两个 ³He 聚变为 ⁴He 并释放回两个质子；总净反应释放约 26.7 MeV 能量。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Inside massive evolved stars, exothermic nuclear fusion can continue indefinitely past iron-56 all the way up to uranium-238 to support the star against gravity.',
        'zh-Hant': '在大質量演化後期恆星的核心中，放熱核聚變可以越過鐵-56 繼續一路聚變至鈾-238，持續釋能抵抗引力坍縮。',
        'zh-Hans': '在大质量演化后期恒星的核心中，放热核聚变可以越过铁-56 继续一路聚变至铀-238，持续释能抵抗引力坍缩。',
      },
      verify: {
        en: 'Try: Inspect the massive-star onion-shell cutaway layers (H → He → C → O → Si → Fe core) and recall that BE/A peaks at iron-56.',
        'zh-Hant': '試試：觀察大質量恆星的洋蔥殼層剖面（H → He → C → O → Si → Fe 核），並結合鐵-56 位於 BE/A 曲線頂點的事實思考。',
        'zh-Hans': '试试：观察大质量恒星的洋葱壳层剖面（H → He → C → O → Si → Fe 核），并结合铁-56 位于 BE/A 曲线顶点的事实思考。',
      },
      explain: {
        en: 'Because ⁵⁶Fe sits at the binding-energy-per-nucleon peak, fusing iron into heavier elements is ENDOTHERMIC (absorbs energy rather than releasing it). Once an iron core grows too massive, fusion shuts off and gravitational collapse triggers a core-collapse supernova.',
        'zh-Hant': '由於 ⁵⁶Fe 位於每核子結合能最高峰，將鐵聚變成更重元素反而需要「吸收」能量（吸熱反應）；當鐵核積聚過重，核心失去輻射壓支撐便會發生引力坍縮並引發超新星爆發。',
        'zh-Hans': '由于 ⁵⁶Fe 位于比结合能最高峰，将铁聚变成更重元素反而需要“吸收”能量（吸热反应）；当铁核积聚过重，核心失去辐射压支撑便会发生引力坍缩并引发超新星爆发。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Because the Sun radiates huge power (L ≈ 3.84 × 10²⁶ W), its total mass steadily decreases by over 4 million tonnes every second according to Δm/Δt = L/c².',
        'zh-Hant': '太陽每秒向外輻射龐大功率（L ≈ 3.84 × 10²⁶ W），根據 Δm/Δt = L/c²，太陽的總質量每秒都在減少超過四百萬公噸。',
        'zh-Hans': '太阳每秒向外辐射庞大功率（L ≈ 3.84 × 10²⁶ W），根据 Δm/Δt = L/c²，太阳的总质量每秒都在减少超过四百万吨。',
      },
      verify: {
        en: 'Try: Adjust the stellar luminosity / mass slider in the simulator and check the calculated mass-loss rate Δm/Δt in the HUD.',
        'zh-Hant': '試試：調節模擬器中的恆星光度／質量參數，核對 HUD 中每秒轉化為能量的質量虧損率 Δm/Δt。',
        'zh-Hans': '试试：调节模拟器中的恒星光度／质量参数，核对 HUD 中每秒转化为能量的质量亏损率 Δm/Δt。',
      },
      explain: {
        en: 'Dividing L_☉ = 3.84 × 10²⁶ W by c² = 9.00 × 10¹⁶ m² s⁻² gives ~4.27 × 10⁹ kg s⁻¹ (4.27 million tonnes per second). Even at this staggering rate, the Sun loses less than 0.1% of its total mass (~2 × 10³⁰ kg) over its entire 10-billion-year main-sequence life!',
        'zh-Hant': '將 L_☉ = 3.84 × 10²⁶ W 除以 c² = 9.00 × 10¹⁶ m² s⁻²，得約 4.27 × 10⁹ kg s⁻¹（每秒約 427 萬噸）；但相較於太陽總質量（2 × 10³⁰ kg），一百億年間損失仍不到 0.1%。',
        'zh-Hans': '将 L_☉ = 3.84 × 10²⁶ W 除以 c² = 9.00 × 10¹⁶ m² s⁻²，得约 4.27 × 10⁹ kg s⁻¹（每秒约 427 万吨）；但相较于太阳总质量（2 × 10³⁰ kg），一百亿年间损失仍不到 0.1%。',
      },
    },
    {
      answer: false,
      q: {
        en: 'The Sun’s core temperature (~1.5 × 10⁷ K) is high enough for classical thermal protons to climb completely over the top of the proton–proton Coulomb barrier without quantum tunnelling.',
        'zh-Hant': '太陽核心的溫度（約 1.5 × 10⁷ K）已足以讓熱運動質子純靠經典動能直接翻越質子－質子庫侖勢壘的頂端，而無須量子穿隧效應。',
        'zh-Hans': '太阳核心的温度（约 1.5 × 10⁷ K）已足以让热运动质子仅靠经典动能直接翻越质子－质子库仑势垒的顶端，而无需量子隧穿效应。',
      },
      verify: {
        en: 'Try: Compare the average thermal kinetic energy (~1.5 keV at 1.5 × 10⁷ K) with the classical p–p Coulomb barrier (~1 MeV) shown in the stellar fusion readout.',
        'zh-Hant': '試試：比較太陽核心質子的平均熱動能（1.5 × 10⁷ K 下約 1.5 keV）與經典庫侖勢壘高度（約 1 MeV）的懸殊差距。',
        'zh-Hans': '试试：对比太阳核心质子的平均热动能（1.5 × 10⁷ K 下约 1.5 keV）与经典库仑势垒高度（约 1 MeV）的悬殊差距。',
      },
      explain: {
        en: 'At 1.5 × 10⁷ K, average proton kinetic energy is only ~2 keV—hundreds of times lower than the ~1 MeV Coulomb barrier! Without quantum tunnelling through the barrier, the Sun could not shine at its current core temperature.',
        'zh-Hant': '在 1.5 × 10⁷ K 下，質子的平均動能僅約 2 keV，比約 1 MeV 的庫侖勢壘低數百倍；若沒有量子穿隧效應穿透勢壘，太陽核心根本無法點燃核聚變。',
        'zh-Hans': '在 1.5 × 10⁷ K 下，质子的平均动能仅约 2 keV，比约 1 MeV 的库仑势垒低数百倍；若没有量子隧穿效应穿过势垒，太阳核心根本无法点燃核聚变。',
      },
    },
  ],

  nuclearReactionQValue: [
    {
      answer: true,
      q: {
        en: 'In any nuclear reaction, a positive Q-value (Q = (m_initial − m_final)c² > 0) means rest mass has decreased and been converted into additional kinetic energy of the products (exothermic).',
        'zh-Hant': '在任何核反應中，若反應的 Q 值為正（Q = (m_反應物 − m_產物)c² > 0），代表總靜止質量減少並轉化為產物的額外動能（放熱／釋能反應）。',
        'zh-Hans': '在任何核反应中，若反应的 Q 值为正（Q = (m_反应物 − m_产物)c² > 0），表示总静止质量减少并转化为产物的额外动能（放热／释能反应）。',
      },
      verify: {
        en: 'Try: Select an exothermic preset (such as ²²⁶Ra α decay or D–T fusion) and verify that Δm = m_i − m_f > 0 and final kinetic energy exceeds initial kinetic energy by Q.',
        'zh-Hant': '試試：選擇一個放熱核反應預設（如 ²²⁶Ra 的 α 衰變或 D–T 聚變），核對 Δm = m_初 − m_終 > 0 且產物總動能比反應物高出 Q。',
        'zh-Hans': '试试：选择一个放热核反应预设（如 ²²⁶Ra 的 α 衰变或 D–T 聚变），核对 Δm = m_初 − m_终 > 0 且产物总动能比反应物高出 Q。',
      },
      explain: {
        en: 'By mass–energy conservation, m_i c² + K_i = m_f c² + K_f, so K_f − K_i = (m_i − m_f)c² = Q. Positive Q means rest mass turns into kinetic (or photon) energy.',
        'zh-Hant': '由質能守恆 m_初 c² + K_初 = m_終 c² + K_終，可得 K_終 − K_初 = (m_初 − m_終)c² = Q；Q > 0 表示靜止質量轉化為產物動能（或光子能量）。',
        'zh-Hans': '由质能守恒 m_初 c² + K_初 = m_终 c² + K_终，可得 K_终 − K_初 = (m_初 − m_终)c² = Q；Q > 0 表示静止质量转化为产物动能（或光子能量）。',
      },
    },
    {
      answer: false,
      q: {
        en: 'An endothermic nuclear reaction (Q < 0, such as ¹⁴N + ⁴He → ¹⁷O + ¹H) can proceed even if the projectile hits the stationary target with kinetic energy equal to exactly |Q|.',
        'zh-Hant': '對於吸熱核反應（Q < 0，例如 ¹⁴N + ⁴He → ¹⁷O + ¹H），只要入射粒子的初動能剛好等於 |Q|，就足以撞擊靜止靶核並引發該反應。',
        'zh-Hans': '对于吸热核反应（Q < 0，例如 ¹⁴N + ⁴He → ¹⁷O + ¹H），只要入射粒子的初动能恰好等于 |Q|，就足以轰击静止靶核并引发该反应。',
      },
      verify: {
        en: 'Try: Select Rutherford’s endothermic ¹⁴N(α, p)¹⁷O reaction, set incident α kinetic energy just equal to |Q| (~1.20 MeV), and observe that the threshold energy must be higher due to momentum conservation.',
        'zh-Hant': '試試：選擇盧瑟福吸熱反應 ¹⁴N(α, p)¹⁷O，把入射 α 動能設為剛好等於 |Q|（約 1.20 MeV），觀察因動量守恆所需的真實閾值動能必然大於 |Q|。',
        'zh-Hans': '试试：选择卢瑟福吸热反应 ¹⁴N(α, p)¹⁷O，将入射 α 动能设为恰好等于 |Q|（约 1.20 MeV），观察因动量守恒所需的真实阈值动能必然大于 |Q|。',
      },
      explain: {
        en: 'Because linear momentum must be conserved, the products cannot be created at rest when the projectile arrives with non-zero momentum! Part of the incident kinetic energy must stay as centre-of-mass motion, so K_threshold = |Q|(1 + m_projectile/m_target) > |Q|.',
        'zh-Hant': '由於總動量必須守恆，入射粒子帶來非零動量後，產物絕不能完全靜止；部分動能必須保留為質心動能，故真實閾值動能 K_th = |Q|(1 + m_入射/m_靶) 必定大於 |Q|。',
        'zh-Hans': '由于总动量必须守恒，入射粒子带来非零动量后，产物绝不能完全静止；部分动能必须保留为质心动能，故真实阈值动能 K_th = |Q|(1 + m_入射/m_靶) 必然大于 |Q|。',
      },
    },
    {
      answer: true,
      q: {
        en: 'When a stationary heavy nucleus undergoes α decay, linear momentum conservation forces the light α particle and heavy daughter nucleus to recoil in opposite directions, with the α particle taking almost all (~98%) of the kinetic energy.',
        'zh-Hant': '靜止重核發生 α 衰變時，動量守恆使輕的 α 粒子與重的子核向相反方向反衝，且 α 粒子帶走絕大部分（約 98%）的釋放動能。',
        'zh-Hans': '静止重核发生 α 衰变时，动量守恒使轻的 α 粒子与重的子核向相反方向反冲，且 α 粒子带走绝大部分（约 98%）的释放动能。',
      },
      verify: {
        en: 'Try: Run the α-decay recoil simulation, compare the opposing momentum vectors (equal magnitude) and the kinetic energy split E_α / E_daughter = m_daughter / m_α.',
        'zh-Hant': '試試：播放 α 衰變反衝模擬，比較兩者大小相等、方向相反的動量矢量，以及動能分配比例 E_α / E_子 = m_子 / m_α。',
        'zh-Hans': '试试：播放 α 衰变反冲模拟，对比两者大小相等、方向相反的动量矢量，以及动能分配比例 E_α / E_子 = m_子 / m_α。',
      },
      explain: {
        en: 'Starting from p_total = 0 gives p_α = −p_daughter. Since E_k = p²/(2m), E_α / Q = m_daughter / (m_daughter + m_α) ≈ (A − 4)/A, which is ~222/226 ≈ 98.2% for ²²⁶Ra!',
        'zh-Hant': '初總動量為零，故 p_α = −p_子；由 E_k = p²/(2m) 得 E_α / Q = m_子 / (m_子 + m_α) ≈ (A − 4)/A，以 ²²⁶Ra 為例高達 222/226 ≈ 98.2%。',
        'zh-Hans': '初总动量为零，故 p_α = −p_子；由 E_k = p²/(2m) 得 E_α / Q = m_子 / (m_子 + m_α) ≈ (A − 4)/A，以 ²²⁶Ra 为例高达 222/226 ≈ 98.2%。',
      },
    },
    {
      answer: false,
      q: {
        en: 'In a nuclear reaction, nucleon number A and electric charge Z are conserved, so the total rest mass of the nuclei must also remain strictly conserved.',
        'zh-Hant': '在核反應中，由於總核子數 A 與總電荷數 Z 均守恆，反應前後所有原子核的總靜止質量也必定嚴格守恆不變。',
        'zh-Hans': '在核反应中，由于总核子数 A 与总电荷数 Z 均守恒，反应前后所有原子核的总静止质量也必定严格守恒不变。',
      },
      verify: {
        en: 'Try: Check any balanced reaction in the Q-value simulator—both A and Z balance exactly on left and right, yet the mass readout clearly reveals a non-zero mass difference Δm.',
        'zh-Hant': '試試：檢視 Q 值模擬器中的任一核反應，左右兩邊的 A 與 Z 完全平衡，但質量讀數卻明確顯示非零的質量差 Δm。',
        'zh-Hans': '试试：查看 Q 值模拟器中的任一核反应，左右两边的 A 与 Z 完全配平，但质量读数却明确显示非零的质量差 Δm。',
      },
      explain: {
        en: 'Nucleon count A is conserved, NOT rest mass! Because different nuclei have different binding energies per nucleon, rearranging nucleons alters nuclear binding energy and therefore changes total rest mass by Δm = Q/c².',
        'zh-Hant': '核子總數 A 守恆並不等於靜止質量守恆！由於不同原子核的比結合能不同，核子重新組合會改變結合能，從而產生靜止質量變化 Δm = Q/c²（真正守恆的是總質能）。',
        'zh-Hans': '核子总数 A 守恒并不等于静止质量守恒！由于不同原子核的比结合能不同，核子重新组合会改变结合能，从而引起静止质量变化 Δm = Q/c²（真正守恒的是总质能）。',
      },
    },
  ],

  // ─── Group 4: Applications, Medical Physics & Radiation Safety (6) ───

  radiometricDating: [
    {
      answer: true,
      q: {
        en: 'Radiocarbon (¹⁴C) dating works because a living organism continuously exchanges carbon with the atmosphere (keeping its ¹⁴C/¹²C ratio nearly constant), and once it dies the remaining ¹⁴C decays exponentially with t₁/₂ ≈ 5730 years.',
        'zh-Hant': '碳-14 定年法得以成立，是因為生物活著時持續與大氣交換碳元素（使體內 ¹⁴C/¹²C 比例大致恆定），死亡後不再攝入新碳，體內 ¹⁴C 便以約 5730 年的半衰期呈指數衰減。',
        'zh-Hans': '碳-14 定年法之所以成立，是因为生物活着时持续与大气交换碳元素（使体内 ¹⁴C/¹²C 比例大致恒定），死亡后不再摄入新碳，体内 ¹⁴C 便以约 5730 年的半衰期呈指数衰减。',
      },
      verify: {
        en: 'Try: Select ancient organic specimens of different ages in the ¹⁴C dating bench and watch the specific activity decay curve in the Lab Graph (G).',
        'zh-Hant': '試試：在碳-14 定年台選取不同年代的古代有機樣本，並在實驗圖表（G）觀察比活度的指數衰減曲線。',
        'zh-Hans': '试试：在碳-14 定年台选取不同年代的古代有机样本，并在实验图表（G）中观察比活度的指数衰减曲线。',
      },
      explain: {
        en: 'Cosmic rays constantly produce ¹⁴C from atmospheric ¹⁴N, maintaining a near-steady living specific activity (~15.3 min⁻¹ g⁻¹ or ~0.25 Bq g⁻¹). Measuring the reduced activity of dead organic matter yields its age t = (t₁/₂ / ln 2) ln(A₀/A).',
        'zh-Hant': '宇宙射線在大氣中不斷由 ¹⁴N 生成 ¹⁴C，使活體碳維持近似恆定的比活度（約 15.3 min⁻¹ g⁻¹）；量度古代遺骸剩餘比活度即可由 t = (t₁/₂ / ln 2) ln(A₀/A) 推算年代。',
        'zh-Hans': '宇宙射线在大气中不断由 ¹⁴N 生成 ¹⁴C，使活体碳维持近似恒定的比活度（约 15.3 min⁻¹ g⁻¹）；测量古代遗骸剩余比活度即可由 t = (t₁/₂ / ln 2) ln(A₀/A) 推算年代。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Radiocarbon (¹⁴C) dating is ideal for measuring the age of 65-million-year-old dinosaur fossils and 3-billion-year-old igneous rocks.',
        'zh-Hant': '碳-14 定年法非常適合用來測定六千五百萬年前的恐龍化石與三十億年前的火成岩年齡。',
        'zh-Hans': '碳-14 定年法非常适合用来测定六千五百万年前的恐龙化石与三十亿年前的火成岩年龄。',
      },
      verify: {
        en: 'Try: Push sample age beyond 50,000 years in ¹⁴C mode and note that the ¹⁴C signal vanishes into background noise; then switch to U–Pb rock dating (t₁/₂ = 4.5 × 10⁹ years) for billion-year rocks.',
        'zh-Hant': '試試：在碳-14 模式中把樣本年齡推過 5 萬年，留意訊號已淹沒於本底噪聲；改切至鈾－鉛（U–Pb）岩石定年模式方可測算十億年尺度的岩石。',
        'zh-Hans': '试试：在碳-14 模式中将样本年龄推过 5 万年，留意信号已淹没于本底噪声；改切至铀－铅（U–Pb）岩石定年模式才能测算十亿年尺度的岩石。',
      },
      explain: {
        en: 'After ~8–10 half-lives (~50,000 years), less than 0.2% of the original ¹⁴C remains—indistinguishable from background radiation! Moreover, rocks are inorganic. Billion-year geological dating requires long-lived isotopes like ²³⁸U → ²⁰⁶Pb (t₁/₂ = 4.5 Gyr).',
        'zh-Hant': '經過約 8–10 個半衰期（約 5 萬年）後，剩餘 ¹⁴C 不足千分之二，已無法從本底輻射中分辨；此外岩石不含生物有機碳，測算億年地質年代須用 ²³⁸U → ²⁰⁶Pb 等長半衰期核素。',
        'zh-Hans': '经过约 8–10 个半衰期（约 5 万年）后，剩余 ¹⁴C 不足千分之二，已无法从本底辐射中分辨；此外岩石不含生物有机碳，测算亿年地质年代需用 ²³⁸U → ²⁰⁶Pb 等长半衰期核素。',
      },
    },
    {
      answer: true,
      q: {
        en: 'In uranium–lead (²³⁸U → ²⁰⁶Pb) rock dating, if a rock originally had zero ²⁰⁶Pb and today contains equal numbers of ²⁰⁶Pb and ²³⁸U atoms (1:1 ratio), the rock is exactly one half-life (~4.5 billion years) old.',
        'zh-Hant': '在鈾－鉛（²³⁸U → ²⁰⁶Pb）岩石定年中，若岩石形成初期不含 ²⁰⁶Pb，而今日測得 ²⁰⁶Pb 與 ²³⁸U 原子數相等（1:1），則該岩石的年齡正好為一個半衰期（約 45 億年）。',
        'zh-Hans': '在铀－铅（²³⁸U → ²⁰⁶Pb）岩石定年中，若岩石形成初期不含 ²⁰⁶Pb，而今日测得 ²⁰⁶Pb 与 ²³⁸U 原子数相等（1:1），则该岩石的年龄正好为一个半衰期（约 45 亿年）。',
      },
      verify: {
        en: 'Try: Switch to Uranium–Lead rock dating, adjust rock age to 4.50 Gyr, and observe the Pb:U ratio reach 1.00 (50% parent, 50% daughter).',
        'zh-Hant': '試試：切換至鈾－鉛岩石定年模式，把岩石年齡調至 4.50 Gyr，觀察 Pb:U 比例正好達到 1.00（母核與子核各佔 50%）。',
        'zh-Hans': '试试：切换至铀－铅岩石定年模式，将岩石年龄调至 4.50 Gyr，观察 Pb:U 比例正好达到 1.00（母核与子核各占 50%）。',
      },
      explain: {
        en: 'Every decayed ²³⁸U nucleus becomes one stable ²⁰⁶Pb nucleus, so original N₀ = N_U + N_Pb. When N_Pb = N_U, N_U / N₀ = ½, which corresponds to exactly one half-life (4.5 × 10⁹ years).',
        'zh-Hant': '每個衰變的 ²³⁸U 最終都變成一個穩定的 ²⁰⁶Pb，故初始母核數 N₀ = N_U + N_Pb。當 N_Pb = N_U 時，剩餘比例 N_U / N₀ = 1/2，對應正好一個半衰期（45 億年）。',
        'zh-Hans': '每个衰变的 ²³⁸U 最终都变成一个稳定的 ²⁰⁶Pb，故初始母核数 N₀ = N_U + N_Pb。当 N_Pb = N_U 时，剩余比例 N_U / N₀ = 1/2，对应正好一个半衰期（45 亿年）。',
      },
    },
    {
      answer: false,
      q: {
        en: 'When dating an old wooden artefact with ¹⁴C, only the raw total count rate of the artefact is needed—its mass does not matter.',
        'zh-Hant': '使用碳-14 測定古木文物年代時，只需量度整塊文物的總計數率即可，樣本的碳質量完全無關緊要。',
        'zh-Hans': '使用碳-14 测定古木文物年代时，只需测量整块文物的总计数率即可，样本的碳质量完全无关紧要。',
      },
      verify: {
        en: 'Try: Vary the carbon sample mass in the ¹⁴C dating simulator and notice that total count rate scales with mass, so you must divide by mass to compare specific activity (counts min⁻¹ g⁻¹).',
        'zh-Hant': '試試：在碳-14 模擬器中改變樣本質量，觀察總計數率隨質量成正比變化，必須除以質量換算成「比活度」方可正確定年。',
        'zh-Hans': '试试：在碳-14 模拟器中改变样本质量，观察总计数率随质量成正比变化，必须除以质量换算成“比活度”才能正确定年。',
      },
      explain: {
        en: 'Activity A = λN is proportional to sample mass. A 2 g ancient sample can have the same total count rate as a 1 g younger sample, so you MUST compare specific activity (activity per gram of carbon) against living carbon.',
        'zh-Hant': '活度 A = λN 與樣本質量成正比。2 g 較古老樣本的總計數率可能與 1 g 較年輕樣本相同，因此必須比較每克碳的「比活度」（Bq g⁻¹ 或 min⁻¹ g⁻¹）。',
        'zh-Hans': '活度 A = λN 与样本质量成正比。2 g 较古老样本的总计数率可能与 1 g 较年轻样本相同，因此必须比较每克碳的“比活度”（Bq g⁻¹ 或 min⁻¹ g⁻¹）。',
      },
    },
  ],

  industrialIsotopes: [
    {
      answer: true,
      q: {
        en: 'In an automated paper or thin-aluminium thickness gauge, a β source (such as ⁹⁰Sr) is preferred over α or γ sources because α is completely stopped by the sheet while γ passes straight through almost unaffected.',
        'zh-Hant': '在紙張或薄鋁箔自動測厚儀中，優先選用 β 放射源（如 ⁹⁰Sr）而非 α 或 γ 源，因為 α 會被完全擋住，而 γ 則幾乎毫無衰減地直接穿透。',
        'zh-Hans': '在纸张或薄铝箔自动测厚仪中，优先选用 β 放射源（如 ⁹⁰Sr）而非 α 或 γ 源，因为 α 会被完全挡住，而 γ 则几乎毫无衰减地直接穿透。',
      },
      verify: {
        en: 'Try: In the Thickness Gauge mode, vary sheet thickness and switch between α, β, and γ sources—only β shows a sensitive, smooth change in detector count rate that guides the roller feedback.',
        'zh-Hant': '試試：在滾筒測厚儀模式改變薄片厚度並切換 α、β、γ 源，觀察只有 β 源能對厚度變化產生靈敏的計數率回饋。',
        'zh-Hans': '试试：在滚筒测厚仪模式改变薄片厚度并切换 α、β、γ 源，观察只有 β 源能对厚度变化产生灵敏的计数率反馈。',
      },
      explain: {
        en: 'A thickness gauge needs partial absorption that changes sharply with small thickness variations. β rays match thin paper/foil perfectly (while γ rays are used for thick steel plates). A fairly long half-life (e.g. 28.8 y for ⁹⁰Sr) also avoids frequent recalibration.',
        'zh-Hant': '測厚儀要求射線被部分吸收且對微小的厚度變化高度敏感：薄紙與薄鋁片最適合用 β 射線（厚鋼板才改用 γ 射線）；同時選用較長半衰期（⁹⁰Sr 約 29 年）可避免頻繁校準。',
        'zh-Hans': '测厚仪要求射线被部分吸收且对微小的厚度变化高度敏感：薄纸与薄铝箔最适合用 β 射线（厚钢板才改用 γ 射线）；同时选用较长半衰期（⁹⁰Sr 约 29 年）可避免频繁校准。',
      },
    },
    {
      answer: false,
      q: {
        en: 'An ionization smoke detector uses an ²⁴¹Am α emitter because smoke particles increase the ionization current between the chamber electrodes, triggering the alarm.',
        'zh-Hant': '離子煙霧探測器採用 ²⁴¹Am 作為 α 源，當煙霧進入探測室時會使電極間的電離電流「增大」，從而觸發警報。',
        'zh-Hans': '离子烟雾探测器采用 ²⁴¹Am 作为 α 源，当烟雾进入探测室时会使电极间的电离电流“增大”，从而触发警报。',
      },
      verify: {
        en: 'Try: Switch to the Smoke Detector mode, inject smoke into the ionization chamber, and watch the micro-current drop—triggering the alarm when current falls below threshold.',
        'zh-Hant': '試試：切換至煙霧探測器模式並向電離室引入煙霧，觀察電離電流如何「下降」並低於閾值時響起警報。',
        'zh-Hans': '试试：切换至烟雾探测器模式并向电离室引入烟雾，观察电离电流如何“下降”并在低于阈值时触发警报。',
      },
      explain: {
        en: 'In clean air, strongly ionizing α particles from ²⁴¹Am maintain a steady ionization current. Smoke particles absorb α particles and attach to ions, slowing them down and causing the current to DROP—which sets off the alarm!',
        'zh-Hant': '潔淨空氣中，²⁴¹Am 的強電離 α 粒子維持穩定微電流；煙霧顆粒會吸收 α 粒子並吸附離子使其移動變慢，導致電離電流「驟降」從而觸發警報。',
        'zh-Hans': '洁净空气中，²⁴¹Am 的强电离 α 粒子维持稳定微电流；烟雾颗粒会吸收 α 粒子并吸附离子使其迁移变慢，导致电离电流“骤降”从而触发警报。',
      },
    },
    {
      answer: true,
      q: {
        en: 'To locate a leak in an underground water pipe, engineers inject a short-half-life γ-emitting tracer (such as ²⁴Na, t₁/₂ ≈ 15 h) so the radiation penetrates the soil to a surface detector without lingering as long-term contamination.',
        'zh-Hant': '追查地下水管滲漏時，工程師會注入短半衰期的 γ 放射示蹤劑（如 ²⁴Na，t₁/₂ ≈ 15 h），既能穿透泥土被地表探頭測得，又會在幾天內衰盡而不造成長期污染。',
        'zh-Hans': '追查地下管道渗漏时，工程师会注入短半衰期的 γ 放射示踪剂（如 ²⁴Na，t₁/₂ ≈ 15 h），既能穿透泥土被地表探头测得，又会在几天内衰尽而不造成长期污染。',
      },
      verify: {
        en: 'Try: Switch to the Underground Pipe Leak mode, drag the surface GM probe along the ground, and pinpoint the sharp γ count-rate spike directly above the leak.',
        'zh-Hant': '試試：切換至地下喉管查漏模式，沿地表拖曳探測器，在滲漏處正上方定位急升的 γ 計數率峰值。',
        'zh-Hans': '试试：切换至地下管道查漏模式，沿地表拖动探测器，在渗漏点正上方定位陡升的 γ 计数率峰值。',
      },
      explain: {
        en: 'Soil completely blocks α and β radiation, so γ emission is mandatory to reach the ground surface. Meanwhile, a short half-life (~hours) ensures the water supply quickly returns to safe background levels after inspection.',
        'zh-Hant': '泥土會完全阻擋 α 與 β 射線，故必須選用穿透力強的 γ 射線才能抵達地面；而數小時的短半衰期能確保檢測完成後放射性迅速消失，保障水源安全。',
        'zh-Hans': '泥土会完全阻挡 α 与 β 射线，故必须选用穿透力强的 γ 射线才能到达地面；而几小时的短半衰期可确保检测完成后放射性迅速消失，保障水源安全。',
      },
    },
    {
      answer: false,
      q: {
        en: 'If the sheet passing through a β thickness gauge suddenly becomes thicker than the target value, the detector count rate increases and the rollers are commanded to open wider.',
        'zh-Hant': '若通過 β 測厚儀的薄片突然比目標厚度更厚，探測器計數率會上升，系統隨即指令滾筒間距放大。',
        'zh-Hans': '若通过 β 测厚仪的薄片突然比目标厚度更厚，探测器计数率会上升，系统随即指令滚筒间距放大。',
      },
      verify: {
        en: 'Try: In the Thickness Gauge mode, increase the sheet thickness above setpoint and watch the detector count rate drop while the feedback controller squeezes the rollers closer together.',
        'zh-Hant': '試試：在測厚儀模式中把薄片厚度調厚於設定值，觀察計數率下降，自動反饋系統隨即收緊滾筒間隙以壓薄片材。',
        'zh-Hans': '试试：在测厚仪模式中将薄片厚度调厚于设定值，观察计数率下降，自动反馈系统随即收紧滚筒间隙以压薄片材。',
      },
      explain: {
        en: 'Thicker material absorbs MORE β particles, causing the transmitted count rate to DROP. The negative-feedback controller detects the drop and presses the rollers closer together to restore the target thickness.',
        'zh-Hant': '材料變厚會吸收更多 β 粒子，使穿透的計數率「下降」；負反饋控制器偵測到讀數偏低後，便會把滾筒壓緊一點，使薄片回復目標厚度。',
        'zh-Hans': '材料变厚会吸收更多 β 粒子，使穿透的计数率“下降”；负反馈控制器检测到读数偏低后，便会将滚筒压紧一些，使薄片恢复目标厚度。',
      },
    },
  ],

  xrayRadiography: [
    {
      answer: true,
      q: {
        en: 'Increasing the X-ray tube accelerating voltage (kV) shortens the minimum cut-off wavelength λ_min = hc/(eV) and makes the X-ray beam more penetrating ("harder").',
        'zh-Hant': '提高 X 射線管的加速電壓（kV），會縮短最短截止波長 λ_min = hc/(eV)，使 X 射線束的穿透能力增強（更「硬」）。',
        'zh-Hans': '提高 X 射线管的加速电压（kV），会缩短最短截止波长 λ_min = hc/(eV)，使 X 射线束的穿透本领增强（更“硬”）。',
      },
      verify: {
        en: 'Try: Raise the tube voltage slider (kV) while watching the continuous bremsstrahlung spectrum in the Lab Graph (G) shift toward higher photon energy / shorter λ_min.',
        'zh-Hant': '試試：調高管電壓滑桿（kV），在實驗圖表（G）觀察連續韌致輻射譜的最高光子能量右移（最短波長 λ_min 變短）。',
        'zh-Hans': '试试：调高管电压滑块（kV），在实验图表（G）中观察连续韧致辐射谱的最高光子能量右移（最短波长 λ_min 变短）。',
      },
      explain: {
        en: 'Each electron arrives at the tungsten anode with maximum kinetic energy eV. If all of that energy converts into a single bremsstrahlung photon, E_max = hc/λ_min = eV, so higher voltage raises E_max, lowers λ_min, and increases beam penetration.',
        'zh-Hant': '電子抵達鎢陽極時的最大動能為 eV；若動能全部轉化為單一韌致輻射光子，則 E_max = hc/λ_min = eV。管電壓越高，最高光子能量越大、λ_min 越短、穿透力越強。',
        'zh-Hans': '电子到达钨阳极时的最大动能为 eV；若动能全部转化为单一韧致辐射光子，则 E_max = hc/λ_min = eV。管电压越高，最高光子能量越大、λ_min 越短、穿透力越强。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Increasing the filament heater current (mA) at a fixed tube voltage shifts the minimum wavelength λ_min to a much shorter value.',
        'zh-Hant': '在保持管電壓不變的情況下，增大燈絲電流（mA）會使 X 射線的最短截止波長 λ_min 大幅縮短。',
        'zh-Hans': '在保持管电压不变的情况下，增大灯丝电流（mA）会使 X 射线的最短截止波长 λ_min 大幅缩短。',
      },
      verify: {
        en: 'Try: Keep kV fixed and increase the tube current (mA) slider—observe the spectrum height (intensity) grow uniformly while the cut-off wavelength λ_min stays pinned in place.',
        'zh-Hant': '試試：固定管電壓 kV，調高燈絲電流 mA，觀察能譜高度（強度）整體上升，而截止波長 λ_min 位置絲毫不動。',
        'zh-Hans': '试试：固定管电压 kV，调高灯丝电流 mA，观察能谱高度（强度）整体升高，而截止波长 λ_min 位置丝毫不变。',
      },
      explain: {
        en: 'Filament current controls thermionic emission—the NUMBER of electrons hitting the target per second—so it scales X-ray intensity proportionally without changing the maximum kinetic energy eV of each electron or λ_min.',
        'zh-Hant': '燈絲電流控制熱電子發射量（每秒撞擊陽極的電子數量），只會按比例增大 X 射線強度，並不改變單個電子的最大動能 eV，因此 λ_min 維持不變。',
        'zh-Hans': '灯丝电流控制热电子发射量（每秒撞击阳极的电子数量），只会按比例增大 X 射线强度，并不改变单个电子的最大动能 eV，因此 λ_min 保持不变。',
      },
    },
    {
      answer: true,
      q: {
        en: 'In a medical X-ray radiograph, bones and barium-meal contrast media appear bright (white) because their high-atomic-number elements (Ca, Ba) absorb X-rays far more strongly than low-Z soft tissue.',
        'zh-Hant': '在醫學 X 射線片上，骨骼與鋇餐造影劑呈現亮白色，是因為其中含有的高原子序數元素（鈣、鋇）對 X 射線的吸收遠強於低原子序數的軟組織。',
        'zh-Hans': '在医学 X 射线片上，骨骼与钡餐造影剂呈现亮白色，是因为其中含有的高原子序数元素（钙、钡）对 X 射线的吸收远强于低原子序数的软组织。',
      },
      verify: {
        en: 'Try: Toggle bone / soft-tissue / barium-meal contrast specimens in the radiography view and compare their attenuation coefficients and bright shadow contrast on the detector.',
        'zh-Hant': '試試：在造影視圖中切換骨骼、軟組織與鋇餐對比，觀察高 Z 物質在探測屏上投下更明亮清晰的高對比影像。',
        'zh-Hans': '试试：在造影视图中切换骨骼、软组织与钡餐对比，观察高 Z 物质在探测屏上投下更明亮清晰的高对比影像。',
      },
      explain: {
        en: 'Photoelectric X-ray absorption scales roughly as Z³ (and density ρ). Calcium (Z = 20) in bone and barium (Z = 56) in a barium meal attenuate X-rays strongly, casting sharp bright shadows on radiographic film/detectors.',
        'zh-Hant': '光電吸收截面對原子序數約成 Z³ 正比（且隨密度增大）。骨骼中的鈣（Z = 20）與造影劑中的鋇（Z = 56）大幅吸收 X 射線，使該區域曝光少而在醫用底片上呈亮白色。',
        'zh-Hans': '光电吸收截面对原子序数约成 Z³ 正比（且随密度增大）。骨骼中的钙（Z = 20）与造影剂中的钡（Z = 56）强烈吸收 X 射线，使该区域曝光少而在医用底片上呈亮白色。',
      },
    },
    {
      answer: false,
      q: {
        en: 'The sharp characteristic X-ray peaks superimposed on the continuous spectrum shift continuously in wavelength whenever the tube voltage is varied slightly above threshold.',
        'zh-Hant': '疊加在連續譜上的尖銳特徵 X 射線峰，其波長會隨著管電壓在閾值以上輕微調節而連續移動。',
        'zh-Hans': '叠加在连续谱上的尖锐特征 X 射线峰，其波长会随着管电压在阈值以上轻微调节而连续移动。',
      },
      verify: {
        en: 'Try: Vary the tube voltage above the K-shell excitation threshold and watch the sharp K_α / K_β peaks stay fixed at the exact same photon energies while only the continuous cut-off moves.',
        'zh-Hant': '試試：在 K 層激發閾值以上微調管電壓，觀察 K_α、K_β 尖峰始終停留在固定能量處，只有連續譜截止點移動。',
        'zh-Hans': '试试：在 K 层激发阈值以上微调管电压，观察 K_α、K_β 尖峰始终停留在固定能量处，只有连续谱截止点移动。',
      },
      explain: {
        en: 'Characteristic X-rays come from discrete inner-shell electron transitions (e.g. L → K) unique to the anode target material (e.g. tungsten vs molybdenum). Once voltage exceeds threshold, their energies depend ONLY on the target element, not on tube voltage.',
        'zh-Hant': '特徵 X 射線源自靶材原子內層電子能級之間的躍遷（如 L → K），其波長只取決於陽極金屬種類（如鎢或鉬）；只要電壓高於激發閾值，特徵峰位置就固定不變。',
        'zh-Hans': '特征 X 射线源自靶材原子内层电子能级之间的跃迁（如 L → K），其波长只取决于阳极金属种类（如钨或钼）；只要电压高于激发阈值，特征峰位置便固定不变。',
      },
    },
  ],

  medicalTracerGammaCamera: [
    {
      answer: true,
      q: {
        en: 'Technetium-99m (⁹⁹ᵐTc) is the most widely used medical diagnostic tracer because it emits pure moderate-energy γ rays (~140 keV) with a convenient 6-hour physical half-life and no α or β particles.',
        'zh-Hant': '鍀-99m（⁹⁹ᵐTc）是最廣泛使用的醫學診斷示蹤劑，因為它放出能量適中（約 140 keV）的純 γ 射線、物理半衰期約 6 小時恰到好處，且不伴隨 α 或 β 粒子。',
        'zh-Hans': '锝-99m（⁹⁹ᵐTc）是最广泛使用的医学诊断示踪剂，因为它放出能量适中（约 140 keV）的纯 γ 射线、物理半衰期约 6 小时恰到好处，且不伴随 α 或 β 粒子。',
      },
      verify: {
        en: 'Try: Select ⁹⁹ᵐTc versus ¹³¹I in the Gamma Camera simulator and inspect radiation type, energy, half-life, and patient dose impact.',
        'zh-Hant': '試試：在 γ 相機模擬器中切換 ⁹⁹ᵐTc 與 ¹³¹I，對比兩者的射線種類、半衰期與對病人組織的劑量影響。',
        'zh-Hans': '试试：在 γ 相机模拟器中切换 ⁹⁹ᵐTc 与 ¹³¹I，对比两者的射线种类、半衰期与对病人组织的剂量影响。',
      },
      explain: {
        en: '140 keV γ rays escape the body easily to be imaged by the gamma camera while minimizing tissue damage; absence of α/β prevents unnecessary local ionizing dose; and t₁/₂ = 6 h is long enough for scanning yet short enough to decay away rapidly.',
        'zh-Hant': '140 keV 的 γ 射線容易穿透人體到達體外 γ 相機成像；不含強電離的 α／β 粒子大幅減輕組織損傷；6 小時半衰期既夠完成掃描，又能於一兩天內迅速衰減。',
        'zh-Hans': '140 keV 的 γ 射线容易穿透人体到达体外 γ 相机成像；不含强电离的 α／β 粒子大幅减轻组织损伤；6 小时半衰期既够完成扫描，又能在两三天内迅速衰减。',
      },
    },
    {
      answer: false,
      q: {
        en: 'The effective half-life t_eff of a medical tracer inside a patient is always longer than both its physical half-life t_p and its biological half-life t_b.',
        'zh-Hant': '醫學示蹤劑在病人體內的「有效半衰期」t_eff 必定大於其物理半衰期 t_p 與生物半衰期 t_b 兩者。',
        'zh-Hans': '医学示踪剂在病人体内的“有效半衰期”t_eff 必定大于其物理半衰期 t_p 与生物半衰期 t_b 两者。',
      },
      verify: {
        en: 'Try: Vary the physical half-life t_p and biological half-life t_b sliders and inspect the three curves (physical, biological, effective) in the Lab Graph (G).',
        'zh-Hant': '試試：調節物理半衰期 t_p 與生物半衰期 t_b 滑桿，在實驗圖表（G）觀察三條曲線中有效衰減曲線始終下降得最快。',
        'zh-Hans': '试试：调节物理半衰期 t_p 与生物半衰期 t_b 滑块，在实验图表（G）中观察三条曲线中有效衰减曲线始终下降得最快。',
      },
      explain: {
        en: 'Because radioactive decay AND biological excretion remove the tracer simultaneously, their decay constants add: λ_eff = λ_p + λ_b, so 1/t_eff = 1/t_p + 1/t_b. Therefore t_eff is ALWAYS SHORTER than the smaller of t_p and t_b!',
        'zh-Hant': '體內放射性核素同時透過物理衰變與生物代謝排泄兩種途徑清除，清除率相加：λ_eff = λ_p + λ_b，即 1/t_eff = 1/t_p + 1/t_b，故 t_eff 永遠「短於」t_p 與 t_b 中較小的一個。',
        'zh-Hans': '体内放射性核素同时通过物理衰变与生物代谢排泄两种途径清除，清除率相加：λ_eff = λ_p + λ_b，即 1/t_eff = 1/t_p + 1/t_b，故 t_eff 永远“短于”t_p 与 t_b 中较小的一个。',
      },
    },
    {
      answer: true,
      q: {
        en: 'A lead parallel-hole collimator placed in front of the gamma camera’s scintillation crystal blocks oblique γ rays so only photons travelling perpendicular to the detector form a sharp spatial image.',
        'zh-Hant': '置於 γ 相機閃爍晶體前方的鉛製平行孔準直器會擋住斜向入射的 γ 光子，只讓垂直進入孔道的光子抵達晶體，從而形成清晰的空間影像。',
        'zh-Hans': '置于 γ 相机闪烁晶体前方的铅制平行孔准直器会挡住斜向入射的 γ 光子，只让垂直进入孔道的光子到达晶体，从而形成清晰的空间影像。',
      },
      verify: {
        en: 'Try: Toggle or adjust the lead collimator in the Gamma Camera view and compare the crisp organ image with the blurred image when oblique rays strike anywhere on the NaI crystal.',
        'zh-Hant': '試試：在 γ 相機模擬中調節或開關鉛準直器，對比有準直器時的清晰器官成像與無準直器時的模糊影像。',
        'zh-Hans': '试试：在 γ 相机模拟中调节或开关铅准直器，对比有准直器时的清晰器官成像与无准直器时的模糊影像。',
      },
      explain: {
        en: 'Gamma rays cannot be focused by glass lenses. The thick lead honeycomb collimator absorbs off-axis photons, mapping each point in the organ directly onto the corresponding spot on the NaI(Tl) crystal—at the trade-off of rejecting most photons.',
        'zh-Hant': 'γ 射線無法以光學透鏡聚焦；蜂巢狀鉛準直器吸收所有斜向光子，使器官上每一點直接對應閃爍晶體上的單一位置以形成清晰影像（代價是探測效率降低）。',
        'zh-Hans': 'γ 射线无法用光学透镜聚焦；蜂窝状铅准直器吸收所有斜向光子，使器官上每一点直接对应闪烁晶体上的单一位置以形成清晰影像（代价是探测效率降低）。',
      },
    },
    {
      answer: false,
      q: {
        en: 'An α-emitting isotope should be injected as a diagnostic medical tracer for external imaging because α particles are the easiest radiation to detect outside the patient’s body.',
        'zh-Hant': '進行體外診斷成像時應向病人注射 α 放射同位素作為示蹤劑，因為 α 粒子最容易穿透人體而在體外被探測到。',
        'zh-Hans': '进行体外诊断成像时应向病人注射 α 放射同位素作为示踪剂，因为 α 粒子最容易穿透人体而在体外被探测到。',
      },
      verify: {
        en: 'Try: Recall α penetration (stopped by a sheet of paper or <0.1 mm of tissue) and high radiation weighting factor (w_R = 20) compared with penetrating γ rays from ⁹⁹ᵐTc.',
        'zh-Hant': '試試：對照 α 射線極短的組織射程（不足 0.1 mm）與極高生物殺傷力（w_R = 20），以及 ⁹⁹ᵐTc 的 γ 射線穿透成像效果。',
        'zh-Hans': '试试：对照 α 射线极短的组织射程（不足 0.1 mm）与极高生物杀伤力（w_R = 20），以及 ⁹⁹ᵐTc 的 γ 射线穿透成像效果。',
      },
      explain: {
        en: 'Alpha particles cannot escape even a fraction of a millimetre of tissue, so ZERO α particles would reach an external camera—meanwhile they would deposit 100% of their intense ionizing energy directly inside living cells, causing severe tissue damage!',
        'zh-Hant': 'α 粒子在人體組織內連 0.1 mm 都穿不出去，完全無法被體外相機測得，反而會將 100% 的強電離能量傾瀉於體內活細胞，造成極嚴重的內部輻射傷害！',
        'zh-Hans': 'α 粒子在人体组织内连 0.1 mm 都穿不出去，完全无法被体外相机测得，反而会将 100% 的强电离能量倾泻于体内活细胞，造成极其严重的内部辐射损伤！',
      },
    },
  ],

  petScanAnnihilation: [
    {
      answer: true,
      q: {
        en: 'In a PET scan, a positron emitted by ¹⁸F-FDG annihilates with an electron almost at rest, producing two γ photons moving in opposite directions (180° apart), each with energy 511 keV.',
        'zh-Hant': '在 PET 掃描中，¹⁸F-FDG 放出的正電子與幾乎靜止的電子湮滅，產生兩個方向完全相反（夾角 180°）、能量各為 511 keV 的 γ 光子。',
        'zh-Hans': '在 PET 扫描中，¹⁸F-FDG 放出的正电子与几乎静止的电子湮灭，产生两个方向完全相反（夹角 180°）、能量各为 511 keV 的 γ 光子。',
      },
      verify: {
        en: 'Try: Drag the ¹⁸F-FDG lesion inside the 3D PET detector ring and watch back-to-back 511 keV γ-photon pairs strike opposite detectors along straight lines of response.',
        'zh-Hant': '試試：在三維 PET 探測環內拖動 ¹⁸F-FDG 病灶位置，觀察背對背發射的 511 keV 光子對同時擊中對側探測器並繪出符合線。',
        'zh-Hans': '试试：在三维 PET 探测环内拖动 ¹⁸F-FDG 病灶位置，观察背对背发射的 511 keV 光子对同时击中对侧探测器并绘出符合线。',
      },
      explain: {
        en: 'Conservation of linear momentum requires two equal-momentum photons flying 180° apart (since initial p ≈ 0). Conservation of mass–energy converts 2 m_e c² = 1.022 MeV equally between the two photons: 511 keV each!',
        'zh-Hant': '初總動量近乎為零，故動量守恆要求兩個光子動量大小相等、方向相反（180°）；由質能守恆，正負電子總靜止能量 2m_e c² = 1.022 MeV 平分給兩光子，各得 511 keV。',
        'zh-Hans': '初总动量近乎为零，故动量守恒要求两个光子动量大小相等、方向相反（180°）；由质能守恒，正负电子总静止能量 2m_e c² = 1.022 MeV 平分给两光子，各得 511 keV。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Electron–positron annihilation at rest can conserve both energy and linear momentum by emitting just a single 1.022 MeV γ photon in free space.',
        'zh-Hant': '靜止的正負電子在自由空間中湮滅時，可以只放出單一個能量為 1.022 MeV 的 γ 光子而同時滿足能量守恆與動量守恆。',
        'zh-Hans': '静止的正负电子在自由空间中湮灭时，可以只放出单个能量为 1.022 MeV 的 γ 光子而同时满足能量守恒与动量守恒。',
      },
      verify: {
        en: 'Try: Observe the momentum vectors of the annihilating pair (p_total = 0) and the two outgoing photons (+p and −p) in the PET annihilation view.',
        'zh-Hant': '試試：觀察 PET 湮滅視圖中正負電子對的零總動量與兩出射光子的相反動量矢量（+p 與 −p）。',
        'zh-Hans': '试试：观察 PET 湮灭视图中正负电子对的零总动量与两出射光子的相反动量矢量（+p 与 −p）。',
      },
      explain: {
        en: 'A single photon always carries non-zero momentum p = E/c = 1.022 MeV/c ≠ 0, which would violate conservation of momentum since the initial pair has p_total ≈ 0. At least TWO opposite photons are physically mandatory!',
        'zh-Hant': '單個光子必定攜帶非零動量 p = E/c ≠ 0，無法與初態零動量守恆；因此在自由空間中至少必須同時產生兩個方向相反的光子，動量矢量和才能為零。',
        'zh-Hans': '单个光子必定携带非零动量 p = E/c ≠ 0，无法与初态零动量守恒；因此在自由空间中至少必须同时产生两个方向相反的光子，动量矢量和才能为零。',
      },
    },
    {
      answer: true,
      q: {
        en: 'Intersecting many Lines of Response (LORs) recorded by simultaneous coincidence hits around the PET detector ring allows a computer to reconstruct the exact 3D location of the tumour without needing a lead collimator.',
        'zh-Hant': '將 PET 探測環四周記錄到的大量同時符合事件所連成的符合線（LOR）相交重建，無須鉛準直器即可精準定位體內腫瘤的三維位置。',
        'zh-Hans': '将 PET 探测环四周记录到的大量同时符合事件所连成的符合线（LOR）相交重建，无需铅准直器即可精准定位体内肿瘤的三维位置。',
      },
      verify: {
        en: 'Try: Accumulate multiple coincidence pairs in the PET simulator and watch the intersecting lines of response pinpoint the bright lesion hotspot in the ring.',
        'zh-Hant': '試試：在 PET 模擬器中累積多組符合光子對，觀察無數條符合線交匯並精確鎖定病灶亮點。',
        'zh-Hans': '试试：在 PET 模拟器中累积多组符合光子对，观察无数条符合线交汇并精确锁定病灶亮点。',
      },
      explain: {
        en: 'Electronic coincidence detection (within a ~nanosecond window) acts as "electronic collimation", identifying the exact line joining the two triggered detectors. Where many LORs intersect reveals the active metabolic site with high sensitivity and resolution.',
        'zh-Hant': '納秒級的電子符合探測起到了「電子準直」的作用：每一對同時觸發的探測器連成一條直線，眾多符合線的交匯點即為 ¹⁸F-FDG 高度聚集的腫瘤位置，兼顧高靈敏度與高解像度。',
        'zh-Hans': '纳秒级的电子符合探测起到了“电子准直”的作用：每一对同时触发的探测器连成一条直线，众多符合线的交汇点即为 ¹⁸F-FDG 高度聚集的肿瘤位置，兼顾高灵敏度与高分辨率。',
      },
    },
    {
      answer: false,
      q: {
        en: 'If an annihilation happens off-centre inside a PET ring, both 511 keV photons still always reach the two opposite detectors at the exact same instant (Δt = 0).',
        'zh-Hant': '即使湮滅發生在偏離 PET 探測環中心的位置，兩個背對背的 511 keV 光子仍必定在完全相同的時刻（Δt = 0）抵達對側兩個探測器。',
        'zh-Hans': '即使湮灭发生在偏离 PET 探测环中心的位置，两个背对背的 511 keV 光子仍必定在完全相同的时刻（Δt = 0）到达对侧两个探测器。',
      },
      verify: {
        en: 'Try: Drag the lesion far off-centre toward one edge of the PET ring and check the time-of-flight difference Δt readout between Detector A and Detector B.',
        'zh-Hant': '試試：把病灶拖至遠離環心、靠近一側邊緣的位置，查看 HUD 中兩探測器的飛行時間差 Δt 讀數。',
        'zh-Hans': '试试：将病灶拖至远离环心、靠近一侧边缘的位置，查看 HUD 中两探测器的飞行时间差 Δt 读数。',
      },
      explain: {
        en: 'Both photons travel at speed c, so the photon heading toward the nearer detector arrives earlier by Δt = 2x/c, where x is the displacement from the midpoint. Modern Time-of-Flight (TOF) PET scanners exploit Δt to localize the annihilation even more accurately!',
        'zh-Hant': '兩光子均以光速 c 傳播，朝較近探測器飛行的光子會早到 Δt = 2x/c（x 為偏離弦中點的距離）；現代飛行時間（TOF）PET 正是利用此時間差進一步提升定位精度。',
        'zh-Hans': '两光子均以光速 c 传播，朝较近探测器飞行的光子会早到 Δt = 2x/c（x 为偏离弦中点的距离）；现代飞行时间（TOF）PET 正是利用该时间差进一步提高定位精度。',
      },
    },
  ],

  radiationSafetyDosimetry: [
    {
      answer: true,
      q: {
        en: 'For the same absorbed dose (in grays, Gy), α radiation causes a much higher equivalent dose (in sieverts, Sv) than β or γ radiation because α has a radiation weighting factor w_R = 20 compared to w_R = 1 for β and γ.',
        'zh-Hant': '在相同的吸收劑量（戈瑞 Gy）下，α 射線造成的當量劑量（希沃特 Sv）遠高於 β 或 γ 射線，因為 α 的輻射權重因數高達 w_R = 20，而 β 與 γ 僅為 w_R = 1。',
        'zh-Hans': '在相同的吸收剂量（戈瑞 Gy）下，α 射线造成的当量剂量（希沃特 Sv）远高于 β 或 γ 射线，因为 α 的辐射权重因数高达 w_R = 20，而 β 与 γ 仅为 w_R = 1。',
      },
      verify: {
        en: 'Try: Compare the equivalent dose H = D × w_R readout in the Dosimetry bench for equal energy absorption from α versus γ radiation.',
        'zh-Hant': '試試：在劑量與防護實驗台比較吸收相同能量時，α 射線與 γ 射線對應的當量劑量 H = D × w_R 數值。',
        'zh-Hans': '试试：在剂量与防护实验台对比吸收相同能量时，α 射线与 γ 射线对应的当量剂量 H = D × w_R 数值。',
      },
      explain: {
        en: 'Absorbed dose D = E/m (1 Gy = 1 J kg⁻¹) measures physical energy per kilogram, whereas equivalent dose H = D × w_R (in Sv) accounts for biological damage. Densely ionizing α particles wreak ~20× more DNA damage per joule inside tissue than β or γ.',
        'zh-Hant': '吸收劑量 D = E/m（1 Gy = 1 J kg⁻¹）只量度物理能量，當量劑量 H = D × w_R（Sv）則計入生物效應；α 粒子在組織內高密度電離，每焦耳造成的細胞與 DNA 破壞約為 β、γ 的 20 倍。',
        'zh-Hans': '吸收剂量 D = E/m（1 Gy = 1 J kg⁻¹）只衡量物理能量，当量剂量 H = D × w_R（Sv）则计入生物效应；α 粒子在组织内高密度电离，每焦耳造成的细胞与 DNA 破坏约为 β、γ 的 20 倍。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Inside a radiation worker’s film badge dosimeter, all regions behind the open window, thin plastic, aluminium, and lead filters darken equally when the badge is exposed solely to β radiation.',
        'zh-Hant': '當輻射工作人員佩戴的膠片劑量徽章僅暴露於 β 射線時，開放窗、薄塑膠、鋁片與鉛濾片後方的感光膠片區域會呈現完全相同的變黑程度。',
        'zh-Hans': '当辐射工作人员佩戴的胶片剂量徽章仅暴露于 β 射线时，开放窗、薄塑料、铝片与铅滤片后方的感光胶片区域会呈现完全相同的变黑程度。',
      },
      verify: {
        en: 'Try: Open the Film Badge inspector, expose it to β radiation only, and compare the optical darkening behind the open window, thin plastic, aluminium, and lead filters.',
        'zh-Hant': '試試：開啟膠片徽章拆解視圖，單獨施加 β 射線照射，對比開放窗、薄塑膠、鋁片與鉛片下方膠片的曝光黑度。',
        'zh-Hans': '试试：打开胶片徽章拆解视图，单独施加 β 射线照射，对比开放窗、薄塑料、铝片与铅片下方胶片的曝光黑度。',
      },
      explain: {
        en: 'Different filters selectively block different radiations so the lab can tell both the TYPE and DOSE of exposure! Beta rays darken the open window and thin plastic regions, but are stopped by the thicker aluminium and lead filters—leaving those zones clear.',
        'zh-Hant': '不同濾片專為分辨射線種類與劑量而設：β 射線能穿透開放窗與薄塑膠使該處膠片變黑，但會被厚鋁片與鉛片擋住，因此金屬濾片下方保持明亮未曝光。',
        'zh-Hans': '不同滤片专为区分射线种类与剂量而设：β 射线能穿透开放窗与薄塑料使该处胶片变黑，但会被厚铝片与铅片挡住，因此金属滤片下方保持明亮未曝光。',
      },
    },
    {
      answer: true,
      q: {
        en: 'The three core operational principles of ALARA external radiation protection are minimizing exposure Time, maximizing Distance from the source, and using appropriate Shielding.',
        'zh-Hant': 'ALARA 體外輻射防護的三大核心原則是：縮短受照時間（Time）、增大與源距離（Distance）以及加設適當屏蔽（Shielding）。',
        'zh-Hans': 'ALARA 体外辐射防护的三大核心原则是：缩短受照时间（Time）、增大与源距离（Distance）以及加设适当屏蔽（Shielding）。',
      },
      verify: {
        en: 'Try: On the ALARA bench, halve exposure time, double worker distance (4× drop!), and add lead shielding to bring the worker’s dose meter into the safe green zone.',
        'zh-Hant': '試試：在 ALARA 防護實驗台分別縮短操作時間、拉遠距離至兩倍（劑量率驟降為 1/4）並加厚鉛屏，將劑量計拉回綠色安全區。',
        'zh-Hans': '试试：在 ALARA 防护实验台分别缩短操作时间、拉远距离至两倍（剂量率骤降为 1/4）并加厚铅屏，将剂量计拉回绿色安全区。',
      },
      explain: {
        en: 'Dose scales linearly with time (H ∝ t), drops rapidly with distance via the inverse-square law (H ∝ 1/r²), and decreases exponentially with shielding thickness (H ∝ e^(−μx)). Combining all three keeps exposure As Low As Reasonably Achievable (ALARA).',
        'zh-Hant': '累積劑量與時間成正比（H ∝ t）、與距離平方成反比（H ∝ 1/r²）、並隨屏蔽厚度呈指數衰減（H ∝ e^(−μx)），三管齊下即可落實合理抑低（ALARA）原則。',
        'zh-Hans': '累积剂量与时间成正比（H ∝ t）、与距离平方成反比（H ∝ 1/r²）、并随屏蔽厚度呈指数衰减（H ∝ e^(−μx)），三管齐下即可落实合理可行尽量低（ALARA）原则。',
      },
    },
    {
      answer: false,
      q: {
        en: 'Because α radiation is easily stopped by a thin sheet of paper or outer skin, α emitters pose zero danger even if inhaled or ingested into the body.',
        'zh-Hant': '由於 α 射線很容易被一張薄紙或人體表皮阻擋，因此即使把 α 放射源吸入肺部或誤食進入體內，也完全沒有危險。',
        'zh-Hans': '由于 α 射线很容易被一张薄纸或人体表皮阻挡，因此即使把 α 放射源吸入肺部或误食进入体内，也完全没有危险。',
      },
      verify: {
        en: 'Try: Switch between External Exposure and Internal Ingestion/Inhalation hazard comparison in the dosimetry display and check the dramatic jump in α equivalent dose.',
        'zh-Hant': '試試：在劑量與安全面板對比「體外照射」與「體內攝入／吸入」情境，留意 α 放射源進入體內後的當量劑量危險性急劇飆升。',
        'zh-Hans': '试试：在剂量与安全面板对比“体外照射”与“体内摄入／吸入”情境，留意 α 放射源进入体内后的当量剂量危险性急剧飙升。',
      },
      explain: {
        en: 'Outside the body, dead outer skin blocks α particles; INSIDE the body (e.g. inhaled radon daughters or ingested ²¹⁰Po), α particles strike living lung or organ cells directly with w_R = 20, making internal α emitters the MOST hazardous of all radiation sources!',
        'zh-Hant': '體外照射時表皮死細胞可擋住 α 粒子；但一旦進入體內（如吸入氡氣子體或誤食 ²¹⁰Po），α 粒子無阻隔地直接猛烈電離活細胞且 w_R 高達 20，是最危險的內照射源！',
        'zh-Hans': '体外照射时表皮死细胞可挡住 α 粒子；但一旦进入体内（如吸入氡气子体或误食 ²¹⁰Po），α 粒子无阻隔地直接猛烈电离活细胞且 w_R 高达 20，是最危险的内照射源！',
      },
    },
  ],
};
