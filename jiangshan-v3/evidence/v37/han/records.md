# 汉沔 · 复测记录

开发自检。独立评审待测。

[离线文件](../../../江山行-汉沔.html) · [逐点对照](compare.html) · [清册](inventory.json) · [防线](defense/han-check.json) · [离线运行](offline.json) · [搜索与季节](checks.json) · [无提示题集](review/exam/index.html) · [答案单独保存](review/key.json)

SHA-256 为 `357a6f35db6fbc45e35bfe0e7d6f94c27d694110bc87ad6438bcd4d91eb23f3d`。清册 28 行，包含附属节点。对照页按实拍配对，画布 1280 × 720，秋日 0.375。旧版基准 47af2e3。相机见 [旧](reference/han-base.json) 与 [新](streets/han-detail.json)。

## 自由操作

- [实录 1](walk1.mp4)　33.73 秒 · [操作与镜头](walk1.json)。起始定位后实发键鼠，按合成器时间取帧编码。
- [实录 2](walk2.mp4)　34.90 秒 · [操作与镜头](walk2.json)。起始定位后实发键鼠，按合成器时间取帧编码。

## 性能

[原始帧间隔](bench.json) · [V3.6 基线](../../v36/han/bench.json)。ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002520) Direct3D11 vs_5_0 ps_5_0, D3D11)。Chrome 159.0.8154.113，与旧版设备和浏览器匹配为 是。原生 1920 × 1080，空闲回调 50.86 Hz，非面板物理刷新率。首载 3206.80 ms，相对原版 29.30%。内存取 JS 堆，不含驱动显存，停稳不代表强制回收。

|轨迹|FPS|P95 ms|>100ms|首动 / 停稳 ms|堆峰 / 终值 MiB|较原 P95 / 峰值|
|---|---:|---:|---:|---:|---:|---:|
|沔水入峡|59.95087960170489|16.90|0|16.70 / 50.20|229.83 / 122.58|-7.14% / -9.94%|
|山郡折返|59.95107938602631|16.90|0|16.70 / 50.50|165.87 / 129.83|-7.14% / 2.27%|
|襄阳缩放|59.95107938602631|16.90|0|16.70 / 51.30|160.42 / 138.71|-7.14% / 1.56%|
|堤上环视|59.951079386026294|16.90|0|16.70 / 51.70|149.91 / 120.98|-7.14% / 3.03%|
|跨区往返|59.951279171679275|16.90|0|16.80 / 51.30|165.55 / 124.11|-7.14% / -4.28%|
|岘山越岭|59.951279171679246|16.90|0|16.50 / 50.70|162.80 / 116.91|-7.14% / 6.59%|
|隔水双城|59.951079386026265|16.90|0|16.50 / 67.20|148.66 / 132.79|-7.14% / 5.80%|
|襄阳近城|59.951279171679246|16.90|0|16.80 / 50.90|144.44 / 118.94|新增|

## 设防点

主防线四段端点、基础、转角、门墩和双向净空由程序复测。墙外接续与具体城址仍需结合实景和史料判断。

|地点|全圈|四向|门道近景|
|---|---|---|---|
|襄阳|[俯视](defense/襄阳-top.jpg)|[N](defense/襄阳-N.jpg) [E](defense/襄阳-E.jpg) [S](defense/襄阳-S.jpg) [W](defense/襄阳-W.jpg)|[N](defense/襄阳-N-gate.jpg) [E](defense/襄阳-E-gate.jpg) [S](defense/襄阳-S-gate.jpg) [W](defense/襄阳-W-gate.jpg)|
|樊城|[俯视](defense/樊城-top.jpg)|[N](defense/樊城-N.jpg) [E](defense/樊城-E.jpg) [S](defense/樊城-S.jpg) [W](defense/樊城-W.jpg)|[N](defense/樊城-N-gate.jpg) [S](defense/樊城-S-gate.jpg)|
|西城|[俯视](defense/西城-top.jpg)|[N](defense/西城-N.jpg) [E](defense/西城-E.jpg) [S](defense/西城-S.jpg) [W](defense/西城-W.jpg)|[E](defense/西城-E-gate.jpg) [S](defense/西城-S-gate.jpg) [W](defense/西城-W-gate.jpg)|
|上庸|[俯视](defense/上庸-top.jpg)|[N](defense/上庸-N.jpg) [E](defense/上庸-E.jpg) [S](defense/上庸-S.jpg) [W](defense/上庸-W.jpg)|[N](defense/上庸-N-gate.jpg) [E](defense/上庸-E-gate.jpg)|

