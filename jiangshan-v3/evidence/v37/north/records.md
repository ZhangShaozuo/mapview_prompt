# 北疆 · 复测记录

开发自检。独立评审待测。

[离线文件](../../../江山行-北疆.html) · [逐点对照](compare.html) · [清册](inventory.json) · [防线](defense/north-check.json) · [离线运行](offline.json) · [搜索与季节](checks.json) · [无提示题集](review/exam/index.html) · [答案单独保存](review/key.json)

SHA-256 为 `a34e611f6d4238768944ef2afa7962764dfd5c7609fdb2a9017c1348e3254513`。清册 52 行，包含附属节点。对照页按实拍配对，画布 1280 × 720，秋日 0.375。旧版基准 47af2e3。相机见 [旧](reference/north-base.json) 与 [新](streets/north-detail.json)。

## 自由操作

- [实录 1](walk1.mp4)　35.46 秒 · [操作与镜头](walk1.json)。起始定位后实发键鼠，按合成器时间取帧编码。
- [实录 2](walk2.mp4)　34.71 秒 · [操作与镜头](walk2.json)。起始定位后实发键鼠，按合成器时间取帧编码。

## 性能

[原始帧间隔](bench.json) · [V3.6 基线](../../v36/north/bench.json)。ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002520) Direct3D11 vs_5_0 ps_5_0, D3D11)。Chrome 159.0.8154.113，与旧版设备和浏览器匹配为 是。原生 1920 × 1080，空闲回调 48.14 Hz，非面板物理刷新率。首载 6307.10 ms，相对原版 -3.06%。内存取 JS 堆，不含驱动显存，停稳不代表强制回收。

|轨迹|FPS|P95 ms|>100ms|首动 / 停稳 ms|堆峰 / 终值 MiB|较原 P95 / 峰值|
|---|---:|---:|---:|---:|---:|---:|
|草原远眺|59.950879601704884|16.90|0|16.70 / 67.00|300.10 / 291.53|0.60% / 79.85%|
|低掠草丛|59.95107938602631|16.90|0|16.50 / 67.70|306.68 / 288.94|0.60% / 76.04%|
|河套缩放|59.95067981871501|16.90|0|16.80 / 51.50|319.77 / 125.10|0.60% / 73.98%|
|越阴山|59.9508796017049|16.90|0|16.60 / 51.10|140.04 / 114.01|0.00% / 2.92%|
|跨区往返|59.951079386026294|16.90|0|16.70 / 53.70|145.73 / 118.66|0.00% / 1.06%|
|河套城渡|59.9508796017049|16.90|0|16.50 / 51.10|157.19 / 119.98|0.00% / 9.37%|
|鸡鹿塞旧道|59.95147895866379|16.90|0|16.70 / 50.80|138.45 / 131.69|0.00% / 2.49%|
|五原街巷|59.9508796017049|16.80|0|16.70 / 51.00|138.28 / 119.64|新增|

## 设防点

主防线四段端点、基础、转角、门墩和双向净空由程序复测。墙外接续与具体城址仍需结合实景和史料判断。

|地点|全圈|四向|门道近景|
|---|---|---|---|
|街亭|[俯视](defense/街亭-top.jpg)|[N](defense/街亭-N.jpg) [E](defense/街亭-E.jpg) [S](defense/街亭-S.jpg) [W](defense/街亭-W.jpg)|[E](defense/街亭-E-gate.jpg) [S](defense/街亭-S-gate.jpg) [W](defense/街亭-W-gate.jpg)|

## 聚落、关口及附属设施

