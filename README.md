# 江山行｜汉末三国历史战略地图

## [下载《江山行 · 天下》V4 离线单文件](https://github.com/ZhangShaozuo/mapview_prompt/raw/refs/heads/main/jiangshan-v4/江山行-天下.html)

下载后用支持 WebGL 2 的桌面浏览器打开。公元 234 年秋，从三都同屏的全国视野出发，沿汉水看襄樊，再顺江东下建业。左键水平拖动，滚轮缩放，右键改变视角。按 **/** 寻地，**N** 切换地名，**Home** 回全国。

[制作说明与十一条游览线](jiangshan-v4/README.md) · [选景册逐项对照](jiangshan-v4/COVERAGE.md) · [性能和相机实测](jiangshan-v4/PERF.md)

本次为可游览的全国版本。古河道和城址仍有推定，部分选景只有地名。软件渲染的跨区缩放仍有停顿，集显、独显待测。

![江山行 V4 离线版全国实景](jiangshan-v4/views/world.jpg)

| 入口 | 用途 |
|---|---|
| **[PROMPT.md](PROMPT.md)** | 新 Agent 从这里开始。总设计指令与美术参考。 |
| **[V4.md](V4.md)** | 全国覆盖、秋景、地名、相机和游览验收。 |
| **[V4-BASELINE.md](V4-BASELINE.md)** | 旧版平移复现、生成耗时和全国地图性能风险。 |
| [ATLAS.md](ATLAS.md) | 跨时代地点目录与史料线索，逐项对照 234 年地理。 |
| [江山行 V3 · 三道](jiangshan-v3/README.md) | 已有区域样品。[下载单文件](https://github.com/ZhangShaozuo/mapview_prompt/raw/refs/heads/main/jiangshan-v3/江山行-三道.html)后用浏览器打开。Z、X、C 切换行程，V 对照状态，1 至 4 切季节。[旧设计](V3.md)仅作回看。 |
| [江山行 V2](jiangshan-v2/README.md) | 早期原创地理样机。 |

### 给制作 Agent 的启动指令

> 请读 PROMPT.md、V4.md、V4-BASELINE.md 和 ATLAS.md，保留旧版。从 jiangshan-v4 的选景缺口和性能记录继续，保持同一张 234 年秋全国地图、默认地名与锁高平移。更新源码后重新打包并直接运行单文件复核。

下文是美术参考资料，跨季节图像只供研究。制作与验收以 V4 为准。

## 1. 战略地图的整体观感

![大范围俯视，山脉、水系与海岸](references/01-overview.jpg)

*图 1：大范围地形俯视。自然山脉、水系、平原与海岸线形成连续地理结构。来源：[PC Gamer 官方引擎预告片报道](https://www.pcgamer.com/new-total-war-three-kingdoms-trailer-debuts-campaign-map/)。*

![秋季山林与山谷](references/04-autumn-terrain.webp)

*图 2：秋季山林。岩壁、森林、道路和河道具有明显的空间层次，远处地貌逐渐融入大气。来源：[Total War 官方图形技术介绍](https://www.totalwar.com/news/three-kingdoms-tech-effects-and-system-specs)。*

![群山与远景光照](references/02-mountain-ranges.jpg)

*图 3：层叠山脉与峡谷，暖色太阳光及远景空气透视强化空间纵深。来源：[Intel 游戏技术介绍](https://game.info.intel.com/gaming-access/total-war-three-kingdoms-faithfully-recreates-an-epic-era-in-chinese-history)。*

## 2. 美术特征拆解

| 设计维度 | 美术特征及设计目标 |
| --- | --- |
| 整体风格 | 半写实三维微缩景观，具有古代中国历史氛围和传统山水意境，避免玩具质感。 |
| 地形尺度 | 横向地理空间经过艺术化压缩，纵向适度强化，使山脉、峡谷、河谷与城市在战略视角下具有辨识度。 |
| 山体造型 | 主峰、次峰、山脊、岩壁、缓坡、峡谷与丘陵相互衔接，突出真实地质结构及地域差异。 |
| 地表材质 | 草地、枯草、泥土、砂石、苔藓、裸岩相互交融，避免单一重复贴图。 |
| 植被系统 | 树木成簇分布，树种、树冠、高度、颜色与密度受气候、海拔、坡度和水源影响。 |
| 河流与海岸 | 干流、支流、湖泊、湿地和河口具有层次，河道蜿蜒，沿低处流向海洋。 |
| 农田 | 不规则田块与田埂、水渠、道路连成系统，沿适宜耕作的平原和河谷布置。 |
| 聚落 | 不同规模的城池和乡村以可辨识的古代微缩建筑群表达，并自然融入地貌。 |
| 交通 | 官道、乡道、山道、桥梁、渡口、港口和关隘形成连续网络。 |
| 季节 | 植被色彩、农作物、水面、积雪及光照随季节变化，地理结构保持稳定。 |
| 光影 | 自然太阳光、环境阴影、远景空气透视、水面反射和山间薄雾。 |
| 镜头 | 战略层面的高空斜俯视与观察环境细节的中低空视角兼容。 |
| 战略可读性 | 地形屏障、通行走廊、资源节点、聚落及交通枢纽具有明确的视觉差异。 |

**设计顺序**　核定年代与地望，校正山系和水系，复核交通与聚落，再刻画植被、耕地、光照和季候。

## 3. 典型地域与场景参考

### 3.1 中原平原与大河

![中原河谷与聚落实机画面](references/12-central-plains.jpg)

*图 4：洛阳附近的战役地图截图。宽阔河道、低缓地势、农田、城池和道路形成可识别的区域结构。来源：[PC Gamer](https://www.pcgamer.com/total-war-three-kingdoms-mandate-of-heaven-is-a-brief-prelude-with-a-massive-impact/)。*

- 广袤冲积平原，地势开阔、低缓。
- 城镇、村庄与农业生产沿水源、交通集中。
- 黄褐色含沙水体与河岸草甸形成色彩对比。
- 主干道与渡口串联人口集中区，保留可通行的开阔空间。

### 3.2 巴蜀山地、峡谷与关隘

![汉中山谷与聚落](references/03-hanzhong-valley.jpg)

*图 5：汉中区域实机画面。山脉、河谷、森林与聚落紧密关联。来源：[ActuGaming 战役模式预览](https://www.actugaming.net/apercu-total-war-three-kingdoms-des-premiers-pas-tres-convaincants-dans-le-mode-campagne-186555/)。*

- 山峰和山脊形成连续的天然屏障。
- 谷底河流与山间道路构成主要交通走廊。
- 森林覆盖适宜生长的山坡，险峻裸露岩壁相对少树。
- 在峡谷出口、盆地边缘及山道节点设置关隘与聚落。

### 3.3 南方湿润地貌与古代城池

![峰林、古代城池和蜿蜒河道](references/10-walled-city.jpg)

*图 6：峰林之间的微缩聚落。城墙、建筑群、道路和河流在同一视角下均可辨识。来源：[Yellow Turban Rebellion 宣传截图](https://www.instant-gaming.com/de/4685-kaufen-total-war-three-kingdoms-yellow-turban-rebellion-pc-spiel-steam-europe/)。*

- 青绿植被、湿润空气、峰林与曲流表现南方地貌。
- 城池由完整建筑群表达，而非以单一大型宫殿代替。
- 建筑体量与空间位置具有可读性，但不压倒自然景观。
- 村寨、桥梁、农田及林间道路共同表现人类活动。

### 3.4 海岸与水系

![海岸线、森林与山地](references/07-coastline.jpg)

*图 7：海岸区域宣传截图。弯曲海岸、陆地高低变化及植被自然过渡。来源：[GeForce NOW 游戏页面](https://gfn.ru/en/games/total-war-three-kingdoms/)。*

- 海湾、河口、浅滩、岬角和礁石形成不规则轮廓。
- 水深和底质影响水体颜色，海岸过渡不应生硬。
- 港口应位于适宜靠泊且连接陆上交通的地点。

### 3.5 季节变化

![冬季战役地图](references/13-winter-landscape.jpg)

*图 8：冬季北方地区战役地图。寒冷色调、积雪与深色林地形成季节差异。来源：[TechSpot 游戏评测](https://www.techspot.com/review/1854-total-war-three-kingdoms/)。*

- 春季：新生植被、嫩绿树冠、湿润空气。
- 夏季：深绿色森林、充沛水量、明亮阳光。
- 秋季：橙红落叶、金黄农田、温暖光线。
- 冬季：局部积雪、落叶乔木、冷色空气与裸露岩石。
- 季节表现应尊重地域、海拔及坡向，不能仅使用统一色彩滤镜。

### 3.6 光照、空气透视与战略视角

![黄昏河谷实机画面](references/16-dusk-campaign.jpg)

*图 9：河谷、城镇及行军单位在暖色光照下形成远近层次。来源：[SEGA《A World Betrayed》官方新闻稿](https://sega.prezly.com/a-world-betrayed-announced-for-total-war-three-kingdoms)。*

- 高空视角强调区域关系，低空视角强调场景质感。
- 远山的饱和度、对比度与细节随距离降低。
- 光影服务于地形辨识，不应以浓雾或重度动态模糊遮挡地图。
- 河流、道路与建筑轮廓在自然环境中仍然容易识别。

## 4. 官方地图美术作品集

Creative Assembly 的官方 ArtStation 作品集明确标注：Greg Smith 负责战略地图环境，Anya Jo Elvidge 负责聚落、植被等内容。其个人作品集也说明了建筑、道具、部分山体及地图场景布置方面的职责。

| 美术资源 | 官方作品链接 |
| --- | --- |
| 春季地形 | [Spring](https://creativeassembly.artstation.com/projects/dOP16J) |
| 秋季地形 | [Autumn](https://creativeassembly.artstation.com/projects/3oBOrD) |
| 冬季地形 | [Winter](https://creativeassembly.artstation.com/projects/xzwGrE) |
| 海岸线 | [Coastline](https://creativeassembly.artstation.com/projects/OyJWBk) |
| 黄河 | [Yellow River](https://creativeassembly.artstation.com/projects/lVawKJ) |
| 水稻农田 | [Rice](https://creativeassembly.artstation.com/projects/3oBOx2) |
| 温带地貌 | [Temperate](https://creativeassembly.artstation.com/projects/0XDGOV) |
| 地图设计师作品合集 | [Anya Jo Elvidge](https://www.artstation.com/artwork/w84Qag) · [个人作品站](https://anyatheartist.artstation.com/projects/w84Qag) |

其他参考：[Steam 官方游戏页](https://store.steampowered.com/app/779340/Total_War_THREE_KINGDOMS/) · [Steam 玩家截图社区](https://steamcommunity.com/app/779340/screenshots/) · [官方引擎预告片](https://www.youtube.com/watch?v=z1ARRMUobNU) · [Intel/Creative Assembly 图形技术资料](https://www.intel.com/content/dam/develop/external/us/en/documents/instancing-and-oit-in-total-war-three-kingdoms-807276.pdf)。

---

## 5. 说明与版权

本文为公开作品的视觉分析与原创设计提示词，并非原游戏官方建模参数、引擎规格或资产清单。参考图片以仓库内文件方式展示，版权归原权利人。仅供美术研究与视觉参考，不表示授权将图片作为游戏资产复用。来源及存档状态见 [图片来源清单](references/SOURCES.md)。官方 ArtStation 页面和个人美术作品集不代表素材可自由商用或直接复用。
