const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const zone=process.argv[2],book=require('./views36.cjs')(zone),dir='evidence/v36/'+zone+'/';
const read=k=>JSON.parse(fs.readFileSync(dir+k+'.json','utf8')),n=x=>+x.toFixed(2),m=x=>n(x/1048576);
const audit=read('checks'),offline=read('offline'),walk=read('walk'),shots=read('shots'),films=read('films');
assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync('江山行-'+book.name+'.html')).digest('hex'),audit.sha256);
assert.deepEqual(audit.errors,[]);assert.equal(audit.before,audit.after);
assert(audit.views.every(a=>!a[2])&&audit.views.length===12);
assert(offline.trip.every(a=>a.clear>0&&!a.error));
assert.deepEqual(walk.errors,[]);assert(walk.navigation.every(s=>!s.error&&!s.conflicts.length&&s.clear>0));
const sheet=read('gallery');
const links={...book.routes,gorge:'弘农过崤山至汉关',capital:'涧水入洛至故都',han:'汉水横穿五城',weir:'从岷江追到成都',walls:'绕行剑阁',jilu:'旧塞道内外',wind:'河套至草场',lu:'越巂渡泸',dian:'味县至滇池',walk:'带字操作与转向'};
const out=['# '+book.name+' · 城郭山河','',
 '[下载地图](../../../江山行-'+book.name+'.html) · [史地与造型](HISTORY.md) · [复测步骤](../README.md) · [轨迹及视点](../../../views36.cjs)','',
 '## 实景对读','',
 '实景来自离线包，秋日、同一光照时钟，1280 × 720。保存对照册到本地打开，拖动分界线比较 V3.5 与 V3.6。点击按钮可看完整画面。资料来自[改前](before/shots.json)、[改后](shots.json)与[设备](device.json)。','',
 ...sheet.map(({name,views,shifted},i)=>'- [对照册 '+(i+1)+']('+name+')　'+views.join('、')+(shifted.length?'。因视点净空调整 '+shifted.join('、'):'')),'',
 '## 游览','',
 '前几段是同一三维场景连续取景，固定时间步导出。最后一段按浏览器合成帧的时间录制，包含真实键鼠操作及地点切换。帧率另测。','',
 '| 路段 | 分辨率 | 帧数 | 时长（秒） |','|---|---|---:|---:|'];
const video={};
for(const k of [...Object.keys(book.films),'walk']){
 const probe=cp.spawnSync('ffprobe',['-threads','1','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=width,height,nb_read_frames,duration','-of','json',dir+k+'.mp4'],{encoding:'utf8'});
 assert.equal(probe.status,0);assert.equal(probe.stderr,'');
 const v=video[k]=JSON.parse(probe.stdout).streams[0];assert(+v.nb_read_frames>0);
 if(k!=='walk'){assert.equal(+v.nb_read_frames,films[k].frames);assert(films[k].minGap>.04)}
 out.push('| ['+links[k]+']('+k+'.mp4) | '+v.width+' × '+v.height+' | '+v.nb_read_frames+' | '+n(+v.duration)+' |')
}
fs.writeFileSync(dir+'decode.json',JSON.stringify(video,null,1));
out.push('','[镜头净空](films.json) · [逐帧解码统计](decode.json) · [交互与文字框](walk.json)','',
 '断网验证了 '+offline.trip.length+' 个行程镜头、'+Object.keys(audit.search).length+' 个检索词、三组行程各四季的 WebGL 绘制。按键、鼠标、卡片和 F3 见[空目录复验](offline.json)。[成品校验](checks.json)保存 SHA-256 和地形校验值。字框检查为采样，未遍历所有设备和镜头。','',
 '检索画面　'+walk.queries.map(({q},i)=>'['+q+'](search'+(i+1)+'.jpg)').join(' · '),'');
