# 荆江 · 复测记录

开发自检。独立评审待测。

[离线文件](../../../江山行-荆江.html) · [逐点对照](compare.html) · [清册](inventory.json) · [防线](defense/jing-check.json) · [离线运行](offline.json) · [搜索与季节](checks.json) · [无提示题集](review/exam/index.html) · [答案单独保存](review/key.json)

SHA-256 为 `f4eaa5324276a3dba1c1f860bba2228c7035b592da1453c4cea684a6d825673f`。清册 38 行，包含附属节点。对照页按实拍配对，画布 1280 × 720，秋日 0.375。旧版基准 47af2e3。相机见 [旧](reference/jing-base.json) 与 [新](streets/jing-detail.json)。

## 自由操作

- [实录 1](walk1.mp4)　33.64 秒 · [操作与镜头](walk1.json)。起始定位后实发键鼠，按合成器时间取帧编码。
- [实录 2](walk2.mp4)　34.85 秒 · [操作与镜头](walk2.json)。起始定位后实发键鼠，按合成器时间取帧编码。

## 性能

[原始帧间隔](bench.json) · [V3.6 基线](../../v36/jing/bench.json)。ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002520) Direct3D11 vs_5_0 ps_5_0, D3D11)。Chrome 159.0.8154.113，与旧版设备和浏览器匹配为 是。原生 1920 × 1080，空闲回调 50.85 Hz，非面板物理刷新率。首载 3240.30 ms，相对原版 0.27%。内存取 JS 堆，不含驱动显存，停稳不代表强制回收。

|轨迹|FPS|P95 ms|>100ms|首动 / 停稳 ms|堆峰 / 终值 MiB|较原 P95 / 峰值|
|---|---:|---:|---:|---:|---:|---:|
|顺流出峡|59.951279171679275|16.90|0|16.60 / 50.90|404.37 / 404.71|0.60% / 6.62%|
|双水环城|59.951079386026294|16.90|0|16.90 / 51.10|430.39 / 412.94|0.60% / 6.33%|
|江陵缩放|59.950879601704884|16.90|0|16.60 / 51.20|478.02 / 128.35|0.60% / -1.24%|
|舟行江上|59.95107938602632|16.90|0|16.60 / 68.20|159.62 / 121.96|0.60% / -66.90%|
|跨区往返|59.95147895866379|16.90|0|16.70 / 51.20|184.53 / 154.39|0.60% / 3.82%|
|长坂至沮水|59.9508796017049|16.90|0|16.60 / 50.90|169.71 / 137.35|0.00% / 0.50%|
|江陵仓市|59.95067981871501|16.90|0|16.60 / 50.90|167.89 / 142.49|0.00% / 6.42%|
|江陵港街|59.9508796017049|16.90|0|16.80 / 50.80|153.30 / 141.74|新增|

## 设防点

主防线四段端点、基础、转角、门墩和双向净空由程序复测。墙外接续与具体城址仍需结合实景和史料判断。

|地点|全圈|四向|门道近景|
|---|---|---|---|
|江陵|[俯视](defense/江陵-top.jpg)|[N](defense/江陵-N.jpg) [E](defense/江陵-E.jpg) [S](defense/江陵-S.jpg) [W](defense/江陵-W.jpg)|[N](defense/江陵-N-gate.jpg) [E](defense/江陵-E-gate.jpg) [S](defense/江陵-S-gate.jpg) [W](defense/江陵-W-gate.jpg)|
|公安|[俯视](defense/公安-top.jpg)|[N](defense/公安-N.jpg) [E](defense/公安-E.jpg) [S](defense/公安-S.jpg) [W](defense/公安-W.jpg)|[N](defense/公安-N-gate.jpg) [S](defense/公安-S-gate.jpg) [W](defense/公安-W-gate.jpg)|
|麦城|[俯视](defense/麦城-top.jpg)|[N](defense/麦城-N.jpg) [E](defense/麦城-E.jpg) [S](defense/麦城-S.jpg) [W](defense/麦城-W.jpg)|[N](defense/麦城-N-gate.jpg) [S](defense/麦城-S-gate.jpg) [W](defense/麦城-W-gate.jpg)|
|夷陵|[俯视](defense/夷陵-top.jpg)|[N](defense/夷陵-N.jpg) [E](defense/夷陵-E.jpg) [S](defense/夷陵-S.jpg) [W](defense/夷陵-W.jpg)|[E](defense/夷陵-E-gate.jpg) [S](defense/夷陵-S-gate.jpg) [W](defense/夷陵-W-gate.jpg)|

## 聚落、关口及附属设施

