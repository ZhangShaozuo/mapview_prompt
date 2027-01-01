# 河洛 · 复测记录

开发自检。独立评审待测。

[离线文件](../../../江山行-河洛.html) · [逐点对照](compare.html) · [清册](inventory.json) · [防线](defense/heluo-check.json) · [离线运行](offline.json) · [搜索与季节](checks.json) · [无提示题集](review/exam/index.html) · [答案单独保存](review/key.json)

SHA-256 为 `78fdc76fcf421bf574c15127301221c99fd6fd2a61cfda157b82828d0189aa24`。清册 37 行，包含附属节点。对照页按实拍配对，画布 1280 × 720，秋日 0.375。旧版基准 47af2e3。相机见 [旧](reference/heluo-base.json) 与 [新](streets/heluo-detail.json)。

## 自由操作

- [实录 1](walk1.mp4)　33.48 秒 · [操作与镜头](walk1.json)。起始定位后实发键鼠，按合成器时间取帧编码。
- [实录 2](walk2.mp4)　34.80 秒 · [操作与镜头](walk2.json)。起始定位后实发键鼠，按合成器时间取帧编码。

## 性能

[原始帧间隔](bench.json) · [V3.6 基线](../../v36/heluo/bench.json)。ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002520) Direct3D11 vs_5_0 ps_5_0, D3D11)。Chrome 159.0.8154.113，与旧版设备和浏览器匹配为 是。原生 1920 × 1080，空闲回调 49.06 Hz，非面板物理刷新率。首载 7564.70 ms，相对原版 42.41%。内存取 JS 堆，不含驱动显存，停稳不代表强制回收。

|轨迹|FPS|P95 ms|>100ms|首动 / 停稳 ms|堆峰 / 终值 MiB|较原 P95 / 峰值|
|---|---:|---:|---:|---:|---:|---:|
|渡口横拖|59.9510793860263|16.90|0|16.70 / 51.00|522.77 / 510.13|-8.15% / 15.07%|
|过崤山|59.95067981871501|16.90|0|16.90 / 67.50|541.24 / 519.52|-7.65% / 14.56%|
|故都远近|59.951279171679275|16.90|0|16.60 / 52.00|564.11 / 144.38|-8.15% / 6.21%|
|孟津俯仰|59.95048003705668|16.90|0|16.70 / 67.50|164.39 / 135.24|-8.15% / -70.10%|
|跨区往返|59.951079386026265|16.80|0|16.70 / 51.00|185.61 / 167.64|-8.20% / -22.52%|
|汉关进出|59.9508796017049|16.90|0|16.80 / 50.90|170.37 / 147.29|-8.15% / 9.08%|
|南北宫间|59.95107938602632|16.90|0|16.60 / 50.80|172.87 / 146.12|-8.15% / 21.42%|
|故都坊巷|59.95107938602632|16.90|0|16.80 / 51.00|158.29 / 126.98|新增|

## 设防点

主防线四段端点、基础、转角、门墩和双向净空由程序复测。墙外接续与具体城址仍需结合实景和史料判断。

|地点|全圈|四向|门道近景|
|---|---|---|---|
|洛阳|[俯视](defense/洛阳-top.jpg)|[N](defense/洛阳-N.jpg) [E](defense/洛阳-E.jpg) [S](defense/洛阳-S.jpg) [W](defense/洛阳-W.jpg)|[N](defense/洛阳-N-gate.jpg) [E](defense/洛阳-E-gate.jpg) [S](defense/洛阳-S-gate.jpg) [W](defense/洛阳-W-gate.jpg)|
|弘农|[俯视](defense/弘农-top.jpg)|[N](defense/弘农-N.jpg) [E](defense/弘农-E.jpg) [S](defense/弘农-S.jpg) [W](defense/弘农-W.jpg)|[N](defense/弘农-N-gate.jpg) [E](defense/弘农-E-gate.jpg) [W](defense/弘农-W-gate.jpg)|
|陕县|[俯视](defense/陕县-top.jpg)|[N](defense/陕县-N.jpg) [E](defense/陕县-E.jpg) [S](defense/陕县-S.jpg) [W](defense/陕县-W.jpg)|[N](defense/陕县-N-gate.jpg) [E](defense/陕县-E-gate.jpg) [W](defense/陕县-W-gate.jpg)|
|新安|[俯视](defense/新安-top.jpg)|[N](defense/新安-N.jpg) [E](defense/新安-E.jpg) [S](defense/新安-S.jpg) [W](defense/新安-W.jpg)|[E](defense/新安-E-gate.jpg) [W](defense/新安-W-gate.jpg)|
|宜阳|[俯视](defense/宜阳-top.jpg)|[N](defense/宜阳-N.jpg) [E](defense/宜阳-E.jpg) [S](defense/宜阳-S.jpg) [W](defense/宜阳-W.jpg)|[E](defense/宜阳-E-gate.jpg) [W](defense/宜阳-W-gate.jpg)|

## 聚落、关口及附属设施

