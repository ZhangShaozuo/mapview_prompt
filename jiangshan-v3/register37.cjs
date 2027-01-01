// Bind the inventory to actual pairs, layers and geometry from the packed page.
const fs=require('fs'),assert=require('node:assert/strict'),crypto=require('crypto');
const k=process.argv[2]||'three',root='evidence/v37/'+k+'/',book=require('./'+k+'.cjs');
const name='江山行-'+book.name+'.html',sha=crypto.createHash('sha256').update(fs.readFileSync(name)).digest('hex');
const read=n=>JSON.parse(fs.readFileSync(root+n+'.json','utf8'));
const survey=read('../base/'+k+'/survey'),prior=read('../base/'+k+'/offline');
const off=read('offline'),check=read('checks'),d=read('defense/'+k+'-check'),p=read('streets/'+k+'-detail'),base=read('reference/'+k+'-base'),bench=read('bench');
const raw=read('../../v36/'+k+'/bench'),walks=[1,2].map(i=>read('walk'+i));
const lines=[],add=(...s)=>lines.push(...s);
for(const r of [off,check,d,p,bench,...walks,read('review/'+k+'-forms'),read('review/'+k+'-quiet')])assert.equal(r.sha||r.sha256,sha);
assert.equal(base.sha,prior.sha256);
assert.equal(bench.runs.length,raw.runs.length+1);
assert.equal(check.errors.length+bench.errors.length,0);
assert(bench.runs.every(a=>a.seconds>=30&&a.dims[0]===1920&&a.dims[1]===1080&&a.samples.length===a.frames));
assert(d.defenses.every(t=>!t.flaws.length));
assert(walks.every(t=>t.duration>=30&&t.duration<=60&&t.navigation.every(p=>p.clear>0&&!p.error&&!p.conflicts.length)));
const rows=survey.rows.map((r,i)=>{
 const wall=d.defenses.find(t=>t.id===r.name),idx='site'+i;
 assert.deepEqual(base.shots[idx].pose,p.shots[idx].pose);
 const {defense:previous,review,pose,...site}=r;
 const id=r.id.split('/')[1],units=p.units.filter(t=>[r.name,id].includes(t[0]));
 if(k==='three'){
  if(r.name==='汉寿'){site.kind='梓潼郡属县，兼转运与屯守';site.fabric='库院、摊棚、街巷与城外码头'}
  if(r.name==='街亭')site.kind='驿路据点，按县邑尺度示意，行政等级待核';
  if(r.name==='长安')site.kind='汉故都、曹魏重镇';
  if(r.name==='上邽')site.kind='郡域重邑，治所时段待核';
  if(r.name==='沔阳河埠')site.pier=[26,3.15];
  if(['汉城','乐城'].includes(r.name))site.years='263 年军事功能，其他年共用建筑底图';
 }
 if(k==='heluo'&&r.name==='洛阳'){
  site.kind='211 年战后故都';site.fabric='低残垣、旧宫台、局部修葺与新旧街市';site.state='四向门址推定，墙址局部坍塌';
 }
 if(k==='south'){
  if(id==='market--33.97-71.61')site.center=[-34.21,71.46];
  if(id==='market--53.56--8.37')site.center=[-53.52,-8.86];
  if(r.name==='朱提')site.kind='郡县治所推定';
  if(r.name==='味县'){site.years='225 年平定后显署，五月仅桥市';site.fabric='瓦顶署院、桥头摊棚、东侧板仓'}
  if(r.name==='滇池县'){site.fabric='湖埠西市、穿城巷、仓屋与陶作';site.form='河泊所汉晋墙壕与道路，225 年范围及两门位置推定'}
  if(r.name==='邛都')site.fabric='沿河院落，北署与南仓，东门出谷';
  if(wall&&r.name!=='成都')site.center=[wall.x,wall.z];
 }
 if(k==='north'){
  if(['北地故地','朔方故地','美稷','肤施','九原'].includes(r.name)){site.kind='旧址';site.state='残垣，局部使用范围推定'}
  if(r.name==='渡仓'||id==='station--22.46--18.31'){site.center=[-22.397,-19.27];site.fabric='道路北侧院仓，廊下装卸，敞口向渡口';site.kind='仓运院场'}
  if(r.name==='鸡鹿塞'){site.state='缺楣残障，188 年实守未定';site.material='石垒';site.fabric='南向门道、两侧倚坡，回墙减层'}
  if(id.startsWith('encamp-'))site.state='临时牧营';
 }
 const result=wall?{isEnclosed:true,extent:k==='south'&&!['成都','滇池县'].includes(r.name)?'院墙，非全城外围':'城防',body:'收分夯土，分层压实，木构门道。图面推定',size:[2*wall.r,2*wall.b,wall.rise],openings:wall.gates.map(({style,x,z,side,half,to})=>({side,x,z,width:2*half,style,to})),sections:'defense/'+k+'-check.json#'+wall.id}:previous;
 if(wall&&r.name==='洛阳'){
  result.isEnclosed=false;result.extent='故垣足迹，四处低塌段';result.body='残夯土，北门留柱，西门留楣，东西通衢'
 }
 if(wall&&r.name==='公安'){
  result.extent='军营围护';result.body='矮土埂承托连排木障，北南通行，西侧小埠';
  site.fabric='营帐、仓房、栅内卸货与双埠';site.kind='沿江军镇，营围推演'
 }
 if(k==='jing'){
  if(r.name==='秭归')site.fabric='北行山路旁的楼与架粮仓';
  if(r.name==='麦城')site.fabric='狭长夯土城，夹水设守，少量营舍及置旗支架';
  if(r.name==='夷陵')site.fabric='东西穿城街与南埠，峡口门街改线';
  if(r.name==='江陵')site.fabric='双排仓场、官院与楼阁、港街里巷、江津三埠';
  if(r.name==='大江东段')site.kind='屯候推定'
 }
 if(k==='han'){
  if(r.name==='樊城')site.fabric='秋涨高地、兵舍与小仓';
  if(r.name==='襄阳')site.fabric='港门、西仓阁、织作、署院和东南居巷';
  if(r.name==='上庸')site.fabric='北埠、东门和南院，门外换载';
  if(r.name==='房陵')site.fabric='开敞市镇、晒架、路东官院';
  if(r.name==='西城')site.fabric='东西穿行、南埠与架高粮仓'
 }
 const scope=site.center&&k==='north'?'路北新仓与装卸场':wall?(k==='south'&&r.name==='成都'?'继承三道接边':k==='south'&&r.name!=='滇池县'?'重建院落与出入口':'重建街区及城防'):units.length?'独立院落或村屋':r.name==='沔阳河埠'?'合并栈埠并接门街':'按原布景复核，参见前后图';
 return {...site,scope,defense:result,material:wall&&r.name==='公安'?'低埂、木栅、帐与板仓':wall?'夯土、木架、瓦或草顶':site.material,units,
  evidence:'../../v36/'+k+'/HISTORY.md',before:'reference/'+idx+'.jpg',after:'streets/'+idx+'.jpg',pose:p.shots[idx].pose,clear:p.shots[idx].clear,
  review:'开发自检，独立评审待测'}
});
fs.writeFileSync(root+'inventory.json',JSON.stringify({sha,base:base.sha,rows},null,1));
const desk=[];
const pair=(title,a,b)=>{for(const f of [a,b])assert(fs.existsSync(root+f),f);desk.push({title,a,b})};
for(const r of rows)pair(r.name+' · '+r.scope,r.before,r.after);
for(const [id,v] of Object.entries(off.shots)){
 assert.deepEqual(v.pose,prior.shots[id].pose);pair(id,'../base/'+k+'/'+id+'.jpg',id+'.jpg')
}
for(const id of Object.keys(p.shots))if(!id.startsWith('site'))pair(id,'reference/'+id+'.jpg','streets/'+id+'.jpg');
const fmt=n=>n.toFixed(2),pc=(a,b)=>fmt(100*(a/b-1))+'%';
add('# '+book.name+' · 复测记录','','开发自检。独立评审待测。','',
 '[离线文件](../../../'+name+') · [逐点对照](compare.html) · [清册](inventory.json) · [防线](defense/'+k+'-check.json) · [离线运行](offline.json) · [搜索与季节](checks.json) · [无提示题集](review/exam/index.html) · [答案单独保存](review/key.json)','',
 'SHA-256 为 `'+sha+'`。清册 '+rows.length+' 行，包含附属节点。对照页按实拍配对，画布 1280 × 720，秋日 0.375。旧版基准 47af2e3。相机见 [旧](reference/'+k+'-base.json) 与 [新](streets/'+k+'-detail.json)。','',
 '## 自由操作','');
