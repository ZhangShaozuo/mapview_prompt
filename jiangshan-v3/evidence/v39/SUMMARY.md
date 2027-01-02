# 六图试游 · 自检汇总

每个入口只需相应的一份 HTML。工作分支的记录可沿提交回退。表内的 P95 是本轮首组八轨中的最高值，超过 100 ms 的帧按八轨合计。首载各取一次。每项链接下有试游散列、同机三期对照和实录。

| 试游 | 城郭 / 门 | 行程 / 查询 | 首载 ms | P95 ms | 长帧 | 峰值 MiB | 证据 |
|---|---:|---:|---:|---:|---:|---:|---|
| [三道](three/三道整肃试游.html) | 20 / 49 | 30 / 59 | 4819 | 16.9 | 0 | 219 | [检查](three/CHECK.md) · [史地](three/HISTORY.md) · [地名](three/names.tsv) · [实拍](three/map/) |
| [北疆](north/北疆整肃试游.html) | 1 / 3 | 17 / 21 | 5087 | 17.0 | 1 | 128 | [检查](north/CHECK.md) · [史地](north/HISTORY.md) · [地名](north/names.tsv) · [实拍](north/map/) |
| [南中](south/南中整肃试游.html) | 5 / 11 | 23 / 20 | 8125 | 16.9 | 0 | 385 | [检查](south/CHECK.md) · [史地](south/HISTORY.md) · [地名](south/names.tsv) · [实拍](south/map/) |
| [河洛](heluo/河洛整肃试游.html) | 5 / 14 | 19 / 19 | 4335 | 16.9 | 0 | 158 | [检查](heluo/CHECK.md) · [史地](heluo/HISTORY.md) · [地名](heluo/names.tsv) · [实拍](heluo/map/) |
| [汉沔](han/汉沔整肃试游.html) | 4 / 11 | 21 / 18 | 3106 | 16.9 | 0 | 230 | [检查](han/CHECK.md) · [史地](han/HISTORY.md) · [地名](han/names.tsv) · [实拍](han/map/) |
| [荆江](jing/荆江整肃试游.html) | 4 / 13 | 21 / 18 | 2642 | 16.9 | 0 | 561 | [检查](jing/CHECK.md) · [史地](jing/HISTORY.md) · [地名](jing/names.tsv) · [实拍](jing/map/) |

按各包分别计数，跨图重复的城郭也参与测试。共 39 处城郭、101 道城门、131 个行程镜位和 155 项地名查询。外部盲辨题共 56 幅，表单已测试，尚无外部答案。峰值为 JS 堆，未包含全部显存。

北疆首组末轨曾出现 1024.5 ms 停顿。[末轨复跑](north/repeat.json)与[八轨整组复跑](north/control.json)均未复现。保留原异常，尚不能解释成因。北疆、南中旧基准有部分时段并行采样。另有[北疆 150 秒记录](north/extended.json)及[三道两堡与交替冷启动对照](speed/README.md)。三道八轨单次首载仍慢于旧基准。各机位的通行检查、逐帧时间和局部绕行筛查均不能证明全部自由镜头没有遮挡、突跳或可攀绕路径。
