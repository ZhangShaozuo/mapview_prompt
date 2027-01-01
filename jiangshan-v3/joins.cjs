// Compare actual samples from the two independently built rasters, not a
// hand-entered list of expected heights. z offsets are exact grid multiples.
const fs=require('node:fs'),assert=require('node:assert/strict'),zone=process.argv[2];
const parent=Function(['land','model','stories','plains','passes','detail'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+';return {ground,head,water,road,at,chunks}')();
const src=require('./editions.cjs').source(zone);
const {roots,height,ground,head,water,road,at,roads,edition,chunks,crossings,sample}=Function(src+';return {roots,height,ground,head,water,road,at,roads,edition,chunks,crossings,sample}')();
const places=zone==='north'?[
 ['街亭西路',4,-49.5,'东至街亭'],['谷道',16,-49.8,'沿梁向东'],['北侧水道',7,-52.58,'向西南'],['山前分水',21,-58,'西北至东南'],['陇西渭源',-46,-52,'向东南'],['河水',101,-64,'南下'],['河水北段',101.75,-83,'南偏西']
]:[
 ['西部山地',-99,77,'水陆分类'],['西部林缘',-98,81,'水陆分类'],['成都南门',-34,77.4,'南行'],['锦里',-35.09,78.84,'城南桥市'],['南道',-32,82,'东南出城'],['锦江',-31,78.13,'东南'],['岷江',-37.9,79,'南下'],['东汊',-18,86,'南偏西'],['平原西缘',-48,79,'东北至西南'],['涪水',3,86,'东南']
];
const result={offset:edition.offset,roots,sites:[],grades:{},crossings:crossings.map(({name,p,q,type})=>({name,p,q,type}))};
for(let [name,x,z,bearing] of places){
 const v=z-edition.offset,k=at(x,v),p=parent.at(x,z);
 const point={name,x,z,local:v,bearing,height:[parent.ground(x,z),ground(x,v)],water:[parent.water[p],water[k]],road:[parent.road[p],road[k]],level:[parent.head(x,z),head(x,v)]};
 result.sites.push(point);
 for(let key of ['height','water','road','level'])assert(Math.abs(point[key][0]-point[key][1])<.00001,JSON.stringify(point))
}
// Equally spaced profiles in world coordinates. Count changed species and
// occupied forest-edge cells separately from terrain or hydrography.
result.bands=[];
for(let z=zone==='north'?-85:73;z<=(zone==='north'?-51:84);z+=4){
 const local=z-edition.offset,row={z,local,height:0,water:0,road:0};
 for(let i=-117;i<118;i++){
   const p=parent.at(i,z),q=at(i,local);
   row.height=Math.max(row.height,Math.abs(parent.ground(i,z)-ground(i,local)));
   for(const k of ['water','road'])row[k]+=Math.abs(parent[k][p]-(k==='road'?road:water)[q])>1e-5?1:0
 }
 function stands(list,base){
   const counts=[0,0,0],cells=new Set();
   for(const {trees:t} of list.values())for(let j=0;j<t.length;j+=8){
     if(Math.abs(t[j+2]-base)>=1.99)continue;
     counts[t[j+4]]++;cells.add(Math.floor(t[j]))
   }
   return {counts,cells}
 }
 const a=stands(parent.chunks,z),b=stands(chunks,local);
 row.species=[a.counts,b.counts];
 row.edges=[...new Set([...a.cells,...b.cells])].filter(i=>a.cells.has(i)!==b.cells.has(i)).length;
 result.bands.push(row)
}
let total=0;
for(let {trees:t} of chunks.values())for(let j=0;j<t.length;j+=8){
 const [x,y,z,h]=t.slice(j,j+4),r=.027+.067*h;
 assert(y<=Math.min(ground(x+r,z),ground(x-r,z),ground(x,z+r),ground(x,z-r))+.001);total++
}
assert.equal(total,roots.checked-roots.rock);
for(const r of roads){
 const slopes=[];
 for(let i=1;i<r.path.length;i++){
   const [x,z]=r.path[i],[u,v]=r.path[i-1],l=Math.hypot(x-u,z-v);
   if(l<.001||Math.min(sample(water,u,v),sample(water,x,z))<.3)continue;
   slopes.push(Math.abs(ground(x,z)-ground(u,v))/l)
 }
 slopes.sort((a,b)=>a-b);
 result.grades[r.name]=[slopes.length,slopes[Math.floor(.95*slopes.length)],slopes.at(-1)]
}
console.log(roots,result.grades,crossings.length);
fs.writeFileSync((process.env.RESULT_DIR||'evidence/v36/')+zone+'/joins.json',JSON.stringify(result,null,2));
const fmt=n=>n.toFixed(3);
const lines=['# '+edition.name+' · 接边样本','',
 '全局 z = 本图 z '+(edition.offset<0?'− ':'+ ')+Math.abs(edition.offset)+'，x、y 沿用三道。按河水、通道与山前地貌分段定位，局部距离压缩程度不同。方向描述控制线趋势。水位只对水面有意义，水下为床面高程。','',
 '| 地点 | x | 三道 z | 分图 z | 地表 y（旧 / 新） | 水位 y | 方向 |','|---|---:|---:|---:|---|---|---|',
 ...result.sites.map(p=>'| '+[p.name,p.x,p.z,p.local,p.height.map(fmt).join(' / '),p.water[0]>0?'—':p.level.map(fmt).join(' / '),p.bearing].join(' | ')+' |'),'',
 '[采样原值与树根、路段检查](joins.json)。water、road 为到岸、到路缘的有符号距离，负数在内。grades 依次为离水超过 0.3 的路段数、压缩地形纵坡 P95 和峰值。',''];
fs.writeFileSync((process.env.RESULT_DIR||'evidence/v36/')+zone+'/JOINS.md',[...lines,'| 世界 z | 最高差 | 水系异点 | 道路异点 | 树型数量 三道 / 分图 | 林缘异格 |','|---|---|---|---|---|---|',...result.bands.map(r=>'| '+[r.z,fmt(r.height),r.water,r.road,r.species.map(s=>s.join('·')).join(' / '),r.edges].join(' | ')+' |'),'','每条剖面横采 235 点，按宽约 4 的带内 x 单位格有无树木比较林缘。'].join('\n'))