|名称|层级|施工|原图|复测|
|---|---|---|---|---|
|江陵|郡治|重建街区及城防|[改前](reference/site0.jpg)|[改后](streets/site0.jpg)|
|公安|沿江军镇，营围推演|重建街区及城防|[改前](reference/site1.jpg)|[改后](streets/site1.jpg)|
|油口|附属节点|按原布景复核，参见前后图|[改前](reference/site2.jpg)|[改后](streets/site2.jpg)|
|大江东段|屯候推定|按原布景复核，参见前后图|[改前](reference/site3.jpg)|[改后](streets/site3.jpg)|
|当阳|县邑|按原布景复核，参见前后图|[改前](reference/site4.jpg)|[改后](streets/site4.jpg)|
|麦城|县邑|重建街区及城防|[改前](reference/site5.jpg)|[改后](streets/site5.jpg)|
|汉津|附属节点|按原布景复核，参见前后图|[改前](reference/site6.jpg)|[改后](streets/site6.jpg)|
|秭归|县邑|独立院落或村屋|[改前](reference/site7.jpg)|[改后](streets/site7.jpg)|
|夷陵|县邑|重建街区及城防|[改前](reference/site8.jpg)|[改后](streets/site8.jpg)|
|陂泽渔舍|渔村|独立院落或村屋|[改前](reference/site9.jpg)|[改后](streets/site9.jpg)|
|江陵附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site10.jpg)|[改后](streets/site10.jpg)|
|江陵附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site11.jpg)|[改后](streets/site11.jpg)|
|江陵附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site12.jpg)|[改后](streets/site12.jpg)|
|公安附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site13.jpg)|[改后](streets/site13.jpg)|
|公安附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site14.jpg)|[改后](streets/site14.jpg)|
|当阳附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site15.jpg)|[改后](streets/site15.jpg)|
|汉津附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site16.jpg)|[改后](streets/site16.jpg)|
|夷陵附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site17.jpg)|[改后](streets/site17.jpg)|
|秭归附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site18.jpg)|[改后](streets/site18.jpg)|
|江陵附近·村落|村落|独立院落或村屋|[改前](reference/site19.jpg)|[改后](streets/site19.jpg)|
|江陵附近·村落|村落|独立院落或村屋|[改前](reference/site20.jpg)|[改后](streets/site20.jpg)|
|江陵附近·村落|村落|独立院落或村屋|[改前](reference/site21.jpg)|[改后](streets/site21.jpg)|
|江陵附近·村落|村落|独立院落或村屋|[改前](reference/site22.jpg)|[改后](streets/site22.jpg)|
|公安附近·村落|村落|独立院落或村屋|[改前](reference/site23.jpg)|[改后](streets/site23.jpg)|
|公安附近·村落|村落|独立院落或村屋|[改前](reference/site24.jpg)|[改后](streets/site24.jpg)|
|漳水附近·村落|村落|独立院落或村屋|[改前](reference/site25.jpg)|[改后](streets/site25.jpg)|
|漳水附近·村落|村落|独立院落或村屋|[改前](reference/site26.jpg)|[改后](streets/site26.jpg)|
|沮水附近·村落|村落|独立院落或村屋|[改前](reference/site27.jpg)|[改后](streets/site27.jpg)|
|当阳附近·村落|村落|独立院落或村屋|[改前](reference/site28.jpg)|[改后](streets/site28.jpg)|
|长坂附近·村落|村落|独立院落或村屋|[改前](reference/site29.jpg)|[改后](streets/site29.jpg)|
|汉津附近·村落|村落|独立院落或村屋|[改前](reference/site30.jpg)|[改后](streets/site30.jpg)|
|夷陵附近·村落|村落|独立院落或村屋|[改前](reference/site31.jpg)|[改后](streets/site31.jpg)|
|夷陵附近·村落|村落|独立院落或村屋|[改前](reference/site32.jpg)|[改后](streets/site32.jpg)|
|秭归附近·村落|村落|独立院落或村屋|[改前](reference/site33.jpg)|[改后](streets/site33.jpg)|
|麦城附近·村落|村落|独立院落或村屋|[改前](reference/site34.jpg)|[改后](streets/site34.jpg)|
|江陵附近·村落|村落|独立院落或村屋|[改前](reference/site35.jpg)|[改后](streets/site35.jpg)|
|大江东段附近·村落|村落|独立院落或村屋|[改前](reference/site36.jpg)|[改后](streets/site36.jpg)|
|江陵附近·村落|村落|独立院落或村屋|[改前](reference/site37.jpg)|[改后](streets/site37.jpg)|
