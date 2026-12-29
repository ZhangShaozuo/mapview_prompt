# 江山行 · 三道　V3.1

[下载 V3.1 离线地图](https://github.com/ZhangShaozuo/mapview_prompt/raw/refs/heads/main/jiangshan-v3/江山行-三道.html) · [操作与实景](jiangshan-v3/README.md)

**已发布的 V3.1 操作**　下载 HTML 后用支持 WebGL 2 的桌面浏览器直接打开。默认是 234 年秋日的褒谷桥头。左键或 WASD 水平移动，右键拖动旋转和俯仰（本版也支持 Alt 加左键调俯角），滚轮围绕指针缩放。按 **/** 寻地，**N** 切换地名，**Home** 看区域总览。

沿用三组 30 镜、四季与昼暮，保留原有地图范围。[画面对照与实测](jiangshan-v3/TESTS.md) · [坐标及接点](jiangshan-v3/LINKS.md)

## 开发入口

| 接手情况 | 阅读顺序 |
|---|---|
| 第一次接手，缺少对话上下文 | [全局提示词 GLOBAL_PROMPT.md](GLOBAL_PROMPT.md) → [本轮任务 PROMPT.md](PROMPT.md)。先看目标与三道实景，再按任务查阅相关模块 |
| 已熟悉项目 | 直接读 [本轮任务 PROMPT.md](PROMPT.md)，按需查看源码 |
| 从零构建或重做局部 | 按全局提示词的六步流程跑通一段路，再对照十二项美术与交互标准 |

**当前计划为 V3.2，尚未发布。** 本轮范围、优先级和验收以 PROMPT.md 为准。全局说明保留长期目标，首页操作对应已发布版本。

### 可直接发送给新 Agent

> 接手仓库 https://github.com/ZhangShaozuo/mapview_prompt 的 main 分支。先读 GLOBAL_PROMPT.md 的项目目标和接手步骤，再读 PROMPT.md，沿用现有源码完成本轮任务。按需看相关参考图和考据，保留旧景画质。实际运行、对照验证、重新打包并按本轮要求交付。不要把远期扩图计划一起执行。

按需查阅 [三道场景原案](V3.md) · [历史地理选景册](ATLAS.md) · [美术参考及来源](references/SOURCES.md)。参考图仅供视觉研究，版权归原权利人，不能直接用作游戏资产。

![V3.1 秋日褒谷](jiangshan-v3/views/autumn.jpg)
