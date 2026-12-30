# 江山行 · 南中 · 越巂宽谷与湖滨县邑

[离线文件](../../../江山行-南中.html) · [实景、游览和性能表](RESULTS.md) · [空目录操作](offline.json) · [鼠标与固定视野负载](explore.json) · [选景册](../../../../ATLAS.md)

225 年秋从泸水开始。按 Z 走越巂，按 X 回到五月，按 C 沿高原村田进入湖盆。按 / 寻「朱提」可走僰道南线，寻「味县」可看河桥到内院的路。进入五月后，渡口增加军船与运粮队，味县东侧的治所院落不显示。换季不改变建置。

* [越巂下泸、渡江登岸](lu.webm) · [山口沿湖田到滇池县与船埠](dian.webm)
* [邛都宽谷](after/qiong.jpg) · [味县与桥](after/town.jpg) · [滇池县](after/shore.jpg) · [湖面](after/lake.jpg)
* [折返道无路地表](natural/trail.jpg) · [旧版](before/trail.jpg) · [本版](after/trail.jpg) · [泸水上方](after/down.jpg)
* [与三道的接点](JOINS.md) · [改前行程记录](before/log.json)

邛都的院落与粮仓顺河排列。味县把县市和郡署分开，桥和东西道在南侧相接。滇池县保留小舟、晾架和湿地，岸后另有高脚仓、陶器场与低院。泸水明坡偏干，湿润中高坡秋季保留更大的常绿冠层。

泸水两侧的坡面原本超出河流距离场的计算范围，现扩到 12 个图内单位。沿原有控制点分段搜索低坡度通路，保留折返和旧道断段。用铺路前地形测坡，再将选定的控制点写入源码。12 条路线的干地坡比峰值均小于 1，僰道约 0.97，西道约 0.98，仍属陡峻。道路宽度、哪一处确有石阶和驮队通行能力都需进一步核验。

重叠区 3 条补充剖面共 705 点，高程和道路一致。水系距离有 74 个差异，林缘占格分别差 2、3、1 格。水系距离包含岸外正值，不能据此直接判定有 74 处断流。逐条河道的水面接合、季节岸线及植被根点未完全核平。

## 历史地点清单

| 史源、时间 | 入口与地望 | 表现及未决项 |
|---|---|---|
| [《后主传》](https://zh.wikisource.org/wiki/三國志/卷33)、[《诸葛亮传》](https://zh.wikisource.org/wiki/三國志/卷35)，225 | 成都、犍为、安上、泸水 | 已建成，渡址有争议。岷水河市至安上绕山，不与僰道南行合成同一路军。五月按改置前理解，秋览采用平定后索引。 |
| [《张嶷传》](https://zh.wikisource.org/wiki/三國志/卷43)，追述 | 越巂郡、邛都、旄牛旧道 | 已建成。邛都在安宁河宽谷，谷南趋泸水。旄牛旧路保留断段，不提前绘制后来恢复的亭驿。城郭与仓院推定。 |
| [《华阳国志·南中志》](https://zh.wikisource.org/wiki/華陽國志/卷四) | 朱提、僰道 | 朱提取昭通盆地方向，已建交换场和小聚落。由僰道向南越山，完整郡治待核。 |
| 同上及[曲靖建置沿革](https://www.qjdwgk.gov.cn/content/202302/13/c685091.html) | 味县、建宁郡 | 已建成。滇池东北，味县以桥市衔接东西通道。南中平定后改益州郡为建宁，郡署的样式、确切迁治时间待核。 |
| [滇池区域考古访谈](https://www.cnmuseum.com/cn/report/2404/2404-1.htm)，汉代至蜀汉 | 滇池、滇池县、湖埠 | 已建成。县取晋宁河泊所附近，湖东南岸分布村田、仓院和舟埠。早期遗存不等于 225 年县城边界。 |
| [《后主传》](https://zh.wikisource.org/wiki/三國志/卷33)、[《南中志》](https://zh.wikisource.org/wiki/華陽國志/卷四) | 云南郡、永昌郡、牂牁郡 | 西道指向新置云南郡，再往永昌。东道从味县通牂牁方向。通道和交易点已建成，远端郡治图外，古道走向待核。 |

## 复验

从 jiangshan-v3 运行。打包、断面与实景按序生成，基准图保留在 before 目录。使用安装了 Chrome、Playwright 的 Node 环境。

```sh
node pack.cjs south
node sections.cjs south
node proof.cjs after south
node proof.cjs natural south
node explore35.cjs south
node journey.cjs south
node offline.cjs south
node bench.cjs 30 evidence/v35/south/bench.json south
node measure35.cjs south
```
