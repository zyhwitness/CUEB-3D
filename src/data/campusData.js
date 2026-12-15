export const CAMPUS_BOUNDS = {
  minX: -195,
  maxX: 195,
  minZ: -145,
  maxZ: 155
};

// 坐标系约定：北 = -Z，南 = +Z，西 = -X，东 = +X
// 严格对照首都经济贸易大学花乡校区（校本部）平面图：
// 外围道路：北-首经贸北路(z=-132)、南-首经贸南路(z=136)、西-樊羊路(x=-124)、东-芳菲路(x=116)
// 校内主干：东西向-光华路(z=42)、南北向-枣林路(x=40)、金台路(x=-22)、博远路(x=-36)
export const LANDMARKS = [
  {
    id: 'south-gate',
    index: 1,
    name: '南门（首经贸南路）',
    shortName: '南门',
    category: '校门地标',
    x: 40,
    z: 128,
    spawnX: 40,
    spawnZ: 140,
    radius: 16,
    history:
      '首都经济贸易大学花乡校区（校本部）南门位于首经贸南路、枣林路南端，紧邻地铁10号线首经贸站。气派的红砖校门东接体育馆、西望博学楼与停车场，是一代代首经贸学子入学与毕业的第一张名片。'
  },
  {
    id: 'chongde-plaza',
    index: 2,
    name: '崇德广场 · 《骆驼》雕塑',
    shortName: '崇德广场',
    category: '精神地标',
    x: 2,
    z: 56,
    spawnX: 2,
    spawnZ: 46,
    radius: 16,
    history:
      '崇德广场位于光华路南侧、博学楼北前广场中央，矗立着校友捐建、雕塑家袁熙坤创作的青铜雕塑《骆驼》，象征着“勇担重负、执着前行、自强不息”的首经贸骆驼精神与“崇德尚能，经世济民”校训。'
  },
  {
    id: 'boxue-building',
    index: 3,
    name: '博学楼 · 栋梁广场',
    shortName: '博学楼',
    category: '教学楼',
    x: 2,
    z: 74,
    spawnX: 2,
    spawnZ: 56,
    radius: 20,
    history:
      '博学楼坐落于南区中央、崇德广场南侧，呈围合式教学楼格局，汇聚经济学院、会计学院、文化与传播学院、法学院、人工智能学院等，西侧紧邻标志性的栋梁广场与栋梁柱。'
  },
  {
    id: 'boyuan-building',
    index: 4,
    name: '博远楼 · 琢玉讲堂 · 驼韵广场',
    shortName: '博远楼',
    category: '综合楼',
    x: -64,
    z: 84,
    spawnX: -46,
    spawnZ: 84,
    radius: 18,
    history:
      '位于校园西南片区、博远路西侧，涵盖标志性的琢玉讲堂与博远楼，西接绿意盎然的驼韵广场与西门，北邻敏行楼，南接博纳楼，常年举办高水平学术论坛与校园文化活动。'
  },
  {
    id: 'minxing-bona',
    index: 5,
    name: '敏行楼 · 博纳楼',
    shortName: '敏行/博纳',
    category: '教学办公',
    x: -74,
    z: 58,
    spawnX: -74,
    spawnZ: 46,
    radius: 18,
    history:
      '敏行楼紧邻光华路南侧，博纳楼坐落于博纳路南侧、首经贸南路北缘，与博远楼共同构成校本部西南教学办公组团，寓意“敏于行、博采众长”。'
  },
  {
    id: 'qizhu-building',
    index: 6,
    name: '启铸恭温楼（原华侨学院）',
    shortName: '启铸恭温',
    category: '研究生院',
    x: -162,
    z: 82,
    spawnX: -136,
    spawnZ: 82,
    radius: 22,
    history:
      '位于樊羊路西侧、与校本部西门隔街相望，建筑平面呈独特的展翼对称造型。原为华侨学院所在地，现正式命名为“启铸恭温楼”，是研究生院办公及硕博答辩、重要考试的核心场所。'
  },
  {
    id: 'canteen-3',
    index: 7,
    name: '第三餐厅 · 东门',
    shortName: '三餐厅',
    category: '美食地标',
    x: 78,
    z: 62,
    spawnX: 54,
    spawnZ: 62,
    radius: 18,
    history:
      '第三餐厅坐落于光华路南侧、枣林路以东，东侧紧邻芳菲路东门与首经贸中街。菜品丰富快捷，是博学楼下课和东门往返赛欧公寓同学的高频干饭据点。'
  },
  {
    id: 'gymnasium',
    index: 8,
    name: '体育馆',
    shortName: '体育馆',
    category: '运动场馆',
    x: 78,
    z: 104,
    spawnX: 52,
    spawnZ: 104,
    radius: 20,
    history:
      '坐落于校园东南角、第三餐厅南侧，紧邻南门与芳菲路。现代大跨度弧顶建筑内部设有室内篮球、羽毛球等场地，也是新生开学典礼、毕业典礼与大型文艺晚会的主会场。'
  },
  {
    id: 'library',
    index: 9,
    name: '图书馆 · 青春广场',
    shortName: '图书馆',
    category: '学术中心',
    x: -4,
    z: -38,
    spawnX: -4,
    spawnZ: -18,
    radius: 20,
    history:
      '首经贸花乡校区图书馆居于北区正中，西临金台路，东接圆形草坪的青春广场，南临春华路。红砖庄重感与玻璃采光交融，是期末周与考研季灯火通明的知识殿堂。'
  },
  {
    id: 'north-gate',
    index: 10,
    name: '北门 · 经贸广场',
    shortName: '北门',
    category: '校门地标',
    x: -8,
    z: -120,
    spawnX: -8,
    spawnZ: -136,
    radius: 18,
    history:
      '北门位于首经贸北路南侧，步入即达开阔的经贸广场。每逢迎新季，各学院报到点与咨询服务台齐聚广场，两侧分布着诚明楼、慎思楼、行知楼与明辨楼。'
  },
  {
    id: 'chengming-xingzhi',
    index: 11,
    name: '诚明楼 · 行知楼',
    shortName: '诚明/行知',
    category: '教学楼',
    x: -40,
    z: -74,
    spawnX: -22,
    spawnZ: -74,
    radius: 18,
    history:
      '坐落于经贸广场西侧、北门西南方，涵盖金融学院、统计与数据科学学院、工商管理学院等教学科研空间，楼前诚明路与行知路绿树成荫。'
  },
  {
    id: 'shensi-mingbian',
    index: 12,
    name: '慎思楼 · 明辨楼',
    shortName: '慎思/明辨',
    category: '教学楼',
    x: 20,
    z: -74,
    spawnX: 4,
    spawnZ: -74,
    radius: 18,
    history:
      '坐落于经贸广场东侧、枣林路西侧，取自《礼记·中庸》“慎思之，明辨之”。宽敞的阶梯教室与研讨空间承载着本科生无数早八铃声与课堂笔记。'
  },
  {
    id: 'activity-center',
    index: 13,
    name: '大学生活动中心 · 经贸超市',
    shortName: '学活/超市',
    category: '生活中心',
    x: -4,
    z: 10,
    spawnX: -4,
    spawnZ: 34,
    radius: 18,
    history:
      '位于图书馆正南（春华路与光华路之间），被1~4号学生公寓环抱。集合学生活动空间、社团排练厅与经贸超市，是校园人气最旺的生活枢纽。'
  },
  {
    id: 'canteen-2',
    index: 14,
    name: '第二餐厅 · 教工食堂',
    shortName: '二餐厅',
    category: '美食地标',
    x: -66,
    z: 10,
    spawnX: -52,
    spawnZ: 10,
    radius: 18,
    history:
      '位于北区西侧、1号与2号学生公寓以西，毗邻光华路与6号学生公寓（校医院）。汇聚南北风味与教工窗口，下宿舍楼步行两分钟即可开启干饭模式。'
  },
  {
    id: 'stadium',
    index: 15,
    name: '主体育场 · 乒羽/气膜馆',
    shortName: '主体育场',
    category: '运动场馆',
    x: 78,
    z: -36,
    spawnX: 52,
    spawnZ: -36,
    radius: 26,
    history:
      '坐落于北区东侧、枣林路与芳菲路之间，标准400米红色塑胶跑道环绕绿茵足球场，西侧设有观赛看台，北侧相连室外篮球场、乒羽馆与羽毛球气膜馆。靠近球门或篮筐按 F/J 可互动射门投篮！'
  },
  {
    id: 'saiou-dorms',
    index: 16,
    name: '赛欧公寓 · 7号学生公寓',
    shortName: '赛欧公寓',
    category: '生活区',
    x: 154,
    z: 12,
    spawnX: 128,
    spawnZ: 14,
    radius: 24,
    history:
      '赛欧学生公寓位于芳菲路东侧，与校内7号学生公寓、主体育场和东门隔路相望，院内绿地规整，是首经贸学子重要的大型生活园区。'
  }
];

