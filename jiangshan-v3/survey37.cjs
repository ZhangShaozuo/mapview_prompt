// Probe the released scene before rendering. Keep independent hamlets, even
// where the atlas has no text. Use a clean e13d04c checkout for regeneration.
const fs=require('node:fs'),assert=require('node:assert/strict');
const maps=['three','north','south','heluo','han','jing'],root='evidence/v37/';
const historical={
 three:['228、234、263','陇右汉中','汉城 乐城 祁山堡','长安 成都','南郑 上邽 汉寿','锦里 未央宫址 阳平关 散关 白水关 潼关 剑阁 五丈原 褒谷 南山 蒲坂津'],
 north:['188','北疆','','','','渡仓 高阙 鸡鹿塞 稒阳道 北河渡 牧地'],
 south:['225 五月及平定后','南中','','成都','邛都 味县','锦里 湖埠 安上 犍为 朱提 僰道 邛都 滇池县 味县 南岸'],
 heluo:['211','河洛','','洛阳','弘农','潼关 蒲坂津 秦函谷关 函谷关 孟津 弘农 陕县 新安 宜阳'],
 han:['219','汉沔','','','上庸 房陵 襄阳','西城 隆中 偃城 樊北'],
 jing:['219','荆江','','','江陵','公安 油口 大江东段 当阳 麦城 汉津 夷陵 秭归']
};
const special={三道:[],three:[['沔阳河埠',25.88,2.33,'津埠'],['临河障',103,-30.35,'关隘'],['街亭南山营',12,-44.1,'营地']],north:[['互市',-21,-17,'交易场']],south:[],heluo:[['临河障',-109,-30.35,'关隘']],han:[['北垒',80.35,12.1,'营地']],jing:[['陂泽渔舍',68,24.3,'渔村']]};
const tags={hamlet:'村落',port:'津埠',station:'驿仓',ruin:'故垣',beacon:'烽台',encamp:'牧营',landing:'津埠',lakePier:'湖埠',jetty:'栈埠',market:'市',yard:'场院',eastMarket:'市'};
for(const key of maps){
 const name=require('./'+key+'.cjs').name,dir=root+'base/'+key+'/';
 const page=fs.readFileSync('江山行-'+name+'.html','utf8');
 const scripts=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(s=>s[1]);
 const guide=scripts.at(-1),calls=[],def=[],logs=[];
 const titles=guide.slice(guide.indexOf('const points=[]'),guide.indexOf('function at(x,y)'));
 let code=scripts.slice(0,key==='three'?5:1).join('\n');
 code=code.replace(/function (\w+)\([^)]*\)\{/g,(s,n)=>tags[n]?s+'emit("'+n+'",...arguments);':s)
 .replace('function enclosure(site,plan){','function enclosure(site,plan){save(site,plan);')
 .replace('else village(site);','else village(site);log(site.x,site.z,seed);');
 if(['north','south','heluo'].includes(key))code=code.replace('edition.life();','reset();edition.life();');
 const {points,roads,sites,ground,sample,road,water}=Function('emit','save','log','reset','document',code+';const overlay={appendChild(){}};'+titles+';return {points,roads,sites,ground,sample,road,water}')(
  (n,x,z,...args)=>calls.push([n,x,z,...args]),(s,p)=>def.push({...s,gates:[...s.gates],...p}),
  (...a)=>logs.push(a),()=>calls.length=def.length=0,{createElement(){return {}}});
 const [years,region,fort,capital,seat,list]=historical[key];
 const rows=[],sum=JSON.parse(fs.readFileSync(dir+'offline.json'));
 const dist=(x,z,p)=>Math.hypot(x-p[0],z-p[1]);
 function add(id,name,x,z,kind,point,detail){
  const pos=[x,z],wall=def.find(d=>dist(x,z,[d.x,d.z])<.1);
  const near=roads.map(r=>{let m=r.path.reduce((p,q)=>dist(x,z,p)<dist(x,z,q)?p:q);return [r.name,...m.map(v=>+v.toFixed(3)),dist(x,z,m)]}).sort((p,q)=>p[3]-q[3]).slice(0,2).map(a=>a.slice(0,3));
  const state=/洛阳/.test(name)?'战后局部沿用':/九原|未央宫址|故地|鸡鹿塞|高阙|肤施|美稷|秦函谷/.test(name)||kind==='故垣'?'遗存或缩用':/南山|北垒|大江东段|偃城|樊北/.test(name)||/牧营|营地/.test(kind)?'临时':point?'在用推定':'艺术推定';
  const scale=wall?Math.max(5.9,wall.r*3.25,wall.b*3.25):6;
  const camera=Object.keys(sum.shots).sort((a,b)=>dist(x,z,sum.shots[a].pose)-dist(x,z,sum.shots[b].pose))[0];
  const profile=key==='three'?(z>19?'巴蜀':x>24&&z< -23?'关中':region):key==='south'&&z< -65?'巴蜀':region;
  rows.push({id:key+'/'+id,map:key,name,alias:point?.alias||'',pos,years:name.includes('南山')?'228':name==='剑阁'?'263':years,profile,kind,state,
   use:point?.description||kind,access:near,origin:detail,
   boundary:{waterDistance:+sample(water,x,z).toFixed(3),roadDistance:+sample(road,x,z).toFixed(3)},
   fabric:kind==='军堡'?'营舍、储粮与守门':kind==='都城'||kind==='郡治'?'官院、里巷、仓运与市':kind==='县邑'?'里巷、仓场、地方生计':kind,
   tests:['offline','recheck','walk','seam'],material:kind==='牧营'?'毡木':wall?'土木瓦作，旧墙编码见 defense':'地方土木，单项待核',
   defense:wall||(/关|塞|剑阁|高阙|临河障/.test(name)?'依险横断，核两翼':/邑|治|城|堡|都/.test(kind)?'待核围护':'开敞或附属，无独立围护'),
   evidence:'../../../v36/'+key+'/HISTORY.md',form:'工法类比，范围待核',trip:point?.view||null,nearby:camera,
   pose:[x,z,scale,.32,.77,+(ground(x,z)+.18).toFixed(4)],review:'改前，待重构和独立评审'})
 }
 for(const p of points){
  const {name:n,x,z}=p;
  if(p.kind!=='city'&&!list.split(' ').includes(n))continue;
  const rank=fort.split(' ').includes(n)?'军堡':capital.split(' ').includes(n)?'都城':seat.split(' ').includes(n)?'郡治':p.kind==='city'?'县邑':p.kind==='pass'?'关隘':'附属节点';
  add(n,n,x,z,rank,p,'atlas')
 }
 if(key==='three')for(const {x,z,r} of sites)if(!r)calls.push(['hamlet',x,z]);
 for(const [n,x,z,k] of special[key])add(n,n,x,z,k,null,'单独布景');
 for(const [type,x,z,...args] of calls)if(Number.isFinite(x+z)){
   const p=points.reduce((a,b)=>dist(x,z,[a.x,a.z])<dist(x,z,[b.x,b.z])?a:b);
   add(type+'-'+(+x.toFixed(4))+'-'+(+z.toFixed(4)),p.name+'附近·'+tags[type],x,z,tags[type],null,[type,...args])
 }
 const ids=rows.map(r=>r.id);assert.equal(new Set(ids).size,ids.length);
 console.log(key,rows.length,def.map(d=>[d.x,d.z,d.sides,d.gates.join('')].join(':')).join(' '));
 fs.writeFileSync(dir+'survey.json',JSON.stringify({rows,logs,def,points:points.map(({node,...p})=>p)},null,1));
}
