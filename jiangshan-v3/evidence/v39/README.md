# V3.7 整肃在制记录

按 8b958f7 施工。工作分支 work/v37-correction-8b958f7，未合入 main。三道、北疆均供开发复核，未获美术验收。其余四图只完成旧包留档，未实施本轮改造。

- [同机位对照台](index.html)与[文件散列、测试数据](records.json)。将目录保留在本地，浏览器打开 index.html。127 组图像已在断网浏览器中检查可解码及滑块切换，不等同独立美术评审。
- [三道说明与构建步骤](three/README.md) · [地理判断](three/HISTORY.md) · [都江堰](dujiangyan/README.md)。[最终候选机位](dujiangyan/final/)从三道优化包重拍，D 目录内三条影片来自水工独立试游包，未作为最终版实录。三道优化包另有两段真实操作。已在优化包补录三段水工实录，见[实录与断面](dujiangyan/final/)和[复核说明](dujiangyan/README.md)。首载仍慢于基准。
- [北疆试游](north/北疆整肃试游.html) · [史地判断](north/HISTORY.md) · [鸡鹿塞测试](north/defense/north-check.json) · [八轨](north/optimized.json) · [自由游览一](north/walk1.mp4) · [自由游览二](north/walk2.mp4)。三关墙轴取实路局部切线，单独保留石障。[双向通行和接边复核](north/HISTORY.md)。九原旧垣内院按聚落处理，外部辨读仍待测。
- 新门通过两组 12 条原路线。北疆初次八轨末轨出现一次 1024.5 毫秒长帧，已保留原始数据。[同轨复跑](north/repeat.json)最慢 17.2 毫秒。原因未定位，未据复跑撤销原记录。
- 北疆在 jiangshan-v3 下用 node province39.cjs north 构建。设置 STUDY39 和 FILE 为 evidence/v39/north/北疆整肃试游.html、RESULT_DIR 为 evidence/v39/、V37 为 1。依次运行 node terraincheck39.cjs north、node ramparts37.cjs north review、node offline.cjs north、node input39.cjs north、node review38.cjs after north、node walk36.cjs north、node bench.cjs 30 evidence/v39/north/optimized.json north。三道用相应目录和文件名，另按三道说明重建优化包。清除试游环境变量后运行 node album39.cjs three north 和 node reviewfile39.cjs。原版入口保持不变。
- 续作顺序为按最新施工书推进南中、河洛、汉沔、荆江。秦函谷关仍在旧河洛包，盛时洛阳标识及水淹七军回归均未做。全图候选地名普查、形制盲辨、完整硬件性能比较与跨图接边均未通过本轮整版验收。

回退可用 4133ddc 旧版或 8b958f7 施工起点。禁止把试作目录中的 HTML 覆盖到正式入口。
