# 三道 · 断网验收

12th Gen Intel(R) Core(TM) i5-12500H，Chrome 159.0.8154.113，ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002520) Direct3D11 vs_5_0 ps_5_0, D3D11)。页面 1920×1080，画布 1920×1080。从导航到首帧且封面撤下 3512.2 ms。暂停绘制时浏览器回调 49.92 次/秒。

| 实机轨迹 | 秒 | 运动尺寸 | FPS | P95 ms | 最慢 ms | >100 ms | 停稳 ms | JS 堆起 / 峰 / 末 MiB | 细节驻留 MiB |
|---|---:|---|---:|---:|---:|---:|---:|---|---:|
| 剑阁横拖 | 30.01 | 1920×1080 | 56.38 | 18.3 | 19.1 | 0 | 55.3 | 116.95 / 141 / 127.43 | 0.31 |
| 栈道俯仰 | 30.01 | 1920×1080 | 56.31 | 18.3 | 18.8 | 0 | 57.9 | 136.12 / 143.08 / 135.23 | 0.79 |
| 成都缩放 | 30.01 | 1920×1080 | 56.35 | 18.3 | 19.1 | 0 | 266.7 | 124.84 / 148.09 / 128.92 | 3.11 |
| 密田低飞 | 30.01 | 1920×1080 | 56.25 | 18.3 | 18.9 | 0 | 56.6 | 132.25 / 149.3 / 114.65 | 2.91 |
| 跨区往返 | 30 | 1920×1080 | 56.19 | 18.2 | 18.7 | 0 | 53.2 | 115.29 / 146.72 / 142.57 | 3.29 |

每段以 requestAnimationFrame 计时，停稳含浏览器调度和读回。首启为新浏览器上下文，未清系统磁盘缓存。JS 堆为逐帧采样，含垃圾回收波动，不含全部显存。细节仅计顶点和索引有效载荷。目标为 60 FPS、P95 ≤ 33.3 ms、>100 ms 为零。按原始数据列出差距，不向上取整。独立软件渲染及其他设备的同规格五段测试待测。

[实机记录](sync.json) · [空目录回归](offline.json) · [无字视点及净空](shots.json) · [连续轨迹摘要](films.json)

## 无字实景

[nanzheng](nanzheng.jpg) · [shanggui](shanggui.jpg) · [chencang](chencang.jpg) · [hanshou](hanshou.jpg) · [jiangyou](jiangyou.jpg) · [jieting](jieting.jpg) · [village](village.jpg) · [capital](capital.jpg) · [farm](farm.jpg) · [farm2](farm2.jpg) · [farm3](farm3.jpg) · [plain](plain.jpg) · [valley](valley.jpg) · [loess](loess.jpg) · [yang](yang.jpg) · [yangBack](yangBack.jpg) · [yangSky](yangSky.jpg) · [bai](bai.jpg) · [baiBack](baiBack.jpg) · [baiSky](baiSky.jpg) · [san](san.jpg) · [sanBack](sanBack.jpg) · [sanSky](sanSky.jpg) · [tong](tong.jpg) · [tongBack](tongBack.jpg) · [crest](crest.jpg) · [tongSky](tongSky.jpg) · [jian](jian.jpg) · [jianBack](jianBack.jpg) · [jianSky](jianSky.jpg) · [chen](chen.jpg) · [xie](xie.jpg) · [zi](zi.jpg) · [quay](quay.jpg) · [side](side.jpg) · [cliff](cliff.jpg) · [trial](trial.jpg) · [high](high.jpg)

## 寻地与游览

[街亭](street.jpg)
[汉中](basin.jpg)
[divide · 377 帧](divide.mp4)
[gorge · 348 帧](gorge.mp4)
[weir · 319 帧](weir.mp4)

连续游览取自离线页面的同一 WebGL 画布，按世界坐标曲线连续移动，逐帧导出后编码为 960×540、24 fps，无转场、无切镜。播放帧率与实测性能分开。

## 同机对照

| V3.2 | FPS | P95 ms | >100 ms |
|---|---:|---:|---:|
| 剑阁横拖 | 59.95 | 16.9 | 0 |
| 栈道俯仰 | 59.95 | 17 | 0 |
| 成都缩放 | 55.69 | 18.1 | 1 |

[基准](base/bench.json) · [解除限帧回调](bench.json) · [坡度与树根](geometry.json) · [穿门与操作检查](camera.json)

[bao 原](base/bao.jpg) / [本轮](compare/bao.jpg)
[deck 原](base/deck.jpg) / [本轮](compare/deck.jpg)
[jie 原](base/jie.jpg) / [本轮](compare/jie.jpg)
[jian 原](base/jian.jpg) / [本轮](compare/jian.jpg)
[chengdu 原](base/chengdu.jpg) / [本轮](compare/chengdu.jpg)

傥骆道 [无路](base/wild.jpg) / [原路](base/trial.jpg) / [折返](trial.jpg) / [循路](high.jpg)。南崖 [修前](base/cliff.jpg) / [修后](cliff.jpg)。

同步刷新测试约 56 次/秒，平均值未达 60。后续修正根部和道路局部接坡后，以相同尺寸另测解除帧率限制的回调，仅反映提交速度，不能视作屏幕实际显示 FPS。

## 分批回放

同样八个 1280×720 机位，预热一轮后六轮共 48 帧，每帧切至下一处并同步读回。含地块更替和驱动等待，不能解释为单个物件的 GPU 时间。

| 批次 | 常备模型三角形 | 树 | 中位 ms | P95 ms |
|---|---:|---:|---:|---:|
| [start](cost-start.json) | 493838 | 162821 | 2.5 | 3.1 |
| [passes](cost-passes.json) | 525014 | 164858 | 4.5 | 5.2 |
| [fields](cost-fields.json) | 525038 | 164617 | 6.2 | 10.7 |
| [towns](cost-towns.json) | 535190 | 161700 | 6.2 | 12 |

## 扩图模拟

仅模拟近景。各区复用同一份底图与耕地分布，以独立编号触发真实缓冲重建和回收。固定画质、近似相同视野，80 帧本地移动，另 78 帧逐帧跨区。该压力高于正常平移。

| 区数 | 首载 ms | 原地 P95 ms | 跨区 P95 ms | 末态块数 | 缓冲末 / 峰 MiB | 堆前 / 后 MiB |
|---:|---:|---:|---:|---:|---|---|
| 1 | 4056.4 | 5.1 | 2.4 | 28 | 1.83 / 1.83 | 378.4 / 392.62 |
| 4 | 3231.9 | 4.7 | 13.7 | 48 | 3.21 / 5.19 | 396.02 / 185.54 |
| 13 | 3133.4 | 10.4 | 12.6 | 48 | 3.21 / 5.19 | 382.72 / 198.25 |

[模拟明细](scale.json)。48 块上限约束了近景，瞬时跨区代价来自重建。全图高度、纹理、主林、阴影和碰撞仍按单图建立。增加真实常备区会增加初始化与内存，应先将粗地表、植被及碰撞索引流式分页，验证跨页阴影和接缝，再合图。
