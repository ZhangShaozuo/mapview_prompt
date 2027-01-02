## V3.7 六图城防、地名与樊北涨退水

[本轮结果](evidence/v38/README.md) · [对照页](evidence/v38/compare.html)。v38 是复验目录编号。用独立副本在 jiangshan-v3 下顺序执行。需能读取基准提交 15df9cb，准备 Node、Playwright、桌面 Chrome 和 FFmpeg，确保 node 能加载 playwright。下方旧版测试记录另存于 v37。

```powershell
$env:V37='1'
$env:RESULT_DIR='evidence/v38/'
$keys='three','north','south','heluo','han','jing'
foreach ($k in $keys) {
  New-Item -ItemType Directory -Path ($env:RESULT_DIR+$k) -Force | Out-Null
  node pack.cjs $k
}
node review38.cjs before
node review38.cjs after
node recheck.cjs @keys
node offline.cjs @keys
node audit.cjs evidence/v38/audit.json
foreach ($k in $keys) { node ramparts37.cjs $k probe }
node play38.cjs three han north heluo
node links.cjs
node seam36.cjs north
node seam36.cjs south
node east-check.cjs
node basin-check.cjs han
node basin-check.cjs jing
node verify38.cjs
@'
const {run}=require('./profile37.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const data=[];
 for(let i=0;i<5;i++){
  const result=await run('heluo',false,false);
  assert.equal(result.sha,require('./evidence/v38/verified.json').summary.find(t=>t.k==='heluo').sha);
  assert.equal(result.software,false);
  data.push(result);
 }
 const median=data.map(t=>t.ms).sort((a,b)=>a-b)[2];
 console.log(data.map(t=>t.ms),median);
 fs.writeFileSync('evidence/v38/heluo/cold.json',JSON.stringify({median,data},null,2)+'\n')
})().catch(e=>{console.error(e);process.exitCode=1})
'@ | node
node bench.cjs 3 evidence/v38/north/short.json north
node bench.cjs 3 evidence/v38/heluo/short.json heluo
```

verify38 校验成品和逐图记录的 SHA-256、门洞、镜头、地名、接边、方位针、洪水状态及回放文件。用浏览器打开 compare.html 拖动滑块观察近远景，实机交互另外检查。短测每段 3 秒，不能替代下方完整的多轮首载与长轨迹测试。

## V3.7 河洛与北疆性能复验

[新旧对照和原始记录](evidence/v37/fast/README.md)。测试基准为 4784e72，须能在本地 Git 读取该提交。先按原有说明准备 Node、Playwright、桌面 Chrome、FFmpeg 和 ffprobe。用独立副本复跑，保留 evidence/v37 旧版记录和图像用于逐项对比。在副本中先将已有的 fast/north 和 fast/heluo 两个结果目录移到别处，防止覆盖重测数据。以下各段顺序执行，浏览器测试不要并发。

归档 JPEG 的 PSNR 低于 60 dB 时 frames37 会返回非零，默认 pixels37 在原始像素有差异时也会返回非零。先确认记录完整并排查差异，再做树冠纹理和固定 Canvas 2D 光栅化的对照。该开关只用于像素复验，保留 WebGL 硬件加速。两版受控画面须全部一致，默认画面的差异另计。

~~~powershell
$env:V37='1'
$env:RESULT_DIR='evidence/v37/fast/'
node profile37.cjs before north heluo
node pack.cjs north
node pack.cjs heluo
node repack37.cjs
node equal37.cjs north heluo
node profile37.cjs after north heluo
node paired37.cjs heluo north
foreach ($k in 'north','heluo') {
  New-Item -ItemType Directory -Force "evidence/v37/fast/$k"
  node bench.cjs 30 "evidence/v37/fast/$k/bench.json" $k
}
node offline.cjs north heluo
node recheck.cjs north heluo
node walk36.cjs north
node walk36.cjs heluo
$env:SOFTWARE='1'
foreach ($k in 'north','heluo') {
  node bench.cjs 30 "evidence/v37/fast/$k/soft.json" $k
}
Remove-Item Env:SOFTWARE
node seam36.cjs north
node east-check.cjs
node ramparts37.cjs north all
node ramparts37.cjs heluo all
node cargo37.cjs north heluo
node frames37.cjs north heluo
node repeat37.cjs north
node repeat37.cjs heluo
node pixels37.cjs north heluo
node atlas-pair37.cjs north heluo
$env:STABLE_2D='1'
node pixels37.cjs north heluo
Remove-Item Env:STABLE_2D
node fast-check37.cjs
node check37.cjs
~~~

