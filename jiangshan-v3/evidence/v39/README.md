# 江山行 V3.7 · 整肃试游

整肃分支 work/v37-correction-8b958f7 的 146b02c 已合入 main。六图仍为试游版，独立美术评审待测。最新的[坡面过渡试样、逐图数据及实录](speed/probe/README.md)单列，旧包供回退。建筑手册、同镜相册、无字试题仍对应下列原包。点击[六图试游与检查表](SUMMARY.md)取得独立 HTML、散列、两段键鼠实录、地名和史地依据。下载到本地后用桌面浏览器打开 HTML。保留整个 v39 目录可离线打开[257 组同镜对照](index.html)。

[门墙原型与材质](samples/README.md) · [都江堰分期施工](dujiangyan/README.md) · [最终水工实录](three/README.md) · [无字辨读](exam.html)。仅 exam.html 用于独立辨读，答案另存。题本与答案已按本次版本另行乱序，[旧题本存档](https://github.com/ZhangShaozuo/mapview_prompt/tree/d2e7a83/jiangshan-v3/evidence/v39)。尚未组织外部评审，导出测试使用空白表单。v39 是证据目录名。

## 工序及回退

| 地图 | 开发检查点 | 本次关键核查 |
|---|---|---|
| 三道 | b02b965、d2e7a83、f543c15 | [汉城与乐城、首载](speed/README.md)、 [关轴](three/axes.svg)、[通行](three/ground.json)、[水工断面](dujiangyan/final/measure.json)、[桩脚](dujiangyan/final/contact.json)。另有 [顺流](dujiangyan/final/down.mp4)、[逆流](dujiangyan/final/upstream.mp4)、[操作](dujiangyan/final/hands.mp4) |
| 北疆 | 871c220、9d09090、83ddcd7 | [鸡鹿塞](north/defense/north-check.json)原偏右路线及沿路两组六趟均可通行。[三关坡度](north/ground.json)和[接边](north/seam.json)未见平缓绕行或拼缝差异 |
| 南中 | f8aab8e | [四城整坡](south/ground.json)、[邛都岸栈](south/map/west-bank.jpg)、[滇池湖仓](south/map/lake-gallery.jpg) |
| 河洛 | 16077eb | [旧道](heluo/map/old-road.jpg)、[新安汉关](heluo/map/汉函谷关-front.jpg)、[盛时提示](heluo/period-card.jpg)、[入城](heluo/period-tour.jpg) |
| 汉沔 | d33aa6b | [五态同镜](han/HISTORY.md)、[洪峰船位](han/draft.json)、[上庸退岸](han/map/upstream.jpg) |
| 荆江 | 3c7a478 | [江津港街](jing/map/jetties.jpg)、[公安西门](jing/map/oil-gate.jpg)、[峡路](jing/map/gorge.jpg) |

各包的 joints.json 分列开闭两种生成结果，含门型、净空、相对墙高和上墙位置。101 道城门、11 处关口按分图计，潼关在两图各查一次。比值约 1.18 至 1.79。城门开态另以相机逐门实走。闭态构造对读不等于每扇门在所有行程中的人工验收。鸡鹿塞方障为独立遗址推演，未计入县郭。

## 未关闭项

- [六图缩放采样](speed/README.md)在北疆远山发现局部变化，已做[六图新版对照](speed/probe/README.md)，极端视角待独立复查。本机 48 轨初测北疆有一次长帧，复跑未复现。三道八轨单次首载慢于冻结版，交替三次的中位数接近。另见北疆[长时复查](north/extended.json)。未逐台验证其他硬件。北疆和南中旧基准部分采样时段重合。
- 无字盲辨、建筑年代与地域辨识、门墙高度和材质观感、全部极端缩放中的突变、低堰水工可读性等待独立复核。配有行程、截图和双向实录，开发检查不能证明不存在局部穿模或跳变。
- 洛阳按四条主要出入路线表现门组，未逐门复建历史十二门。地名清册覆盖当前索引和重点候选的取舍，未宣称穷尽所有文献地名。北疆、南中试游包中仍有被新生成流程取代的旧函数定义，未为清除未执行文本更换被测包。河洛、汉沔和荆江打包时已去掉旧门楼函数。

## 重建

在 jiangshan-v3 目录运行。三道见 [说明](three/README.md)。其余依次运行 node province39.cjs K，K 取 north、south、heluo、han、jing。试游文件位于 evidence/v39/K/地图名整肃试游.html。旧包与默认入口未替换。原版固定在 [4133ddc](https://github.com/ZhangShaozuo/mapview_prompt/tree/4133ddcceabb53a5c17c33fd65496243c2040ad4/jiangshan-v3)，本轮施工起点 8b958f7，接续点 d0bcb2e。

逐图设置 STUDY39 与 FILE 指向同一试游文件、RESULT_DIR 为 evidence/v39/、V37 为 1。运行 node bench.cjs 30 evidence/v39/K/optimized.json K、node offline.cjs K、node terraincheck39.cjs K、node ramparts37.cjs K review、node input39.cjs K、node review38.cjs after K、node walk36.cjs K、node review37.cjs K、node ledger39.cjs K。三道样张另用 node site39.cjs map。地形测试用 node defcheck39.cjs K，北疆南中运行 node seam39.cjs K，河洛运行 node join39.cjs，汉沔荆江运行 node basin-check.cjs K。三道水工和汉沔船位另有 watercheck39.cjs、draft39.cjs。

清除 STUDY39 和 FILE，保留 RESULT_DIR。运行 node joints39.cjs three north south heluo han jing、node album39.cjs three north south heluo han jing、node reviewfile39.cjs、node blind37.cjs、node summary39.cjs。录屏、性能与随机题序随复跑而变化。
