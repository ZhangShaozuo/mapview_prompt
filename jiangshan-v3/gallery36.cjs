// Package unaltered local JPEG captures into portable, paired contact sheets.
// Split large selections so individual files are easy to open offline.
const fs=require('node:fs'),assert=require('node:assert/strict'),zone=process.argv[2];
const dir='evidence/v36/'+zone+'/',read=k=>JSON.parse(fs.readFileSync(dir+k+'.json'));
const labels={...require('./'+zone+'.cjs').captions,nz:'南郑',hc:'汉城',lc:'乐城',my:'沔阳',cg:'成固',sg:'上邽',cc:'陈仓',jt:'街亭',hs:'汉寿',jy:'江由',ca:'长安',cd:'成都',qs:'祁山堡',
 east:zone==='three'?'南郑东门':'东道',westPier:'沔阳临水',basin:'汉中五城',river:'水陆转运',zi:'子午北坡',weir:'分水',mouth:'引水口',plain:zone==='three'?'成都平原':'草原',farm:'近田',grain:'稻穗',trial:'傥骆道',bao:'褒谷',deck:'木栈',jie:'街亭',sword:'剑阁',chengdu:'成都北路',jian:'剑阁',bai:'白水关',san:'散关',yang:'阳平关',tong:'潼关',jilu:'鸡鹿塞',highPass:'旧塞道俯视',rear:'从塞外回望',zt:'朱提',whole:'北向总览',first:'首景',land:'渡口与田野',pass:'阴山塞道',ford:'北河渡',back:'回望河套',pebble:'砾石',gobi:'戈壁',dune:'沙丘',ripple:'风纹',bend:'河弯',inn:'草沙间歇脚',camp:'帐群',herd:'牧群',grass:'草甸',ruin:'九原旧垣',loess:'黄土塬',cut:'切沟',sand:'沙泽',sky:'远眺',seam:'重叠带',bank:'泸水换载',reverse:'对岸',high:'河谷',down:'下坡',wells:'滇池湖埠',lake:'滇池',town:'味县',shore:'沿湖',qiong:'邛都',hill:'山林',canopy:'林冠',near:'岸边',wood:'林隙',boatyard:'船埠',thick:'密林',trail:'越岭',top:'湖盆山口',silk:'锦里',west:'西道',southward:'犍为',an:'安上',supply:'取水',field:'田畴',may:'五月渡泸',reed:'湿地',cargo:'仓院'};
const localBook=require('./'+zone+'.cjs');
if(localBook.join)Object.assign(labels,localBook.captions);
const label=k=>{for(let [end,txt] of Object.entries({Back:' · 背面',Foot:' · 贴地',Sky:' · 俯瞰',Side:' · 侧面',Gate:' · 门道'}))if(k.endsWith(end))return labels[k.slice(0,-end.length)]+txt;return labels[k]||k};
const images=read('shots'),old=read('before/shots');
const groups=[],linked=[];
let set=[],size=0;
for(const [k,s] of Object.entries(images)){
 assert(old[k]&&s.clear>0&&s.error===0&&old[k].error===0,k);
 const frames=['before/','','natural/'].map(p=>dir+p+k+'.jpg').filter(f=>fs.existsSync(f)).map(f=>'data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64'));
 const bytes=frames.join('').length;
 if(size+bytes>4300000&&set.length){groups.push(set);set=[];size=0}
 set.push({k,title:label(k),frames,match:s.v.every((a,i)=>Math.abs(a-old[k].v[i])<1e-5)});size+=bytes
}
if(set.length)groups.push(set);
groups.forEach((set,i)=>{
 const name='compare-'+(i+1)+'.html';
 const title=require('./'+zone+'.cjs').name+' · 实景对读 '+(i+1);
 const html=`<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>
<style>*{box-sizing:border-box}body{margin:0;background:#171e20;color:#ede6d6;font:16px system-ui}header{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:16px 4vw;background:#222e30}strong{margin-right:auto;font:23px serif}button,select{font:inherit;color:inherit;background:#314342;border:1px solid #687978;border-radius:4px;padding:7px}button{cursor:pointer}main{max-width:1400px;margin:1.5em auto;padding:0 2vw}section{position:relative;aspect-ratio:16/9}img{width:100%;height:100%;position:absolute}i{position:absolute;height:100%;width:2px;background:#f9e0a9}input{width:100%;accent-color:#d8b578}p{color:#c6c7b9}em{color:#ebc280;font-style:normal;margin:0 10px}</style>
<header><strong>${title}</strong><button id="back">上一处</button><select id="pick" aria-label="地点"></select><button id="next">下一处</button></header><main><section><img id="post" alt="本轮"><img id="pre" alt="改前"><i id="split"></i></section><input type="range" id="bar" aria-label="对照分界" value="50"><p><button id="left">V3.5</button> <button id="half">左右对照</button> <button id="right">V3.6</button> <button id="raw">初始地貌</button> <em id="info"></em></p><p>拖动滑块，左为改前、右为本轮。方向键切换地点。初始地貌为去掉道路、城镇和植被的高度场试绘，水系底图保留。</p></main>
<script>const data=${JSON.stringify(set)},el=id=>document.getElementById(id),pick=el('pick'),bar=el('bar');
for(const p of data)pick.add(new Option(p.title,p.k));
function show(){const v=bar.value;el('pre').style.clipPath='inset(0 '+(100-v)+'% 0 0)';el('split').style.left=v+'%'}
function draw(i){pick.selectedIndex=(i+data.length)%data.length;const p=data[pick.selectedIndex];el('post').src=p.frames[1];el('pre').src=p.frames[0];el('raw').hidden=p.frames.length<3;el('info').textContent=(p.match?'同机位':'按地表净空微调')+' · '+p.title;bar.value=50;show()}
pick.onchange=()=>draw(pick.selectedIndex);el('back').onclick=()=>draw(pick.selectedIndex-1);el('next').onclick=()=>draw(pick.selectedIndex+1);
for(const [id,v] of [['left',100],['right',0],['half',50],['raw',100]])el(id).onclick=()=>{el('pre').src=data[pick.selectedIndex].frames[id==='raw'?2:0];bar.value=v;show()};
document.onkeydown=e=>{if(e.target.matches('select,input'))return;if(e.key==='ArrowLeft')el('back').click();if(e.key==='ArrowRight')el('next').click()};bar.oninput=show;draw(0)</script></html>`;
 fs.writeFileSync(dir+name,require('./'+zone+'.cjs').join?html.replaceAll('V3.5','地形').replaceAll('V3.6','成图'):zone==='heluo'?html.replaceAll('V3.5','地貌').replaceAll('V3.6','河洛'):html);linked.push({name,views:set.map(p=>p.title),shifted:set.filter(p=>!p.match).map(p=>p.k)})
});
fs.writeFileSync(dir+'gallery.json',JSON.stringify(linked,null,1));console.table(linked.map(r=>[r.name,r.views.length,r.shifted.join()]))
