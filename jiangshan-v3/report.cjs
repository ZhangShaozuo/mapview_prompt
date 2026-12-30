// node report.cjs three | north | south
const fs=require('node:fs'),zone=process.argv[2],dir='evidence/'+zone+'/',book=require('./'+zone+'.cjs');
const read=s=>JSON.parse(fs.readFileSync(dir+s+'.json'));
const a=read(zone==='three'?'sync':'bench'),fmt=n=>Number(n.toFixed(2)),mb=n=>fmt(n/1048576);
const routes={divide:'汉中至秦岭分水岭',gorge:'葭萌经金牛道过剑阁',weir:'都江堰沿渠入成都',loessRoad:'塬梁下沟至草沙交界',wind:'河套渡口越阴山入草原',lu:'越巂山路下泸水再上南岸',dian:'高原山口经村田至滇池湖埠'};
const panels={
 three:[
  ['四道越岭','chen 陈仓道','xie 褒斜道','trial 傥骆道','zi 子午道'],
  ['山脊与边崖','side 傥骆侧望','high 循路上坡','cliff 长安南崖'],
  ...Object.entries({jian:'剑阁',bai:'白水关',tong:'潼关',yang:'阳平关',san:'散关'}).map(([k,t])=>[t,k+' 关前',k+'Back 回望',k+'Sky 俯视']),
  ['沿水换道','quay 葭萌舟埠','crest 潼关山塬'],
  ['三地近田','farm 成都','farm2 汉中','farm3 关中'],
  ['灌溉与分布','plain 成都','valley 汉中','loess 关中'],
  ['城邑同尺度','nanzheng 南郑','shanggui 上邽','chencang 陈仓','hanshou 汉寿'],
  ['规模对读','jiangyou 江由','jieting 街亭','village 村落','capital 成都']
 ],
 north:[
  ['南界','whole 北向全图','seam 接边山地','east 东侧河道'],
  ['塬梁至沙地','loess 黄土塬','cut 沟底','sand 草沙交界','inn 沿途歇脚'],
  ['河套','bend 河曲','first 秋渡','ford 舟埠','land 农田与山口'],
  ['阴山','ruin 遗迹','pass 入山','back 回望河套'],
  ['山北草原','sky 远眺','plain 草坡','grass 水草与营地','camp 帐群','herd 牧群'],
  ['砾地与沙丘','gobi 砾漠远景','pebble 石砾','dune 沙丘远景','ripple 风纹']
 ],
 south:[
  ['成都南界','whole 北向全图','seam 平原水网','silk 锦里'],
  ['犍为方向','southward 河谷','river 沿岸','boatyard 舟埠','an 安上'],
  ['越巂','qiong 邛都','trail 过岭','wood 谷侧','hill 岩脊','thick 山林'],
  ['渡泸','high 河段全貌','first 秋日渡口','down 下坡','bend 河弯','bank 近岸换载','reverse 对岸'],
  ['湖盆','top 山口','lake 滇池','canopy 林冠','shore 村田','near 湖岸近景','wells 湖埠'],
  ['东西通道','west 向永昌','town 味县','east 向牂牁']
 ]
}[zone];
const shots=Object.keys(read('shots')).sort();
require('node:assert/strict').deepEqual(panels.flatMap(([, ...views])=>views.map(s=>s.split(' ')[0])).sort(),shots);
const rows=panels.map(([place,...views])=>'| '+place+' | '+views.map(s=>{
 const [k,title]=s.split(' ');return '['+title+']('+k+'.jpg)'
}).join(' · ')+' |');
const pictures={three:['trial','quay','farm'],north:['loess','first','camp'],south:['qiong','first','wells']}[zone];
const hero=pictures.map(k=>panels.flat().find(s=>s.startsWith(k+' ')).split(' ')[1]);
let out=['# '+book.name+' · 断网验收','',
 '| '+hero.join(' | ')+' |','|---|---|---|',
 '| '+pictures.map((k,i)=>'!['+hero[i]+']('+k+'.jpg)').join(' | ')+' |','',
 '## 实机表现','',
 a.cpu+'，Chrome '+a.version+'，'+a.device+'。'+(a.uncapped?'本轮另解除浏览器帧率限制。':'')+'页面 '+a.viewport.join('×')+'，画布 '+a.full.join('×')+'。从导航到首帧且封面撤下 '+fmt(a.openMs)+' ms。暂停绘制时浏览器回调 '+fmt(a.idleFPS)+' 次/秒。','',
 '| 实机轨迹 | 秒 | 运动尺寸 | FPS | P95 ms | 最慢 ms | >100 ms | 停稳 ms | JS 堆起 / 峰 / 末 MiB | 细节驻留 MiB |','|---|---:|---|---:|---:|---:|---:|---:|---|---:|',
 ...a.runs.map(r=>'| '+[r.name,fmt(r.seconds),r.dims.join('×'),fmt(r.fps),fmt(r.p95),fmt(r.worst),r.over100,fmt(r.settleMs),[r.initial,r.peak,r.endMiB].map(fmt).join(' / '),mb(r.cache.bytes)].join(' | ')+' |'),'',
 '每段以 requestAnimationFrame 计时，停稳含浏览器调度和读回。首启为新浏览器上下文，未清系统磁盘缓存。JS 堆为逐帧采样，含垃圾回收波动，不含全部显存。细节仅计顶点和索引有效载荷。目标为 60 FPS、P95 ≤ 33.3 ms、>100 ms 为零。按原始数据列出差距，不向上取整。此表为阶段实测。三份交付文件的同步刷新及软件后备路径见[同机复测](../retest/README.md)。其他设备待测。','',
 '[实机记录]('+(zone==='three'?'sync':'bench')+'.json) · [空目录回归](offline.json) · [无字视点及净空](shots.json) · [连续轨迹摘要](films.json)','',
 '## 无字实景','',
 '| 地段 | 观察位置 |','|---|---|',...rows,'',
 '## 寻地与游览','',
 Object.entries(book.labels).map(([k,v])=>'['+v+']('+k+'.jpg)').join(' · '),'',
 ...Object.entries(read('films')).map(([k,f])=>'- ['+routes[k]+' · '+f.frames+' 帧]('+k+'.mp4)'),'',
 '连续游览取自离线页面的同一 WebGL 画布，按世界坐标曲线连续移动，逐帧导出后编码为 960×540、24 fps，无转场、无切镜。播放帧率与实测性能分开。',''];
