# 南中 · 复测记录

开发自检。独立评审待测。

[离线文件](../../../江山行-南中.html) · [逐点对照](compare.html) · [清册](inventory.json) · [防线](defense/south-check.json) · [离线运行](offline.json) · [搜索与季节](checks.json) · [无提示题集](review/exam/index.html) · [答案单独保存](review/key.json)

SHA-256 为 `cb3a32677d58f7b85431aab3372c06fed340bc9b71ba0caaccab9392d45fd9e9`。清册 44 行，包含附属节点。对照页按实拍配对，画布 1280 × 720，秋日 0.375。旧版基准 47af2e3。相机见 [旧](reference/south-base.json) 与 [新](streets/south-detail.json)。

## 自由操作

- [实录 1](walk1.mp4)　33.78 秒 · [操作与镜头](walk1.json)。起始定位后实发键鼠，按合成器时间取帧编码。
- [实录 2](walk2.mp4)　34.83 秒 · [操作与镜头](walk2.json)。起始定位后实发键鼠，按合成器时间取帧编码。

## 性能

[原始帧间隔](bench.json) · [V3.6 基线](../../v36/south/bench.json)。ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002520) Direct3D11 vs_5_0 ps_5_0, D3D11)。Chrome 159.0.8154.113，与旧版设备和浏览器匹配为 是。原生 1920 × 1080，空闲回调 55.40 Hz，非面板物理刷新率。首载 7065.00 ms，相对原版 -1.59%。内存取 JS 堆，不含驱动显存，停稳不代表强制回收。

|轨迹|FPS|P95 ms|>100ms|首动 / 停稳 ms|堆峰 / 终值 MiB|较原 P95 / 峰值|
|---|---:|---:|---:|---:|---:|---:|
|密林低飞|59.950879601704884|16.90|0|16.70 / 67.20|326.18 / 305.76|-0.00% / 12.96%|
|隔峡远眺|59.9508796017049|16.90|0|16.80 / 51.10|382.28 / 126.36|-0.00% / 9.44%|
|渡头环视|59.951279171679275|16.90|0|16.70 / 51.00|155.58 / 148.79|0.00% / -61.54%|
|滇池缩放|59.95067981871501|16.90|0|16.80 / 67.30|154.75 / 149.74|0.00% / -63.93%|
|跨区往返|59.95067981871501|16.90|0|16.50 / 68.10|169.23 / 129.40|0.00% / 17.35%|
|郡县湖滨|59.951079386026265|16.90|0|16.90 / 50.50|162.59 / 144.11|0.00% / 17.71%|
|味县桥市|59.951079386026265|16.90|0|16.70 / 50.20|155.52 / 130.42|0.00% / 16.30%|
|滇池仓院|59.95107938602632|16.90|0|16.70 / 51.20|154.59 / 137.69|新增|

## 设防点

主防线四段端点、基础、转角、门墩和双向净空由程序复测。墙外接续与具体城址仍需结合实景和史料判断。

|地点|全圈|四向|门道近景|
|---|---|---|---|
|成都|[俯视](defense/成都-top.jpg)|[N](defense/成都-N.jpg) [E](defense/成都-E.jpg) [S](defense/成都-S.jpg) [W](defense/成都-W.jpg)|[N](defense/成都-N-gate.jpg) [S](defense/成都-S-gate.jpg) [W](defense/成都-W-gate.jpg)|
|邛都|[俯视](defense/邛都-top.jpg)|[N](defense/邛都-N.jpg) [E](defense/邛都-E.jpg) [S](defense/邛都-S.jpg) [W](defense/邛都-W.jpg)|[E](defense/邛都-E-gate.jpg)|
|朱提|[俯视](defense/朱提-top.jpg)|[N](defense/朱提-N.jpg) [E](defense/朱提-E.jpg) [S](defense/朱提-S.jpg) [W](defense/朱提-W.jpg)|[S](defense/朱提-S-gate.jpg)|
|味县|[俯视](defense/味县-top.jpg)|[N](defense/味县-N.jpg) [E](defense/味县-E.jpg) [S](defense/味县-S.jpg) [W](defense/味县-W.jpg)|[S](defense/味县-S-gate.jpg)|
|滇池县|[俯视](defense/滇池县-top.jpg)|[N](defense/滇池县-N.jpg) [E](defense/滇池县-E.jpg) [S](defense/滇池县-S.jpg) [W](defense/滇池县-W.jpg)|[E](defense/滇池县-E-gate.jpg) [W](defense/滇池县-W-gate.jpg)|

## 聚落、关口及附属设施