walks.forEach((w,i)=>add('- [实录 '+(i+1)+'](walk'+(i+1)+'.mp4)　'+fmt(w.duration)+' 秒 · [操作与镜头](walk'+(i+1)+'.json)。起始定位后实发键鼠，按合成器时间取帧编码。'));
add('','## 性能','','[原始帧间隔](bench.json) · [V3.6 基线](../../v36/'+k+'/bench.json)。'+bench.device+'。Chrome '+bench.version+'，与旧版设备和浏览器匹配为 '+(bench.device===raw.device&&bench.version===raw.version?'是':'否')+'。原生 1920 × 1080，空闲回调 '+fmt(bench.idleFPS)+' Hz，非面板物理刷新率。首载 '+fmt(bench.openMs)+' ms，相对原版 '+pc(bench.openMs,raw.openMs)+'。内存取 JS 堆，不含驱动显存，停稳不代表强制回收。','',
 '|轨迹|FPS|P95 ms|>100ms|首动 / 停稳 ms|堆峰 / 终值 MiB|较原 P95 / 峰值|','|---|---:|---:|---:|---:|---:|---:|');
for(const r of bench.runs){
 const b=raw.runs.find(t=>t.name===r.name);
 add('|'+[r.name,r.fps,fmt(r.p95),r.over100,fmt(r.firstFrame)+' / '+fmt(r.settleMs),fmt(r.peak)+' / '+fmt(r.endMiB),b?pc(r.p95,b.p95)+' / '+pc(r.peak,b.peak):'新增'].join('|')+'|')
}
add('','## 设防点','','主防线四段端点、基础、转角、门墩和双向净空由程序复测。墙外接续与具体城址仍需结合实景和史料判断。','',
 '|地点|全圈|四向|门道近景|','|---|---|---|---|');
