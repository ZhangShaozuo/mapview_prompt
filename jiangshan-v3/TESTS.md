# 三道 V3.1 · 画质与操作复核

[离线下载](https://github.com/ZhangShaozuo/mapview_prompt/raw/refs/heads/main/jiangshan-v3/江山行-三道.html) · [操作说明](README.md) · [场景坐标与道路水系接点](LINKS.md)

## 五个固定机位

基准取自 [V3 原提交](https://github.com/ZhangShaozuo/mapview_prompt/tree/f11e3ee3ff0a8b3992dc953aec02a9aba2506d91/jiangshan-v3)。同一台机器、同一浏览器，画布 1280 × 720，秋季日间，水面时钟固定为 0.375 秒，JPEG 质量参数 0.856，只截 WebGL 场景。旧图和新图分目录保存，原 views 目录未改动。以下五组导出的 JPEG 文件逐字节相同，默认预览 views/autumn.jpg 也与褒谷首帧相同。这个结论仅适用于这些固定机位与环境。

| 地点及行程 | V3 | V3.1 |
|---|---|---|
| 褒谷桥头 · 234 | ![原版](compare/before/bao.jpg) | ![修订版](compare/after/bao.jpg) |
| 木栈 · 234 | ![原版](compare/before/deck.jpg) | ![修订版](compare/after/deck.jpg) |
| 街亭 · 228 | ![原版](compare/before/jie.jpg) | ![修订版](compare/after/jie.jpg) |
| 剑阁 · 263 | ![原版](compare/before/jian.jpg) | ![修订版](compare/after/jian.jpg) |
| 成都 · 263 | ![原版](compare/before/chengdu.jpg) | ![修订版](compare/after/chengdu.jpg) |

## 镜头复核

[交互测试数据](compare/camera.json) 中 initial 依次为实际视点高度、实际俯角、右向量方位、实际观察距离和缩放。角度以弧度记录，高度和距离为场景单位。水平测试从预设位向两侧各移动 1,200 像素再回到起点，分别按 5、75 像素步长调用拖动逻辑并重算视点。可用范围边缘仍有限位。

| 机位 | 高度 | 俯角 | 距离 | 两档最大变化量 | 返程偏差 |
|---|---:|---:|---:|---:|---:|
| 剑阁 | 3.760342 | 20.054° | 8.40 | 0.00e+0 | 0 |
| 栈道 | 1.580152 | 13.178° | 2.15 | 1.78e-15 | 0 |
| 褒谷 | 4.767507 | 26.356° | 9.50 | 1.78e-15 | 0 |
| 街亭 | 10.485879 | 34.950° | 16.00 | 8.88e-15 | 0 |

实际鼠标从褒谷文字起拖，松手停稳后位置未回弹。W 键保持同一高度和俯角。Alt 加左键横移不改变视角，上下拖动达到 90° 和 5°，先松 Alt 后仍锁住方位、观察点和距离。固定测试点滚轮缩放的投影误差为 7.96e-13 px。另测了 N、Home、异名检索、街亭候选范围和输入时屏蔽快捷键。

左键不再重取地面高度。若低机位横移至原地表以下，局部显示岩层剖面，保留观察方向，不改地形数据或抬高镜头。极低角度横穿深山时裸岩仍可能占据较大画幅，建议先调高俯角。五处画质对照没有覆盖所有遮挡组合。

## 1080p 软件渲染

Windows，Intel(R) Xeon(R) Gold 6278C CPU @ 2.60GHz，Chrome Headless 159.0.8154.113，WebGL 2 / ANGLE SwiftShader。视口 1920 × 1080，地名开启。运动时 536 × 302，停稳后 1520 × 856，沿用 V3 的软件渲染尺寸。自动化从导航到预览撤下约 26.05 秒。未测实体集显、独显和触屏。

| 30 秒操作 | 平均 FPS | P95 ms | 超 100 ms 次数 | 最慢 ms | 停稳 ms | JS 堆峰值 / 末值 MiB |
|---|---:|---:|---:|---:|---:|---:|
| 剑阁横拖 | 15.8 | 83.4 | 8 | 216.6 | 7844.2 | 75.2 / 74.8 |
| 栈道俯仰 | 20.6 | 66.7 | 0 | 100.0 | 10162.2 | 74.3 / 73.8 |
| 成都缩放 | 19.1 | 66.7 | 1 | 116.7 | 3763.1 | 74.7 / 73.9 |

**软件端未达到 60 FPS 与 P95 ≤ 33.3 ms 的目标。** [最终记录](compare/final.json) 按 requestAnimationFrame 相邻时间戳统计，P95 用最近秩。每段先完成定位和首帧读回。真实浏览器按下后，按正弦轨迹逐帧驱动拖动、Alt 俯仰和滚轮处理函数。停稳从最后一次输入循环结束算到全精度帧同步读回，含释放指针、缩放收尾、245 ms 静置判定和 GPU 等待。内存为 JS 堆采样，未测进程总量或显存。测试期间系统负载未隔离。[中间版本](compare/performance.json) 保留供参考。

## 同尺寸绘制成本

另以相同的 536 × 302 移动画布，每处预热一次再取八次 render 加一个像素同步读回的中位耗时。此项只测 WebGL 路径，不含交互事件和文字合成，不能折算成上表帧率。[原版记录](compare/before/results.json) · [新版记录](compare/after/results.json)

| 场景 | 原版 ms | 新版 ms | 降幅 |
|---|---:|---:|---:|
| 剑阁 | 159.4 | 51.1 | 67.9% |
| 栈道 | 77.2 | 37.1 | 52.0% |
| 成都 | 103.4 | 35.2 | 66.0% |

水面分块筛选，移动时按小区块筛选模型、按视野筛选树冠并批量提交，使用边界相接的两级预览网格。停稳后恢复原地形、建筑、树冠层次、阴影、雾和倒影。软件渲染最多保留三个完全相同机位及状态的静止帧，1920 × 1080 视口下约需额外 14.9 MiB 颜色缓冲。硬件路径保留动态水面。

## 本地复验

在本目录依次执行。打包、几何检查和坐标表只需 Node.js。浏览器脚本另需 Playwright 与 Chrome。compare.cjs 默认 after 模式，before 模式会保护已经留存的基准图。

~~~powershell
node audit.cjs
node links.cjs
node pack.cjs
node verify.cjs
node compare.cjs after
node bench.cjs 30 local-bench.json
$env:SINGLE='1'
node capture.cjs autumn jie-02 jian-02
~~~

测试代码直接读取本地文件。verify.cjs 和 bench.cjs 可通过 FILE 环境变量指定另存的单文件。三组 30 镜保留，行程详见 [褒斜](bao.md)、[街亭](jie.md)、[剑阁](jian.md)。
