# 阶段 A · 施工前普查

版本 47af2e3，六个场景与 e13d04c 相同。保留 V3.6 原有材料。PowerShell 中设置 `$env:RESULT_DIR='evidence/v37/base/'` 后运行 `node offline.cjs three north south heluo han jing` 和 `node survey37.cjs`。仅在还原基准的副本中执行。每份 HTML 复制进独立临时空目录，Chrome 断网加载。先遍历行程，再按 Z/X/C 和空格，切换四季及 G，秋日同机位取景，检索、Home、N、冬暮、F3、两键拖动和滚轮。截取画布，固定光照时钟 0.375，保留原版旗帜。所有相机参数是地图局部坐标。每份 offline.json 记录本地文件 SHA-256、设备、尺寸、机位与 WebGL 错误。

| 图 | 清册与记录 | 复核重点 |
|---|---|---|
| 三道 | [清册](base/three/survey.json) · [运行](base/three/offline.json) | [沔阳](base/three/my.jpg)缺墙门架、成固南侧不闭、[成都](base/three/cd.jpg)西南栅段。长安与成都中央干道近似，南郑里院和军堡功能不足 |
| 北疆 | [清册](base/north/survey.json) · [运行](base/north/offline.json) | [鸡鹿塞](base/north/jiluSide.jpg)旧石障顶线、驻守状态。分开登记九原故垣、院场和牧营 |
| 南中 | [清册](base/south/survey.json) · [运行](base/south/offline.json) | [湖滨](base/south/wells.jpg)保留抬高与贴地并存，补支撑、登楼和生产场。区分院墙及城防 |
| 河洛 | [清册](base/heluo/survey.json) · [运行](base/heluo/offline.json) | [洛阳](base/heluo/luo.jpg)战后遗构单列，不能套在用城郭。弘农、两处函谷分查 |
| 汉沔 | [清册](base/han/survey.json) · [运行](base/han/offline.json) | 实包中 es-p 落在西城，[上庸](base/han/sy.jpg)实际为 pees，两者都要查。襄樊保留高地和汛界 |
| 荆江 | [清册](base/jing/survey.json) · [运行](base/jing/offline.json) | [江陵](base/jing/first.jpg)仓街缺层次，麦城、夷陵材料拼接。公安营和沿岸屯候分开 |

清册从六份离线脚本记录建造调用和原地名。名称附近的附属点按最近地名索引，不表示行政隶属。营地、院场、村、烽台、栈埠及所在城可分别有记录，不能相加当城数。调用点可能因地面拒建，原始参数见 origin，地面距离为场值，access 为最近两条道路的采样点，非通行证明。防线编码仅描述旧图。无围护记录不能据此推断史实上无墙。边缘继承按主图记录，原图同名异年分开。id 沿用初始锚点，后续移动保留原 ID。nearby 对应相邻旧景，pose 为建议补拍机位。证据按图链接既有史地登记，未能定年的建筑均为推定。

## 共享影响

model.js 为三道、南北和河洛直接执行，basin.cjs 摘取其中基础构件供汉沔、荆江。plains.js 还影响南中北缘，passes.js 影响河洛潼关。地域图继承区按最终坐标复核，重打包后必须重测。随机流以旧生成过程的城市出口记录隔离，禁止一次换房移动全图植被。六图共享相机与绘制。参考图 03、06、08–11 用于谷地留白、树荫、沿岸生产和道路分叉，未复制其建筑。

## 建筑类比索引

- [汉长安城考古回顾](https://www.whycyjy.sdu.edu.cn/info/1115/6276.htm)用于道路、城门与城内分区。门道数量与压缩后的夯土剖面不据此定值。
- [河南博物院庭院画像砖及对照](https://www.chnmus.net/sitesources/hnsbwy/page_pc/dzjp/mzyp/articleda3b37eea51e44088879ac6f2fe5ce63.html)图二至四展示前后院、廊庑与附属空间，图四为东汉 176 年安平禄家庄。取分院逻辑，不把大庄园普及给普通住户。
- [河南博物院汉陶仓楼](https://www.chnmus.net/ch/collection/appraise/details.html?id=512152046432937746)图一、四用于仓储门窗、架空与层次。汉中与荆江为跨区功能类比，不复刻楼层或断定当地原型。荆州[凤凰山一六八号汉墓](https://www.ecsponline.com/goods.php?id=236615)为西汉早期材料，未取得整部报告，不据目录复原城街。
- [老官山西汉织机复原研究](https://www.chinasilkmuseum.com/gskt/info_319.aspx?itemid=28182)作为成都织作工具参照，院场方位另见旧图史料。滇池聚落参照[李家山墓地房屋扣饰](https://www.canalmuseum.org.cn/ynzl/index.html)长脊、椽板和上下分层。梯位、柱数、屋面材料推定。
- [鸡鹿塞遗址修缮记录](https://www.xinhuanet.com/politics/2018-10/26/c_1123617603.htm)用作石障线索，现存遗址不能直接证明 188 年驻军与墙高。河西、河北、江东腹地和岭南只留研究入口。
