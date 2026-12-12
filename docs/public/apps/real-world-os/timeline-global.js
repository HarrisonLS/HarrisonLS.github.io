// Real-World OS 2.0 · 统一全球同步时间轴（18 个黄金历史时刻 · 古今中外同屏演化）
// 颜色体系：中国(#f59e0b 琥珀金) | 欧洲(#38bdf8 科技蓝) | 美洲(#a855f7 霓虹紫) | 中东/日本/亚太(#10b981 翡翠绿)
(function () {
const CN_ALL = [
  "110000","120000","130000","140000","150000","210000","220000","230000",
  "310000","320000","330000","340000","350000","360000","370000","410000",
  "420000","430000","440000","450000","460000","500000","510000","520000",
  "530000","540000","610000","620000","630000","640000","650000","710000","810000","820000"
];
const CN_CENTRAL = ["610000","410000","140000","370000","130000"];
const CN_WARRING = [...CN_CENTRAL,"110000","120000","420000","340000","320000","330000","510000","500000"];
const CN_QIN = [...CN_WARRING,"210000","430000","310000","360000","350000","440000","450000","620000","640000"];
const CN_HAN = [...CN_QIN,"650000","530000","520000","460000"];
const CN_WEIJIN = ["410000","140000","610000","320000","330000","340000","310000","420000","360000"];
const CN_SONG = ["410000","370000","610000","320000","310000","330000","340000","350000","360000","420000","430000","440000","450000","460000","510000","500000"];
const CN_MING = [...CN_QIN,"530000","520000","460000"];
const CN_COAST = ["440000","350000","330000","310000","320000","110000","120000","370000","810000","820000"];
const CN_IND = ["210000","220000","230000","110000","120000","610000","510000"];
const CN_REFORM = ["440000","350000","340000","310000","320000","330000","460000","810000"];
const CN_HUBS = ["110000","310000","330000","440000","320000","510000","810000"];
const EU_CORE = ["276","250","724","620","528","380"];

window.RWOS_EPOCHS = [
  {
    id: "y-1750bc",
    year: "前 2000–前 1000",
    shortYear: "前1500",
    eraGroup: "古代文明",
    headline: "秩序破晓：血缘宗法 vs 成文契约",
    verdict: "人类跨入国家时代的第一道分岔：东方用血缘宗法降治理成本，两河用泥板账本和法典管商业信用。",
    pov: { lat: 33, lng: 75, altitude: 2.15 },
    arcs: [
      { startLat: 32.54, startLng: 44.42, endLat: 30.04, endLng: 31.24, color: "#10b981" }
    ],
    modelIds: ["soc-5", "soc-1", "bus-8"],
    regions: [
      {
        key: "china",
        name: "🇨🇳 中国 · 夏商周",
        color: "#f59e0b",
        countries: CN_CENTRAL,
        pov: { lat: 35, lng: 112, altitude: 1.3 },
        pin: { lat: 34.26, lng: 108.94, label: "镐京/洛邑", sub: "宗法分封与礼乐", offset: "offset-left" },
        summary: "夏启立世袭，西周用“分封+宗法血缘”低成本治理中原，奠定三千年熟人社会基因。",
        facts: ["前2070年 夏朝建立，“家天下”取代禅让制。", "前1046年 西周制礼作乐，确立血缘亲疏等级秩序。"],
        modernLink: "现代职场与商业的“圈子/熟人信任权重”，源头正在于此。"
      },
      {
        key: "mideast",
        name: "🌏 两河与古埃及",
        color: "#10b981",
        countries: ["368", "818", "760"],
        pov: { lat: 31, lng: 38, altitude: 1.45 },
        pin: { lat: 32.54, lng: 44.42, label: "巴比伦/孟菲斯", sub: "账本与汉谟拉比法典", offset: "offset-right" },
        summary: "苏美尔人用楔形文字记账借贷，巴比伦颁布《汉谟拉比法典》保护商贸契约。",
        facts: ["约前3200年 最早楔形文字泥板80%是粮税账本与借条。", "约前1750年 《汉谟拉比法典》明文规定合伙、利率与违约赔偿。"],
        modernLink: "超越亲友圈的合作，必须靠白纸黑字的账本与违约条款。"
      }
    ]
  },
  {
    id: "y-500bc",
    year: "前 770–前 221",
    shortYear: "前500",
    eraGroup: "古代文明",
    headline: "轴心时代：战国绩效内卷 vs 希腊城邦商贸",
    verdict: "东西方同步爆发思想与制度革命：秦国用军功绩效打破血缘，雅典用海洋商贸孕育公民契约。",
    pov: { lat: 36, lng: 68, altitude: 2.2 },
    arcs: [
      { startLat: 34.33, startLng: 108.71, endLat: 36.81, endLng: 118.30, color: "#f59e0b" },
      { startLat: 37.98, startLng: 23.73, endLat: 37.53, endLng: 27.28, color: "#38bdf8" }
    ],
    modelIds: ["soc-1", "soc-3", "bus-2", "cog-4"],
    regions: [
      {
        key: "china",
        name: "🇨🇳 中国 · 春秋战国",
        color: "#f59e0b",
        countries: CN_WARRING,
        pov: { lat: 34.5, lng: 112.5, altitude: 1.35 },
        pin: { lat: 34.33, lng: 108.71, label: "咸阳 · 商鞅变法", sub: "军功爵制打破世袭", offset: "offset-left" },
        summary: "铁器冲垮井田制，百家争鸣；商鞅推行“军功爵制”，用极致绩效激励释放国家机器效率。",
        facts: ["前356年 商鞅变法废井田、行郡县、以军功换爵位。", "诸子百家爆发，儒法道墨塑造中华底层思维。"],
        modernLink: "零和存量竞争下，组织只奖励直接产出（OKR/赛马本质）。"
      },
      {
        key: "europe",
        name: "🇪🇺 欧洲 · 古希腊城邦",
        color: "#38bdf8",
        countries: ["300", "792"],
        pov: { lat: 38.5, lng: 24, altitude: 1.35 },
        pin: { lat: 37.98, lng: 23.73, label: "雅典城邦", sub: "海洋商业与私有产权", offset: "offset-left" },
        summary: "多山少粮逼出地中海商业贸易，梭伦改革保护私有产权，公民辩论孕育西方理性契约。",
        facts: ["前594年 梭伦改革废除债务奴隶制，鼓励工商业。", "前431年 伯罗奔尼撒战争暴露城邦内耗与民粹短视。"],
        modernLink: "开放市场催生高密度创新，但群体决策须防情绪民粹。"
      }
    ]
  },
  {
    id: "y-1ad",
    year: "前 221–公元 220",
    shortYear: "公元1年",
    eraGroup: "古典帝国",
    headline: "欧亚双雄：秦汉郡县盐铁 vs 罗马法治统一市场",
    verdict: "欧亚两端同时建成超级大一统帝国，生产力旗鼓相当，丝绸之路首次将东西方连成贸易网。",
    pov: { lat: 38, lng: 64, altitude: 2.35 },
    arcs: [
      { startLat: 34.26, startLng: 108.94, endLat: 40.14, endLng: 94.66, color: "#f59e0b" },
      { startLat: 40.14, startLng: 94.66, endLat: 41.01, endLng: 28.98, color: "#fbbf24" },
      { startLat: 41.01, startLng: 28.98, endLat: 41.90, endLng: 12.50, color: "#38bdf8" }
    ],
    modelIds: ["his-2", "eco-2", "soc-2", "cog-7"],
    regions: [
      {
        key: "china",
        name: "🇨🇳 中国 · 秦汉帝国",
        color: "#f59e0b",
        countries: CN_HAN,
        pov: { lat: 35, lng: 104, altitude: 1.65 },
        pin: { lat: 34.26, lng: 108.94, label: "长安 · 秦汉", sub: "郡县制 / 盐铁官营 / 丝路", offset: "offset-right" },
        summary: "秦废分封行郡县却因过载 15 年速亡；汉武帝用推恩令削藩、盐铁官营搞军费，张骞开辟丝绸之路。",
        facts: ["前221年 秦统一六国，车同轨书同文，确立两千年官僚底盘。", "前119年 桑弘羊推行盐铁官营，奠定大帝国垄断财政模型。"],
        modernLink: "看懂财政与安全边界，才能分清牌照垄断区与市场创新区。"
      },
      {
        key: "europe",
        name: "🇪🇺 欧洲 · 罗马帝国",
        color: "#38bdf8",
        countries: ["380", "250", "724", "300", "792", "818", "826"],
        pov: { lat: 41.5, lng: 14, altitude: 1.65 },
        pin: { lat: 41.90, lng: 12.50, label: "罗马", sub: "罗马法产权 / 银币通胀崩溃", offset: "offset-top-left" },
        summary: "以《罗马法》保护私有产权建成环地中海统一市场；后期军费福利过载，银币含银量从95%稀释至5%引爆崩盘。",
        facts: ["前27年 屋大维开启200年“罗马和平”，公路网贯通欧亚非。", "3世纪起 恶性货币贬值与财政透支最终拖垮西罗马帝国。"],
        modernLink: "财政刚性开支失控必然引发货币稀释——古今通胀一脉相承。"
      }
    ]
  },
  {
    id: "y-500",
    year: "220–907",
    shortYear: "公元650",
    eraGroup: "中世纪",
    headline: "门阀与破局：魏晋固化→隋唐科举 vs 欧陆分权",
    verdict: "中国用科举打破魏晋门阀重开上升通道、迎来盛唐开放；欧洲西罗马瓦解，在教权王权制衡中蛰伏。",
    pov: { lat: 38, lng: 76, altitude: 2.25 },
    arcs: [
      { startLat: 30.27, startLng: 120.15, endLat: 39.90, endLng: 116.41, color: "#f59e0b" },
      { startLat: 34.26, startLng: 108.94, endLat: 33.31, endLng: 44.36, color: "#10b981" }
    ],
    modelIds: ["soc-8", "his-3", "soc-6"],
    regions: [
      {
        key: "china",
        name: "🇨🇳 中国 · 魏晋至隋唐",
        color: "#f59e0b",
        countries: [...CN_HAN, "150000", "220000"],
        pov: { lat: 35, lng: 109, altitude: 1.55 },
        pin: { lat: 34.26, lng: 108.94, label: "长安 · 盛唐", sub: "科举破门阀 / 大运河", offset: "offset-left" },
        summary: "魏晋九品中正制导致“上品无寒门”；隋唐以科举打破世家垄断、开大运河，造就世界级开放盛唐。",
        facts: ["220–589年 魏晋衣冠南渡开发江南，阶层极度固化。", "587年 隋开科举、唐完善，寒门靠考试跃升延续1300年。"],
        modernLink: "公开选拔能做前期跳板，但30岁后绝不能把人生锁死在单行考卷。"
      },
      {
        key: "mideast",
        name: "🌏 阿拉伯与中世纪欧洲",
        color: "#10b981",
        countries: ["368", "364", "760", "818", "250", "276"],
        pov: { lat: 39, lng: 28, altitude: 1.8 },
        pin: { lat: 33.31, lng: 44.36, label: "巴格达 · 阿拔斯", sub: "伊斯兰黄金时代 / 支票汇票", offset: "offset-right" },
        summary: "欧洲进入领主庄园与教权王权分立；同期巴格达成为世界学术商贸枢纽，支票（Sakk）与跨国汇票兴起。",
        facts: ["476年 西罗马灭亡，欧洲形成王权、教权、贵族多元牵制。", "8–13世纪 阿拉伯商人连接亚欧非贸易，金融票据高度发达。"],
        modernLink: "权力多元制衡的“缝隙地带”，往往最容易长出商业新物种。"
      }
    ]
  },
  {
    id: "y-1000",
    year: "960–1368",
    shortYear: "公元1050",
    eraGroup: "中世纪",
    headline: "东方商潮巅峰：宋代交子、元朝宝钞 vs 欧洲自治城邦",
    verdict: "宋朝商业税超农税、纸币交子领跑全球；元朝打通欧亚却死于宝钞滥发；欧洲大学与威尼斯商邦萌芽。",
    pov: { lat: 38, lng: 75, altitude: 2.25 },
    arcs: [
      { startLat: 34.80, startLng: 114.31, endLat: 30.27, endLng: 120.15, color: "#f59e0b" },
      { startLat: 39.90, startLng: 116.41, endLat: 45.44, endLng: 12.32, color: "#38bdf8" }
    ],
    modelIds: ["bus-3", "eco-3", "his-5"],
    regions: [
      {
        key: "china",
        name: "🇨🇳 中国 · 两宋与元朝",
        color: "#f59e0b",
        countries: CN_SONG,
        pov: { lat: 30.5, lng: 115, altitude: 1.4 },
        pin: { lat: 30.27, lng: 120.15, label: "汴京 / 临安", sub: "商业税超农税 / 纸币交子", offset: "offset-right" },
        summary: "宋代取消宵禁、诞生世界最早纸币“交子”；随后元朝首创行省制打通欧亚，却因无锚滥印宝钞通胀崩盘。",
        facts: ["1023年 北宋官方发行交子，市民社会与海贸达古代顶峰。", "1271年 元朝建立行省制，中后期滥发纸币引爆恶性通胀。"],
        modernLink: "没有产权保护与货币约束的商业繁荣极其脆弱。"
      },
      {
        key: "europe",
        name: "🇪🇺 欧洲 · 自治城市与大学",
        color: "#38bdf8",
        countries: ["380", "276", "826", "250"],
        pov: { lat: 47, lng: 10, altitude: 1.5 },
        pin: { lat: 45.44, lng: 12.32, label: "威尼斯 / 博洛尼亚", sub: "商业城邦与最早大学", offset: "offset-left" },
        summary: "商业复苏催生威尼斯、汉萨同盟等买下特许状的自治城市，行会与现代大学诞生；黑死病瓦解农奴制。",
        facts: ["1088年 博洛尼亚大学成立，欧洲知识生产脱离教会垄断。", "1347年 黑死病后劳动力稀缺，自由工匠与市民阶层崛起。"],
        modernLink: "封闭行会虽能短期护身，却挡不住新商业组织形态。"
      }
    ]
  },
  {
    id: "y-1500",
    year: "1450–1600",
    shortYear: "1500年",
    eraGroup: "大分流前夜",
    headline: "命运分岔口：明朝海禁白银 vs 欧洲银行与大航海",
    verdict: "中国主动叫停远航退守内陆；欧洲被陆路封锁逼进大海，叠加印刷术、复式记账银行与股份公司，命运悄然逆转。",
    pov: { lat: 36, lng: 45, altitude: 2.35 },
    arcs: [
      { startLat: 38.72, startLng: -9.14, endLat: 23.11, endLng: -82.37, color: "#38bdf8" },
      { startLat: 38.72, startLng: -9.14, endLat: 11.25, endLng: 75.78, color: "#38bdf8" },
      { startLat: 19.43, startLng: -99.13, endLat: 24.48, endLng: 118.09, color: "#a855f7" }
    ],
    modelIds: ["his-8", "his-7", "bus-6", "bus-8"],
    regions: [
      {
        key: "europe",
        name: "🇪🇺 欧洲 · 银行、印刷与大航海",
        color: "#38bdf8",
        countries: EU_CORE,
        pov: { lat: 44, lng: 4, altitude: 1.55 },
        pin: { lat: 38.72, lng: -9.14, label: "里斯本 / 佛罗伦萨", sub: "大航海 / 复式记账 / 股份制", offset: "offset-left" },
        summary: "古腾堡印刷术打破知识垄断；美第奇银行与复式记账法普及；哥伦布发现美洲、荷兰东印度公司诞生现代股市。",
        facts: ["1492/1494年 发现美洲与《复式记账法》出版几乎同步。", "1602年 荷兰东印度公司成立，现代股份制与证交所诞生。"],
        modernLink: "旧通道被卡死时，换航道（出海）+ 新工具杠杆才是唯一破局。"
      },
      {
        key: "china",
        name: "🇨🇳 中国 · 明朝海禁与一条鞭",
        color: "#f59e0b",
        countries: CN_MING,
        pov: { lat: 32, lng: 114, altitude: 1.5 },
        pin: { lat: 39.90, lng: 116.41, label: "北京 · 明朝", sub: "海禁 / 一条鞭法绑定美洲白银", offset: "offset-right" },
        summary: "郑和下西洋后转为严格海禁；张居正“一条鞭法”改收白银，意外让明朝财政高度依赖美洲白银流入。",
        facts: ["1581年 一条鞭法折银征税，海外白银断流直接加速明亡。", "主动放弃海洋主动权，错过全球贸易与金融革命。"],
        modernLink: "全球化时代无人能独善其身，个人也切忌“自我海禁”。"
      }
    ]
  },
  {
    id: "y-1776",
    year: "1760–1820",
    shortYear: "1776年",
    eraGroup: "工业革命",
    headline: "历史性大分流：康乾盛世内卷 vs 蒸汽机与美国独立",
    verdict: "最戏剧性的一年：大清人口破3亿达农耕顶点却锁国；英国蒸汽机与《国富论》引爆工业革命，美国诞生。",
    pov: { lat: 40, lng: 35, altitude: 2.4 },
    arcs: [
      { startLat: 53.48, startLng: -2.24, endLat: 40.71, endLng: -74.01, color: "#38bdf8" },
      { startLat: 23.13, startLng: 113.26, endLat: 51.51, endLng: -0.13, color: "#f59e0b" }
    ],
    modelIds: ["his-1", "his-5", "eco-4", "his-4"],
    regions: [
      {
        key: "europe",
        name: "🇪🇺 英国 · 第一次工业革命",
        color: "#38bdf8",
        countries: ["826", ...EU_CORE],
        pov: { lat: 52.5, lng: -1.5, altitude: 1.3 },
        pin: { lat: 53.48, lng: -2.24, label: "曼彻斯特 / 伦敦", sub: "瓦特蒸汽机 / 国富论 / 工厂制", offset: "offset-top-left" },
        summary: "蒸汽机突破肌肉极限，工厂制瓦解手工业行会；熟练织布工失业引发卢德运动，但总需求按杰文斯悖论暴涨。",
        facts: ["1776年 瓦特蒸汽机商用 + 亚当·斯密出版《国富论》。", "1811年 卢德分子砸机器，挡不住熟练中间层被机器取代。"],
        modernLink: "AI 革命与工业革命同构：最先贬值是熟练执行层，最先升值是定义需求者。"
      },
      {
        key: "china",
        name: "🇨🇳 中国 · 清乾隆盛世与闭关",
        color: "#f59e0b",
        countries: CN_ALL,
        pov: { lat: 34, lng: 108, altitude: 1.6 },
        pin: { lat: 23.13, lng: 113.26, label: "广州十三行", sub: "3亿人口内卷 / 一口通商", offset: "offset-right" },
        summary: "34省现代版图合龙，但耕地与技术停滞下3亿人口陷入“过密化内卷”；1793年拒绝马戛尔尼通商错失工业化。",
        facts: ["1757年 乾隆定广州一口通商，主动切断外部科技与市场增量。", "技术停滞+人口暴涨=越勤劳越贫困的存量内卷。"],
        modernLink: "没有新工具破局的行业里，靠拼命加班堆工时只会越卷越穷。"
      },
      {
        key: "usa",
        name: "🇺🇸 美洲 · 美国独立建国",
        color: "#a855f7",
        countries: ["840"],
        pov: { lat: 39, lng: -78, altitude: 1.5 },
        pin: { lat: 39.95, lng: -75.16, label: "费城", sub: "1776 独立宣言与现代宪政", offset: "offset-bottom-right" },
        summary: "北美十三州发表《独立宣言》，以私有产权保护与联邦分权制度迅速吸引全球资本与技术移民。",
        facts: ["1776年 《独立宣言》确立现代宪政与契约政府范式。", "无旧贵族历史包袱，成为承接工业革命的最大赢家。"],
        modernLink: "没有旧身份包袱的新玩家，往往最容易吃满范式转移红利。"
      }
    ]
  },
  {
    id: "y-1840",
    year: "1840–1911",
    shortYear: "1840年",
    eraGroup: "工业革命",
    headline: "文明碰撞：三千年大变局 vs 欧美铁路重工业狂飙",
    verdict: "农耕帝国正面撞上工业坚船利炮，1905年废除科举让旧知识一夜作废，中国在剧痛中开启现代化重构。",
    pov: { lat: 36, lng: 75, altitude: 2.35 },
    arcs: [
      { startLat: 51.51, startLng: -0.13, endLat: 31.23, endLng: 121.47, color: "#f43f5e" }
    ],
    modelIds: ["cog-1", "his-4", "his-1"],
    regions: [
      {
        key: "china",
        name: "🇨🇳 中国 · 晚清大变局",
        color: "#f59e0b",
        countries: CN_COAST,
        pov: { lat: 32, lng: 117, altitude: 1.45 },
        pin: { lat: 31.23, lng: 121.47, label: "上海 / 北京", sub: "鸦片战争 / 1905废科举", offset: "offset-right" },
        summary: "鸦片战争与甲午战败宣告单纯器物模仿破产；1905年废除1300年科举，1911年终结两千年帝制。",
        facts: ["1840年 英国工业炮舰轰开国门，东南通商口岸首当其冲。", "1905年 废科举，数百万旧读书人半辈子练就的八股技能作废。"],
        modernLink: "AI 时代手写常规代码类似“1905年的八股文”，必须果断撕掉旧标签。"
      },
      {
        key: "europe",
        name: "🇪🇺 英国 · 世界工厂巅峰",
        color: "#38bdf8",
        countries: ["826", "276", "250"],
        pov: { lat: 51, lng: 4, altitude: 1.4 },
        pin: { lat: 51.51, lng: -0.13, label: "伦敦", sub: "金本位与全球工业金融心脏", offset: "offset-top-left" },
        summary: "英国靠铁路、蒸汽船与金本位统治全球贸易，德国与日本随后通过国家主导工业化迅速追赶。",
        facts: ["1851年 伦敦首届世博会展示工业霸权，全球殖民贸易定型。", "1868年 日本明治维新全盘工业化，成为亚洲首个工业国。"],
        modernLink: "生产力存在代差时，靠防御和道德抱怨毫无作用，唯有拥抱新范式。"
      }
    ]
  },
  {
    id: "y-1913",
    year: "1890–1918",
    shortYear: "1913年",
    eraGroup: "现代公司",
    headline: "螺丝钉时代：福特流水线、美联储与欧洲霸权黄昏",
    verdict: "电力与泰勒制催生现代巨型公司，人被拆成标准螺丝钉；美国登顶工业第一，欧洲滑向一战自毁霸权。",
    pov: { lat: 42, lng: -45, altitude: 2.0 },
    arcs: [
      { startLat: 51.51, startLng: -0.13, endLat: 40.71, endLng: -74.01, color: "#a855f7" }
    ],
    modelIds: ["bus-1", "bus-5", "bus-4", "soc-2"],
    regions: [
      {
        key: "usa",
        name: "🇺🇸 美国 · 流水线与现代大公司",
        color: "#a855f7",
        countries: ["840"],
        pov: { lat: 41, lng: -82, altitude: 1.55 },
        pin: { lat: 42.33, lng: -83.05, label: "底特律 / 纽约", sub: "福特流水线 / 泰勒制 / 美联储", offset: "offset-left" },
        summary: "泰勒制把工作拆解到秒，福特流水线把造车从12小时压到93分钟；现代白领中产与超级大公司制度定型。",
        facts: ["1913年 福特移动流水线与美联储同年落地，美国成世界第一工业国。", "大公司核心逻辑是“去个体化”，让每个螺丝钉随时可替换。"],
        modernLink: "百年前个体离不开大公司；今天AI+云让一人公司首次打破螺丝钉宿命。"
      },
      {
        key: "europe",
        name: "🇪🇺 欧洲 · 一战自毁霸权",
        color: "#38bdf8",
        countries: ["276", "826", "250"],
        pov: { lat: 50, lng: 8, altitude: 1.45 },
        pin: { lat: 52.52, lng: 13.40, label: "柏林 / 巴黎", sub: "重工业军备竞赛与一战爆发", offset: "offset-right" },
        summary: "英德法陷入零和霸权争夺，1914年一战彻底打光欧洲数百年积蓄，金融与工业中心跨大西洋移向美国。",
        facts: ["1914–1918年 一战摧毁欧洲四大帝国，英镑霸权开始让位于美元。", "同期中国处于民国初年军阀混战与五四思想启蒙期。"],
        modernLink: "无底线的存量零和博弈，最终只会让所有内卷者一起出局。"
      }
    ]
  },
  {
    id: "y-1929",
    year: "1929–1939",
    shortYear: "1929年",
    eraGroup: "金融周期",
    headline: "高杠杆总清算：华尔街大萧条与全球通缩寒冬",
    verdict: "全民加杠杆泡沫爆裂引发全球银行倒闭与恶性通缩，也催生了凯恩斯主义宏观调控与现代社保兜底。",
    pov: { lat: 42, lng: -45, altitude: 2.0 },
    arcs: [
      { startLat: 40.71, startLng: -74.01, endLat: 52.52, endLng: 13.40, color: "#f43f5e" }
    ],
    modelIds: ["eco-1", "eco-2", "eco-7", "eco-3"],
    regions: [
      {
        key: "usa",
        name: "🇺🇸 美国 · 华尔街股灾与新政",
        color: "#a855f7",
        countries: ["840"],
        pov: { lat: 40, lng: -80, altitude: 1.55 },
        pin: { lat: 40.71, lng: -74.01, label: "纽约华尔街", sub: "道指跌90% / 25%失业率", offset: "offset-right" },
        summary: "产能过剩叠加强杠杆炒股崩盘，数千银行倒闭；罗斯福新政放弃金本位、建立存款保险与社保体系兜底。",
        facts: ["1929年10月 “黑色星期四”引爆大萧条，全球贸易萎缩2/3。", "1933年 罗斯福新政确立政府逆周期干预的现代经济范式。"],
        modernLink: "下行期压垮中产的不是亏损，而是刚性债务+现金流枯竭。"
      },
      {
        key: "europe",
        name: "🇪🇺 欧洲与亚太 · 通缩传导",
        color: "#38bdf8",
        countries: ["276", "826", "392"],
        pov: { lat: 48, lng: 12, altitude: 1.55 },
        pin: { lat: 52.52, lng: 13.40, label: "欧洲通缩危机", sub: "关税战与极端政治抬头", offset: "offset-top" },
        summary: "美国抽资叠加贸易关税战把危机传向全球，德国经济崩盘催生二战；中国也被美国白银法案抽干白银陷入通缩。",
        facts: ["1930年 美国《斯姆特-霍利关税法》引爆全球报复性关税战。", "经济极度绝望期往往伴随地缘冲突与极端思潮剧增。"],
        modernLink: "永远留足 6–12 个月高流动性现金，是穿越任何去杠杆周期的氧气瓶。"
      }
    ]
  },
  {
    id: "y-1949",
    year: "1945–1970",
    shortYear: "1950年",
    eraGroup: "战后格局",
    headline: "平行世界：欧美日中产黄金30年 vs 新中国工业奠基",
    verdict: "二战后欧美日靠布雷顿森林体系享受30年中产黄金期；新中国在冷战封锁下用计划经济奠定重工业与扫盲底座。",
    pov: { lat: 38, lng: 35, altitude: 2.4 },
    arcs: [
      { startLat: 40.71, startLng: -74.01, endLat: 50.11, endLng: 8.68, color: "#38bdf8" },
      { startLat: 41.80, startLng: 123.43, endLat: 39.90, endLng: 116.41, color: "#f59e0b" }
    ],
    modelIds: ["eco-1", "soc-8", "cog-3"],
    regions: [
      {
        key: "china",
        name: "🇨🇳 中国 · 工业奠基与单位制",
        color: "#f59e0b",
        countries: CN_IND,
        pov: { lat: 40, lng: 118, altitude: 1.45 },
        pin: { lat: 41.80, lng: 123.43, label: "沈阳 / 北京", sub: "一五计划 / 单位制铁饭碗", offset: "offset-right" },
        summary: "完成土地改革与一五计划156项重工业工程，普及基础教育扫盲；城市“单位制”在父辈心中刻下铁饭碗执念。",
        facts: ["1953–1957年 建立独立重工业体系与基础教育底座。", "全包办单位制塑造了两代人对“进体制求稳”的深层安全感。"],
        modernLink: "理解父辈催求稳的历史创伤，但今天的安全感只能来自个人造血力。"
      },
      {
        key: "usa",
        name: "🇺🇸 欧美日 · 布雷顿森林黄金期",
        color: "#a855f7",
        countries: ["840", "826", "276", "250", "392"],
        pov: { lat: 42, lng: -40, altitude: 1.95 },
        pin: { lat: 44.26, lng: -71.44, label: "布雷顿森林", sub: "美元挂钩黄金 / 中产黄金30年", offset: "offset-left" },
        summary: "美元锚定黄金重建稳定贸易，马歇尔计划助西欧与日本腾飞，普通工人一份工资即可养家买房买车。",
        facts: ["1944年 布雷顿森林体系确立“35美元=1盎司黄金”秩序。", "战后普惠中产红利是特殊历史窗口，而非永恒常态。"],
        modernLink: "放下靠单一死工资自然阶层跃升的幻想，必须主动配置非工时杠杆。"
      }
    ]
  },
  {
    id: "y-1971",
    year: "1971–1981",
    shortYear: "1971年",
    eraGroup: "金融周期",
    headline: "信用货币元年：美元脱钩黄金、石油滞胀与芯片诞生",
    verdict: "1971年美元彻底脱钩黄金，全球进入无锚印钞稀释时代；同一年英特尔造出首颗微处理器，埋下信息革命火种。",
    pov: { lat: 34, lng: -10, altitude: 2.15 },
    arcs: [
      { startLat: 24.71, startLng: 46.67, endLat: 38.90, endLng: -77.04, color: "#10b981" }
    ],
    modelIds: ["eco-6", "his-2", "bus-8", "cog-2"],
    regions: [
      {
        key: "usa",
        name: "🇺🇸 美国 · 脱钩黄金与大滞胀",
        color: "#a855f7",
        countries: ["840"],
        pov: { lat: 39, lng: -95, altitude: 1.65 },
        pin: { lat: 38.90, lng: -77.04, label: "华盛顿 / 硅谷", sub: "1971脱钩黄金 / Intel 4004", offset: "offset-right" },
        summary: "尼克松关闭黄金窗口，叠加两次石油危机引爆经济停滞+恶性通胀；沃尔克暴力加息至20%才压住通胀。",
        facts: ["1971年8月 布雷顿森林瓦解，全球进入纯信用货币时代。", "1979年 美联储基准利率飙至20%，以衰退代价重启美元信用。"],
        modernLink: "纯信用货币下死工资必被稀释，辨别真资产的唯一锚是现金流折现。"
      },
      {
        key: "mideast",
        name: "🌏 中东与日本 · 石油危机与制造崛起",
        color: "#10b981",
        countries: ["682", "364", "392"],
        pov: { lat: 28, lng: 55, altitude: 1.85 },
        pin: { lat: 24.71, lng: 46.67, label: "中东产油区", sub: "石油禁运油价暴涨十倍", offset: "offset-left" },
        summary: "中东石油禁运重创欧美重耗能产业，反而让省油高精度的日本汽车与家电横扫全球，日本跃居世界第二。",
        facts: ["1973/1979年 两次石油危机改写全球能源与地缘格局。", "同期中国重返联合国、中美破冰，正站在改革开放前夜。"],
        modernLink: "外部剧烈冲击总是同时摧毁旧巨头、成就高效率新物种。"
      }
    ]
  },
  {
    id: "y-1978",
    year: "1978–1992",
    shortYear: "1978年",
    eraGroup: "全球化",
    headline: "双向奔赴：中国改革开放破冰 × 欧美金融自由化",
    verdict: "欧美在滞胀中放松管制寻找低成本制造地，中国恰好推开国门——一场重塑全球40年格局的超级周期开启。",
    pov: { lat: 33, lng: 135, altitude: 2.25 },
    arcs: [
      { startLat: 40.71, startLng: -74.01, endLat: 22.54, endLng: 114.06, color: "#38bdf8" }
    ],
    modelIds: ["bus-2", "eco-5", "his-7", "soc-8"],
    regions: [
      {
        key: "china",
        name: "🇨🇳 中国 · 改革开放与市场破冰",
        color: "#f59e0b",
        countries: CN_REFORM,
        pov: { lat: 28, lng: 116, altitude: 1.35 },
        pin: { lat: 22.54, lng: 114.06, label: "深圳 / 安徽小岗村", sub: "特区破冰与民营下海潮", offset: "offset-right" },
        summary: "家庭联产承包迅速解决温饱，设立深圳等特区，1992年南方谈话确立市场经济，短缺经济中胆大勤劳即暴富。",
        facts: ["1978–1980年 农村包产到户与深圳特区拉开市场化序幕。", "1992年 南方谈话激活民营经济，第一代草根企业家涌现。"],
        modernLink: "今天已从“短缺经济”反转为“过剩经济”，找稀缺痛点远胜盲目勤劳。"
      },
      {
        key: "usa",
        name: "🇺🇸 欧美 · 新自由主义与 PC 革命",
        color: "#a855f7",
        countries: ["840", "826"],
        pov: { lat: 44, lng: -40, altitude: 1.85 },
        pin: { lat: 37.39, lng: -122.08, label: "硅谷 / 华尔街", sub: "PC革命与全球金融松绑", offset: "offset-left" },
        summary: "里根/撒切尔减税与金融松绑叠加冷战结束，跨国资本无国界流向东亚；微软与苹果引爆个人电脑革命。",
        facts: ["1980年代 欧美制造业向亚洲转移，金融与科技资本回报飙升。", "1991年 苏联解体冷战终结，超级全球化正式全速运转。"],
        modernLink: "资本永远流向效率最高处，今天普通开发者也能做数字全球化套利。"
      }
    ]
  },
  {
    id: "y-1990",
    year: "1990–2000",
    shortYear: "1990年",
    eraGroup: "全球化",
    headline: "冰火两重天：日本泡沫冰河期 × 美国互联网牛市",
    verdict: "日本加息刺破史诗泡沫步入20年资产负债表衰退；同期美国万维网诞生引爆科技牛市，中国沪深股市开市蓄力。",
    pov: { lat: 36, lng: 165, altitude: 2.2 },
    arcs: [
      { startLat: 37.39, startLng: -122.08, endLat: 35.68, endLng: 139.69, color: "#38bdf8" }
    ],
    modelIds: ["his-6", "soc-4", "eco-1", "bus-7"],
    regions: [
      {
        key: "japan",
        name: "🌏 日本 · 泡沫破裂与冰河期",
        color: "#10b981",
        countries: ["392"],
        pov: { lat: 36, lng: 138, altitude: 1.2 },
        pin: { lat: 35.68, lng: 139.69, label: "东京", sub: "1990泡沫破灭 / 失去的三十年", offset: "offset-right" },
        summary: "广场协议后低利率吹出史诗泡沫，1990年加息刺破后楼市股市腰斩，终身雇佣制瓦解，社会转向低欲望。",
        facts: ["1989年底 日经冲顶38915点，随后腰斩再腰斩陷入长期去杠杆。", "1993–2005年 一代年轻人撞上“就业冰河期”，少子老龄化加速。"],
        modernLink: "宏观偏冷时，绝不沿用高增长期惯性负债扩张，守稳现金流低成本试错。"
      },
      {
        key: "usa",
        name: "🇺🇸 美国 · 万维网与 PC 互联网",
        color: "#a855f7",
        countries: ["840"],
        pov: { lat: 38, lng: -105, altitude: 1.65 },
        pin: { lat: 37.39, lng: -122.08, label: "硅谷", sub: "WWW诞生 / 互联网生态爆发", offset: "offset-left" },
        summary: "万维网商用叠加冷战红利，硅谷诞生亚马逊、谷歌、雅虎，开启人类信息媒介与软件杠杆超级周期。",
        facts: ["1990年代 互联网把软件边际复制成本打至趋零。", "日本本土封闭错过了软件革命，而中美迅速接棒互联网红利。"],
        modernLink: "错过硬件还可追，但错过新一代生产力软件范式会被甩开整整一代。"
      }
    ]
  },
  {
    id: "y-2001",
    year: "1998–2007",
    shortYear: "2001年",
    eraGroup: "全球化",
    headline: "世界工厂起飞：中国房改、入世 WTO 与全球供应链合流",
    verdict: "中国终结福利分房并加入 WTO，凭借亿万劳动力与工程师红利接入全球大市场，开启人类史上最大城市化奇迹。",
    pov: { lat: 31, lng: 132, altitude: 2.0 },
    arcs: [
      { startLat: 22.54, startLng: 114.06, endLat: 34.05, endLng: -118.24, color: "#f59e0b" },
      { startLat: 31.23, startLng: 121.47, endLat: 51.92, endLng: 4.48, color: "#38bdf8" }
    ],
    modelIds: ["his-7", "bus-5", "soc-8"],
    regions: [
      {
        key: "china",
        name: "🇨🇳 中国 · 房改与入世 WTO",
        color: "#f59e0b",
        countries: CN_COAST,
        pov: { lat: 29, lng: 119, altitude: 1.45 },
        pin: { lat: 31.23, lng: 121.47, label: "长三角 / 珠三角", sub: "2001入世 / 世界工厂狂飙", offset: "offset-right" },
        summary: "1998年启动商品房按揭与国企改制，2001年加入 WTO，东南沿海承接全球制造，GDP 连续保持两位数狂飙。",
        facts: ["1998年 终止福利分房，房地产大周期与城市化全面启幕。", "2001年12月 加入WTO，外贸顺差暴涨重塑全球通胀与制造格局。"],
        modernLink: "每一次产业大升级都伴随旧岗位阵痛，但也打开了十倍大的新市场。"
      },
      {
        key: "usa",
        name: "🇺🇸 欧美 · 廉价商品与地产信用扩张",
        color: "#a855f7",
        countries: ["840", "276", "826"],
        pov: { lat: 41, lng: -60, altitude: 1.85 },
        pin: { lat: 40.71, lng: -74.01, label: "华尔街", sub: "低通胀享红利 / 次贷泡沫积聚", offset: "offset-left" },
        summary: "中国廉价工业品压低了欧美通胀，美联储长期维持低利率，华尔街把次级房贷层层打包埋下 2008 巨雷。",
        facts: ["2000年 科网泡沫破灭后，美联储降息将资金导向房地产金融。", "2007年 iPhone 问世，为下一轮移动互联网超级周期按下开关。"],
        modernLink: "过度廉价的信用和繁荣，往往在暗处悄然积蓄下一次清算的炸药。"
      }
    ]
  },
  {
    id: "y-2008",
    year: "2008–2019",
    shortYear: "2008年",
    eraGroup: "数字金融",
    headline: "超级大放水：华尔街次贷 QE × 中国移动互联网黄金十年",
    verdict: "2008危机引发全球十年零利率大放水，彻底拉大“资产 vs 工资”鸿沟；中美双引擎引爆移动互联网造富浪潮。",
    pov: { lat: 36, lng: 155, altitude: 2.25 },
    arcs: [
      { startLat: 40.71, startLng: -74.01, endLat: 31.23, endLng: 121.47, color: "#f43f5e" },
      { startLat: 37.39, startLng: -122.08, endLat: 39.90, endLng: 116.41, color: "#a855f7" }
    ],
    modelIds: ["eco-3", "bus-7", "cog-3", "eco-6"],
    regions: [
      {
        key: "usa",
        name: "🇺🇸 美国 · 次贷危机与十年 QE",
        color: "#a855f7",
        countries: ["840", "826", "276"],
        pov: { lat: 39, lng: -95, altitude: 1.65 },
        pin: { lat: 40.71, lng: -74.01, label: "华尔街 / 硅谷", sub: "雷曼倒闭 / 零利率科技长牛", offset: "offset-right" },
        summary: "雷曼破产引爆全球海啸，美联储开启零利率 QE 大放水，海量资金涌入美股科技巨头（FAANG）与核心资产。",
        facts: ["2008年9月 次贷崩盘，全球央行联手印钞稳住金融体系。", "十年放水让“持有核心资产”增速远远甩开普通打工工资。"],
        modernLink: "认清坎蒂隆效应：新增货币最先推高资产与头部垄断者，最后才滴漏到工资。"
      },
      {
        key: "china",
        name: "🇨🇳 中国 · 四万亿与移动互联网",
        color: "#f59e0b",
        countries: CN_HUBS,
        pov: { lat: 33, lng: 116, altitude: 1.45 },
        pin: { lat: 39.90, lng: 116.41, label: "京沪杭深", sub: "4G超级App / 程序员红利十年", offset: "offset-left" },
        summary: "四万亿基建叠加 4G 智能手机普及，微信/淘宝/美团/抖音重塑生活，造就了十年极高容错率的高薪与造富潮。",
        facts: ["2010–2019年 地产与移动互联网双引擎带飞整整一代中产。", "2019年底 移动流量渗透率见顶，行业全面转入存量厮杀。"],
        modernLink: "别把“踩中移动互联网风口的时代红利”，误当成自己永远不变的铁饭碗。"
      }
    ]
  },
  {
    id: "y-2020",
    year: "2020–2025",
    shortYear: "2022年",
    eraGroup: "周期换挡",
    headline: "周期全面换挡：全球高息去杠杆 × 中国降本与大出海",
    verdict: "零利率时代终结，地产见顶、人口负增长与逆全球化叠加；企业从烧钱扩张切换为现金为王、降本增效与出海。",
    pov: { lat: 33, lng: 145, altitude: 2.2 },
    arcs: [
      { startLat: 22.54, startLng: 114.06, endLat: 40.71, endLng: -74.01, color: "#f59e0b" },
      { startLat: 31.23, startLng: 121.47, endLat: 51.51, endLng: -0.13, color: "#f59e0b" }
    ],
    modelIds: ["his-6", "eco-7", "soc-4", "his-7"],
    regions: [
      {
        key: "china",
        name: "🇨🇳 中国 · 去杠杆与企业大出海",
        color: "#f59e0b",
        countries: CN_HUBS,
        pov: { lat: 31, lng: 118, altitude: 1.5 },
        pin: { lat: 22.54, lng: 114.06, label: "粤港澳 / 长三角", sub: "地产去杠杆 / 供应链与软件出海", offset: "offset-left" },
        summary: "地产“三道红线”见顶、总人口首次负增长，国内全面转向极致性价比与降本增效，新能源、跨境与软件掀起大出海。",
        facts: ["2021–2024年 居民加杠杆买房模式终结，中产普遍缩表存钱。", "35岁高薪纯执行岗成为裁员重灾区，离收入近的人保住身价。"],
        modernLink: "主业把公司当带薪练兵场往核心兜底位挪，同时留足现金看海外增量。"
      },
      {
        key: "usa",
        name: "🇺🇸 欧美 · 高通胀暴力加息与重构",
        color: "#a855f7",
        countries: ["840", "826", "276"],
        pov: { lat: 42, lng: -55, altitude: 1.9 },
        pin: { lat: 40.71, lng: -74.01, label: "欧美金融区", sub: "美联储加息终结零利率", offset: "offset-right" },
        summary: "疫情超发货币叠加供应链冲击引爆 40 年最高通胀，美联储暴力加息终结廉价资本时代，逆全球化关税壁垒升温。",
        facts: ["2022–2024年 美联储利率冲上 5.25%，资本不再为亏损故事买单。", "全球从“效率优先的全球化”转向“安全优先的区域重构”。"],
        modernLink: "告别靠烧钱画大饼的旧时代，一切商业与职业回归真实利润与正现金流。"
      }
    ]
  },
  {
    id: "y-2026",
    year: "2023–当下",
    shortYear: "2026年",
    eraGroup: "AI 时代",
    headline: "AI 生产力革命：脑力平权、组织扁平化与超级个体",
    verdict: "人类首次以极低成本获得无限复制的智力杠杆——标准化编码执行贬值，但30岁个体面向全球交付的杠杆达历史巅峰。",
    pov: { lat: 35, lng: 158, altitude: 2.1 },
    arcs: [
      { startLat: 37.39, startLng: -122.08, endLat: 30.27, endLng: 120.15, color: "#10b981" },
      { startLat: 30.27, startLng: 120.15, endLat: 51.51, endLng: -0.13, color: "#10b981" },
      { startLat: 30.27, startLng: 120.15, endLat: 35.68, endLng: 139.69, color: "#38bdf8" }
    ],
    modelIds: ["cog-1", "cog-7", "eco-4", "bus-6"],
    regions: [
      {
        key: "china",
        name: "🇨🇳 中国 · AI应用层与超级个体",
        color: "#f59e0b",
        countries: CN_HUBS,
        pov: { lat: 31, lng: 118, altitude: 1.5 },
        pin: { lat: 30.27, lng: 120.15, label: "京沪杭深", sub: "AI工程化 / 一人公司与出海", offset: "offset-left" },
        summary: "大厂持续向“极小核心团队+AI Agent”扁平化；前端等离用户最近的工程师借 AI 补齐全栈，正加速转型 Product Engineer 与独立产品人。",
        facts: ["2024–2026年 AI Coding Agent 使常规软件交付成本暴跌。", "真正稀缺变成“痛点洞察、交互品味、商业闭环与担责兜底”。"],
        modernLink: "30岁最优解=杠铃策略：85%主业转型兜底保底 + 15%用AI做直面用户的独立产品。"
      },
      {
        key: "usa",
        name: "🇺🇸 硅谷 · 大模型算力底座",
        color: "#a855f7",
        countries: ["840", "826", "276", "392"],
        pov: { lat: 38, lng: -115, altitude: 1.65 },
        pin: { lat: 37.39, lng: -122.08, label: "硅谷 · AI算力中心", sub: "大模型底座与Agent生态", offset: "offset-right" },
        summary: "OpenAI / Anthropic / Google / NVIDIA 领跑算力与推理模型；全球软件业从“雇人写代码”重构为“编排 AI 交付结果”。",
        facts: ["每月几十美元即可调动全天候“编程+设计+调研”数字团队。", "历史上第一次，无资本无背景的个体拥有了匹敌小公司的交付杠杆。"],
        modernLink: "撕掉“我只是前端”的旧身份标签，立刻把自己定位为AI时代产品构建者。"
      }
    ]
  }
];
})();
