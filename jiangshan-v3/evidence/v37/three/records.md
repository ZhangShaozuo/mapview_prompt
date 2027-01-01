# 三道 · 复测记录

开发自检。独立评审待测。

[离线文件](../../../江山行-三道.html) · [逐点对照](compare.html) · [清册](inventory.json) · [防线](defense/three-check.json) · [离线运行](offline.json) · [搜索与季节](checks.json) · [无提示题集](review/exam/index.html) · [答案单独保存](review/key.json)

SHA-256 为 `edba6977d1429aecf44eb482466e587150eb4340ae23ef1ca3f4970d04ad8b14`。清册 53 行，包含附属节点。对照页按实拍配对，画布 1280 × 720，秋日 0.375。旧版基准 47af2e3。相机见 [旧](reference/three-base.json) 与 [新](streets/three-detail.json)。

## 自由操作

- [实录 1](walk1.mp4)　33.59 秒 · [操作与镜头](walk1.json)。起始定位后实发键鼠，按合成器时间取帧编码。
- [实录 2](walk2.mp4)　34.81 秒 · [操作与镜头](walk2.json)。起始定位后实发键鼠，按合成器时间取帧编码。

## 性能

[原始帧间隔](bench.json) · [V3.6 基线](../../v36/three/bench.json)。ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002520) Direct3D11 vs_5_0 ps_5_0, D3D11)。Chrome 159.0.8154.113，与旧版设备和浏览器匹配为 是。原生 1920 × 1080，空闲回调 48.15 Hz，非面板物理刷新率。首载 4652.50 ms，相对原版 13.16%。内存取 JS 堆，不含驱动显存，停稳不代表强制回收。

|轨迹|FPS|P95 ms|>100ms|首动 / 停稳 ms|堆峰 / 终值 MiB|较原 P95 / 峰值|
|---|---:|---:|---:|---:|---:|---:|
|剑阁横拖|59.951279171679275|16.90|0|16.50 / 51.20|376.02 / 358.85|-0.00% / 9.04%|
|栈道俯仰|59.95127917167926|16.90|0|16.60 / 51.60|415.52 / 399.17|0.00% / 8.61%|
|成都缩放|59.951279171679275|16.90|0|16.70 / 268.10|458.79 / 437.14|0.60% / 8.06%|
|密田低飞|59.95067981871501|16.90|0|16.70 / 67.00|462.41 / 133.18|0.60% / 8.01%|
|跨区往返|59.9508796017049|16.90|0|16.70 / 50.80|167.36 / 145.00|0.60% / 9.89%|
|堰口分流|59.95087960170484|16.90|0|16.80 / 51.00|157.50 / 141.77|0.60% / 6.81%|
|南郑门市|59.95067981871501|16.90|0|16.80 / 51.10|154.34 / 141.04|0.60% / 5.19%|
|成都桥门内外|59.9508796017049|16.90|0|16.80 / 50.50|162.18 / 139.46|新增|

## 设防点

主防线四段端点、基础、转角、门墩和双向净空由程序复测。墙外接续与具体城址仍需结合实景和史料判断。