for(const t of d.defenses){
 const link=(q,v)=>'['+v+'](defense/'+t.id+'-'+q+'.jpg)';
 add('|'+[t.id,link('top','俯视'),[...'NESW'].map(s=>link(s,s)).join(' '),t.gates.map(g=>link(g.side+'-gate',g.side)).join(' ')].join('|')+'|')
}
add('','## 聚落、关口及附属设施','','|名称|层级|施工|原图|复测|','|---|---|---|---|---|');
for(const r of rows)add('|'+[r.name,r.kind,r.scope,'[改前]('+r.before+')','[改后]('+r.after+')'].join('|')+'|');
fs.writeFileSync(root+'records.md',lines.join('\n')+'\n');
fs.writeFileSync(root+'compare.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>实景对照</title><style>body{background:#181f1d;color:#faf5e2;font:17px/1.75 serif;margin:2vw}nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}select,button{background:#303d37;color:#f2e5c3;padding:9px;border:1px solid #786e54;font-size:16px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(520px,100%),1fr));gap:14px}img{display:block;width:100%}a{color:#caba8b}</style><nav>江山行 · ${book.name} <button id="prev">上一个</button><select id="list"></select><button id="next">下一个</button><span id="num"></span></nav><main><p>改前 · 47af2e3<a><img></a></p><p>改后 · 开发自检<a><img></a></p></main>按左右方向键翻页，点击图像查看原尺寸。<script>
const data=${JSON.stringify(desk)},list=document.querySelector('select');
data.forEach((p,i)=>list.add(new Option(p.title,i)));
function view(i){i=(i+data.length)%data.length;list.selectedIndex=i;num.textContent=(i+1)+' / '+data.length;document.querySelectorAll('img').forEach((im,j)=>{im.parentNode.href=im.src=j?data[i].b:data[i].a;im.alt=data[i].title});location.hash=i}
prev.onclick=()=>view(list.selectedIndex-1);next.onclick=()=>view(list.selectedIndex+1);list.onchange=()=>view(list.selectedIndex);
onkeydown=e=>{if(e.target===list)return;if(e.key==='ArrowLeft')prev.click();if(e.key==='ArrowRight')next.click()};view(+location.hash.slice(1)||0)
</script>`);
console.log(k,rows.length,desk.length,sha);