export const EASTER_EGGS = [
  {
    id: 'egg-camel',
    title: '🐪 崇德广场致敬《骆驼》雕塑',
    desc: '传送至博学楼前崇德广场，近距离仰望首经贸精神图腾',
    x: 2,
    z: 46,
    lookAt: [2, 4, 56],
    toast: '🐪 “崇德尚能，经世济民”——致敬首经贸骆驼精神！'
  },
  {
    id: 'egg-cat',
    title: '🐱 图书馆与青春广场撸校猫“经贸橘”',
    desc: '前往图书馆东侧青春广场草坪偶遇圆滚滚的橘猫学长',
    x: 10,
    z: -24,
    lookAt: [16, 1, -34],
    toast: '🐱 经贸橘在青春广场向你翻了个肚皮，好感度 +1！'
  },
  {
    id: 'egg-ginkgo',
    title: '🍂 光华路金秋银杏漫步',
    desc: '瞬移至东西主干道光华路并切换到最美金秋午后',
    x: -18,
    z: 42,
    lookAt: [40, 5, 42],
    envId: 'autumn-afternoon',
    toast: '🍂 欢迎来到首经贸光华路，金秋银杏正当时！'
  },
  {
    id: 'egg-sports',
    title: '🏀 体育场北侧篮球场一球入魂',
    desc: '传送至室外篮球场，按 F 或 J 键立即起跳投篮',
    x: 68,
    z: -80,
    lookAt: [78, 4, -80],
    toast: '🏀 已抵达室外篮球场，按 F 或 J 键试试手感！'
  },
  {
    id: 'egg-dorm',
    title: '🛏️ 4号楼 / 赛欧公寓 23:00 熄灯',
    desc: '打开经典宿舍室内副本，体验宿舍熄灯开关',
    action: 'scene-dorm',
    toast: '🛏️ 回到首经贸经典宿舍，准备迎接 23:00 熄灯倒计时！'
  }
];

