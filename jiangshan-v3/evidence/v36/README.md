# 城郭山河 · 复测入口

- [三道 · 汉中五城、山口与岷江](three/README.md)

- [北疆 · 河套与阴山](north/README.md)

- [南中 · 越巂、朱提与滇池](south/README.md)

## V3.6 整版结果

三份 HTML 各自从空目录断网运行。每图七段硬件、七段软件，每段至少 30 秒。下表列实体显卡的最慢一段平均帧率、七段 P95 最大值和长帧总数。帧率用未取整的数据判定。

| 地图 | 字节 | 行程镜头 | 对照视点 | 录像 | 首载秒 | 硬件最低 FPS | P95 毫秒 | 超过 100 毫秒 | 软件 FPS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| [三道](three/README.md) | 486144 | 30 | 67 | 4 | 4.11 | 59.951 | 16.9 | 0 | 5.88–9.65 |
| [北疆](north/README.md) | 403471 | 17 | 30 | 3 | 6.51 | 59.951 | 16.9 | 0 | 11.27–17.06 |
| [南中](south/README.md) | 429921 | 23 | 32 | 3 | 7.18 | 59.951 | 16.9 | 0 | 4.65–13.27 |

[整版校验、SHA-256 和指标](release.json) · [复验脚本](../../release36.cjs) · [三道提交](https://github.com/ZhangShaozuo/mapview_prompt/commit/23dcdefe6b0b5d1a80e9bfcd354287c77476a126) · [北疆提交](https://github.com/ZhangShaozuo/mapview_prompt/commit/b9c5c5c5f57653b7381225fbb0cbab1a6ef4797a) · [南中版本记录](https://github.com/ZhangShaozuo/mapview_prompt/commits/main/jiangshan-v3/江山行-南中.html)

硬件三图的 21 段都在本机约 59.95 Hz 的节奏运行，P95 与长帧两项满足目标。以严格的 60.000 FPS 计，21 段均低于阈值。软件路径未达到流畅目标，其中南中滇池缩放平均 4.65 FPS，P95 423.5 毫秒。V3.5 归档使用不同处理器，不能直接比较版本快慢。图像和路线为开发自检，未安排第三方盲测。后续扩大版图须分别评估初始生成、GPU 驻留和窗口切换，不能用这三张分图的表现代替全图测试。

## 后续独立扩图

[河洛 · 崤函故都](heluo/README.md)沿三道向东展开。此图单独验收，不计入上表。与三图不同的复测步骤见[河洛附记](heluo/HISTORY.md)。

[汉沔 · 山郡秋涨](han/README.md) 接河洛南缘的汉水。史料、取舍与复测见[汉沔附记](han/HISTORY.md)。

[荆江 · 白衣渡江](jing/README.md) 接汉沔东南的汉水。史料、取舍与复测见[荆江附记](jing/HISTORY.md)。

## 阅读材料

每册 HTML 是单独的离线对照工具，可分册下载。在各图目录的 albums.json 记录离线解码、翻页、原始地貌切换与复位测试。原始截图已内嵌，照片目录是重建时的临时输出。分界两端对应整帧。三道部分机位另可切换未施工的高度场。记录由离线包实际绘制，比较时使用同一季节和视角参数。镜头侵入地表时只上调观察高度，差异见各册目录。影片中镜头匀步插值并避障，实际操作和帧时另录。

## 重建

在保存有 09f44f0 历史的完整克隆中，进入 jiangshan-v3。需要 Node.js、可由 require 解析的 Playwright、本机 Chrome、ffmpeg 和 ffprobe。本机使用随运行环境提供的 Playwright，通过 NODE_PATH 指向其 node_modules 目录。PowerShell 例子如下，按地图替换 $map。测试期间单独运行基准，关闭其他显卡负载。

```powershell
$map='three'
$d="evidence/v36/$map"
node pack.cjs $map
if ($map -eq 'three') {
  node audit.cjs "$d/geometry.json"
  node sections36.cjs
  node verify.cjs "$d/camera.json"
} elseif ($map -in 'north','south') {
  node joins.cjs $map
  node seam36.cjs $map
} elseif ($map -eq 'heluo') {
  node east-check.cjs
} else {
  node basin-check.cjs $map
}
$env:SOFTWARE=''
node bench.cjs 30 "$d/bench.json" $map
$env:SOFTWARE='1'
node bench.cjs 30 "$d/soft.json" $map
$env:SOFTWARE=''
node offline.cjs $map
node recheck.cjs $map
$env:PHASE='before'
node capture36.cjs $map shots
if ($map -eq 'three') {
  $env:PHASE='natural'
  node capture36.cjs three shots
}
$env:PHASE=''
node capture36.cjs $map shots
node walk36.cjs $map
node capture36.cjs $map films
node gallery36.cjs $map
node albums36.cjs $map
node report36.cjs $map
```

## 性能口径与边界

首载受本地磁盘、浏览器缓存和着色器编译影响。帧率用实际间隔换算，不用导出影片的帧率。以未取整值核对 60 FPS，显示约 59.95 也会列为未达。软件渲染在运动中降低分辨率，停稳恢复，详见每图的原始数据。堆统计含浏览器垃圾回收波动，不能当作显存。地形、主林与模型的 GPU 缓冲按区回收，细节和精碰撞按页管理。阴影按可见范围更新，保留固定图集。生成阶段和 CPU 端仍保留基础网格、模型来源数据及索引。往返测试可检验换区开销，无法外推十三州常驻成本。

每图保留旧版材料。若需回退，下载 [09f44f0 的单文件](https://github.com/ZhangShaozuo/mapview_prompt/tree/09f44f0/jiangshan-v3)，源码同时取对应版本，避免混用构建脚本。
