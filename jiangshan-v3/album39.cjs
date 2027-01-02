// A local, read-only comparison desk. A failed hash prevents publishing a
// candidate in this index. It never changes release status.
const fs=require('fs'),crypto=require('crypto'),assert=require('node:assert/strict'),dir='evidence/v39/';
const read=f=>JSON.parse(fs.readFileSync(dir+f+'.json','utf8'));
const file=f=>fs.existsSync(dir+f);
const rows=[],plates=[],reports=[];
for(const k of process.argv.slice(2)){
 const name=require('./'+k+'.cjs').name,base=k+'/',page=base+name+'整肃试游.html';
 const sha=crypto.createHash('sha256').update(fs.readFileSync(dir+page)).digest('hex');
 const checks={},offline=read(base+'offline'),input=read(base+'input'),bench=read(base+'optimized');
 for(const id of ['offline','input','optimized','walk1','walk2','defense/'+k+'-check','map/'+k+'-after','../after/'+k]){
  const data=read(base+id);assert.equal(data.sha||data.sha256,sha,id);
  if(data.errors)assert.deepEqual(data.errors,[]);
  checks[id]=true
 }
 const d=read(base+'defense/'+k+'-check').defenses;
 const legacy=read(base+'defense/'+k+'-check').legacy||[];
 const blocked=legacy.filter(r=>r.points.some(([, ,ok,d,e])=>!ok||d<.043||e>.005)).map(r=>[r.sign,r.hand]);
 const status={name,page,sha,checks,blocked,release:false,poses:offline.trip.length,lookups:input.search.length,
  defenses:d.length,gates:d.reduce((s,v)=>s+v.gates.length,0),defects:d.flatMap(v=>v.flaws),misses:input.search.filter(s=>s.name!==s.card||s.row[0]<=0||s.row[1]),
  tracks:bench.runs.map(r=>[r.name,r.seconds,r.fps,r.p95,r.over100]),openMs:bench.openMs,
  peak:Math.max(...bench.runs.map(r=>r.peak)),clips:[read(base+'walk1').duration,read(base+'walk2').duration]};
 assert.equal(bench.runs.length,8);assert(bench.runs.every(r=>r.seconds>=30));
 assert(status.clips.every(v=>v>=30));assert.equal(offline.trip.filter(t=>t.clear<=0||t.error).length,0);
 reports.push(status);
 const pairs=[];
 for(const [key,old] of Object.entries(read('before/'+k+'-before').shots)){
  const target=base+'map/'+key+'.jpg';
  const hydraulic=k==='three'&&file('dujiangyan/final/'+key+'.jpg');
  if(!file(target)&&!hydraulic)continue;
  const now=hydraulic?read('dujiangyan/final/measure'):read(base+'map/'+k+'-after');
  if(hydraulic)assert.equal(now.sha,sha);
  assert.deepEqual(now.shots[key].pose,old.pose,key);
  pairs.push([key,'before/'+key+'.jpg',hydraulic?'dujiangyan/final/'+key+'.jpg':target])
 }
 const prev=read('baseline/'+k+'/offline');
 for(const [key,v] of Object.entries(offline.shots)){
  if(!prev.shots[key]||v.pose.some((x,i)=>Math.abs(x-prev.shots[key].pose[i])>.0001))continue;
  if(Math.min(v.clear,prev.shots[key].clear)<.043){
   const original=read('speed/old/'+k+'-old'),revised=read('speed/trial/'+k+'-trial');
   assert.equal(original.sha,prev.sha256);
   assert.equal(revised.sha,sha);
   const a=original.shots[key],b=revised.shots[key];
   assert.deepEqual(a.pose,b.pose);
   assert(Math.min(a.clear,b.clear)>=.065,key);
   pairs.push([key+' · 同位补拍','speed/old/'+key+'.jpg','speed/trial/'+key+'.jpg']);
  }else pairs.push([key,'baseline/'+k+'/'+key+'.jpg',base+key+'.jpg'])
 }
 for(const [id,a,b] of pairs)plates.push([name,id,a,b]);
 if(k==='three'){
  const a=read('speed/before/three-before'),b=read('speed/after/three-after');
  assert.equal(a.sha,read('speed/three-geometry').before);
  assert.equal(b.sha,sha);
  for(const [id,old] of Object.entries(a.shots)){
   const view=b.shots[id];
   assert.deepEqual(view.pose,old.pose);
   if(Math.min(view.clear,old.clear)<.043)continue;
   plates.push([name+' · d2e7a83 对照',id,'speed/before/'+id+'.jpg','speed/after/'+id+'.jpg'])
  }
 }
 const builds=new Set(d.map(v=>v.id));
 const passes=new Set(read('after/'+k).passes.map(p=>p.name));
 const names=input.entries.map(t=>[t.name,t.kind,builds.has(t.name)?'城郭':passes.has(t.name)?'关口':t.kind==='event'||/方向$|^(渡仓|北河渡|湖埠|南岸|沙泽|牧地|石漠|沙丘|汉水下游|樊北)$/.test(t.name)?'索引':'图上地望',t.rank,t.x,t.z,t.alias||'',t.description||'']);
 fs.writeFileSync(dir+base+'names.tsv','地名\t类型\t核查类别\t显示等级\tX\tZ\t异名\t卡片依据及保留意见\n'+names.map(row=>row.join('\t')).join('\n'));
 console.log(k,sha.slice(0,9),status.defects,status.misses.length,pairs.length);
 rows.push('<p><b>'+name+'</b>'+(blocked.length?' · 旧轨迹受阻，整改中':'')+'　<a href="'+page+'">离线试游</a>　<a href="'+base+'walk1.mp4">游览一</a>　<a href="'+base+'walk2.mp4">游览二</a>　<a href="'+base+'names.tsv">地名</a>　<a href="'+base+'optimized.json">八轨数据</a></p>')
}
fs.writeFileSync(dir+'records.json',JSON.stringify(reports,null,1));
fs.writeFileSync(dir+'index.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>江山行 · 同镜复核</title><style>
body{background:#191e1c;color:#efe4ca;margin:3vh auto;width:94vw;max-width:1520px;font:16px/1.6 system-ui}
header,footer{display:flex;justify-content:space-between;gap:2ch;align-items:center;flex-wrap:wrap}h1{font:500 30px serif;letter-spacing:.12em;margin:0}
button,select{background:#313832;color:inherit;border:1px solid #777969;padding:8px 16px;font:inherit}
button{cursor:pointer}a{color:#dfbe86;text-decoration:none}a:hover{text-decoration:underline}figure{margin:18px 0;position:relative;aspect-ratio:16/9;overflow:hidden}
img,input{width:100%;position:absolute;inset:0;display:block;margin:0}
input{appearance:none;background:transparent;cursor:ew-resize;height:100%}
input::-webkit-slider-thumb{appearance:none;width:3px;height:100vh;background:#f7eed5}
label{position:absolute;top:.9rem;background:#111b;padding:.15rem .7rem;pointer-events:none}
small{color:#bfc6b6}p{margin:6px 0}
</style>
<header><h1>江山行　同镜复核</h1><nav><button id="prev">←</button> <select id="list"></select> <button id="next">→</button></nav></header>
<figure><img id="b"><img id="a"><label id="anchor" style="left:1rem">4133ddc</label><label style="right:1rem">整肃试作</label><input id="divider" type="range" value="50" aria-label="左右分界"></figure>
<footer><small>拖动分界线查看同镜差异，左右方向键换景。开发自检 · 独立评审待测</small><a href="records.json">检查记录与散列</a></footer>
${rows.join('')}
<script>
const frames=${JSON.stringify(plates)},el=id=>document.getElementById(id),list=el('list'),slide=el('divider');
const names={up:'岷江出山',split:'堤首俯瞰',outer:'外江',inner:'内江',bend:'弯道',spill:'低堰',inlet:'引水口上游',outlet:'引水口下游',rock:'离堆',fan:'灌区全景',fork:'干支交汇',field:'田渠'};
frames.forEach(([name,key],i)=>list.add(new Option((i+1)+'　'+name+' · '+(names[key]||key.replace('-outer',' 外侧').replace('-inner',' 内侧').replace('-high',' 俯视')),i)));
const show=offset=>{list.selectedIndex=(list.selectedIndex+frames.length+offset)%frames.length;const [name,key,a,b]=frames[list.selectedIndex];el('anchor').textContent=name.includes('d2e7a83')?'d2e7a83':'4133ddc';el('a').src=a;el('b').src=b;el('a').alt='原版 '+key;el('b').alt='试作 '+key};
slide.oninput=()=>el('a').style.clipPath='inset(0 '+(100-slide.value)+'% 0 0)';
list.onchange=()=>show(0);el('prev').onclick=()=>show(-1);el('next').onclick=()=>show(1);
onkeydown=e=>{if(e.target===list)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(e.key==='ArrowLeft'?-1:1)}};
show(0);slide.oninput();
</script></html>`)