export const CAMPUS_CATS = [
  { id: 'cat-ju', name: '经贸橘', spot: '青春广场草坪', x: 16, z: -34, color: 0xe68a2e, desc: '图书馆与青春广场常驻橘猫学长，最爱在阳光下打盹监督复习。' },
  { id: 'cat-luotuo', name: '小骆驼', spot: '崇德广场花坛', x: 14, z: 54, color: 0xc29b61, desc: '沙色虎斑猫，因总守在博学楼前骆驼雕塑旁而得名。' },
  { id: 'cat-naicha', name: '奶茶', spot: '第二餐厅门口', x: -54, z: 16, color: 0xd9c2a3, desc: '资深干饭监督员，一到饭点准时现身二餐厅与教工食堂台阶。' },
  { id: 'cat-heimi', name: '黑米', spot: '经贸广场北门', x: -16, z: -92, color: 0x2b2d36, desc: '优雅小黑猫，喜欢在经贸广场迎宾看行人。' },
  { id: 'cat-sanHua', name: '博小花', spot: '驼韵广场树荫', x: -90, z: 88, color: 0xf0e4d4, desc: '温柔三花猫，常在博远楼与驼韵广场之间晒太阳。' },
  { id: 'cat-xueqiu', name: '雪球', spot: '赛欧公寓西门', x: 132, z: 14, color: 0xf7f7f7, desc: '赛欧公寓与东门之间的团宠小白猫，亲人不怕生。' }
];

export const CANTEEN_DISHES = [
  { id: 'd1', name: '二餐厅麻辣香锅', floor: '第二餐厅二层', tag: '人气王', desc: '莲藕培根宽粉配秘制酱料，下课冲刺必点！' },
  { id: 'd2', name: '黑椒鸡排铁板饭', floor: '第三餐厅一层', tag: '经典', desc: '滋滋作响的铁板配半熟煎蛋，香气飘满半层楼。' },
  { id: 'd3', name: '清真大盘鸡拌面', floor: '清真窗口', tag: '分量足', desc: '宽面裹满浓郁汤汁，土豆绵软鸡肉鲜嫩。' },
  { id: 'd4', name: '烤冷面加烤肠双蛋', floor: '风味小吃窗', tag: '解馋', desc: '酸甜微辣刷满秘制酱，晚自习前的快乐源泉。' },
  { id: 'd5', name: '广式烧鸭双拼饭', floor: '第三餐厅二层', tag: '口碑菜', desc: '脆皮烧鸭配蜜汁叉烧，浇一勺卤汁绝配。' },
  { id: 'd6', name: '重庆小面加煎蛋', floor: '第二餐厅一层', tag: '早八救星', desc: '红油喷香、花生酥脆，吃完精神百倍去慎思楼。' },
  { id: 'd7', name: '番茄肥牛石锅拌饭', floor: '第三餐厅二层', tag: '暖胃', desc: '酸甜浓郁番茄汤底，秋冬降温时的幸福感。' },
  { id: 'd8', name: '鲜果酸奶轻食碗', floor: '轻食窗口', tag: '健康', desc: '当季鲜果配燕麦坚果，夜跑后的轻负担选择。' },
  { id: 'd9', name: '金汤酸菜鱼单人锅', floor: '第二餐厅二层', tag: '下饭', desc: '嫩滑无刺鱼片配酸爽金汤，能干两大碗米饭。' },
  { id: 'd10', name: '现烤红豆菠萝包', floor: '教工食堂烘焙窗', tag: '隐藏美味', desc: '下午四点新鲜出炉，外皮酥脆内馅软糯。' }
];

