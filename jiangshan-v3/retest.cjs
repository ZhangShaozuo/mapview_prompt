// node retest.cjs [run] — use final single-file builds in serial, not shared tabs.
const fs=require('node:fs'),assert=require('node:assert/strict'),cp=require('node:child_process');
const folder='evidence/retest/',read=k=>JSON.parse(fs.readFileSync(folder+k+'.json','utf8'));
const keys=['three','north','south'],name=k=>require('./'+k+'.cjs').name;
const round=v=>Number(v.toFixed(2));
if(process.argv.includes('run')){
 cp.execFileSync(process.execPath,['recheck.cjs'],{stdio:'inherit'});
 for(const soft of [false,true])for(const key of keys){
   const env={...process.env,UNCAPPED:'',SOFTWARE:soft?'1':'',FILE:''};
   cp.execFileSync(process.execPath,['bench.cjs','30',folder+key+(soft?'-soft':'')+'.json',key],{stdio:'inherit',env})
 }
 for(const script of ['sky.cjs','first-motion.cjs'])cp.execFileSync(process.execPath,[script],{stdio:'inherit'});
}
const checks=read('checks');
const out=['# 三份交付文件 · 同机复测','',
 '浏览器在离线状态下从本地 HTML 启动。每图各用一个新进程，三图依次测试，视口均为 1920×1080。以启动到撤去封面的时间表示首载，未强制清除系统缓存。浏览器回调按实际间隔统计，目标为 60 FPS、P95 ≤ 33.3 毫秒且超过 100 毫秒的帧为零。未解除帧率限制。','',
 '另见[行程切换、四季、别名、净空与成品 SHA-256](checks.json)及[三道城门与相机复测](camera.json)。空目录离线操作见各图验收册。','',
 '| 地图 | 行程镜头 | 地名 | 额外检索 | 三组四季渲染 | 单文件字节 |','|---|---:|---:|---:|---:|---:|'];
