# 北疆 · 断网验收

12th Gen Intel(R) Core(TM) i5-12500H，Chrome 159.0.8154.113，ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002520) Direct3D11 vs_5_0 ps_5_0, D3D11)。页面 1920×1080，画布 1920×1080。从导航到首帧且封面撤下 3860.3 ms。暂停绘制时浏览器回调 51.58 次/秒。

| 实机轨迹 | 秒 | 运动尺寸 | FPS | P95 ms | 最慢 ms | >100 ms | 停稳 ms | JS 堆起 / 峰 / 末 MiB | 细节驻留 MiB |
|---|---:|---|---:|---:|---:|---:|---:|---|---:|
| 草原远眺 | 30.01 | 1920×1080 | 56.26 | 18.2 | 19.3 | 0 | 53.3 | 113.03 / 138.6 / 115.62 | 2.18 |
| 低掠草丛 | 30.01 | 1920×1080 | 56.24 | 18.3 | 19.1 | 0 | 54.9 | 144.9 / 146.57 / 128.13 | 3.81 |
| 河套缩放 | 30 | 1920×1080 | 56.33 | 18.3 | 18.7 | 0 | 58 | 141.67 / 147.71 / 143.64 | 3.52 |
| 越阴山 | 30.01 | 1920×1080 | 56.35 | 18.3 | 19.2 | 0 | 56.4 | 120.59 / 152.2 / 114.95 | 3.94 |
| 跨区往返 | 30 | 1920×1080 | 56.36 | 18.3 | 19.3 | 0 | 54.1 | 117.45 / 140.89 / 133.63 | 3.43 |

每段以 requestAnimationFrame 计时，停稳含浏览器调度和读回。首启为新浏览器上下文，未清系统磁盘缓存。JS 堆为逐帧采样，含垃圾回收波动，不含全部显存。细节仅计顶点和索引有效载荷。目标为 60 FPS、P95 ≤ 33.3 ms、>100 ms 为零。按原始数据列出差距，不向上取整。独立软件渲染及其他设备的同规格五段测试待测。

[实机记录](bench.json) · [空目录回归](offline.json) · [无字视点及净空](shots.json) · [连续轨迹摘要](films.json)

## 无字实景

[camp](camp.jpg) · [pebble](pebble.jpg) · [ripple](ripple.jpg) · [whole](whole.jpg) · [loess](loess.jpg) · [cut](cut.jpg) · [sand](sand.jpg) · [inn](inn.jpg) · [plain](plain.jpg) · [herd](herd.jpg) · [sky](sky.jpg) · [gobi](gobi.jpg) · [dune](dune.jpg) · [ruin](ruin.jpg) · [bend](bend.jpg) · [seam](seam.jpg) · [east](east.jpg) · [first](first.jpg) · [ford](ford.jpg) · [land](land.jpg) · [pass](pass.jpg) · [back](back.jpg) · [grass](grass.jpg)

## 寻地与游览

[高阙](search.jpg)
[草原](steppe.jpg)
[五原郡](county.jpg)
[沙泽](marsh.jpg)
[loessRoad · 464 帧](loessRoad.mp4)
[wind · 406 帧](wind.mp4)

连续游览取自离线页面的同一 WebGL 画布，按世界坐标曲线连续移动，逐帧导出后编码为 960×540、24 fps，无转场、无切镜。播放帧率与实测性能分开。