|名称|层级|施工|原图|复测|
|---|---|---|---|---|
|潼关|关隘|按原布景复核，参见前后图|[改前](reference/site0.jpg)|[改后](streets/site0.jpg)|
|蒲坂津|附属节点|按原布景复核，参见前后图|[改前](reference/site1.jpg)|[改后](streets/site1.jpg)|
|秦函谷关|关隘|按原布景复核，参见前后图|[改前](reference/site2.jpg)|[改后](streets/site2.jpg)|
|弘农|郡治|重建街区及城防|[改前](reference/site3.jpg)|[改后](streets/site3.jpg)|
|陕县|县邑|重建街区及城防|[改前](reference/site4.jpg)|[改后](streets/site4.jpg)|
|函谷关|关隘|按原布景复核，参见前后图|[改前](reference/site5.jpg)|[改后](streets/site5.jpg)|
|新安|县邑|重建街区及城防|[改前](reference/site6.jpg)|[改后](streets/site6.jpg)|
|洛阳|211 年战后故都|重建街区及城防|[改前](reference/site7.jpg)|[改后](streets/site7.jpg)|
|孟津|关隘|按原布景复核，参见前后图|[改前](reference/site8.jpg)|[改后](streets/site8.jpg)|
|宜阳|县邑|重建街区及城防|[改前](reference/site9.jpg)|[改后](streets/site9.jpg)|
|临河障|关隘|按原布景复核，参见前后图|[改前](reference/site10.jpg)|[改后](streets/site10.jpg)|
|洛阳附近·市|市|按原布景复核，参见前后图|[改前](reference/site11.jpg)|[改后](streets/site11.jpg)|
|洛水附近·市|市|按原布景复核，参见前后图|[改前](reference/site12.jpg)|[改后](streets/site12.jpg)|
|弘农附近·市|市|按原布景复核，参见前后图|[改前](reference/site13.jpg)|[改后](streets/site13.jpg)|
|陕县附近·市|市|按原布景复核，参见前后图|[改前](reference/site14.jpg)|[改后](streets/site14.jpg)|
|新安附近·市|市|按原布景复核，参见前后图|[改前](reference/site15.jpg)|[改后](streets/site15.jpg)|
|宜阳附近·市|市|按原布景复核，参见前后图|[改前](reference/site16.jpg)|[改后](streets/site16.jpg)|
|弘农附近·村落|村落|独立院落或村屋|[改前](reference/site17.jpg)|[改后](streets/site17.jpg)|
|弘农附近·村落|村落|独立院落或村屋|[改前](reference/site18.jpg)|[改后](streets/site18.jpg)|
|陕县附近·村落|村落|独立院落或村屋|[改前](reference/site19.jpg)|[改后](streets/site19.jpg)|
|崤山附近·村落|村落|独立院落或村屋|[改前](reference/site20.jpg)|[改后](streets/site20.jpg)|
|新安附近·村落|村落|独立院落或村屋|[改前](reference/site21.jpg)|[改后](streets/site21.jpg)|
|洛水附近·村落|村落|独立院落或村屋|[改前](reference/site22.jpg)|[改后](streets/site22.jpg)|
|孟津附近·村落|村落|独立院落或村屋|[改前](reference/site23.jpg)|[改后](streets/site23.jpg)|
|洛阳附近·村落|村落|独立院落或村屋|[改前](reference/site24.jpg)|[改后](streets/site24.jpg)|
|洛阳附近·村落|村落|独立院落或村屋|[改前](reference/site25.jpg)|[改后](streets/site25.jpg)|
|孟津附近·村落|村落|独立院落或村屋|[改前](reference/site26.jpg)|[改后](streets/site26.jpg)|
|宜阳附近·村落|村落|独立院落或村屋|[改前](reference/site27.jpg)|[改后](streets/site27.jpg)|
|宜阳附近·村落|村落|独立院落或村屋|[改前](reference/site28.jpg)|[改后](streets/site28.jpg)|
|新安附近·村落|村落|独立院落或村屋|[改前](reference/site29.jpg)|[改后](streets/site29.jpg)|
|洛阳附近·村落|村落|独立院落或村屋|[改前](reference/site30.jpg)|[改后](streets/site30.jpg)|
|孟津附近·津埠|津埠|按原布景复核，参见前后图|[改前](reference/site31.jpg)|[改后](streets/site31.jpg)|
|孟津附近·津埠|津埠|按原布景复核，参见前后图|[改前](reference/site32.jpg)|[改后](streets/site32.jpg)|
|黄河附近·津埠|津埠|按原布景复核，参见前后图|[改前](reference/site33.jpg)|[改后](streets/site33.jpg)|
|弘农附近·津埠|津埠|按原布景复核，参见前后图|[改前](reference/site34.jpg)|[改后](streets/site34.jpg)|
|洛水附近·津埠|津埠|按原布景复核，参见前后图|[改前](reference/site35.jpg)|[改后](streets/site35.jpg)|
|孟津附近·市|市|按原布景复核，参见前后图|[改前](reference/site36.jpg)|[改后](streets/site36.jpg)|