profile37 在临时副本中插入标记，阶段耗时用于定位。paired37 直接运行两份原始离线包，各五次，首次可操作后才显式回收。bench 的全程峰值独立测量，不做强制回收。repeat37 在同一轮环境中按旧、新顺序复跑八段。frames37 对存档 JPEG 的像素差异低于 60 dB 发出警报并返回非零状态，出现警报要保留原图和差异记录，并用 pixels37 对照当次渲染。旧题本及其答案仍与 4784e72 绑定。下方的六图原始复测命令对应优化前的副本。

## V3.7 城邑重构 · 本地复验

[六图记录](evidence/v37/README.md) · [阶段 A](evidence/v37/BASE.md) · [阶段 B](evidence/v37/PROTOTYPES.md)。准备 Node、Playwright、桌面 Chrome 和 FFmpeg 含 ffprobe，基线 47af2e3 须在本地 Git 中。原始文件只读，重跑请用独立工作副本。review37 会随机出题，复拍旧题时设置 REPLATE=1 只更新逐点图册。

~~~powershell
$env:V37='1'
$env:RESULT_DIR='evidence/v37/'
node audit.cjs evidence/v37/three/geometry.json
node links.cjs
node repack37.cjs
node seam36.cjs south
node seam36.cjs north
node east-check.cjs
node basin-check.cjs han
node basin-check.cjs jing
node jing-rivers.cjs
foreach ($k in 'three','south','north','heluo','han','jing') {
  node delta37.cjs $k
  node ramparts37.cjs $k all
  node offline.cjs $k
  node recheck.cjs $k
  node review37.cjs $k
  node walk36.cjs $k
  node bench.cjs 30 "evidence/v37/$k/bench.json" $k
  node register37.cjs $k
  $env:SOFTWARE='1'
  node bench.cjs 30 "evidence/v37/$k/soft.json" $k
  Remove-Item Env:SOFTWARE
  node verify37.cjs $k
}
node cargo37.cjs three north south heluo han jing
node opening37.cjs north heluo
node check37.cjs
~~~

opening37 除所列图外自动加入显卡首载或整图 JS 堆峰值相较旧版增长超过 20% 的图，分别对旧新版本交替启动独立 Chrome 进程各三次，记录首载及显式回收前后堆占用。repack37 比较重建前后的字节。若源文件已变更，先按地图名运行 pack.cjs 并复测变更版。六图混排使用 blind37.cjs，题本和答案同时生成，有同名题本时默认拒绝覆盖。需要新题序时在归档旧题本、答案与回收表后设置 NEW_EXAM=1。只将 exam.html 单独交给体验者，下载空白答卷的检查不算反馈。

## 独立扩图 · 荆江（219）

[单文件](江山行-荆江.html) · [浏览器复测](evidence/v36/jing/README.md) · [史地与接边](evidence/v36/jing/HISTORY.md)。构建用 `node pack.cjs jing`，地形验证用 `node basin-check.cjs jing`。

## 独立扩图 · 汉沔（219）

[单文件](江山行-汉沔.html) · [浏览器复测](evidence/v36/han/README.md) · [史地与接边](evidence/v36/han/HISTORY.md)。构建用 `node pack.cjs han`，地形验证用 `node basin-check.cjs han`。

## 独立扩图 · 河洛（211）

[单文件](江山行-河洛.html) · [浏览器复测](evidence/v36/heluo/README.md) · [史地与接边](evidence/v36/heluo/HISTORY.md)。构建用 `node pack.cjs heluo`，地形验证用 `node east-check.cjs`。

## V3.6 整版复验

先完成[三份独立复测](evidence/v36/README.md)，然后运行 `node offline.cjs three north south`、`node recheck.cjs` 与 `node release36.cjs`。最后一项比对成品 SHA-256、离线记录、各图对照册和相对链接。

