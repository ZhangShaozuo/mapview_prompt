// Compare the archives without editing or discarding any runs.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const base='evidence/v39/',read=f=>JSON.parse(fs.readFileSync(base+f+'.json','utf8'));
for(const k of process.argv.slice(2)){
 const name=require('./'+k+'.cjs').name,dir=k+'/';
 const sha=crypto.createHash('sha256').update(fs.readFileSync(base+dir+name+'整肃试游.html')).digest('hex');
 const d=read(dir+'defense/'+k+'-check'),g=read(dir+'ground'),ui=read(dir+'input'),a=read(dir+'offline');
 const clips=['walk1','walk2'].map(n=>read(dir+n));
 for(let t of [g,d,a,ui,...clips,...['forms','quiet'].map(n=>read(dir+'review/'+k+'-'+n)),read(dir+'streets/'+k+'-detail'),read(dir+'map/'+k+'-after'),read('after/'+k)]){
  assert.equal(t.sha||t.sha256,sha);assert.deepEqual(t.errors||[],[])
 }
 const defects=[...g.bad,...d.defenses.flatMap(t=>t.flaws)];
 for(const r of [...(d.pass||[]),...(d.legacy||[])])if(r.points.some(([, ,ok,x,e])=>!ok||x<.043||e>.005))defects.push('通行受阻');
 assert.deepEqual(defects,[]);
 assert.equal(ui.poses.length,12);assert.deepEqual(ui.search.filter(s=>s.name!==s.card||s.row[0]<=0||s.row[1]),[]);
 assert(a.trip.every(t=>t.clear>0&&!t.error)&&clips.every(t=>t.duration>=30));
 const bench=[];
 for(const [id,label] of [['../v37/'+k+'/bench','早期 V3.7'],[dir+'baseline4133ddc','4133ddc'],[dir+'optimized','整肃试游'],[dir+'control','整肃独立复跑']]){
  if(!fs.existsSync(base+id+'.json')&&label==='整肃独立复跑')continue;
  const t=read(id),runs=t.runs;
  if(label==='4133ddc')assert.equal(t.sha256,read('baseline/'+k+'/offline').sha256);
  if(label.startsWith('整肃'))assert.equal(t.sha256,sha);
  assert.equal(runs.length,8);
  assert(runs.every(r=>r.seconds>=30&&!r.error));assert(!t.software);
  const max=key=>Math.max(...runs.map(t=>t[key]));
  bench.push({label,id,open:t.openMs,p95:max('p95'),heap:max('peak'),slow:runs.reduce((s,r)=>s+r.over100,0),worst:max('worst'),fps:Math.min(...runs.map(r=>r.fps)),cpu:t.cpu,device:t.device,version:t.version,size:t.full,tracks:runs.map(t=>t.name)})
 }
 const compare=bench.every(t=>['cpu','device','version','size','tracks'].every(key=>JSON.stringify(t[key])===JSON.stringify(bench[1][key])));
 const goals=bench.slice(2).every(t=>!t.slow&&t.p95<=33.3);
 const text=[
 '# '+name+' · 开发复核记录','',
 '整肃分支试游。外部美术评审、地域盲辨和跨设备复测均待测。','',
 'SHA-256  \n`'+sha+'`','',
 '| 版本 | 首载 ms | 最低轨均 FPS | 最高 P95 ms | 超 100 ms 帧数 | 最慢帧 ms | JS 堆峰值 MiB |',
 '|---|---:|---:|---:|---:|---:|---:|',
 ...bench.map(t=>'| ['+t.label+'](../'+t.id+'.json) | '+[t.open,t.fps,t.p95,t.slow,t.worst,t.heap].map(x=>x.toFixed(2)).join(' | ')+' |'),'',
 '每组八轨，单轨至少 30 秒。'+(compare?'同机、同浏览器、同分辨率及同名轨迹。':'设备、浏览器、分辨率或轨迹名有差异，请查原表。')+'首载为单次观测。北疆与南中旧基准有部分时段并发采样，谨慎对比。JS 堆不含显存。'+(goals?'本机帧时间符合目标。':'存在超过目标的帧时间，未核销原记录。'),'',
 '共 '+d.defenses.length+' 处城郭、'+d.defenses.reduce((s,t)=>s+t.gates.length,0)+' 道城门、'+g.reaches.length+' 处独立关口地形筛查。逐城四面、每门六条通行路线及绕行数据见 [防线记录](defense/'+k+'-check.json)。[实物通行](ground.json)记录门前净空及局部坡度筛查。','',
 '断网检查覆盖 '+a.trip.length+' 个行程机位、'+ui.search.length+' 项地点检索、三种窗口的四象限回正及快捷键。[断网数据](offline.json) · [操作](input.json) · [无字图](review/exam/index.html) · [建筑近景](streets/) · [同机位](../index.html) · [地名](names.tsv)','',
 ...clips.map((t,i)=>'- [自由游览 '+(i+1)+'](walk'+(i+1)+'.mp4) '+t.duration.toFixed(1)+' 秒')];
 fs.writeFileSync(base+dir+'CHECK.md',text.join('\n')+'\n');
 console.log(name,sha.slice(0,9),goals,compare)
}