for(const k of keys){
 const c=checks[k],offline=JSON.parse(fs.readFileSync('evidence/'+k+'/offline.json'));
 assert.deepEqual(c.errors,[]);assert.equal(c.before,c.after);
 assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync('江山行-'+name(k)+'.html')).digest('hex'),c.sha256);
 out.push('| ['+name(k)+'](../'+k+'/README.md) | '+[offline.trip.length,c.names,Object.keys(c.search).length,c.views.length,c.bytes].join(' | ')+' |')
}
const video=read('video'),cam=read('camera');
assert.deepEqual(cam.errors,[]);
const totals=keys.map(k=>Object.values(require('./evidence/'+k+'/shots.json')));
for(const shots of totals)assert(shots.every(s=>s.error===0&&s.clear>0));
const sources=keys.flatMap(k=>Object.keys(require('./evidence/'+k+'/films.json')).map(id=>'evidence/'+k+'/'+id+'.mp4'));
assert.deepEqual(video.map(v=>v.file),sources);
out.push('','三道按 '+cam.checks.gates.length+' 个门洞复核通行。无字实景共 '+totals.flat().length+' 个机位，逐处记录视点净空与 WebGL 错误码。另用 ffprobe 对[七段游览逐帧解码](video.json)，共 '+video.reduce((s,v)=>s+Number(v.nb_read_frames),0)+' 帧，与各图镜头文件一致。可用 `node media-check.cjs` 复核。');
for(let mode of ['','-soft']){
 out.push('',mode?'## 软件后备路径':'## 实体显卡','');
 let info=read(keys[0]+mode);
 out.push(info.cpu+'，Chrome '+info.version+'，'+info.device+'。','');
 if(mode)out.push('沿用原引擎的 SwiftShader 后备模式，运动中会临时降低画布尺寸。与实体显卡实际尺寸不同，结果分列。','');
 out.push('| 地图 | 首载 ms | 停稳尺寸 | 轨迹 | 运动尺寸 | 秒 | FPS | P95 ms | 最慢 ms | >100 ms | 停稳 ms | JS 堆起 / 峰 / 末 MiB | 缓冲末 MiB |','|---|---:|---|---|---|---:|---:|---:|---:|---:|---:|---|---:|');
 for(let k of keys){
   const f=k+mode,r=read(f);
   assert.equal(r.software,Boolean(mode));assert(!r.uncapped);assert.equal(r.runs.length,5);
   assert.deepEqual(r.errors,[]);
   for(let row of r.runs){
     assert(row.seconds>=29.99&&row.actual>0&&row.error===0);
     assert.deepEqual(row.restored,r.full);
     if(!mode)assert.deepEqual(row.dims,[1920,1080]);
     out.push('| ['+name(k)+']('+f+'.json) | '+[round(r.openMs),r.full.join('×'),row.name,row.dims.join('×'),...[row.seconds,row.fps,row.p95,row.worst,row.over100,row.settleMs].map(round),[row.initial,row.peak,row.endMiB].map(round).join(' / '),round(row.cache.bytes/1048576)].join(' | ')+' |')
   }
   console.log(f,round(r.openMs),round(Math.min(...r.runs.map(v=>v.fps))),round(Math.max(...r.runs.map(v=>v.p95))),r.runs.reduce((s,v)=>s+v.over100,0))
 }
}
const motion=read('first-motion');
assert(motion.length===6&&motion.every(r=>r.error===0&&!r.software));
const intervals=pause=>motion.filter(r=>r.paused===pause).map(r=>round(r.longestStamp)).join(' / ');
const sky=read('north-sky'),first=read('north').runs[0];
assert(!sky.software&&sky.runs.length===3&&sky.error===0);
const long=keys.flatMap(k=>read(k).runs.filter(r=>r.over100).map(r=>name(k)+'「'+r.name+'」'+r.over100+' 帧，最长 '+round(r.worst)+' ms'));
const fps=keys.flatMap(k=>read(k).runs.map(r=>r.fps)),sw=keys.flatMap(k=>read(k+'-soft').runs.map(r=>r.fps));
const range=s=>round(Math.min(...s))+'–'+round(Math.max(...s));
out.push('','## 如何解读','',
 '实体显卡 15 段为 '+range(fps)+' FPS，最高 P95 为 '+round(Math.max(...keys.flatMap(k=>read(k).runs.map(r=>r.p95))))+' ms。'+
 (long.length?'超过 100 ms 的记录有'+long.join('、')+'。未达到零长帧要求。':'本轮未出现超过 100 ms 的帧。')+
 '各次启动的回调频率有波动，无法保证稳定 60 FPS。软件渲染为 '+range(sw)+' FPS，交互明显滞后，建议启用硬件加速。','',
 '### 北疆远眺再测','',
 '同一份 HTML 另开 Chrome，在同一远眺轨迹连续做三轮，同时记录 rAF 时间戳差值、回调中 performance.now() 的间隔和浏览器长任务。与上面的原始样本分开，未替换异常帧。见[专测原始数据](north-sky.json)及[脚本](../../sky.cjs)。','',
 '| 轮次 | 秒 | FPS | rAF P95 ms | rAF 最慢 ms | 时钟最慢 ms | >100 ms（rAF / 时钟） |',
 '|---:|---:|---:|---:|---:|---:|---:|',
 ...sky.runs.map(r=>'| '+[r.pass,...[r.seconds,r.fps,r.raf.p95,r.raf.worst,r.elapsed.worst].map(round),r.raf.over100+' / '+r.elapsed.over100].join(' | ')+' |'),'',
 '原远眺样本末累计生成 '+first.cache.made+' 块近景，回收 '+first.cache.evicted+' 块。三轮专测期间新增 '+(sky.after.made-sky.before.made)+' 块，回收 '+(sky.after.evicted-sky.before.evicted)+' 块，浏览器报告 '+sky.tasks.length+' 次主线程长任务。首轮常规测试未逐帧同步记录两种时钟，无法从该次间隔确定停顿来源。','',
 '又用六个新进程做[首动对照](first-motion.json)。都先绘制远眺起点并同步读回，再交替安排暂停绘制和正常绘制，同一相机轨迹各测三次，每次五秒。暂停时各次最长回调间隔为 '+intervals(true)+' ms，正常时为 '+intervals(false)+' ms。两组均有超过 100 ms 的间隔。该对照仍包含启动阶段的工作，不能分离驱动、浏览器调度与页面初始化的影响。保留这一项为未决风险。','',
 '### 实图往返与扩图','',
 '| 地图 | 近景末态块数 | 累计生成 / 回收 | 有效缓冲末 / 峰 MiB | 往返前后堆变化 MiB |','|---|---:|---:|---:|---:|',
 ...keys.map(k=>{
   const r=read(k).runs.at(-1),c=r.cache;
   assert(c.tiles<=48&&c.made-c.evicted===c.tiles);
   return '| '+[name(k),c.tiles,c.made+' / '+c.evicted,[c.bytes,c.peak].map(n=>round(n/1048576)).join(' / '),round(r.endMiB-r.initial)].join(' | ')+' |'
 }),'',
 '生成与回收按单图五段累计，堆差只取最后一段。三图的近景都受 48 块上限约束，符合[分区模拟](../three/README.md#扩图模拟)的预期。北疆草地与河湾的单块细节量有别于另外两图，块数相等也应单看缓冲峰值。三份页面各自持有底图、主林和碰撞索引，分开加载无法验证整幅十三州的启动开销。','',
 '## 读数边界','',
 '停稳计入松手到恢复静帧和同步读回的时间。JS 堆逐帧取样，会受垃圾回收影响。右列只计动态近景的顶点与索引有效字节，不是显卡总占用。原始日志另有回调次数、尺寸、块数、替换数及高水位。','',
 '三道前 3 段使用拖动、俯仰和鼠标锚定缩放，密田和往返用连续相机参数。两张分图使用各自验收轨迹，往返用 10 秒一个周期跨区，单段持续 30 秒。固定时间步视频与这些实时测试独立。','',
 '复现需 Node、Playwright、Chrome。进入 jiangshan-v3 后运行 `node retest.cjs run`。只更新表格可运行 `node retest.cjs`。其他显卡、移动端及长时间多小时游玩未测。','');
fs.writeFileSync(folder+'README.md',out.join('\n'))