## [V3.6 · 南中 · 越巂、朱提与滇池](evidence/v36/south/README.md)

[复测与回退](evidence/v36/README.md) · [史地与推定](evidence/v36/south/HISTORY.md)

## [V3.6 · 北疆 · 河套与阴山](evidence/v36/north/README.md)

[复测与回退](evidence/v36/README.md) · [史地与推定](evidence/v36/north/HISTORY.md)

## [V3.6 · 三道 · 汉中与秦蜀诸道](evidence/v36/three/README.md)

[复测与回退](evidence/v36/README.md) · [史地与推定](evidence/v36/three/HISTORY.md)

## V3.5 因地制宜

[三道](evidence/v35/three/RESULTS.md) · [北疆](evidence/v35/north/RESULTS.md) · [南中](evidence/v35/south/RESULTS.md) · [三图地名与四季检查](evidence/v35/checks.json)

按各图验收册运行，先用 node audit.cjs 检查主图几何，再按图打包。扩展图还要运行 node joins.cjs north 或 node joins.cjs south。三图完成后运行 node offline.cjs three north south 与 node recheck.cjs，最后运行 node qc35.cjs 核对成品摘要、断网机位、净空、录像轨迹、实测时长和本轮验收链接。新记录在 evidence/v35，以下保留旧版基准。

`node sky.cjs` 复查草原三轮远眺。`node explore35.cjs three` 使用真实鼠标事件穿南郑西门和环绕缩放，北疆、南中用对应英文图名。每个动作采样后手动重绘，记录位姿和净空。扩容试验只扩大视锥候选索引，固定地表和常驻模型，不用于估算全国版内存。`node links.cjs` 重新导出控制点。

## 三份成品复测与南中独立验收

[同机复测](evidence/retest/README.md) · [三图别名、四季、战事和地形检查](evidence/retest/checks.json) · [南中五段实测](evidence/south/README.md)

[三道成都](evidence/south/old-seam.jpg) / [南中成都](evidence/south/seam.jpg) · [三道锦里](evidence/south/old-silk.jpg) / [南中锦里](evidence/south/silk.jpg) · [八组接点](evidence/south/JOINS.md)。植被按视域和区域另采样，重叠带保留地表、旧路与水网。渡口、镇市和山口为推定位置。

南中复现沿用北疆命令，将 north 换为 south。运行 `node offline.cjs three north south` 逐个复制至空目录，检查搜索、换镜、转向、平移、缩放、季节与性能面板。`node recheck.cjs` 另测各行程换季不改高程、水体或战事层选择。拍摄脚本对准控制点，连续游览使用三维曲线和地表净空修正。录屏按固定时间步导出，不能代替实时帧耗时。南中的分段初测后把僰道等长跨改为摆渡，并移除三份临时网格副本，交付版本以三图复测为准。

## V3.4 北疆

[五段轨迹与游览](evidence/north/README.md) · [同机位旧谷地](evidence/north/old-seam.jpg) / [北疆](evidence/north/seam.jpg) · [三道黄河](evidence/north/old-east.jpg) / [北疆](evidence/north/east.jpg)。高度、河床和道路接点另见采样表。两版树木按本图气候及年代重新分布，轮廓不逐株对齐。全域地形仍常驻，较稀的北疆主林不能代表十三州密林合图。

运行 `node pack.cjs north`，`node joins.cjs north`，`node offline.cjs three north`，`node fieldwork.cjs north shots`（末参另选 labels、films），`node bench.cjs 30 evidence/north/bench.json north` 和 `node report.cjs north`。用 FILE 指向三道单文件并传入 overlap 复拍旧图接点。重新生成首景图后再打包以更新封面。

## V3.3 山河形胜

[读五段 1080p 数据、分批开销、扩图模拟和五处对照](evidence/three/README.md)。以下为之前版本记录。

坡度数组顺序为干段样本数、P95 和最大高差/水平步长，排除水边 0.3 单位及栈道。此为非等比地形，不能换算古道实测纵坡。桥头另验。根部以树高计算支撑盘半径，并检查四向低侧和陡坡。

