// One entry per verified offline build. Keep feedback and sign-off separate.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const dir='evidence/v39/speed/probe/';
const read=f=>JSON.parse(fs.readFileSync(dir+f+'.json','utf8'));
const rows=[],links=[],signals=[];
for(const k of ['three','north','south','heluo','han','jing']){
 const name=require('./'+k+'.cjs').name;
 const file=k+'/'+name+'整肃试游.html',sha=crypto.createHash('sha256').update(fs.readFileSync(dir+file)).digest('hex');
 const rec=read(k+'/result'),a=read(k+'/comparison'),test=read(k+'/bench');
 for(const f of ['result','comparison',k+'-zoom','walk1','walk2','bench','input','offline']){
  const r=read(k+'/'+f);assert.equal(r.sha||r.sha256,sha)
 }
 const terrain=a.switches.filter(x=>[56,112].includes(x.limit));
 const pair=terrain.sort((a,b)=>b.prior-a.prior)[0];
 const peak=Math.max(...terrain.map(r=>r.next));
 signals.push('| '+name+' | '+pair.limit+' | '+pair.prior+' → '+pair.next+' | '+peak+' | ['+a.valid.length+' 个机位]('+k+'/comparison.json) |');
 const item='['+name+']('+file+')';
 rows.push('| '+[item,rec.open.toFixed(1),rec.fps.toFixed(3),rec.p95.toFixed(1),rec.worst.toFixed(1),rec.long,rec.peak.toFixed(1),rec.trip+' / '+rec.search,'[第一段]('+k+'/walk1.mp4) · [第二段]('+k+'/walk2.mp4)'].join(' | ')+' |');
 const files=[file,k+'/walk1.mp4',k+'/walk2.mp4'];
 for(const f of files)assert(fs.statSync(dir+f).size>100000);
 assert(test.runs.every(r=>r.seconds>=30&&r.restored.join()==='1920,1080'));
 const refs=[['八轨','bench'],['行程','offline'],['操作','input'],['切换',k+'-zoom'],['记录','result']].map(([t,id])=>'['+t+']('+k+'/'+id+'.json)').join(' · ');
 links.push('- '+name+'　'+refs+'　\n  `'+sha+'`');
}
const marker='## 分图入口';
const doc=fs.readFileSync(dir+'README.md','utf8').split(marker)[0].trimEnd();
fs.writeFileSync(dir+'README.md',doc+'\n\n'+marker+`

点击地图名下载独立 HTML。Chrome、RTX 3060 Laptop、1920×1080，每图单独八轨，每轨至少 30 秒。首载各一次，帧率取最低轨均值，P95 与最慢帧均取八轨最大值，堆内存不含显存。这些指标不能代替建筑与山水的美术评审。

| 试游 | 首载 ms | FPS | P95 ms | 最慢 ms | 超 100 ms | 堆峰值 MiB | 行程 / 检索 | 连续实走 |
|---|---:|---:|---:|---:|---:|---:|---:|---|
${rows.join('\n')}

## 同镜切换

下表只取地表两档、两个方向。先找出改动前变化最集中的一次，对比改后同一机位。另列本次四个观察中最高值，避免遗漏其他方向。汉寿门前与剑阁脚下原始低机位的失效记录保留在三道 comparison.json 中，见[补拍说明](../README.md)。最高值取各自画面中 16×16 方格内变化像素的最大数。

| 图 | 距离 | 同位前后 | 本次最高 | 固定视角复核 |
|---|---:|---:|---:|---|
${signals.join('\n')}

## 原始记录与 SHA-256

${links.join('\n')}
`);