|名称|层级|施工|原图|复测|
|---|---|---|---|---|
|成都|都城|继承三道接边|[改前](reference/site0.jpg)|[改后](streets/site0.jpg)|
|锦里|附属节点|按原布景复核，参见前后图|[改前](reference/site1.jpg)|[改后](streets/site1.jpg)|
|犍为|附属节点|按原布景复核，参见前后图|[改前](reference/site2.jpg)|[改后](streets/site2.jpg)|
|朱提|郡县治所推定|重建院落与出入口|[改前](reference/site3.jpg)|[改后](streets/site3.jpg)|
|僰道|县邑|按原布景复核，参见前后图|[改前](reference/site4.jpg)|[改后](streets/site4.jpg)|
|安上|关隘|按原布景复核，参见前后图|[改前](reference/site5.jpg)|[改后](streets/site5.jpg)|
|邛都|郡治|重建院落与出入口|[改前](reference/site6.jpg)|[改后](streets/site6.jpg)|
|湖埠|附属节点|按原布景复核，参见前后图|[改前](reference/site7.jpg)|[改后](streets/site7.jpg)|
|滇池县|县邑|重建街区及城防|[改前](reference/site8.jpg)|[改后](streets/site8.jpg)|
|味县|郡治|重建院落与出入口|[改前](reference/site9.jpg)|[改后](streets/site9.jpg)|
|南岸|附属节点|按原布景复核，参见前后图|[改前](reference/site10.jpg)|[改后](streets/site10.jpg)|
|朱提附近·市|市|按原布景复核，参见前后图|[改前](reference/site11.jpg)|[改后](streets/site11.jpg)|
|朱提附近·市|市|按原布景复核，参见前后图|[改前](reference/site12.jpg)|[改后](streets/site12.jpg)|
|味县附近·市|市|按原布景复核，参见前后图|[改前](reference/site13.jpg)|[改后](streets/site13.jpg)|
|邛都附近·市|市|按原布景复核，参见前后图|[改前](reference/site14.jpg)|[改后](streets/site14.jpg)|
|犍为附近·村落|村落|独立院落或村屋|[改前](reference/site15.jpg)|[改后](streets/site15.jpg)|
|僰道附近·村落|村落|独立院落或村屋|[改前](reference/site16.jpg)|[改后](streets/site16.jpg)|
|安上附近·村落|村落|独立院落或村屋|[改前](reference/site17.jpg)|[改后](streets/site17.jpg)|
|邛都附近·村落|村落|独立院落或村屋|[改前](reference/site18.jpg)|[改后](streets/site18.jpg)|
|安宁河附近·村落|村落|独立院落或村屋|[改前](reference/site19.jpg)|[改后](streets/site19.jpg)|
|邛都附近·村落|村落|独立院落或村屋|[改前](reference/site20.jpg)|[改后](streets/site20.jpg)|
|南岸附近·村落|村落|独立院落或村屋|[改前](reference/site21.jpg)|[改后](streets/site21.jpg)|
|滇池附近·村落|村落|独立院落或村屋|[改前](reference/site22.jpg)|[改后](streets/site22.jpg)|
|滇池附近·村落|村落|独立院落或村屋|[改前](reference/site23.jpg)|[改后](streets/site23.jpg)|
|滇池县附近·村落|村落|独立院落或村屋|[改前](reference/site24.jpg)|[改后](streets/site24.jpg)|
|湖埠附近·村落|村落|独立院落或村屋|[改前](reference/site25.jpg)|[改后](streets/site25.jpg)|
|味县附近·村落|村落|独立院落或村屋|[改前](reference/site26.jpg)|[改后](streets/site26.jpg)|
|永昌方向附近·村落|村落|独立院落或村屋|[改前](reference/site27.jpg)|[改后](streets/site27.jpg)|
|牂牁方向附近·村落|村落|独立院落或村屋|[改前](reference/site28.jpg)|[改后](streets/site28.jpg)|
|牂牁方向附近·村落|村落|独立院落或村屋|[改前](reference/site29.jpg)|[改后](streets/site29.jpg)|
|永昌方向附近·村落|村落|独立院落或村屋|[改前](reference/site30.jpg)|[改后](streets/site30.jpg)|
|朱提附近·村落|村落|独立院落或村屋|[改前](reference/site31.jpg)|[改后](streets/site31.jpg)|
|犍为附近·市|市|按原布景复核，参见前后图|[改前](reference/site32.jpg)|[改后](streets/site32.jpg)|
|邛都附近·市|市|按原布景复核，参见前后图|[改前](reference/site33.jpg)|[改后](streets/site33.jpg)|
|滇池县附近·市|市|按原布景复核，参见前后图|[改前](reference/site34.jpg)|[改后](streets/site34.jpg)|
|味县附近·市|市|按原布景复核，参见前后图|[改前](reference/site35.jpg)|[改后](streets/site35.jpg)|
|永昌方向附近·市|市|按原布景复核，参见前后图|[改前](reference/site36.jpg)|[改后](streets/site36.jpg)|
|牂牁方向附近·市|市|按原布景复核，参见前后图|[改前](reference/site37.jpg)|[改后](streets/site37.jpg)|
|湖埠附近·湖埠|湖埠|按原布景复核，参见前后图|[改前](reference/site38.jpg)|[改后](streets/site38.jpg)|
|湖埠附近·湖埠|湖埠|按原布景复核，参见前后图|[改前](reference/site39.jpg)|[改后](streets/site39.jpg)|
|犍为附近·津埠|津埠|按原布景复核，参见前后图|[改前](reference/site40.jpg)|[改后](streets/site40.jpg)|
|犍为附近·市|市|按原布景复核，参见前后图|[改前](reference/site41.jpg)|[改后](streets/site41.jpg)|
|五月渡泸附近·津埠|津埠|按原布景复核，参见前后图|[改前](reference/site42.jpg)|[改后](streets/site42.jpg)|
|南岸附近·津埠|津埠|按原布景复核，参见前后图|[改前](reference/site43.jpg)|[改后](streets/site43.jpg)|