|名称|层级|施工|原图|复测|
|---|---|---|---|---|
|渡仓|仓运院场|路北新仓与装卸场|[改前](reference/site0.jpg)|[改后](streets/site0.jpg)|
|北河渡|关隘|按原布景复核，参见前后图|[改前](reference/site1.jpg)|[改后](streets/site1.jpg)|
|高阙|关隘|按原布景复核，参见前后图|[改前](reference/site2.jpg)|[改后](streets/site2.jpg)|
|鸡鹿塞|关隘|按原布景复核，参见前后图|[改前](reference/site3.jpg)|[改后](streets/site3.jpg)|
|朔方故地|旧址|按原布景复核，参见前后图|[改前](reference/site4.jpg)|[改后](streets/site4.jpg)|
|北地故地|旧址|按原布景复核，参见前后图|[改前](reference/site5.jpg)|[改后](streets/site5.jpg)|
|肤施|旧址|按原布景复核，参见前后图|[改前](reference/site6.jpg)|[改后](streets/site6.jpg)|
|美稷|旧址|按原布景复核，参见前后图|[改前](reference/site7.jpg)|[改后](streets/site7.jpg)|
|稒阳道|附属节点|按原布景复核，参见前后图|[改前](reference/site8.jpg)|[改后](streets/site8.jpg)|
|牧地|附属节点|按原布景复核，参见前后图|[改前](reference/site9.jpg)|[改后](streets/site9.jpg)|
|九原|旧址|按原布景复核，参见前后图|[改前](reference/site10.jpg)|[改后](streets/site10.jpg)|
|互市|交易场|按原布景复核，参见前后图|[改前](reference/site11.jpg)|[改后](streets/site11.jpg)|
|九原附近·驿仓|驿仓|独立院落或村屋|[改前](reference/site12.jpg)|[改后](streets/site12.jpg)|
|九原附近·驿仓|驿仓|独立院落或村屋|[改前](reference/site13.jpg)|[改后](streets/site13.jpg)|
|九原附近·驿仓|驿仓|按原布景复核，参见前后图|[改前](reference/site14.jpg)|[改后](streets/site14.jpg)|
|渡仓附近·驿仓|仓运院场|路北新仓与装卸场|[改前](reference/site15.jpg)|[改后](streets/site15.jpg)|
|北河渡附近·驿仓|驿仓|独立院落或村屋|[改前](reference/site16.jpg)|[改后](streets/site16.jpg)|
|北河渡附近·驿仓|驿仓|按原布景复核，参见前后图|[改前](reference/site17.jpg)|[改后](streets/site17.jpg)|
|肤施附近·驿仓|驿仓|独立院落或村屋|[改前](reference/site18.jpg)|[改后](streets/site18.jpg)|
|北地故地附近·驿仓|驿仓|独立院落或村屋|[改前](reference/site19.jpg)|[改后](streets/site19.jpg)|
|美稷附近·驿仓|驿仓|独立院落或村屋|[改前](reference/site20.jpg)|[改后](streets/site20.jpg)|
|牧地附近·牧营|牧营|独立院落或村屋|[改前](reference/site21.jpg)|[改后](streets/site21.jpg)|
|石漠附近·牧营|牧营|独立院落或村屋|[改前](reference/site22.jpg)|[改后](streets/site22.jpg)|
|沙丘附近·牧营|牧营|独立院落或村屋|[改前](reference/site23.jpg)|[改后](streets/site23.jpg)|
|沙泽附近·牧营|牧营|独立院落或村屋|[改前](reference/site24.jpg)|[改后](streets/site24.jpg)|
|陇东附近·牧营|牧营|按原布景复核，参见前后图|[改前](reference/site25.jpg)|[改后](streets/site25.jpg)|
|美稷附近·牧营|牧营|独立院落或村屋|[改前](reference/site26.jpg)|[改后](streets/site26.jpg)|
|黄河附近·牧营|牧营|独立院落或村屋|[改前](reference/site27.jpg)|[改后](streets/site27.jpg)|
|朔方故地附近·牧营|牧营|按原布景复核，参见前后图|[改前](reference/site28.jpg)|[改后](streets/site28.jpg)|
|九原附近·故垣|故垣|按原布景复核，参见前后图|[改前](reference/site29.jpg)|[改后](streets/site29.jpg)|
|朔方故地附近·故垣|故垣|按原布景复核，参见前后图|[改前](reference/site30.jpg)|[改后](streets/site30.jpg)|
|美稷附近·故垣|故垣|按原布景复核，参见前后图|[改前](reference/site31.jpg)|[改后](streets/site31.jpg)|
|北地故地附近·故垣|故垣|按原布景复核，参见前后图|[改前](reference/site32.jpg)|[改后](streets/site32.jpg)|
|肤施附近·故垣|故垣|按原布景复核，参见前后图|[改前](reference/site33.jpg)|[改后](streets/site33.jpg)|
|鸡鹿塞附近·烽台|烽台|按原布景复核，参见前后图|[改前](reference/site34.jpg)|[改后](streets/site34.jpg)|
|稒阳道附近·烽台|烽台|按原布景复核，参见前后图|[改前](reference/site35.jpg)|[改后](streets/site35.jpg)|
|稒阳道附近·烽台|烽台|按原布景复核，参见前后图|[改前](reference/site36.jpg)|[改后](streets/site36.jpg)|
|鸡鹿塞附近·烽台|烽台|按原布景复核，参见前后图|[改前](reference/site37.jpg)|[改后](streets/site37.jpg)|
|九原附近·村落|村落|独立院落或村屋|[改前](reference/site38.jpg)|[改后](streets/site38.jpg)|
|圜水附近·村落|村落|独立院落或村屋|[改前](reference/site39.jpg)|[改后](streets/site39.jpg)|
|圜水附近·村落|村落|独立院落或村屋|[改前](reference/site40.jpg)|[改后](streets/site40.jpg)|
|朔方故地附近·村落|村落|独立院落或村屋|[改前](reference/site41.jpg)|[改后](streets/site41.jpg)|
|北地故地附近·村落|村落|独立院落或村屋|[改前](reference/site42.jpg)|[改后](streets/site42.jpg)|
|陇东附近·村落|村落|独立院落或村屋|[改前](reference/site43.jpg)|[改后](streets/site43.jpg)|
|肤施附近·村落|村落|独立院落或村屋|[改前](reference/site44.jpg)|[改后](streets/site44.jpg)|
|九原附近·村落|村落|独立院落或村屋|[改前](reference/site45.jpg)|[改后](streets/site45.jpg)|
|高阙附近·烽台|烽台|按原布景复核，参见前后图|[改前](reference/site46.jpg)|[改后](streets/site46.jpg)|
|高阙附近·烽台|烽台|按原布景复核，参见前后图|[改前](reference/site47.jpg)|[改后](streets/site47.jpg)|
|高阙附近·故垣|故垣|按原布景复核，参见前后图|[改前](reference/site48.jpg)|[改后](streets/site48.jpg)|
|北河渡附近·津埠|津埠|按原布景复核，参见前后图|[改前](reference/site49.jpg)|[改后](streets/site49.jpg)|
|渡仓附近·村落|村落|独立院落或村屋|[改前](reference/site50.jpg)|[改后](streets/site50.jpg)|
|渡仓附近·村落|村落|独立院落或村屋|[改前](reference/site51.jpg)|[改后](streets/site51.jpg)|