if(zone==='three'){
 const a=read('profiles'),g=read('geometry'),c=read('camera'),p=a.profiles[0];
 out.push('## 五城与山路','',
 '![无字汉中全景](basin.jpg)','',
 '![南郑](nz.jpg)','',
 '![沔阳](my.jpg)','',
 '![都江堰](weir.jpg)','',
 '检查 '+Object.keys(g.widths).length+' 个门洞及 '+c.checks.gates.length+' 组双向通行。'+a.wallChains+' 条收分墙链共 '+a.sections+' 个截面，每处横查五点，最小埋深 '+a.minEmbed+'。这项仅统计使用新截面构造的墙。木障、塔基、岩端另看照片。[几何](geometry.json) · [相机](camera.json)','',
 '![断面](profiles.svg)','',
 '子午道 (74.44, −29.06) 的初始高程 '+p.deltas.raw.toFixed(3)+'，最终累计变化 '+p.total.toFixed(3)+'。按图内单位记录，不能反推古道真实坡度。地貌独立重算一次，先去除场地影响，再恢复城址。横断面每侧 3 单位，共 121 个采样。详见[各阶段序列](profiles.json)。','',
 '| 阶段 | 增量 |','|---|---:|');
 for(const [k,t] of Object.entries({relief:'地貌重塑',reliefAndPads:'场地与城址',roads:'首次修路',junctions:'交叉道复修',cultivation:'田畴',fan:'岷江扇面',terrace:'渭南台地',approaches:'支路接坡',final:'末次耕整'}))out.push('| '+t+' | '+p.deltas[k].toFixed(5)+' |');
 out.push('')
}else out.push('[继承带逐格检查](seam.json) · [接边测量](JOINS.md) · [地表、树根、水陆及坡度](joins.json)','');
for(const k of ['bench','soft']){
 const b=read(k);
 assert.equal(b.software,k==='soft');assert(!b.errors.length&&!b.uncapped);assert.equal(b.runs.length,7);
 out.push('## '+(b.software?'软件后备':'实体显卡'),'',
 b.cpu+'，Chrome '+b.version+'，'+b.device+'。视口 '+b.viewport.join('×')+'，首载 '+n(b.openMs)+' ms，停稳 '+b.full.join('×')+'。','',
 '| 轨迹 | 运动尺寸 | 秒 | FPS | 首帧 ms | P95 ms | 最慢 ms | >100 ms | 停稳 ms | JS 堆起 / 峰 / 末 MiB |','|---|---|---:|---:|---:|---:|---:|---:|---:|---|');
 for(const r of b.runs){
  assert(r.seconds>=29.99&&r.error===0&&r.actual>0);assert.deepEqual(r.restored,b.full);
  if(!b.software)assert.deepEqual(r.dims,[1920,1080]);
  out.push('| '+[r.name,r.dims.join('×'),...[r.seconds,r.fps,r.firstFrame,r.p95,r.worst,r.over100,r.settleMs].map(n),[r.initial,r.peak,r.endMiB].map(n).join(' / ')].join(' | ')+' |')
 }
 const d=b.runs[4],s=d.residency;
 out.push('','[逐段统计]('+k+'.json)。按未取整的 60 FPS、P95 ≤ 33.3 ms、>100 ms 为零，三项同时达标 '+b.runs.filter(r=>r.fps>=60&&r.p95<=33.3&&!r.over100).length+'/7。','',
 '截至往返结束，地形现存 '+s.tiles+' 块，累计回收 '+s.evicted+'。主林与模型现存 '+s.scenePages+' 块，累计回收 '+s.sceneDrops+'，顶点与索引有效载荷 '+m(s.sceneBytes)+' MiB，峰值 '+m(s.scenePeak)+' MiB。近景 '+d.cache.tiles+' 块。碰撞细网 '+s.collisionPages+' 页，累计移除 '+s.collisionDrops+' 页，阴影刷新 '+s.sunUpdates+' 次。','')
}
if(book.join&&fs.existsSync(dir+'uncapped.json')){
 const u=read('uncapped'),b=read('bench');
 assert(u.uncapped&&!u.software&&!u.errors.length);assert.equal(u.device,b.device);assert.deepEqual(u.runs.map(r=>r.name),b.runs.map(r=>r.name));
 out.push('## 帧率限制诊断','',
 '默认设置空场回调 '+n(b.idleFPS)+' FPS，诊断设置空场回调 '+n(u.idleFPS)+' FPS。空场为暂停绘制时的浏览器回调频率。诊断设置向 Chrome 请求取消 GPU 垂直同步及帧率上限，是否生效仍受窗口系统影响。此项仅用于区分浏览器调度和场景开销，不计入默认成绩。下表记录 requestAnimationFrame 的推进频率，不能据此推算显示器实际呈现的帧数。可在 PowerShell 设置 `$env:UNCAPPED="1"` 且清空 SOFTWARE，输出到 [uncapped.json](uncapped.json)。','',
 '| 轨迹 | FPS | P95 ms | 最慢 ms | >100 ms |','|---|---:|---:|---:|---:|');
 for(const r of u.runs){
  assert(r.seconds>=29.99&&r.error===0&&r.actual>0);assert.deepEqual(r.dims,[1920,1080]);
  out.push('| '+[r.name,...[r.fps,r.p95,r.worst,r.over100].map(n)].join(' | ')+' |')
 }
 out.push('')
}
out.push('## 限制','','软件路径未达到流畅目标。硬件读数受刷新率与系统调度影响。其余设备、多人关字盲测、小时级稳定性及十三州一体加载待测。遗址界线、尺度及设施细节见本图史料清单。回退本图可从 09f44f0 另存 V3.5 单文件。','');
const body=out.join('\n');
fs.writeFileSync(dir+'README.md',book.join?body.replace('城郭山河',book.title).replace('V3.5 与 V3.6','原始地形与成图').replace('回退本图可从 09f44f0 另存 V3.5 单文件。','本图复测及回退见史地清单。'):zone==='heluo'?body.replace('[继承带逐格检查](seam.json) · ','').replace('城郭山河','崤函故都').replace('V3.5 与 V3.6','东延地形与成图').replace('回退本图可从 09f44f0 另存 V3.5 单文件。','扩图前版本见 2bc220e。'):body)