export const ENV_PRESETS = [
  {
    id: 'autumn-afternoon',
    label: '🍂 金秋 · 16:30',
    desc: '标志性金秋银杏与暖阳长影',
    skyTop: 0x3b6ea5,
    skyBottom: 0xf4c089,
    fogColor: 0xe6c7a8,
    sunColor: 0xffd296,
    sunIntensity: 2.1,
    ambientColor: 0x8fa3c4,
    ambientIntensity: 0.72,
    sunPos: [95, 72, 85],
    foliageColors: [0xd99b26, 0xe8b63a, 0xc76b28, 0x5c8a3c],
    isNight: false,
    snow: false
  },
  {
    id: 'spring-morning',
    label: '🌸 仲春 · 09:00',
    desc: '清新嫩绿与樱花粉，晨光微暖',
    skyTop: 0x4aa3df,
    skyBottom: 0xd9f0ff,
    fogColor: 0xd4eaf7,
    sunColor: 0xfff5e0,
    sunIntensity: 2.0,
    ambientColor: 0x9ec5e6,
    ambientIntensity: 0.85,
    sunPos: [110, 95, 50],
    foliageColors: [0x58a846, 0x73bf57, 0xf2a7be, 0x4a943c],
    isNight: false,
    snow: false
  },
  {
    id: 'summer-noon',
    label: '☀️ 盛夏 · 13:30',
    desc: '晴空万里、浓荫蔽日',
    skyTop: 0x2074d4,
    skyBottom: 0xb7e1ff,
    fogColor: 0xc5e3f8,
    sunColor: 0xffffff,
    sunIntensity: 2.3,
    ambientColor: 0x9abde0,
    ambientIntensity: 0.8,
    sunPos: [40, 145, 40],
    foliageColors: [0x2f7d32, 0x3f9142, 0x256b28, 0x509e48],
    isNight: false,
    snow: false
  },
  {
    id: 'sunset-glow',
    label: '🌇 晚霞 · 18:15',
    desc: '橘红落日洒满青春广场与图书馆',
    skyTop: 0x2c3663,
    skyBottom: 0xf27d52,
    fogColor: 0xd9836a,
    sunColor: 0xff8a54,
    sunIntensity: 1.8,
    ambientColor: 0x7d658a,
    ambientIntensity: 0.6,
    sunPos: [-120, 32, 65],
    foliageColors: [0xc97f26, 0xb85c28, 0x8f4d2a, 0x5e7038],
    isNight: false,
    snow: false
  },
  {
    id: 'winter-snow',
    label: '❄️ 瑞雪 · 15:00',
    desc: '红砖映白雪，漫天飘雪氛围',
    skyTop: 0x7e94ad,
    skyBottom: 0xe3ecf5,
    fogColor: 0xdce6f0,
    sunColor: 0xe8f2ff,
    sunIntensity: 1.5,
    ambientColor: 0xb6c8db,
    ambientIntensity: 0.9,
    sunPos: [70, 65, 90],
    foliageColors: [0xdce6f0, 0xc7d7e6, 0x9cb3c7, 0xeff5fa],
    isNight: false,
    snow: true
  },
  {
    id: 'starry-night',
    label: '🌙 星夜 · 21:30',
    desc: '静谧校园夜景，路灯与教学楼灯火通明',
    skyTop: 0x070c1a,
    skyBottom: 0x182542,
    fogColor: 0x10182b,
    sunColor: 0x8eb4f0,
    sunIntensity: 0.55,
    ambientColor: 0x2c3e66,
    ambientIntensity: 0.45,
    sunPos: [-80, 95, -60],
    foliageColors: [0x264035, 0x2f4d3f, 0x3b4d38, 0x1d332a],
    isNight: true,
    snow: false
  }
];

export const BUILDING_SKINS = [
  { id: 'classic-brick', label: '经典红砖', primary: 0x9e3e33, secondary: 0xd9cfc1, accent: 0xb84a39, roof: 0x454d59 },
  { id: 'ivory-academic', label: '学院象牙', primary: 0xd6cbb8, secondary: 0xebe5da, accent: 0x8c6d46, roof: 0x384b61 },
  { id: 'cyber-night', label: '赛博流光', primary: 0x26314a, secondary: 0x1b2336, accent: 0x38bdf8, roof: 0x121826 }
];
