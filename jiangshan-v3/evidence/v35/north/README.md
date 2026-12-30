# 江山行 · 北疆 · 塞道与河曲

[离线文件](../../../江山行-北疆.html) · [实景、游览和性能表](RESULTS.md) · [空目录操作](offline.json) · [鼠标与固定视野负载](explore.json) · [选景册](../../../../ATLAS.md)

188 年按 / 寻「北河渡」。按 N 关闭地名，沿驮道看堤岸、装卸棚与渡船，再经高阙去山北草场。九原保留外圈旧土垣，内侧只画仓院和小规模使用痕迹。山口保留缺梁旧障，山外有季节牧营，不以烽燧推定当年的驻军数量。

* [黄土梁下沟到聚落和水源](loessRoad.webm) · [北河渡经阴山到草原](wind.webm)
* [旧渡口](before/first.jpg) · [渡仓试景](pilot/first.jpg) · [调整后的渡口](after/first.jpg) · [九原旧垣](after/ruin.jpg)
* [高阙地貌](natural/pass.jpg) · [旧路](before/pass.jpg) · [改线后](after/pass.jpg) · [塞后回望](after/back.jpg)
* [接点与林缘](JOINS.md) · [草原远眺三轮](sky.json)

旧版过早向东北斜穿山脊。现将塞道折向推迟至分水岭背面，沟头增加支沟，沙丘改用不对称坡形。塞道离水干段的最大坡比由第一轮 4.37 降为 0.56，旧塞线由 2.98 降为 0.50。西出支路仍有局部坡比 1.24 的急坡，不作为可通车道路验收。残墙绕行、渡头系缆和草原首动仍需实体显卡与人工复核。

与三道共用地形和林木候选序列。9 条接边剖面共 2,115 个点，地表、道路和各带树型数量、林缘占格一致。世界 z = −85 的接河处有 6 个水系距离差异，未据此认定水网无缝。该方法仍需要生成母图地形，增加冷启动开销。远区回收限于地形顶点与近景缓存。

## 历史地点清单

| 史源、时间 | 检索入口与范围 | 实景与状态 |
|---|---|---|
| [《郡国志》](https://zh.wikisource.org/wiki/後漢書/卷113)、[九原地望讨论](https://www.nxkg.org.cn/silukaogu/470.html)，188 | 五原郡、九原 | 已建成，地望有争议。取包头西南黄河北岸，北通稒阳道。县名不等于郡域，夯土外圈和小院为推演。 |
| [《南匈奴列传》](https://zh.wikisource.org/wiki/後漢書/卷89)，140 年徙治与 188 年单于更替 | 朔方故地、上郡肤施、西河美稷 | 旧垣已建成，实守待核。朔方徙五原，上郡徙夏阳，西河徙离石。旧治附近仍见取水点。离石与夏阳图外，美稷不绘固定王庭。 |
| [《西羌传》](https://zh.wikisource.org/wiki/後漢書/卷87)、[郡国五](https://zh.wikisource.org/wiki/後漢書/卷113) | 北地故地、陇东、安定 | 北地近河残垣、陇东塬村已建成。中平年间户口与返治情况待核，安定治所待核。陇山北麓与三道相接，188 年不出现马谡营垒。 |
| [《郡国志》](https://zh.wikisource.org/wiki/後漢書/卷113)、[东汉图组](https://www.dituji.com/lsdt/zglsdtj/donghan/) | 阴山、高阙、鸡鹿塞、稒阳道、河套、圜水 | 已建成。高阙和旧塞各以沟口收路，稒阳在五原以北。河曲、水道与塞垣走向按地形推演。北河渡和渡仓是导览名。 |
| 同上，按时代区分 | 天水、南安、金城、武威、西平 | 天水及南安沿革参见三道。金城、武威治所图外偏西。西平后设，188 年不绘同名郡治。 |

## 复验

从 jiangshan-v3 运行。打包、断面与实景按序生成，基准图保留在 before 目录。使用安装了 Chrome、Playwright 的 Node 环境。

```sh
node pack.cjs north
node sections.cjs north
node proof.cjs after north
node proof.cjs natural north
node explore35.cjs north
node journey.cjs north
node offline.cjs north
node bench.cjs 30 evidence/v35/north/bench.json north
node measure35.cjs north
```