复现命令在本目录运行，需要 Node、Playwright、Chrome 和 FFmpeg。先运行 `node pack.cjs`、`node audit.cjs`、`node verify.cjs evidence/three/camera.json`。用 `node fieldwork.cjs three shots` 导出静帧，末参改 labels、compare 或 films 分别重拍地名、对照和连续游览。以 `node bench.cjs 30 evidence/three/sync.json` 和 `node scale.cjs` 复测，另设环境变量 UNCAPPED=1 时将输出指向 bench.json 作提交速度参考。用 `node offline.cjs three` 核验空目录，再用 `node report.cjs three` 更新表。base 目录来自 7fabb3f，wild、natural 另去掉旧版路面压低和着色，仅作地势参照。cost 文件为各阶段留样。

# 三道 V3.2 · 画质、操作与性能

[离线地图](https://github.com/ZhangShaozuo/mapview_prompt/raw/refs/heads/main/jiangshan-v3/江山行-三道.html) · [操作](README.md) · [接点](LINKS.md) · [上一版报告](https://github.com/ZhangShaozuo/mapview_prompt/blob/1f27118/jiangshan-v3/TESTS.md)

## 无字复拍

从 main 的 1f27118 同步。两次都用 Windows、i5-12500H、RTX 3060 Laptop、Chrome Headless 159.0.8154.113、ANGLE D3D11。秋日，水面时钟 0.375 秒，1280 × 720，WebGL 画布 JPEG 质量 0.856。原 views 和 compare 下的旧基准保留。机位、视点、俯角、布景和读回耗时见[改前](compare/v32/before/results.json)及[改后](compare/v32/after/results.json)。

| 地点 | V3.1 | V3.2 |
|---|---|---|
| 褒谷 | ![原](compare/v32/before/bao.jpg) | ![现](compare/v32/after/bao.jpg) |
| 木栈 | ![原](compare/v32/before/deck.jpg) | ![现](compare/v32/after/deck.jpg) |
| 街亭 | ![原](compare/v32/before/jie.jpg) | ![现](compare/v32/after/jie.jpg) |
| 剑阁 | ![原](compare/v32/before/jian.jpg) | ![现](compare/v32/after/jian.jpg) |

门楼、梁枋和门扇会改变城聚及阴影。木栈保留原有机位、转折、驮畜与崖面。复看了林线、薄雾、桥头侧光与水面。

### 成都改造

| 北路原景 | 同机位复拍 |
|---|---|
| ![原](compare/v32/before/chengdu.jpg) | ![现](compare/v32/after/chengdu.jpg) |

西侧低墙围出桥市，北路新过两渠，南桥通向道西的织架。与长安采用相同距离、方位和俯角另拍一组。关字后可用西南旧台、渭水与车路辨认长安，用沿河少城、桥市和稻田辨认成都。仅开发者自检，独立观者盲测待做。

| 长安 | 成都 |
|---|---|
| ![渭南](compare/v32/changan.jpg) | ![桥市](compare/v32/capital.jpg) |
| ![从西门看内街](compare/v32/west.jpg) | ![从北门看内街](compare/v32/north.jpg) |
| ![堰首分水](compare/v32/split.jpg) | ![低口与引水](compare/v32/intake.jpg) |
| ![石笼维护](compare/v32/bar.jpg) | ![灌区与渠系](compare/v32/canal.jpg) |

![南岸锦坊](compare/v32/silk.jpg)

## 交互与动静切换

[改前录屏](compare/v32/before/walk.mp4)和[改后录屏](compare/v32/after/walk.mp4)来自离线 Chrome 合成画面，含正常地名层，24 fps 编码。依次对褒水、剑阁林线、成都屋顶推近、停顿、反向和分段滚动，再转动木栈视角。后段进入长安、成都并退回，看堰首、田渠和锦里。切换地点时使用预设机位。逐帧回调时间见[旧轨迹](compare/v32/before/trace.json)和[新轨迹](compare/v32/after/trace.json)，录屏开销与下表分开。

**逐项定位。** 每处沿同一中心射线依次取原距离的 82%、64%、82%、100%、126%、100%，每个距离立即比较运动与静止两帧。固定水面时钟，1920 × 1080 视口，缩至 320 × 180 后取 RGB 绝对差均值（0–255）。每行在上一行基础上再固定一个变量。记录含同步读回，见[旧版分项](compare/v32/before/transition.json)与[修复后](compare/v32/after/transition.json)。

| 条件 | 成都 | 褒水 | 剑阁 |
|---|---:|---:|---:|
| 原始切换 | 4.53 | 8.60 | 6.04 |
| 固定画布尺寸 | 2.91 | 7.04 | 3.84 |
| 保持倒影与水面着色 | 2.04 | 1.80 | 3.84 |
| 固定地形 | 0.06 | 0.04 | 0.02 |
| 固定模型与树冠 | 0 | 0 | 0 |
| 关闭地名 | 0 | 0 | 0 |
| V3.2 硬件，开启地名 | 0.00 | 0.00 | 0.00 |

画布采样不含 DOM，地名只纳入绘制计时和合成录像检查。实测与画布重设、倒影关闭、地形重采样的影响一致。未发现黑帧，不能据此保证所有设备与任意滚动组合。硬件路径只在视口尺寸改变时重建缓冲，动静共享倒影、材质和细节阈值。静止机位复用不透明层。

**镜头。** [断网交互记录](compare/v32/camera.json)中，剑阁俯角 5°、15°、30°，在 y 为 108、540、972 的位置各横拖 100 px，九次均移动 0.785634，最大最小比 1.00。右键极限、Shift、W、标签起拖、松手、检索、行程入口、下一镜、F3 下载均有断言。三地往复缩放的指针投影偏差小于 0.001 px。碰撞按视点沿轨迹分步检测地形与场景面片，受阻时可退回。山体不再削开。非常窄的门道需要对准，贴近物体仍可能挡住视线。

**几何。** 15 城聚共 35 个门洞，38 次路墙交叉，最大中心偏差为 0。沿每门中心双向走过，在墙内 0.63 至墙外 0.35 范围按道路全宽取九列点检查常设面片，净高检查区间 y 0.302–0.612，覆盖 0.298 高驮马。道路宽度 0.138–0.346，窄径不代表可通车。逐段抽查新增渠床低于水面，原路与新渠交点补桥。朝代与层互斥、三组 30 镜与四季按键另测。位置、门数、堰体和古渠形制的证据等级见[选景册](../ATLAS.md#v32--关中与蜀都局部校勘)。

## 1080p 交互实测

同一设备与浏览器，正常地名，各段运行 30 秒。两版横拖和俯仰均从真实按下开始，后续用 rAF 时间推进相同正弦轨迹，俯仰用右键上下 32 px。滚轮沿同一像素驱动目标距离。按相邻回调算 FPS 和最近秩 P95。停稳从最后一次输入到释放、缩放收尾、静置判定和末帧 GPU 同步读回。堆为 JS 采样，受回收时机影响，不含完整进程与显存。系统负载未隔离。

### NVIDIA GeForce RTX 3060 Laptop

[原始记录](compare/v32/before/bench.json)移动 1410 × 794、静止 1920 × 1080，[最终记录](compare/v32/after/final.json)始终 1920 × 1080。冷开到预览撤下分别约 3.84 和 5.70 秒。最终约为 60 Hz，三段均达到 P95 ≤ 33.3 ms 且无超过 100 ms 的帧。初次[全精度测试](compare/v32/after/bench.json)约 56 FPS，重复测试有波动。增加碰撞索引后堆占用增大。

| 版本与操作 | FPS | P95 ms | >100 ms | 最慢 ms | 停稳 ms | 堆峰 / 末 MiB |
|---|---:|---:|---:|---:|---:|---:|
| 前 · 剑阁横拖 | 56.22 | 18.2 | 0 | 35.4 | 272.9 | 314.8 / 73.7 |
| 后 · 剑阁横拖 | 59.95 | 16.8 | 0 | 17.0 | 50.8 | 137.3 / 121.5 |
| 前 · 栈道俯仰 | 56.26 | 18.3 | 0 | 18.8 | 277.2 | 92.2 / 83.4 |
| 后 · 栈道俯仰 | 59.95 | 16.9 | 0 | 17.2 | 50.7 | 137.4 / 113.0 |
| 前 · 成都缩放 | 56.26 | 18.3 | 0 | 18.8 | 473.1 | 92.3 / 84.4 |
| 后 · 成都缩放 | 59.95 | 16.8 | 0 | 17.0 | 266.7 | 137.1 / 133.2 |

### SwiftShader 软件渲染

[改前](compare/v32/before/software.json)与[改后](compare/v32/after/soft-final.json)运动绘制 536 × 302、静止 1520 × 856。现版预分配独立小缓冲，运动时仍绘制水面反射、近地形和树冠，远地形临时简化。软件端性能明显倒退，未达标。旧预览曾移除大部分细节和倒影。建议使用硬件加速，软件路径仍需优化。

| 版本与操作 | FPS | P95 ms | >100 ms | 最慢 ms | 停稳 ms | 堆峰 / 末 MiB |
|---|---:|---:|---:|---:|---:|---:|
| 前 · 剑阁横拖 | 38.77 | 27.9 | 0 | 69.4 | 837.8 | 99.0 / 73.8 |
| 前 · 栈道俯仰 | 39.80 | 27.9 | 0 | 34.8 | 1019.3 | 75.3 / 74.1 |
| 前 · 成都缩放 | 39.36 | 27.9 | 0 | 34.8 | 760.3 | 75.5 / 75.2 |
| 后 · 剑阁横拖 | 3.75 | 326.5 | 109 | 333.7 | 1601.7 | 331.3 / 117.2 |
| 后 · 栈道俯仰 | 4.33 | 263.9 | 126 | 291.7 | 1954.9 | 117.4 / 116.7 |
| 后 · 成都缩放 | 6.12 | 194.4 | 180 | 201.4 | 1521.5 | 117.9 / 117.7 |

软件最终测试时有文件处理负载，冷开约 12.12 秒。另一轮[中间版本](compare/v32/after/software.json)为 5.93–8.74 FPS，均不宜用来推断实体显卡帧率。

## 架构复核

首次测试低于 60 FPS，另做[引擎接入实验](compare/v32/pilot.json)。Babylon.js 7.54.3 管理场景、相机和帧生命周期，绘制阶段接入同一套自定义 WebGL 地形、阴影、树冠与水面。实验阶段使用相同的 V3.2 工程，随后仅调整了城门净高、碰撞面存储及软件分块。1920 × 1080 剑阁，横拖 ±835 px，预热 30 帧，再按相同时间点绘制 360 帧，每帧同步读回一个像素。交叉顺序测试两轮，三处画布取样的 JPEG 哈希一致，无 GL 错误。

| 路径 | 两次平均耗时 ms | 两次 P95 ms |
|---|---|---|
| 当前 WebGL | 2.27 / 2.21 | 3.50 / 3.40 |
| Babylon.js 自定义绘制 | 2.92 / 2.78 | 4.30 / 4.30 |

该实验只测引擎接入成本，不含浏览器实际呈现和完整原生材质重写。解除限帧的 rAF 调用数可能大幅高于实际显示能力，未将其作为 FPS 成果。接入小样无加速收益，完整引擎脚本原始体积约 6.79 MB，若全量内嵌还须维护许可与版本。完全迁移需重做地块剔除、实例化、反射、阴影及离线打包，并重新验收 30 镜。本轮保留现有 WebGL 2。

## 复验

在本目录运行。后三类测试需要 Playwright 与桌面 Chrome，录屏另需 ffmpeg。引擎实验只在本机临时准备 [pilot.cjs](pilot.cjs) 指定版本与摘要的依赖。离线成品不依赖这些工具。历史版本可从 1f27118 另存单文件并设置 FILE，before 目录有写保护，请另建测试目录。不要用本轮结果覆盖历史图。

~~~powershell
node audit.cjs
node links.cjs
node atlas.cjs
node pack.cjs
node verify.cjs
node compare.cjs after
node tour.cjs
node transition.cjs
node record.cjs
node bench.cjs 30 local-bench.json
$env:SINGLE='1'
node capture.cjs
$env:SOFTWARE='1'
node bench.cjs 30 local-software.json
~~~
