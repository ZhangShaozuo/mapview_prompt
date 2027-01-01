# 江山行 V3.7 · 六图开发自检

**工作分支 work/v37-towns，未发布。独立美术验收待测。** 页面保留原 V3.6 标题，版本以[重建摘要](packed.json)为准。正式版与旧证据在 47af2e3。未扩图，未改变玩法。

[普查](BASE.md) · [原型](PROTOTYPES.md) · [复验步骤](../../TESTS.md) · [汇总数据](checks.json) · [匿名题本](exam.html) · [答案键，单独保管](answers.json)

## 河洛与北疆性能更新

相对 4784e72 同机重测，河洛首载中位数由 6.35 秒降至 3.59 秒，北疆八段轨迹的 JS 堆峰值由 335.1 降至 116.4 MiB。原两项预警在新包上均未重现。首轮两图各有 3 帧超过 100 ms，复跑未重现。详见[当前两图的性能、操作录像与画面复验](fast/README.md)。下表的单文件链接指向当前成品，逐图素材和匿名题本保留优化前版本。

## 逐图入口

点击图名打开单文件。每图记录含双向操作视频、近景、四向观察、硬件原始数据、搜索与行程。清册以旧锚点作 ID，含附属点和接边重复项，不能相加当作城数。

|试用|逐图材料|清册|对照|圈 / 门|低位往返|操作|
|---|---|---:|---:|---:|---|---|
|[三道](../../江山行-三道.html)|[依据](three/README.md) · [实测](three/records.md) · [差分](three/delta.json)|[53](three/inventory.json)|[132](three/compare.html)|[20 / 47](three/defense/three-check.json)|[南郑西门到郡署](three/cargo/three-cargo.json) · [起点](three/cargo/in0.jpg)|[一](three/walk1.mp4) · [二](three/walk2.mp4)|
|[北疆](../../江山行-北疆.html)|[依据](north/README.md) · [实测](north/records.md) · [差分](north/delta.json)|[52](north/inventory.json)|[89](north/compare.html)|[1 / 3](north/defense/north-check.json)|[鸡鹿塞南北](north/cargo/north-cargo.json) · [起点](north/cargo/in0.jpg)|[一](north/walk1.mp4) · [二](north/walk2.mp4)|
|[南中](../../江山行-南中.html)|[依据](south/README.md) · [实测](south/records.md) · [差分](south/delta.json)|[44](south/inventory.json)|[85](south/compare.html)|[5 / 8](south/defense/south-check.json)|[湖埠西门到仓街](south/cargo/south-cargo.json) · [起点](south/cargo/in0.jpg)|[一](south/walk1.mp4) · [二](south/walk2.mp4)|
|[河洛](../../江山行-河洛.html)|[依据](heluo/README.md) · [实测](heluo/records.md) · [差分](heluo/delta.json)|[37](heluo/inventory.json)|[69](heluo/compare.html)|[5 / 14](heluo/defense/heluo-check.json)|[关仓道穿弘农北门至郡院](heluo/cargo/heluo-cargo.json) · [起点](heluo/cargo/in0.jpg)|[一](heluo/walk1.mp4) · [二](heluo/walk2.mp4)|
|[汉沔](../../江山行-汉沔.html)|[依据](han/README.md) · [实测](han/records.md) · [差分](han/delta.json)|[28](han/inventory.json)|[67](han/compare.html)|[4 / 11](han/defense/han-check.json)|[汉水栈埠到襄阳西仓](han/cargo/han-cargo.json) · [起点](han/cargo/in0.jpg)|[一](han/walk1.mp4) · [二](han/walk2.mp4)|
|[荆江](../../江山行-荆江.html)|[依据](jing/README.md) · [实测](jing/records.md) · [差分](jing/delta.json)|[38](jing/inventory.json)|[75](jing/compare.html)|[4 / 13](jing/defense/jing-check.json)|[江津中埠到江陵仓门](jing/cargo/jing-cargo.json) · [起点](jing/cargo/in0.jpg)|[一](jing/walk1.mp4) · [二](jing/walk2.mp4)|

## 分项状态

