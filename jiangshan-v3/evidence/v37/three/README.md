# 三道 · V3.7 阶段 C 在制

**开发自检已记录，独立美术评审待测，未发布。** 基线 47af2e3。阶段 A 为 4d046ea，阶段 B 为 01073d7，阶段 C 可运行源码为 4aba028。若需还原 V3.6 整图与原证据，使用 47af2e3 的独立副本。

- [离线试用](../../../江山行-三道.html) · [设计、依据及争议](DESIGN.md) · [逐点前后对照](compare.html) · [记录与全部图像索引](records.md) · [清册](inventory.json)
- [南郑西门实机](walk1.mp4) · [成都南门实机](walk2.mp4) · [审阅题集](review/exam/index.html)。独立体验时只复制 review/exam 文件夹，和 [答案键](review/key.json) 隔离。两组各十题，仅覆盖三道。没有参与者数据，不能推断识别率。
- [几何](geometry.json) · [城门](defense/three-check.json) · [入口](index-check.json) · [媒体核对](verify.json) · [地表核对](land-check.json) · [接点](contacts.md) · [北疆](edges/north/seam.json) · [南中](edges/south/seam.json)。
- [实体显卡](bench.json) · [软件渲染](soft.json)。旧版软件后备路径沿用静止 1520 × 856、移动 536 × 302，实测只有 6.08–9.59 FPS，超过 100 ms 共 1780 帧。集显待测。原生 1080p 显卡成绩另列，不能移用。measure-before-pier、bench-before-forest 和 soft-before-forest 各自对应修改前的试跑，摘要不同，不计入最终测量。

## 定点复核

- 20 座城堡、47 道门，每门双向各三条镜头线路。原路网审计 49 次交叉与门的计数口径不同。门外有地形约束，祁山堡和上邽不能在同一低高度无阻环绕。近景仍可看到微缩材质与部分硬直的崖纹。城墙收口、地域辨识、人物与门楼比例须外部观看。
- 改前后各 67 个既有机位，另有 53 个清册点、12 个街景机位。院落误入镜头的补拍在参考版同时重拍。关隘旧景另见 [剑阁](jian.jpg)、[阳平](yang.jpg)、[散关](san.jpg)、[白水](bai.jpg)、[潼关](tong.jpg)。[都江堰](mouth.jpg)和[田渠](plain.jpg)沿用分水渠网。
- 首轮发现南中接边有 454 个高程样本不同。城市阴影现在延后到原始森林生成后施加。forest-mask.json 为 47af2e3 可生树的格子里旧建筑阴影的稀疏记录。固定成都耕整随机序列。重新逐点比对三道高度和布置庭木前的林木位置，接边样本无差异。子午坡的旧台地整形仍在，[阶段断面](profiles.svg)未作平滑掩饰。

## 从源码复测

在 jiangshan-v3 中运行，复测会重新生成同名记录，保留本提交后在独立副本复现。需要 Chrome、Playwright 和 FFmpeg。

```powershell
$env:V37='1'
$env:RESULT_DIR='evidence/v37/'
node audit.cjs evidence/v37/three/geometry.json
node pack.cjs three
node offline.cjs three
node recheck.cjs three
node entry37.cjs
node sections36.cjs
node land37.cjs
node ramparts37.cjs three all
node review37.cjs three
node walk36.cjs three
node bench.cjs 30 evidence/v37/three/bench.json three
$env:SOFTWARE='1'
node bench.cjs 30 evidence/v37/three/soft.json three
Remove-Item Env:SOFTWARE
node register37.cjs three
node verify37.cjs three
$env:RESULT_DIR='evidence/v37/three/edges/'
foreach($k in @('north','south')){ node seam36.cjs $k; node joins.cjs $k }
```

## 后续边界

阶段 D 先南中再北疆。南中需核实滇池仓院下的人物与搭接、味县随行程启闭、朱提和邛都的防线及坡地基础。派生图重用三道模型时，先将防线记录和院落坐标按继承带分开，避免拿父图坐标验收。南中与荆江 HTML 只保留阶段 B 样本，北疆、河洛和汉沔仍是旧图。其余图尚未随阶段 C 共享源码重新打包。不得将此分支整体合入 main。
