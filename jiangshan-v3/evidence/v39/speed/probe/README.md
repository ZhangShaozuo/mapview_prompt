# 坡面过渡 · 独立复测

这是在 f6eb4c5 的试游包上继续做的渲染试样。前一版可从[六图旧入口](../../SUMMARY.md)回退。本组调整坡面如何在不同网格之间过渡，并降低荆江的临时内存开销，地形、城郭、水工构造、视距、相机行为、树木和门洞没有重新布置。每个目录中的中文 HTML 都可独立断网打开。外部美术评审待测。

## 北疆的发现

在鸡鹿塞附近，旧包远山切换时，16×16 像素方格中有 45 个像素明暗变化较大。两侧相同步幅仅各有 5 个。旧流程将细网格高度逐步贴向粗三角形，但仍用细网格法线照明，换网格时光照可能跳变。试样按粗面三个顶点的权重同时计算目标高度与法线，让光照也逐渐接近下一档。以有符号 8 位分量存储目标法线，原始高度仍为 32 位浮点。每个 49×49 常规地块的过渡缓冲增加 19208 字节，随地块释放。固定方向跨阈值检查见[采样说明](../README.md)，无法代表每一条自由路线。

## 荆江峰值

[第一次八轨](https://github.com/ZhangShaozuo/mapview_prompt/blob/10a9980/jiangshan-v3/evidence/v39/speed/probe/jing/bench.json)峰值 584.8 MiB，第三轨后回落。先按场景面数分配缓冲，水面不再使用逐渐扩张的普通数组。第一版优化[峰值 282.5 MiB](jing/first-bench.json)，仍超出 4133ddc 的 232.7 MiB 约 21%。首轨计入 1965 次地块装载。再次复用上传前临时高度及法线数组，每一地块的独立显卡缓冲、释放条件和绘制距离均保留。最终实测见下表。[几何对照](jing/geometry.json)检查 352 块以及 20843 个水面四边形，比较岸线分段、索引、地形、树木与城防构造。

## 重现

在 jiangshan-v3 下运行 `node smooth40.cjs north`，以生成完整北疆 HTML。用 PROBE40=probe 运行 `node cross40.cjs north` 后运行 `node series40.cjs north` 和 `node audit40.cjs north`。更换末尾地图代号可重测其他图。首次测试依赖本机 Chrome、Playwright、FFmpeg、sharp 和上一组试游文件。series40 复用本次同一文件校验值对应的已完成记录，换包需重跑实测。

各目录的 result.json 为逐图结果，comparison.json 是同机位差异。旧机位若净空低于 0.043，单列在 legacy 中，不作为有效画面。两次离线截图逐字节相同则复用旧图，其余保留并核对照片校验值。每张图还复跑行程、查询、方位和两段连续自由操作。视频采集的帧率不同于独立性能测试的帧率。

## 分图入口

点击地图名下载独立 HTML。Chrome、RTX 3060 Laptop、1920×1080，每图单独八轨，每轨至少 30 秒。首载各一次，帧率取最低轨均值，P95 与最慢帧均取八轨最大值，堆内存不含显存。这些指标不能代替建筑与山水的美术评审。

| 试游 | 首载 ms | FPS | P95 ms | 最慢 ms | 超 100 ms | 堆峰值 MiB | 行程 / 检索 | 连续实走 |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| [三道](three/三道整肃试游.html) | 4118.2 | 59.951 | 16.9 | 17.8 | 0 | 231.2 | 30 / 59 | [第一段](three/walk1.mp4) · [第二段](three/walk2.mp4) |
| [北疆](north/北疆整肃试游.html) | 6043.1 | 59.951 | 16.9 | 17.5 | 0 | 134.6 | 17 / 21 | [第一段](north/walk1.mp4) · [第二段](north/walk2.mp4) |
| [南中](south/南中整肃试游.html) | 7090.0 | 59.951 | 16.9 | 17.3 | 0 | 379.7 | 23 / 20 | [第一段](south/walk1.mp4) · [第二段](south/walk2.mp4) |
| [河洛](heluo/河洛整肃试游.html) | 3589.4 | 59.950 | 16.9 | 17.6 | 0 | 171.2 | 19 / 19 | [第一段](heluo/walk1.mp4) · [第二段](heluo/walk2.mp4) |
| [汉沔](han/汉沔整肃试游.html) | 3309.1 | 59.951 | 16.9 | 17.6 | 0 | 232.8 | 21 / 18 | [第一段](han/walk1.mp4) · [第二段](han/walk2.mp4) |
| [荆江](jing/荆江整肃试游.html) | 2732.3 | 59.951 | 16.9 | 17.6 | 0 | 232.0 | 21 / 18 | [第一段](jing/walk1.mp4) · [第二段](jing/walk2.mp4) |

## 同镜切换

下表只取地表两档、两个方向。先找出改动前变化最集中的一次，对比改后同一机位。另列本次四个观察中最高值，避免遗漏其他方向。汉寿门前与剑阁脚下原始低机位的失效记录保留在三道 comparison.json 中，见[补拍说明](../README.md)。最高值取各自画面中 16×16 方格内变化像素的最大数。

| 图 | 距离 | 同位前后 | 本次最高 | 固定视角复核 |
|---|---:|---:|---:|---|
| 三道 | 56 | 20 → 8 | 12 | [65 个机位](three/comparison.json) |
| 北疆 | 112 | 45 → 5 | 5 | [30 个机位](north/comparison.json) |
| 南中 | 56 | 30 → 5 | 7 | [32 个机位](south/comparison.json) |
| 河洛 | 56 | 15 → 15 | 15 | [22 个机位](heluo/comparison.json) |
| 汉沔 | 56 | 19 → 19 | 19 | [22 个机位](han/comparison.json) |
| 荆江 | 56 | 33 → 8 | 8 | [24 个机位](jing/comparison.json) |

## 原始记录与 SHA-256

- 三道　[八轨](three/bench.json) · [行程](three/offline.json) · [操作](three/input.json) · [切换](three/three-zoom.json) · [记录](three/result.json)　
  `179c93ab142cd8e4b56997ee8429197a23f8dd6cec4bdc2b57db39f045eba1f7`
- 北疆　[八轨](north/bench.json) · [行程](north/offline.json) · [操作](north/input.json) · [切换](north/north-zoom.json) · [记录](north/result.json)　
  `684325637ad15f1240dc6659c30c255792dee70b21443b74efdc3dc8e6fb125d`
- 南中　[八轨](south/bench.json) · [行程](south/offline.json) · [操作](south/input.json) · [切换](south/south-zoom.json) · [记录](south/result.json)　
  `8d534182820332d004d922525915f78b93104348c3e6179b102054af68c30bc9`
- 河洛　[八轨](heluo/bench.json) · [行程](heluo/offline.json) · [操作](heluo/input.json) · [切换](heluo/heluo-zoom.json) · [记录](heluo/result.json)　
  `e9538b99814c51edec2a8d257022942fa6839a57dd5ee378c63c9514f3905a4c`
- 汉沔　[八轨](han/bench.json) · [行程](han/offline.json) · [操作](han/input.json) · [切换](han/han-zoom.json) · [记录](han/result.json)　
  `84d94eb10878ade748fd94716ef04c98c6dda8284400147f2a2918350115b879`
- 荆江　[八轨](jing/bench.json) · [行程](jing/offline.json) · [操作](jing/input.json) · [切换](jing/jing-zoom.json) · [记录](jing/result.json)　
  `fac0974d50bcf7a3d2ae231b60a8fd2de5ebd3896ac61ebbb5221868856f86a5`