| 检查 | 状态及边界 |
|---|---|
| 既有地表与接边 | 开发自检通过。六图相对 47af2e3 的成品高度和水系逐格一致。仅夷陵附近路距场改变 999 格。各图 delta.json 比较树位与树型，仍有局部增减。三道[子午道与地形](three/land-check.json)、[道路与桥](three/geometry.json)、[控制点](../../LINKS.md)保留。 |
| 门墙与碰撞 | 39 组记录、96 个门位、每门 6 线，逐圈 72 点。含接边、院界、营障与故垣。汉函谷关与鸡鹿塞另作穿行。门洞试穿与绕行通过。相机不等于人车动力学，拥挤处仍待人工试走。 |
| 等级与地域 | 独立评审待测。关中、河洛的道路和台基，汉中谷地仓院，巴蜀织作，南中抬仓，北疆营地，荆襄与荆江水陆门户均有题图。邻区能否区分尚无数据。 |
| 街巷与生计 | 部分通过。每图各一条低位线路往返，北疆为旧塞。襄阳只到仓前卸货处，继续直穿粮包会受阻。保留[首次实测](han/cargo/first.json)。自由进出和河岸追货仍需独立体验。 |
| 历史战略与审美 | 待外部验收。关字辨路、废都是否像未完工、主次等级、比例及细节可信度均待人评。近岸亮斑、局部硬直崖纹、树冠遮挡、木构和楼阁的重复感是复看重点。 |
| 游览与成品 | 开发自检通过。六份重打包逐字节相同。断网、搜索、原行程、四季、昼暮、标注、键鼠、调试显示与两段实录见各图。脚本、录像与截图均不能替代独立试玩。 |

### 防线与历史状态

三道以[南郑](three/defense/南郑-top.jpg)与军堡对照，保留街亭地望和汉中两堡争议。南中以[滇池](south/defense/滇池县-top.jpg)为湖滨县郭，味县、邛都与朱提只围署院。北疆[旧塞](north/streets/鸡鹿塞南.jpg)石障收在坡脚，九原旧垣与在用院场并存。河洛[故都](heluo/defense/洛阳-top.jpg)保留台基、局部修缮和四处低塌。汉沔[上庸](han/streets/上庸岸侧.jpg)北埠接东街，襄樊不扩大水面。荆江[江陵](jing/streets/江津入城.jpg)三埠分流，公安为土埂木障营围，麦城与夷陵为夯土圈。史源和推定范围分图列明，不据微缩城门数量断定史实。

## 4784e72 优化前实测

RTX 3060 Laptop，Chrome 159，原生 1920 × 1080。每图 8 段各至少 30 秒。表列最慢段 FPS、各段最差 P95、超 100 ms 总帧数及整图 JS 堆峰值，不含显存。首动、停稳、逐段未取整数据在各图记录。软件为原有后备画质，实际尺寸见原始数据，不能与实体卡等量比较。集显未测。

|图|显卡最低 FPS|P95 ms|超 100 ms|首载 ms|堆峰 MiB|软件 FPS 范围|软件超 100 ms|
|---|---:|---:|---:|---:|---:|---:|---:|
|[三道](three/bench.json)|59.9507|16.90|0|4653|462.4|[6.08–9.59](three/soft.json)|1780|
|[北疆](north/bench.json)|59.9507|16.90|0|6307|319.8|[10.46–15.18](north/soft.json)|116|
|[南中](south/bench.json)|59.9507|16.90|0|7065|382.3|[4.20–12.16](south/soft.json)|1540|
|[河洛](heluo/bench.json)|59.9505|16.90|0|7565|564.1|[6.51–11.21](heluo/soft.json)|1026|
|[汉沔](han/bench.json)|59.9509|16.90|0|3207|229.8|[7.16–11.74](han/soft.json)|1008|
|[荆江](jing/bench.json)|59.9507|16.90|0|3240|478.0|[8.65–11.28](jing/soft.json)|546|

**实体卡帧率达到目标。首载与堆峰有预警，软件路径不流畅。** 对超过 20% 的整图指标，用同一设备交替启动新进程，各版本三次取中位数。首次加载包含构建几何、植被和浏览器初始化。强制回收后的数据只用于判断存留规模，不能抵消运行时峰值。

- [北疆](north/opening.json)轨迹堆峰 184 → 320 MiB。配对首载 6116 → 6943 ms，显式回收后 100.6 → 103.4 MiB。高峰集中在前三段，随后回落，可能受回收时点影响，当时保留峰值预警。
- [河洛](heluo/opening.json)配对首载约 7316 → 8902 ms，增加约 21.7%，回收后 119.0 → 123.1 MiB。当时超预警。后续已完成[分段测量](heluo/performance/after.json)和[配对复验](heluo/performance/paired.json)。
- [汉沔](han/opening.json)配对首载 3106 → 3294 ms，差异约 6%，未重现原记录的 29% 增幅。

## 独立体验

只分发 [exam.html](exam.html)。共 56 幅，同尺度秋日，A 仅建筑，B 带环境，分别随机混排，含汉中五城。先独立记录判断、理由与疑点，再另行游览关字路线。使用保存按钮导出匿名结果，答卷与答案分存。[离线核对](exam-check.json)只验证出题与空白导出。现有外部反馈 0 份，无法计算识别率。目标至少三位未读说明的体验者，按原始理由复核区域混淆与等级误判。是否在缺少独立盲测时放行由用户决定。

本地回退顺序为 47af2e3 → 4d046ea → 01073d7 → 4aba028 → b796a6f → c7d2cf9 → decb77f → b84be17 → c2a4eb4 → a1d5e47。最后一项是荆江，之后的汇总提交补充复验与索引。
