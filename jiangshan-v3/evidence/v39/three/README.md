# 三道 · 整肃工作包

供实景评议。按 8b958f7 施工，未获正式验收。当前 [离线试游](三道整肃试游.html) 的 SHA-256 为 `f3869b3a348e9b8929362ca149dd9e7f8c5c7fb665a61a4297d3d6a5a3ef939b`。原包由 [4133ddc](https://github.com/ZhangShaozuo/mapview_prompt/tree/4133ddcceabb53a5c17c33fd65496243c2040ad4/jiangshan-v3) 固定。

## 实景

- [滑动同镜对照](../index.html) · [门墙现场样板](门墙实地试作.html) · [南郑主门](map/南郑-outer.jpg) · [营房与登道](map/汉城-steps.jpg) · [祁山堡](map/祁山堡-plan.jpg) · [剑阁闭门](map/剑阁-263.jpg)。
- [四向城郭和门外近照](defense/)含 20 城 149 图。[关前关后及新门实拍](map/)另留旧机位。部分旧镜位受邻近建筑和树冠遮挡，尤其汉城西门，要同时看城内和俯视。
- [南郑至汉中](walk1.mp4) · [成都至渠首](walk2.mp4)。浏览器以真实时间响应 Playwright 键鼠输入。录屏取浏览器合成帧，不作性能基准。
- [地理判断](HISTORY.md) · [地名记录](names.tsv) · [渠首专项](../dujiangyan/README.md)。地名表来自本包内的地点卡，属于现状登记，遗漏候选仍须结合六图审核。

## 复测

[防线](defense/three-check.json)包括 49 个城门各 6 次双向实走、四分段接头和每城 72 个绕行方向。[实物通行](ground.json)另查 6 处独立关口、坡面绕行和城门车体净空。[输入](input.json)覆盖 59 项搜索结果、四象限航向、三种窗口、方位针回正、季节、昼暮、F3、N/G、Home。[断网回归](offline.json)含 30 个行程镜位。未将地形局部筛查视作完整军事推演。

| Chrome 159 · RTX 3060 Laptop · 1920×1080 | 首载毫秒 | 八轨最高 P95 毫秒 | 超过 100 毫秒 | 最高 JS 堆 MiB |
|---|---:|---:|---:|---:|
| [4133ddc](baseline4133ddc.json) | 4457 | 16.9 | 0 | 466 |
| [初测 f3b61b0](candidate.json) | 5945 | 16.9 | 0 | 570 |
| [当前优化包](optimized.json) | 5454 | 16.9 | 0 | 216 |

每轨至少 30 秒。首载为各一次，受本机并发负载影响。优化后首载仍慢于旧包。JS 堆不包含全部 GPU 内存。短测 buffer-trial.json 仅对应三道缓冲试验.html，不能代替八轨。优化在打包时预分配面缓冲并无损缓存局部高程。打包器比对 346 个场景块的顶点、索引、远景索引、树木与 65,311 个山口高程值。

## 复现及回退

在 jiangshan-v3 依次运行 `node town39.cjs map` 和 `node compact39.cjs --apply`。后者在全新打包后只运行一次。再运行 `node defcheck39.cjs`、`node section39.cjs`、`node site39.cjs map`。试作保存在 evidence/v39，仓库根的六个既有包及默认构建不变。原版对照见 ../baseline、../before，工序检查点为 0e3606d、ce9b0d2、c79c010、d1f442a、f9f7e7d、e7982d7、f3b61b0。

审查未关闭的项目包括拐角和门道两侧细部的独立美术检查、外部无字盲辨、草木与阴影的极端推拉、硬件环境差异、全图接边和早期 V3.7 同机复测。仍按试作处理。
