# 河洛首载与北疆内存复验

[打开河洛](../../../江山行-河洛.html) · [打开北疆](../../../江山行-北疆.html) · [复验步骤](../../../TESTS.md) · [六图索引](../README.md)

基准是同一工作分支的 4784e72。本轮在 Windows、RTX 3060 Laptop、Chrome 159.0.8154.113 上断网测试，硬件渲染为 1920 × 1080。原六图报告中的旧数据采自另一轮，以下降幅都用本轮重新运行的旧包计算。

| 指标 | 旧包 | 新包 | 降幅 |
|---|---:|---:|---:|
| [河洛首次可操作中位数](../heluo/performance/paired.json) | 6354.2 ms | 3593.4 ms | 43.4% |
| 北疆八段轨迹 JS 堆峰值 [旧](north/previous.json) / [新](north/repeat.json) | 335.08 MiB | 116.41 MiB | 65.3% |
| [北疆首次可操作中位数](../north/performance/paired.json) | 5429.6 ms | 3758.5 ms | 30.8% |
| 河洛八段轨迹 JS 堆峰值 [旧](heluo/previous.json) / [新](heluo/repeat.json) | 622.26 MiB | 156.00 MiB | 74.9% |

每图每版各启动五个全新 Chrome 进程，交替先后顺序，直接打开未插入计时标记的离线包。轨迹复跑按旧包、新包顺序，各 8 段，每段不少于 30 秒。表中峰值为这些轨迹里浏览器采样的最高 JS 堆用量，不含显存，不能代表进程总内存或整个启动过程的瞬时峰值。轨迹测试不强制回收。

## 改了什么

- 原先打开地图会重建相邻地图的大量地形和植被。现在只生成接边所需的范围并留足周边采样区。打包时记录入选树木与碎石的随机状态，避免浏览器重演整张相邻地图。河洛单次诊断中，到东侧接边完成的累计时间由 3880 降至 825 ms。
- 静态几何直接写入按预计容量分配、可增长的数组。复用地形上传缓冲，构建结束后释放相邻地图的临时网格。保留本地图的细节、道路、碰撞和渲染设置。
- 嵌入数据使河洛单文件从 505074 增至 564804 字节，北疆从 440823 增至 622273 字节。其余四图单文件未变。
- 启动诊断单独记录首屏堆用量。河洛中位数从 486.65 降到 182.23 MiB，北疆从 237.59 降到 158.82 MiB。首屏后显式回收再测，河洛从 123.16 降到 96.17 MiB，北疆从 103.42 降到 76.59 MiB。

分段记录见河洛[旧](../heluo/performance/before.json) / [新](../heluo/performance/after.json)、北疆[旧](../north/performance/before.json) / [新](../north/performance/after.json)。同目录的 strip.json 和 typed.json 仅是中间方案的诊断记录。

## 帧时间与风险

| 同机复跑 | 旧包 FPS | 新包 FPS | 各段最差 P95，旧 → 新 | 超过 100 ms 的帧，旧 → 新 |
|---|---:|---:|---:|---:|
| 河洛 | 56.26–56.41 | 56.28–56.40 | 18.5 → 18.4 ms | 0 → 0 |
| 北疆 | 56.30–56.40 | 56.31–56.43 | 18.4 → 18.4 ms | 0 → 0 |

帧率基本持平。新包首轮测试有偶发卡顿，复跑未重现，原因未定。[北疆首轮](north/bench.json)河套缩放有 3 帧超过 100 ms，最长 919.8 ms，堆峰值 115.6 MiB。[河洛首轮](heluo/bench.json)过崤山 2 帧、跨区往返 1 帧超过 100 ms，最长 173.1 ms，堆峰值 156.1 MiB。

软件渲染仍慢。[河洛](heluo/soft.json)为 7.75–13.21 FPS，576 帧超过 100 ms。[北疆](north/soft.json)为 12.44–18.50 FPS，1 帧超过 100 ms。软件移动时使用原有 536 × 302 后备分辨率，集显未测。

## 内容与画面

两图各 1,772,161 个网格点的地形、水系、道路等数据逐项一致，顶点、索引和树木等渲染输入也一致。接边、17 个门位、两处关塞、低位往返、离线操作与录像均已复核。

| 记录 | 河洛 | 北疆 |
|---|---|---|
| 数据与接边 | [输入](../heluo/performance/equal.json) · [接边](heluo/joins.json) | [输入](../north/performance/equal.json) · [接边](north/seam.json) |
| 通行 | [门墙](heluo/defense/heluo-check.json) · [货路](heluo/cargo/heluo-cargo.json) | [门墙](north/defense/north-check.json) · [货路](north/cargo/north-cargo.json) |
| 运行 | [离线](heluo/offline.json) · [操作](heluo/checks.json) · [汇总](heluo/verify.json) | [离线](north/offline.json) · [操作](north/checks.json) · [汇总](north/verify.json) |
| 录像 | [一](heluo/walk1.mp4) · [二](heluo/walk2.mp4) | [一](north/walk1.mp4) · [二](north/walk2.mp4) |
| 图像 | [归档](heluo/frames.json) · [默认](heluo/pixels.json) · [树冠](heluo/crown.json) · [受控](heluo/controlled.json) | [归档](north/frames.json) · [默认](north/pixels.json) · [树冠](north/crown.json) · [受控](north/controlled.json) |

237 个机位全部一致。与归档 JPEG 比较，河洛 16 张、北疆 2 张低于 60 dB 警戒线，最低分别为 54.63 和 56.54 dB。默认渲染下直接比较未压缩像素，河洛 7/126、北疆 4/111 完全一致。差异记录已保留。

按旧包、新包、旧包的顺序，在树冠纹理上传前取样，两图各得到三个不同的摘要，旧包重复打开也会变化。仅在对照实验中关闭 Canvas 2D 硬件加速，保留 WebGL 显卡渲染，三次纹理摘要随即一致。此条件下，1280 × 720 的河洛 126/126、北疆 111/111 个机位逐像素一致。成品和性能测试均使用默认渲染。独立美术体验仍待进行。
