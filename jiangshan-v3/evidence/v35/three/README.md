# 江山行 · 三道 · 从金牛道到岷江

[离线文件](../../../江山行-三道.html) · [实景、游览和性能表](RESULTS.md) · [空目录操作](offline.json) · [鼠标与固定视野负载](explore.json) · [选景册](../../../../ATLAS.md)

从 / 寻「汉城」检查桥头与堡门，寻「郿」看仓市朝向。按 N 关地名。C 切到 263 年，H 隐去关防，再看剑阁两侧的天然横岭。绕到潼关背坡，向北找蒲坂津。高道的墙线折向塬缘，低道仍受河岸约束。

* [葭萌水埠至剑阁关后](gorge.webm) · [岷江渠首至成都城郊](weir.webm)
* [剑阁旧景](before/jian.jpg) · [第一轮](pilot/jian.jpg) · [调整岩层后](after/jian.jpg) · [关后](after/jianBack.jpg)
* [分水全貌](after/weir.jpg) · [维护处](after/ford.jpg) · [引水下游](after/plain.jpg)。分水用低堤护洲，局部编笼。汊口泄洪、引水峡口和田间分渠是功能推演。
* [傥骆原始地表](natural/trial.jpg) · [旧路](before/trial.jpg) · [改线后](after/trial.jpg)。子午北段与金牛道改走侧坡，陇右利用两水系间的宽鞍。陇右的自然地形也重新塑造过，不能把全部高差变化都归因于改线。原始地表是设计模型，非实测 DEM。

本轮通过 20 处城堡、49 次进出和 23 处跨水记录的几何检查。近接处按两侧与中心低点埋基，但没有逐根验证全部梁檐、栈道锚孔或所有侧绕路径。二维剖面不证明整条道路可以行车。地块回收沿用原阴影分辨率，改季和换行程可能需要重建全图投影。固定视野扩大的是空间索引条目，未把重复模型当作十三州实测。

## 历史地点清单

| 史源、时间 | 检索入口与范围 | 水陆关系、建模状态及歧义 |
|---|---|---|
| [《诸葛亮传》及注](https://zh.wikisource.org/wiki/三國志/卷35)，228、234 | 长安、郿、武功、陈仓、散关、斜谷 | 已建成。渭南仓市和斜谷北口相望，陈仓西接越岭通道。五丈原为营田一带，街坊推定。 |
| [《郡国志》](https://zh.wikisource.org/wiki/後漢書/卷113)，东汉地望 | 槐里、上邽、冀城 | 已建成。槐里在武功与长安之间，西行经渭水谷道到天水区域。上邽与冀分列，不能用一座城代表历代郡治。 |
| [《诸葛亮传》](https://zh.wikisource.org/wiki/三國志/卷35)，228 | 街亭、祁山堡 | 已建成，地望有争议。街亭取陇城附近北水南山形势，祁山堡对应西汉水上游粮道。 |
| [《钟会传》](https://zh.wikisource.org/wiki/三國志/卷28)、[《蒋琬传》及附传](https://zh.wikisource.org/wiki/三國志/卷44)，263 | 南郑、汉城、乐城、沔阳、成固 | 已建成。汉城在南郑西、乐城在东，分别附着沔阳和成固方向的道路。是否与县郭同址待核，分绘便于辨认。守将年代不外推。 |
| [《邓艾传》《钟会传》](https://zh.wikisource.org/wiki/三國志/卷28)，263 | 阳平关、白水关、汉寿（葭萌）、剑阁、阴平、江由 | 已建成。金牛道过关与阴平侧入分开，阳平关与阳安口关的具体对应待核。潼关另取河岸、塬上两道，汉魏墙端未定。 |
| [《华阳国志·蜀志》](https://zh.wikisource.org/wiki/華陽國志/卷三)，汉末至蜀汉 | 都江堰（湔堋）、郫江、成都 | 已建成。按岷江出山分流与灌区的关系表达，堤线及维护方式推定。 |
| [《郡国志》](https://zh.wikisource.org/wiki/後漢書/卷113)及[《诸葛亮传》](https://zh.wikisource.org/wiki/三國志/卷35) | 天水、南安、安定、北地、金城、武威、西平 | 天水见上邽与冀城。南安、安定治所位置与图幅关系待核，北地另见北疆。金城、武威、西平治所向西或西北出图，未移入陇右。 |

## 复验

从 jiangshan-v3 运行。打包、断面与实景按序生成，基准图保留在 before 目录。使用安装了 Chrome、Playwright 的 Node 环境。

```sh
node pack.cjs three
node sections.cjs three
node proof.cjs after three
node proof.cjs natural three
node explore35.cjs three
node journey.cjs three
node offline.cjs three
node bench.cjs 30 evidence/v35/three/bench.json three
node measure35.cjs three
```