|地点|全圈|四向|门道近景|
|---|---|---|---|
|郿|[俯视](defense/郿-top.jpg)|[N](defense/郿-N.jpg) [E](defense/郿-E.jpg) [S](defense/郿-S.jpg) [W](defense/郿-W.jpg)|[E](defense/郿-E-gate.jpg) [W](defense/郿-W-gate.jpg)|
|槐里|[俯视](defense/槐里-top.jpg)|[N](defense/槐里-N.jpg) [E](defense/槐里-E.jpg) [S](defense/槐里-S.jpg) [W](defense/槐里-W.jpg)|[E](defense/槐里-E-gate.jpg) [W](defense/槐里-W-gate.jpg)|
|汉城|[俯视](defense/汉城-top.jpg)|[N](defense/汉城-N.jpg) [E](defense/汉城-E.jpg) [S](defense/汉城-S.jpg) [W](defense/汉城-W.jpg)|[E](defense/汉城-E-gate.jpg) [W](defense/汉城-W-gate.jpg)|
|乐城|[俯视](defense/乐城-top.jpg)|[N](defense/乐城-N.jpg) [E](defense/乐城-E.jpg) [S](defense/乐城-S.jpg) [W](defense/乐城-W.jpg)|[E](defense/乐城-E-gate.jpg) [W](defense/乐城-W-gate.jpg)|
|祁山堡|[俯视](defense/祁山堡-top.jpg)|[N](defense/祁山堡-N.jpg) [E](defense/祁山堡-E.jpg) [S](defense/祁山堡-S.jpg) [W](defense/祁山堡-W.jpg)|[N](defense/祁山堡-N-gate.jpg) [S](defense/祁山堡-S-gate.jpg)|
|武功|[俯视](defense/武功-top.jpg)|[N](defense/武功-N.jpg) [E](defense/武功-E.jpg) [S](defense/武功-S.jpg) [W](defense/武功-W.jpg)|[E](defense/武功-E-gate.jpg) [W](defense/武功-W-gate.jpg)|
|陈仓|[俯视](defense/陈仓-top.jpg)|[N](defense/陈仓-N.jpg) [E](defense/陈仓-E.jpg) [S](defense/陈仓-S.jpg) [W](defense/陈仓-W.jpg)|[W](defense/陈仓-W-gate.jpg)|
|南郑|[俯视](defense/南郑-top.jpg)|[N](defense/南郑-N.jpg) [E](defense/南郑-E.jpg) [S](defense/南郑-S.jpg) [W](defense/南郑-W.jpg)|[E](defense/南郑-E-gate.jpg) [W](defense/南郑-W-gate.jpg)|
|沔阳|[俯视](defense/沔阳-top.jpg)|[N](defense/沔阳-N.jpg) [E](defense/沔阳-E.jpg) [S](defense/沔阳-S.jpg) [W](defense/沔阳-W.jpg)|[N](defense/沔阳-N-gate.jpg) [E](defense/沔阳-E-gate.jpg) [S](defense/沔阳-S-gate.jpg) [W](defense/沔阳-W-gate.jpg)|
|成固|[俯视](defense/成固-top.jpg)|[N](defense/成固-N.jpg) [E](defense/成固-E.jpg) [S](defense/成固-S.jpg) [W](defense/成固-W.jpg)|[N](defense/成固-N-gate.jpg) [E](defense/成固-E-gate.jpg) [W](defense/成固-W-gate.jpg)|
|上邽|[俯视](defense/上邽-top.jpg)|[N](defense/上邽-N.jpg) [E](defense/上邽-E.jpg) [S](defense/上邽-S.jpg) [W](defense/上邽-W.jpg)|[N](defense/上邽-N-gate.jpg) [W](defense/上邽-W-gate.jpg)|
|冀城|[俯视](defense/冀城-top.jpg)|[N](defense/冀城-N.jpg) [E](defense/冀城-E.jpg) [S](defense/冀城-S.jpg) [W](defense/冀城-W.jpg)|[E](defense/冀城-E-gate.jpg)|
|街亭|[俯视](defense/街亭-top.jpg)|[N](defense/街亭-N.jpg) [E](defense/街亭-E.jpg) [S](defense/街亭-S.jpg) [W](defense/街亭-W.jpg)|[E](defense/街亭-E-gate.jpg) [S](defense/街亭-S-gate.jpg) [W](defense/街亭-W-gate.jpg)|
|汉寿|[俯视](defense/汉寿-top.jpg)|[N](defense/汉寿-N.jpg) [E](defense/汉寿-E.jpg) [S](defense/汉寿-S.jpg) [W](defense/汉寿-W.jpg)|[N](defense/汉寿-N-gate.jpg) [E](defense/汉寿-E-gate.jpg) [S](defense/汉寿-S-gate.jpg)|
|梓潼|[俯视](defense/梓潼-top.jpg)|[N](defense/梓潼-N.jpg) [E](defense/梓潼-E.jpg) [S](defense/梓潼-S.jpg) [W](defense/梓潼-W.jpg)|[N](defense/梓潼-N-gate.jpg) [W](defense/梓潼-W-gate.jpg)|
|涪|[俯视](defense/涪-top.jpg)|[N](defense/涪-N.jpg) [E](defense/涪-E.jpg) [S](defense/涪-S.jpg) [W](defense/涪-W.jpg)|[N](defense/涪-N-gate.jpg) [E](defense/涪-E-gate.jpg) [W](defense/涪-W-gate.jpg)|
|绵竹|[俯视](defense/绵竹-top.jpg)|[N](defense/绵竹-N.jpg) [E](defense/绵竹-E.jpg) [S](defense/绵竹-S.jpg) [W](defense/绵竹-W.jpg)|[E](defense/绵竹-E-gate.jpg) [S](defense/绵竹-S-gate.jpg)|
|江由|[俯视](defense/江由-top.jpg)|[N](defense/江由-N.jpg) [E](defense/江由-E.jpg) [S](defense/江由-S.jpg) [W](defense/江由-W.jpg)|[N](defense/江由-N-gate.jpg) [S](defense/江由-S-gate.jpg)|
|长安|[俯视](defense/长安-top.jpg)|[N](defense/长安-N.jpg) [E](defense/长安-E.jpg) [S](defense/长安-S.jpg) [W](defense/长安-W.jpg)|[N](defense/长安-N-gate.jpg) [E](defense/长安-E-gate.jpg) [S](defense/长安-S-gate.jpg) [W](defense/长安-W-gate.jpg)|
|成都|[俯视](defense/成都-top.jpg)|[N](defense/成都-N.jpg) [E](defense/成都-E.jpg) [S](defense/成都-S.jpg) [W](defense/成都-W.jpg)|[N](defense/成都-N-gate.jpg) [S](defense/成都-S-gate.jpg) [W](defense/成都-W-gate.jpg)|