if(zone!=='three'){
 out.push('[同点测量](JOINS.md) · [重叠带原景](old-seam.jpg) / [分图](seam.jpg)','');
 if(zone==='south')out.push('[南岸镜头](reverse.jpg) · [五月舟队](crossing.jpg) · [锦里原景](old-silk.jpg) / [南中锦里](silk.jpg)','');
 else out.push('[河道原景](old-east.jpg) / [北疆河道](east.jpg)','')
}
if(zone==='three'){
 out.push('## 同机对照','',
 '| V3.2 | FPS | P95 ms | >100 ms |','|---|---:|---:|---:|',
 ...read('base/bench').runs.map(r=>'| '+[r.name,fmt(r.fps),fmt(r.p95),r.over100].join(' | ')+' |'),'',
 '[基准](base/bench.json) · [解除限帧回调](bench.json) · [坡度与树根](geometry.json) · [穿门与操作检查](camera.json)','',
 ...Object.entries({bao:'褒谷',deck:'木栈',jie:'街亭',jian:'剑阁',chengdu:'成都'}).map(([k,t])=>'- ['+t+' 原](base/'+k+'.jpg) / [本轮](compare/'+k+'.jpg)'),'',
 '傥骆道 [无路](base/wild.jpg) / [原路](base/trial.jpg) / [折返](trial.jpg) / [循路](high.jpg)。侧看山脊 [无路](base/natural.jpg) / [原路](base/side.jpg) / [改后](side.jpg)。南崖 [修前](base/cliff.jpg) / [修后](cliff.jpg)。','',
 '同步刷新测试约 56 次/秒，平均值未达 60。后续修正根部和道路局部接坡后，以相同尺寸另测解除帧率限制的回调，仅反映提交速度，不能视作屏幕实际显示 FPS。','',
 '## 分批回放','',
 '同样八个 1280×720 机位，预热一轮后六轮共 48 帧，每帧切至下一处并同步读回。含地块更替和驱动等待，不能解释为单个物件的 GPU 时间。','',
 '| 批次 | 常备模型三角形 | 树 | 中位 ms | P95 ms |','|---|---:|---:|---:|---:|',
 ...['start','passes','fields','towns'].map(k=>{const v=read('cost-'+k);return '| ['+k+'](cost-'+k+'.json) | '+[v.full,v.trees,fmt(v.median),fmt(v.p95)].join(' | ')+' |'}),'',
 '## 扩图模拟','',
 '仅模拟近景。各区复用同一份底图与耕地分布，以独立编号触发真实缓冲重建和回收。固定画质、近似相同视野，80 帧本地移动，另 78 帧逐帧跨区。该压力高于正常平移。','',
 '| 区数 | 首载 ms | 原地 P95 ms | 跨区 P95 ms | 末态块数 | 缓冲末 / 峰 MiB | 堆前 / 后 MiB |','|---:|---:|---:|---:|---:|---|---|',
 ...read('scale').map(v=>'| '+[v.count,fmt(v.start),fmt(v.steady[1]),fmt(v.cross[1]),v.tiles,[v.bytes,v.peak].map(mb).join(' / '),[v.before,v.after].map(fmt).join(' / ')].join(' | ')+' |'),'',
 '[模拟明细](scale.json)。48 块上限约束了近景，瞬时跨区代价来自重建。全图高度、纹理、主林、阴影和碰撞仍按单图建立。增加真实常备区会增加初始化与内存，应先将粗地表、植被及碰撞索引流式分页，验证跨页阴影和接缝，再合图。','')
}
fs.writeFileSync(dir+'README.md',out.join('\n'))
