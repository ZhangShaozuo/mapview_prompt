# 北疆 · V3.5 复验

基线为 main 的 28a4084。改前与改后均从独立离线文件取景。机位、年份组、季节、设备和净空分别见[改前](before/log.json)与[改后](after/log.json)。索引从 0 开始，秋季为 2。首镜地名 19 → 20 项，主林 26020 → 49899 株。

## 关字实景

机位 | 旧版 | 新版 | 无路地表
---|---|---|---
first | [before](before/first.jpg) | [after](after/first.jpg) | —
pass | [before](before/pass.jpg) | [after](after/pass.jpg) | [natural](natural/pass.jpg)
loess | [before](before/loess.jpg) | [after](after/loess.jpg) | [natural](natural/loess.jpg)
cut | [before](before/cut.jpg) | [after](after/cut.jpg) | [natural](natural/cut.jpg)
land | [before](before/land.jpg) | [after](after/land.jpg) | —
dune | [before](before/dune.jpg) | [after](after/dune.jpg) | —
grass | [before](before/grass.jpg) | [after](after/grass.jpg) | —
ruin | [before](before/ruin.jpg) | [after](after/ruin.jpg) | —
back | — | [after](after/back.jpg) | —
gobi | — | [after](after/gobi.jpg) | —
ripple | — | [after](after/ripple.jpg) | —
camp | — | [after](after/camp.jpg) | —
pebble | — | [after](after/pebble.jpg) | —
sand | — | [after](after/sand.jpg) | —
ford | — | [after](after/ford.jpg) | —
seam | — | [after](after/seam.jpg) | —
east | — | [after](after/east.jpg) | —

[横断面图](sections.svg) · [测点与原始读数](sections.json)。垂直比例逐行自适应。以各路干地中心线最大挖深点取法向断面，坡比是压缩地形相邻采样之比，不能换算成古道实测坡度。自然图回填整形前高程并移除构件、植被与路色，保留天然峡口与地貌推演。

## 连续游览

* [loessRoad](loessRoad.webm) · 96 帧，12 帧/秒，播放复读 480 / 270 / 8（宽、高、秒）。最小采样净空 0.115。
* [wind](wind.webm) · 96 帧，12 帧/秒，播放复读 480 / 270 / 8（宽、高、秒）。最小采样净空 0.115。

[逐帧眼位](flight.json)。固定步长，只验画面，不代替实时操作测试。

## 软件渲染

Intel(R) Xeon(R) Gold 6278C CPU @ 2.60GHz，Chrome 159.0.8154.113，ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)。新进程到撤封面 23745.6 ms。视口 1920×1080，停稳 1520×856。沿用软件后备路径，运动中临时调节分辨率。首帧指测试开始后的第一对回调间隔，不代表首次输入到屏幕显示的延迟。

轨迹 | 尺寸 | 秒 | FPS | 首帧 ms | P95 ms | >100 ms | 最慢 ms | 停稳 ms | 堆起/峰/末 MiB | 近景末 MiB | 地形块末
---|---|---|---|---|---|---|---|---|---|---|---
草原远眺 | 536×302 | 30.30 | 2.08 | 16.70 | 649.90 | 60 | 949.90 | 2621.70 | 290.25/305.48/154.61 | 1.73 | 270
低掠草丛 | 536×302 | 30.08 | 2.33 | 16.70 | 783.30 | 68 | 900.00 | 2011.80 | 142.68/155.36/121.42 | 2.94 | 151
河套缩放 | 536×302 | 30.32 | 1.55 | 16.60 | 766.60 | 45 | 1083.20 | 3376.90 | 125.55/134.22/122.65 | 2.84 | 223
越阴山 | 536×302 | 30.12 | 2.49 | 16.60 | 483.40 | 71 | 850.00 | 2314.20 | 122.73/132.61/132.00 | 3.09 | 160
跨区往返 | 536×302 | 30.13 | 2.29 | 50.00 | 566.60 | 67 | 666.60 | 2456.80 | 129.10/161.69/136.47 | 2.49 | 127
河套城渡 | 536×302 | 30.17 | 1.69 | 16.70 | 766.60 | 49 | 1083.30 | 3371.30 | 124.90/137.03/134.54 | 3.12 | 163

[原始帧统计](bench.json)。三项目标同时达标 0/6。软件光栅化仍需处理远山、林冠、阴影及水面反射，未分离驱动与调度开销。堆采样为 JS 使用量，排除显存。地形块为主图顶点缓存，每块约 56 KiB。主林、建筑、碰撞和阴影仍有全图常驻成本。

实体显卡本轮待测。旧机器的结果见[同机复测](../../retest/README.md)，不作本轮对照值。