## 聚落、关口及附属设施

|名称|层级|施工|原图|复测|
|---|---|---|---|---|
|西城|县邑|重建街区及城防|[改前](reference/site0.jpg)|[改后](streets/site0.jpg)|
|上庸|郡治|重建街区及城防|[改前](reference/site1.jpg)|[改后](streets/site1.jpg)|
|房陵|郡治|独立院落或村屋|[改前](reference/site2.jpg)|[改后](streets/site2.jpg)|
|襄阳|郡治|重建街区及城防|[改前](reference/site3.jpg)|[改后](streets/site3.jpg)|
|樊城|县邑|重建街区及城防|[改前](reference/site4.jpg)|[改后](streets/site4.jpg)|
|樊北|附属节点|按原布景复核，参见前后图|[改前](reference/site5.jpg)|[改后](streets/site5.jpg)|
|隆中|附属节点|按原布景复核，参见前后图|[改前](reference/site6.jpg)|[改后](streets/site6.jpg)|
|偃城|附属节点|按原布景复核，参见前后图|[改前](reference/site7.jpg)|[改后](streets/site7.jpg)|
|北垒|营地|按原布景复核，参见前后图|[改前](reference/site8.jpg)|[改后](streets/site8.jpg)|
|西城附近·村落|村落|独立院落或村屋|[改前](reference/site9.jpg)|[改后](streets/site9.jpg)|
|西城附近·村落|村落|独立院落或村屋|[改前](reference/site10.jpg)|[改后](streets/site10.jpg)|
|上庸附近·村落|村落|独立院落或村屋|[改前](reference/site11.jpg)|[改后](streets/site11.jpg)|
|上庸附近·村落|村落|独立院落或村屋|[改前](reference/site12.jpg)|[改后](streets/site12.jpg)|
|房陵附近·村落|村落|独立院落或村屋|[改前](reference/site13.jpg)|[改后](streets/site13.jpg)|
|房陵附近·村落|村落|独立院落或村屋|[改前](reference/site14.jpg)|[改后](streets/site14.jpg)|
|隆中附近·村落|村落|独立院落或村屋|[改前](reference/site15.jpg)|[改后](streets/site15.jpg)|
|隆中附近·村落|村落|独立院落或村屋|[改前](reference/site16.jpg)|[改后](streets/site16.jpg)|
|襄阳附近·村落|村落|独立院落或村屋|[改前](reference/site17.jpg)|[改后](streets/site17.jpg)|
|襄阳附近·村落|村落|独立院落或村屋|[改前](reference/site18.jpg)|[改后](streets/site18.jpg)|
|襄阳附近·村落|村落|独立院落或村屋|[改前](reference/site19.jpg)|[改后](streets/site19.jpg)|
|岘山附近·村落|村落|独立院落或村屋|[改前](reference/site20.jpg)|[改后](streets/site20.jpg)|
|汉水下游附近·村落|村落|独立院落或村屋|[改前](reference/site21.jpg)|[改后](streets/site21.jpg)|
|偃城附近·村落|村落|独立院落或村屋|[改前](reference/site22.jpg)|[改后](streets/site22.jpg)|
|汉水下游附近·村落|村落|独立院落或村屋|[改前](reference/site23.jpg)|[改后](streets/site23.jpg)|
|襄阳附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site24.jpg)|[改后](streets/site24.jpg)|
|西城附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site25.jpg)|[改后](streets/site25.jpg)|
|上庸附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site26.jpg)|[改后](streets/site26.jpg)|
|房陵附近·栈埠|栈埠|按原布景复核，参见前后图|[改前](reference/site27.jpg)|[改后](streets/site27.jpg)|
