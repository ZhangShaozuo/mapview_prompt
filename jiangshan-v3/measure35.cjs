// Produce the per-map measurement sheet from raw samples, without rounding tests.
const fs=require('node:fs'),zone=process.argv[2],d='evidence/v35/'+zone+'/',get=f=>JSON.parse(fs.readFileSync(d+f+'.json','utf8'));
const b=get('bench'),pre=get('before/log'),post=get('after/log'),fly=get('flight'),sections=get('sections');
const lines=['# '+post.file+' · V3.5 复验','',
'基线为 main 的 28a4084。改前与改后均从独立离线文件取景。机位、年份组、季节、设备和净空分别见[改前](before/log.json)与[改后](after/log.json)。索引从 0 开始，秋季为 2。首镜地名 '+pre.points+' → '+post.points+' 项，主林 '+pre.trees+' → '+post.trees+' 株。','',
'## 关字实景','','机位 | 旧版 | 新版 | 无路地表','---|---|---|---'];
for(const n of Object.keys(post.shots)){
 const link=s=>fs.existsSync(d+s+'/'+n+'.jpg')?'['+s+']('+s+'/'+n+'.jpg)':'—';
 lines.push([n,link('before'),link('after'),link('natural')].join(' | '))
}
lines.push('','[横断面图](sections.svg) · [测点与原始读数](sections.json)。垂直比例逐行自适应。以各路干地中心线最大挖深点取法向断面，坡比是压缩地形相邻采样之比，不能换算成古道实测坡度。自然图回填整形前高程并移除构件、植被与路色，保留天然峡口与地貌推演。','',
'## 连续游览','');
for(const [n,t] of Object.entries(fly))lines.push('* ['+n+']('+n+'.webm) · '+t.frames+' 帧，'+t.fps+' 帧/秒，播放复读 '+t.playback.join(' / ')+'（宽、高、秒）。最小采样净空 '+Math.min(...t.flight.map(p=>p[3]))+'。');
lines.push('','[逐帧眼位](flight.json)。固定步长，只验画面，不代替实时操作测试。','',
'## 软件渲染','',b.cpu+'，Chrome '+b.version+'，'+b.device+'。新进程到撤封面 '+b.openMs.toFixed(1)+' ms。视口 '+b.viewport.join('×')+'，停稳 '+b.full.join('×')+'。沿用软件后备路径，运动中临时调节分辨率。首帧指测试开始后的第一对回调间隔，不代表首次输入到屏幕显示的延迟。','',
'轨迹 | 尺寸 | 秒 | FPS | 首帧 ms | P95 ms | >100 ms | 最慢 ms | 停稳 ms | 堆起/峰/末 MiB | 近景末 MiB | 地形块末','---|---|---|---|---|---|---|---|---|---|---|---');
const r=n=>n.toFixed(2);
for(const a of b.runs)lines.push([a.name,a.dims.join('×'),r(a.seconds),r(a.fps),r(a.firstFrame),r(a.p95),a.over100,r(a.worst),r(a.settleMs),[a.initial,a.peak,a.endMiB].map(r).join('/'),r(a.cache.bytes/1048576),a.residency.tiles].join(' | '));
lines.push('','[原始帧统计](bench.json)。三项目标同时达标 '+b.runs.filter(a=>a.fps>=60&&a.p95<=33.3&&!a.over100).length+'/'+b.runs.length+'。软件光栅化仍需处理远山、林冠、阴影及水面反射，未分离驱动与调度开销。堆采样为 JS 使用量，排除显存。地形块为主图顶点缓存，每块约 56 KiB。主林、建筑、碰撞和阴影仍有全图常驻成本。','','实体显卡本轮待测。旧机器的结果见[同机复测](../../retest/README.md)，不作本轮对照值。');
fs.writeFileSync(d+'RESULTS.md',lines.join('\n')+'\n')
