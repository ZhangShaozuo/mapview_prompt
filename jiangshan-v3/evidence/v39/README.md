# V3.7 整肃在制记录

按 8b958f7 施工。工作分支 work/v37-correction-8b958f7，未合入 main。三道、北疆均供开发复核，未获美术验收。其余四图只完成旧包留档，未实施本轮改造。

- [同机位对照台](index.html)与[文件散列、测试数据](records.json)。将目录保留在本地，浏览器打开 index.html。127 组图像已在断网浏览器中检查可解码及滑块切换，不等同独立美术评审。
- [三道说明与构建步骤](three/README.md) · [地理判断](three/HISTORY.md) · [都江堰](dujiangyan/README.md)。[最终候选机位](dujiangyan/final/)从三道优化包重拍，D 目录内三条影片来自水工独立试游包，未作为最终版实录。三道优化包另有两段真实操作。仍需按相同 SHA 补录完整水工专项三段，复核田间桥脚、高水岸缘、旧渠汇流区和地形差分，并解决首载损耗。
- [北疆试游](north/北疆整肃试游.html) · [史地判断](north/HISTORY.md) · [鸡鹿塞测试](north/defense/north-check.json) · [八轨](north/optimized.json) · [自由游览一](north/walk1.mp4) · [自由游览二](north/walk2.mp4)。三关墙轴取实路局部切线，单独保留石障。九原旧垣与实际使用的院落仍须检查是否存在误读。三处关址需补关门后沿路以外的绕行试验，并回查稒阳道标注。
- 北疆明确未过项为鸡鹿塞旧轨迹。旧中心 x=-54.9，沿固定南北线偏右至 x=-54.829，两个方向都在 z 约 -29.9 附近触发相机限位。当前旧塞道路关心 x 约 -54.98，沿路线的六次双向实走正常。测试保留 legacy 和 pass 两组，并在旧轨迹失败时仍返回非零。下一步优先给门扇和枢轴留更深的侧槽，再按车宽与步道宽度联合调整门道；保留限位半径、沿路方向和两组测试。不得只更新机位来消除失败。
- 北疆在 jiangshan-v3 下用 node province39.cjs north 构建。设置 STUDY39 和 FILE 为 evidence/v39/north/北疆整肃试游.html、RESULT_DIR 为 evidence/v39/、V37 为 1。依次运行 node terraincheck39.cjs north、node ramparts37.cjs north review、node offline.cjs north、node input39.cjs north、node review38.cjs after north、node walk36.cjs north、node bench.cjs 30 evidence/v39/north/optimized.json north。三道用相应目录和文件名，另按三道说明重建优化包。清除试游环境变量后运行 node album39.cjs three north 和 node reviewfile39.cjs。原版入口保持不变。
- 续作顺序为修复上述问题、补北疆同机旧基准、复核与三道接边，再按最新施工书推进南中、河洛、汉沔、荆江。秦函谷关仍在旧河洛包，盛时洛阳标识及水淹七军回归均未做。全图候选地名普查、形制盲辨、完整硬件性能比较与跨图接边均未通过本轮整版验收。

回退可用 4133ddc 旧版或 8b958f7 施工起点。禁止把试作目录中的 HTML 覆盖到正式入口。
