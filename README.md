# 江山行 · 离线地图

## V3.7 城邑重构 · 六图试游已合入 main，独立美术评审待测

[最新六图坡面试游、实测与游览](jiangshan-v3/evidence/v39/speed/probe/README.md) · [六图整肃试游与复核入口](jiangshan-v3/evidence/v39/README.md) · [分图数据](jiangshan-v3/evidence/v39/SUMMARY.md) · [同机位](jiangshan-v3/evidence/v39/index.html)。[三道双堡与启动复查](jiangshan-v3/evidence/v39/speed/README.md)。原有离线包保留，最新试游请从上方第一项进入。北疆首轮有一次长帧，150 秒复跑未重现，独立艺术评审待测。以下为前期记录。

[上一轮六图、史料与复验](jiangshan-v3/evidence/v38/README.md) · [16 处同机位对比和两段回放](jiangshan-v3/evidence/v38/compare.html)。本轮修订了城防与山口，增加方位针。汉沔从樊北常水开始，按空格涨水，按左方向键退水。下列 V3.7 早期报告保留作基准。

[河洛与北疆性能复测](jiangshan-v3/evidence/v37/fast/README.md) · [六图自检与未过项](jiangshan-v3/evidence/v37/README.md) · [盲辨题本](jiangshan-v3/evidence/v37/exam.html) · [改前普查](jiangshan-v3/evidence/v37/BASE.md)。以下旧版链接和证据供回看。正式六图与原始材料对应 main 的 47af2e3。独立评审待测。

用支持 WebGL 2 的桌面浏览器打开任意一份 HTML。各图可独立复制、断网运行。开局为秋日，行程只提供起点，随时可以自由移动。

| 离线下载 | 年代与首景 | 可检索地点 | 实景与实测 |
|---|---|---|---|
| [三道 · 山河形胜](https://github.com/ZhangShaozuo/mapview_prompt/raw/refs/heads/main/jiangshan-v3/江山行-三道.html) | V3.6，234 年褒谷。另含 228、263 年 | 阳平关、街亭、葭萌、潼关 | [城郭山河 · 实景和实测](jiangshan-v3/evidence/v36/three/README.md) |
| [北疆 · 塞上长风](https://github.com/ZhangShaozuo/mapview_prompt/raw/refs/heads/main/jiangshan-v3/江山行-北疆.html) | V3.6，188 年河套 | 高阙、九原、沙泽、牧地 | [城郭山河 · 实景和实测](jiangshan-v3/evidence/v36/north/README.md) |
| [南中 · 泸水千山](https://github.com/ZhangShaozuo/mapview_prompt/raw/refs/heads/main/jiangshan-v3/江山行-南中.html) | V3.6，225 年泸水 | 五月渡泸、安上、滇池、味县 | [城郭山河 · 实景和实测](jiangshan-v3/evidence/v36/south/README.md) |

## 独立扩图

[河洛 · 崤函故都](https://github.com/ZhangShaozuo/mapview_prompt/raw/refs/heads/main/jiangshan-v3/江山行-河洛.html)　建安十六年（211），由潼关沿崤函道东至洛阳。[实景、两段路线与性能](jiangshan-v3/evidence/v36/heluo/README.md) · [史地与接边](jiangshan-v3/evidence/v36/heluo/HISTORY.md)

![汉函谷关](jiangshan-v3/evidence/v36/heluo/hang.jpg)

[汉沔 · 山郡秋涨](https://github.com/ZhangShaozuo/mapview_prompt/raw/refs/heads/main/jiangshan-v3/江山行-汉沔.html)　219 年，从西城溯支谷至上庸，东看隔汉相对的襄阳与樊城。[实景、两段路线与性能](jiangshan-v3/evidence/v36/han/README.md) · [史地与接边](jiangshan-v3/evidence/v36/han/HISTORY.md)

![隔汉双城](jiangshan-v3/evidence/v36/han/front.jpg)

[荆江 · 白衣渡江](https://github.com/ZhangShaozuo/mapview_prompt/raw/refs/heads/main/jiangshan-v3/江山行-荆江.html)　219 年，由江边屯候溯江至公安、江陵，另循沮漳看麦城。[实景、两段路线与性能](jiangshan-v3/evidence/v36/jing/README.md) · [史地与接边](jiangshan-v3/evidence/v36/jing/HISTORY.md)

![江陵城南的三座栈埠](jiangshan-v3/evidence/v36/jing/front.jpg)

左键或 WASD 平移，右键或 Shift 拖动环绕和俯仰，滚轮围绕指针缩放。按 **/** 寻地，**N** 切换地名，**G** 切换界面，**Home** 看总览，**F3** 查看与导出性能。Z、X、C 切换各图的三组行程，空格换镜，1–4 换季，F 切换昼暮。

[操作与构建](jiangshan-v3/README.md) · [地图接点](jiangshan-v3/LINKS.md) · [考据与争议](ATLAS.md) · [V3.6 三图验收](jiangshan-v3/evidence/v36/README.md) · [V3.5 三图验收](jiangshan-v3/evidence/v35/README.md) · [旧版性能基准](jiangshan-v3/evidence/retest/README.md)

| 汉中盆地 | 河套水岸 | 滇池湖埠 |
|---|---|---|
| ![汉中](jiangshan-v3/evidence/v36/three/basin.jpg) | ![北疆](jiangshan-v3/evidence/v36/north/first.jpg) | ![南中](jiangshan-v3/evidence/v36/south/wells.jpg) |

**运行提示**　建议启用硬件加速。V3.6 在 RTX 3060 Laptop 上以 1080p 测试。SwiftShader 仍有明显卡顿，详见[逐图数据和限制](jiangshan-v3/evidence/v36/README.md)。

## 开发入口

| 接手情况 | 阅读顺序 |
|---|---|
| 第一次接手，缺少对话上下文 | [全局提示词 GLOBAL_PROMPT.md](GLOBAL_PROMPT.md) → [本轮任务 PROMPT.md](PROMPT.md)。先看目标与三道实景，再按任务查阅相关模块 |
| 已熟悉项目 | 直接读 [本轮任务 PROMPT.md](PROMPT.md)，按需查看源码 |
| 从零构建或重做局部 | 按全局提示词的六步流程跑通一段路，再对照十二项美术与交互标准 |

[连续操作录像](jiangshan-v3/compare/v32/after/walk.mp4) · [考据与推定](ATLAS.md#v32--关中与蜀都局部校勘)

| 长安城与渭水 | 成都城与桥市 |
|---|---|
| ![长安](jiangshan-v3/compare/v32/changan.jpg) | ![成都](jiangshan-v3/compare/v32/capital.jpg) |

### 可直接发送给新 Agent

> 接手仓库 https://github.com/ZhangShaozuo/mapview_prompt 的 main 分支。先读 GLOBAL_PROMPT.md 的项目目标和接手步骤，再读 PROMPT.md，沿用现有源码完成本轮任务。按需看相关参考图和考据，保留旧景画质。实际运行、对照验证、重新打包并按本轮要求交付。不要把远期扩图计划一起执行。

按需查阅 [三道场景原案](V3.md) · [历史地理选景册](ATLAS.md) · [美术参考及来源](references/SOURCES.md)。参考图仅供视觉研究，版权归原权利人，不能直接用作游戏资产。

![秋日褒谷](jiangshan-v3/compare/v32/after/bao.jpg)
