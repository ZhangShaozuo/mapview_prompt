# 三道 · V3.5 复验

基线为 main 的 28a4084。改前与改后均从独立离线文件取景。机位、年份组、季节、设备和净空分别见[改前](before/log.json)与[改后](after/log.json)。索引从 0 开始，秋季为 2。首镜地名 73 → 78 项，主林 161700 → 161691 株。

## 关字实景

机位 | 旧版 | 新版 | 无路地表
---|---|---|---
bao | [before](before/bao.jpg) | [after](after/bao.jpg) | —
deck | [before](before/deck.jpg) | [after](after/deck.jpg) | —
jie | [before](before/jie.jpg) | [after](after/jie.jpg) | —
jian | [before](before/jian.jpg) | [after](after/jian.jpg) | [natural](natural/jian.jpg)
chengdu | [before](before/chengdu.jpg) | [after](after/chengdu.jpg) | —
tong | [before](before/tong.jpg) | [after](after/tong.jpg) | —
crest | [before](before/crest.jpg) | [after](after/crest.jpg) | —
trial | [before](before/trial.jpg) | [after](after/trial.jpg) | [natural](natural/trial.jpg)
zi | [before](before/zi.jpg) | [after](after/zi.jpg) | [natural](natural/zi.jpg)
quay | [before](before/quay.jpg) | [after](after/quay.jpg) | —
plain | [before](before/plain.jpg) | [after](after/plain.jpg) | —
weir | — | [after](after/weir.jpg) | —
ford | — | [after](after/ford.jpg) | —
han | — | [after](after/han.jpg) | —
mei | — | [after](after/mei.jpg) | —
niu | — | [after](after/niu.jpg) | [natural](natural/niu.jpg)
zi2 | — | [after](after/zi2.jpg) | [natural](natural/zi2.jpg)
long | — | [after](after/long.jpg) | [natural](natural/long.jpg)
jianBack | — | [after](after/jianBack.jpg) | —
jianSky | — | [after](after/jianSky.jpg) | —
yang | — | [after](after/yang.jpg) | —
yangBack | — | [after](after/yangBack.jpg) | —
yangSky | — | [after](after/yangSky.jpg) | —
san | — | [after](after/san.jpg) | —
sanBack | — | [after](after/sanBack.jpg) | —
sanSky | — | [after](after/sanSky.jpg) | —
bai | — | [after](after/bai.jpg) | —
baiBack | — | [after](after/baiBack.jpg) | —
baiSky | — | [after](after/baiSky.jpg) | —
tongBack | — | [after](after/tongBack.jpg) | —
tongSky | — | [after](after/tongSky.jpg) | —
farm | — | [after](after/farm.jpg) | —

[横断面图](sections.svg) · [测点与原始读数](sections.json)。垂直比例逐行自适应。以各路干地中心线最大挖深点取法向断面，坡比是压缩地形相邻采样之比，不能换算成古道实测坡度。自然图回填整形前高程并移除构件、植被与路色，保留天然峡口与地貌推演。

## 连续游览

* [gorge](gorge.webm) · 96 帧，12 帧/秒，播放复读 480 / 270 / 8（宽、高、秒）。最小采样净空 0.115。
* [weir](weir.webm) · 96 帧，12 帧/秒，播放复读 480 / 270 / 8（宽、高、秒）。最小采样净空 0.115。

[逐帧眼位](flight.json)。固定步长，只验画面，不代替实时操作测试。

## 软件渲染

Intel(R) Xeon(R) Gold 6278C CPU @ 2.60GHz，Chrome 159.0.8154.113，ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)。新进程到撤封面 19370.6 ms。视口 1920×1080，停稳 1520×856。沿用软件后备路径，运动中临时调节分辨率。首帧指测试开始后的第一对回调间隔，不代表首次输入到屏幕显示的延迟。

轨迹 | 尺寸 | 秒 | FPS | 首帧 ms | P95 ms | >100 ms | 最慢 ms | 停稳 ms | 堆起/峰/末 MiB | 近景末 MiB | 地形块末
---|---|---|---|---|---|---|---|---|---|---|---
剑阁横拖 | 536×302 | 30.72 | 0.98 | 16.80 | 1383.30 | 28 | 1416.60 | 5135.70 | 145.20/155.13/125.76 | 0.52 | 197
栈道俯仰 | 536×302 | 30.35 | 0.86 | 16.60 | 1366.50 | 24 | 1399.90 | 8347.90 | 146.01/146.70/145.20 | 0.85 | 201
成都缩放 | 536×302 | 30.38 | 1.38 | 16.60 | 833.20 | 40 | 866.60 | 5702.10 | 154.13/154.70/125.92 | 2.69 | 151
密田低飞 | 536×302 | 30.60 | 1.50 | 16.60 | 783.30 | 45 | 1083.30 | 3495.10 | 125.75/127.27/126.76 | 2.58 | 141
跨区往返 | 536×302 | 30.32 | 1.45 | 16.70 | 800.00 | 43 | 816.70 | 3004.80 | 127.59/162.15/175.50 | 2.19 | 202
堰口分流 | 536×302 | 30.22 | 1.56 | 16.70 | 750.00 | 45 | 1350.00 | 3176.80 | 140.29/149.51/144.24 | 2.08 | 155

[原始帧统计](bench.json)。三项目标同时达标 0/6。软件光栅化仍需处理远山、林冠、阴影及水面反射，未分离驱动与调度开销。堆采样为 JS 使用量，排除显存。地形块为主图顶点缓存，每块约 56 KiB。主林、建筑、碰撞和阴影仍有全图常驻成本。

实体显卡本轮待测。旧机器的结果见[同机复测](../../retest/README.md)，不作本轮对照值。
