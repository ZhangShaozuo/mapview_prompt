# 南中 · V3.5 复验

基线为 main 的 28a4084。改前与改后均从独立离线文件取景。机位、年份组、季节、设备和净空分别见[改前](before/log.json)与[改后](after/log.json)。索引从 0 开始，秋季为 2。首镜地名 18 → 19 项，主林 179339 → 196420 株。

## 关字实景

机位 | 旧版 | 新版 | 无路地表
---|---|---|---
first | [before](before/first.jpg) | [after](after/first.jpg) | —
qiong | [before](before/qiong.jpg) | [after](after/qiong.jpg) | —
town | [before](before/town.jpg) | [after](after/town.jpg) | —
shore | [before](before/shore.jpg) | [after](after/shore.jpg) | —
lake | [before](before/lake.jpg) | [after](after/lake.jpg) | —
trail | [before](before/trail.jpg) | [after](after/trail.jpg) | [natural](natural/trail.jpg)
top | [before](before/top.jpg) | [after](after/top.jpg) | [natural](natural/top.jpg)
bank | — | [after](after/bank.jpg) | —
reverse | — | [after](after/reverse.jpg) | —
high | — | [after](after/high.jpg) | —
down | — | [after](after/down.jpg) | [natural](natural/down.jpg)
wood | — | [after](after/wood.jpg) | —
an | — | [after](after/an.jpg) | —
west | — | [after](after/west.jpg) | —
east | — | [after](after/east.jpg) | —
seam | — | [after](after/seam.jpg) | —
silk | — | [after](after/silk.jpg) | —

[横断面图](sections.svg) · [测点与原始读数](sections.json)。垂直比例逐行自适应。以各路干地中心线最大挖深点取法向断面，坡比是压缩地形相邻采样之比，不能换算成古道实测坡度。自然图回填整形前高程并移除构件、植被与路色，保留天然峡口与地貌推演。

## 连续游览

* [lu](lu.webm) · 96 帧，12 帧/秒，播放复读 480 / 270 / 8（宽、高、秒）。最小采样净空 0.115。
* [dian](dian.webm) · 96 帧，12 帧/秒，播放复读 480 / 270 / 8（宽、高、秒）。最小采样净空 0.115。

[逐帧眼位](flight.json)。固定步长，只验画面，不代替实时操作测试。

## 软件渲染

Intel(R) Xeon(R) Gold 6278C CPU @ 2.60GHz，Chrome 159.0.8154.113，ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)。新进程到撤封面 31208.6 ms。视口 1920×1080，停稳 1520×856。沿用软件后备路径，运动中临时调节分辨率。首帧指测试开始后的第一对回调间隔，不代表首次输入到屏幕显示的延迟。

轨迹 | 尺寸 | 秒 | FPS | 首帧 ms | P95 ms | >100 ms | 最慢 ms | 停稳 ms | 堆起/峰/末 MiB | 近景末 MiB | 地形块末
---|---|---|---|---|---|---|---|---|---|---|---
密林低飞 | 536×302 | 30.45 | 1.15 | 16.70 | 1800.00 | 33 | 1966.50 | 4326.30 | 115.03/116.28/115.33 | 1.67 | 129
隔峡远眺 | 536×302 | 30.55 | 1.28 | 16.70 | 966.70 | 37 | 983.30 | 3870.70 | 121.91/128.38/122.39 | 1.62 | 293
渡头环视 | 536×302 | 30.03 | 1.90 | 16.70 | 866.70 | 54 | 1483.30 | 2497.50 | 123.42/127.20/120.60 | 1.47 | 203
滇池缩放 | 536×302 | 30.05 | 0.93 | 16.80 | 1566.60 | 26 | 1666.60 | 5415.70 | 121.90/134.00/115.18 | 1.72 | 254
跨区往返 | 536×302 | 30.20 | 1.52 | 16.70 | 866.60 | 43 | 1399.90 | 3738.50 | 117.79/157.56/118.97 | 2.36 | 240
郡县湖滨 | 536×302 | 30.13 | 1.46 | 16.70 | 800.00 | 42 | 1033.30 | 3635.80 | 120.42/127.92/114.82 | 2.73 | 131

[原始帧统计](bench.json)。三项目标同时达标 0/6。软件光栅化仍需处理远山、林冠、阴影及水面反射，未分离驱动与调度开销。堆采样为 JS 使用量，排除显存。地形块为主图顶点缓存，每块约 56 KiB。主林、建筑、碰撞和阴影仍有全图常驻成本。

实体显卡本轮待测。旧机器的结果见[同机复测](../../retest/README.md)，不作本轮对照值。