## 聚落、关口及附属设施

|名称|层级|施工|原图|复测|
|---|---|---|---|---|
|郿|县邑|重建街区及城防|[改前](reference/site0.jpg)|[改后](streets/site0.jpg)|
|槐里|县邑|重建街区及城防|[改前](reference/site1.jpg)|[改后](streets/site1.jpg)|
|汉城|军堡|重建街区及城防|[改前](reference/site2.jpg)|[改后](streets/site2.jpg)|
|乐城|军堡|重建街区及城防|[改前](reference/site3.jpg)|[改后](streets/site3.jpg)|
|祁山堡|军堡|重建街区及城防|[改前](reference/site4.jpg)|[改后](streets/site4.jpg)|
|长安|汉故都、曹魏重镇|重建街区及城防|[改前](reference/site5.jpg)|[改后](streets/site5.jpg)|
|武功|县邑|重建街区及城防|[改前](reference/site6.jpg)|[改后](streets/site6.jpg)|
|陈仓|县邑|重建街区及城防|[改前](reference/site7.jpg)|[改后](streets/site7.jpg)|
|南郑|郡治|重建街区及城防|[改前](reference/site8.jpg)|[改后](streets/site8.jpg)|
|沔阳|县邑|重建街区及城防|[改前](reference/site9.jpg)|[改后](streets/site9.jpg)|
|成固|县邑|重建街区及城防|[改前](reference/site10.jpg)|[改后](streets/site10.jpg)|
|上邽|郡域重邑，治所时段待核|重建街区及城防|[改前](reference/site11.jpg)|[改后](streets/site11.jpg)|
|冀城|县邑|重建街区及城防|[改前](reference/site12.jpg)|[改后](streets/site12.jpg)|
|街亭|驿路据点，按县邑尺度示意，行政等级待核|重建街区及城防|[改前](reference/site13.jpg)|[改后](streets/site13.jpg)|
|汉寿|梓潼郡属县，兼转运与屯守|重建街区及城防|[改前](reference/site14.jpg)|[改后](streets/site14.jpg)|
|梓潼|县邑|重建街区及城防|[改前](reference/site15.jpg)|[改后](streets/site15.jpg)|
|成都|都城|重建街区及城防|[改前](reference/site16.jpg)|[改后](streets/site16.jpg)|
|涪|县邑|重建街区及城防|[改前](reference/site17.jpg)|[改后](streets/site17.jpg)|
|绵竹|县邑|重建街区及城防|[改前](reference/site18.jpg)|[改后](streets/site18.jpg)|
|江由|县邑|重建街区及城防|[改前](reference/site19.jpg)|[改后](streets/site19.jpg)|
|锦里|附属节点|按原布景复核，参见前后图|[改前](reference/site20.jpg)|[改后](streets/site20.jpg)|
|未央宫址|附属节点|按原布景复核，参见前后图|[改前](reference/site21.jpg)|[改后](streets/site21.jpg)|
|散关|关隘|按原布景复核，参见前后图|[改前](reference/site22.jpg)|[改后](streets/site22.jpg)|
|阳平关|关隘|按原布景复核，参见前后图|[改前](reference/site23.jpg)|[改后](streets/site23.jpg)|
|白水关|关隘|按原布景复核，参见前后图|[改前](reference/site24.jpg)|[改后](streets/site24.jpg)|
|潼关|关隘|按原布景复核，参见前后图|[改前](reference/site25.jpg)|[改后](streets/site25.jpg)|
|蒲坂津|附属节点|按原布景复核，参见前后图|[改前](reference/site26.jpg)|[改后](streets/site26.jpg)|
|剑阁|关隘|按原布景复核，参见前后图|[改前](reference/site27.jpg)|[改后](streets/site27.jpg)|
|五丈原|关隘|按原布景复核，参见前后图|[改前](reference/site28.jpg)|[改后](streets/site28.jpg)|
|褒谷|关隘|按原布景复核，参见前后图|[改前](reference/site29.jpg)|[改后](streets/site29.jpg)|
|南山|关隘|按原布景复核，参见前后图|[改前](reference/site30.jpg)|[改后](streets/site30.jpg)|
|沔阳河埠|津埠|合并栈埠并接门街|[改前](reference/site31.jpg)|[改后](streets/site31.jpg)|
|临河障|关隘|按原布景复核，参见前后图|[改前](reference/site32.jpg)|[改后](streets/site32.jpg)|
|街亭南山营|营地|按原布景复核，参见前后图|[改前](reference/site33.jpg)|[改后](streets/site33.jpg)|
|褒水桥附近·津埠|津埠|按原布景复核，参见前后图|[改前](reference/site34.jpg)|[改后](streets/site34.jpg)|
|汉寿附近·津埠|津埠|按原布景复核，参见前后图|[改前](reference/site35.jpg)|[改后](streets/site35.jpg)|
|南郑附近·场院|场院|按原布景复核，参见前后图|[改前](reference/site36.jpg)|[改后](streets/site36.jpg)|
|上邽附近·场院|场院|按原布景复核，参见前后图|[改前](reference/site37.jpg)|[改后](streets/site37.jpg)|
|陈仓附近·场院|场院|按原布景复核，参见前后图|[改前](reference/site38.jpg)|[改后](streets/site38.jpg)|
|南郑附近·场院|场院|按原布景复核，参见前后图|[改前](reference/site39.jpg)|[改后](streets/site39.jpg)|
|上邽附近·场院|场院|按原布景复核，参见前后图|[改前](reference/site40.jpg)|[改后](streets/site40.jpg)|
|陈仓附近·场院|场院|按原布景复核，参见前后图|[改前](reference/site41.jpg)|[改后](streets/site41.jpg)|
|南郑附近·场院|场院|按原布景复核，参见前后图|[改前](reference/site42.jpg)|[改后](streets/site42.jpg)|
|上邽附近·场院|场院|按原布景复核，参见前后图|[改前](reference/site43.jpg)|[改后](streets/site43.jpg)|
|陈仓附近·场院|场院|按原布景复核，参见前后图|[改前](reference/site44.jpg)|[改后](streets/site44.jpg)|
|褒水桥附近·村落|村落|独立院落或村屋|[改前](reference/site45.jpg)|[改后](streets/site45.jpg)|
|五丈原附近·村落|村落|独立院落或村屋|[改前](reference/site46.jpg)|[改后](streets/site46.jpg)|
|汲道附近·村落|村落|独立院落或村屋|[改前](reference/site47.jpg)|[改后](streets/site47.jpg)|
|街亭附近·村落|村落|独立院落或村屋|[改前](reference/site48.jpg)|[改后](streets/site48.jpg)|
|梓潼附近·村落|村落|独立院落或村屋|[改前](reference/site49.jpg)|[改后](streets/site49.jpg)|
|阴平附近·村落|村落|独立院落或村屋|[改前](reference/site50.jpg)|[改后](streets/site50.jpg)|
|金牛桥附近·村落|村落|独立院落或村屋|[改前](reference/site51.jpg)|[改后](streets/site51.jpg)|
|成都桥附近·村落|村落|独立院落或村屋|[改前](reference/site52.jpg)|[改后](streets/site52.jpg)|
