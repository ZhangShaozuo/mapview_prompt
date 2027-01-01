# 阶段 B · 建筑组合试做

仅作开发自检。以下各行均为秋季、白天、1280 × 720，距离 6.3、方位 0.295、俯角 0.79，锚点取地表 +0.14。院内另用同机位补拍，原遮挡视角保留在各目录的 Near 图。后续施工以各图独立成品为准。相机姿态和文件摘要见各目录下三份 JSON。

|原型|旧|新|剥离环境及主墙|院内|设计取舍|
|---|---|---|---|---|---|
|南郑|[旧](prototypes/before/nz.jpg)|[新](prototypes/after/nz.jpg)|[构成](prototypes/forms/nz.jpg)|[近](prototypes/after/nzYard.jpg)|贯通的东西车街。北署后堂、两庑与分院，西侧小仓、东南粮运、南排面向里巷。|
|沔阳|[旧](prototypes/before/my.jpg)|[新](prototypes/after/my.jpg)|[构成](prototypes/forms/my.jpg)|[近](prototypes/after/myYard.jpg)|分路沿北，另从南侧接卸载栈埠，井与货担避开车辙。加门和岸坡栈板是功能推定。|
|乐城|[旧](prototypes/before/lc.jpg)|[新](prototypes/after/lc.jpg)|[构成](prototypes/forms/lc.jpg)|[近](prototypes/after/lcYard.jpg)|兵舍前有兵器架，背靠东门留架空小仓，和南郑的分院区别。城址争议沿用原注。|
|成都|[旧](prototypes/before/cd.jpg)|[新](prototypes/after/cd.jpg)|[构成](prototypes/forms/cd.jpg)|[近](prototypes/after/cdYard.jpg)|西市和东南织作分开。南桥直通内街。保留北门桥市及南岸织机。|
|滇池|[旧](prototypes/before/dian.jpg)|[新](prototypes/after/dian.jpg)|[构成](prototypes/forms/dian.jpg)|[近](prototypes/after/dianYard.jpg)|湖埠内侧一组长脊木屋、架空粮舍与工作棚，仍是局部院落，不据此推定全城围墙。|
|江陵|[旧](prototypes/before/jl.jpg)|[新](prototypes/after/jl.jpg)|[构成](prototypes/forms/jl.jpg)|[近](prototypes/after/jlYard.jpg)|码头、南门、仓街交叉，两排檐廊相向，主街另通大仓。|

[三道四处](prototypes/check/three-check.json) · [江陵](prototypes/check/jing-check.json) · [沔阳水门](prototypes/check/沔阳-S-gate.jpg) · [南郑西门](prototypes/check/南郑-W-gate.jpg) · [江陵北门](prototypes/check/江陵-N-gate.jpg) · [考古类比](BASE.md)

构件采用同一套夯层、收分、压顶、内折门扇和承梁门墩。各角按干道定位，门深与檐出根据过车、守望或署前门区变化。墙体两端均延至门墩内，折角截面共享。九点抽测基础，四段墙端与门宽比对，72 步镜头环绕，正反各三条路线经过门洞。曾因井架、挑担和江陵仓栏过近回退修改，沔阳南门另清出装卸坡道上三棵树。几何通行针对相机，并非人车行军模拟。

使用此提交运行 `node plates37.cjs`、`node ramparts37.cjs three prototype 南郑,沔阳,乐城,成都` 与 `node ramparts37.cjs jing prototype 江陵`。旧图来自 47af2e3。构成图以独立页面参数 plate=forms 排除未选分组及地形，保留院墙、构造、巷道和局部作业。不是随机盲测，也未取得外部评审。此阶段保留在工作分支。
