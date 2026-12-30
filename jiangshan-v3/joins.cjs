// Compare actual samples from the two independently built rasters, not a
// hand-entered list of expected heights. z offsets are exact grid multiples.
const fs=require('node:fs'),assert=require('node:assert/strict'),zone=process.argv[2];
const parent=Function(['land','model'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+';return {ground,head,water,road,at}')();
const src=require('./editions.cjs').source(zone);
const {roots,height,ground,head,water,road,at,roads,edition,chunks,crossings,sample}=Function(src+';return {roots,height,ground,head,water,road,at,roads,edition,chunks,crossings,sample}')();
const places=zone==='north'?[
 ['街亭西路',4,-49.5,'东至街亭'],['谷道',16,-49.8,'沿梁向东'],['北侧水道',7,-52.58,'向西南'],['山前分水',21,-58,'西北至东南'],['陇西渭源',-46,-52,'向东南'],['河水',101,-64,'南下'],['河水北段',101.75,-83,'南偏西']
]:[
 ['成都南门',-34,77.4,'南行'],['锦里',-35.09,78.84,'城南桥市'],['南道',-32,82,'东南出城'],['锦江',-31,78.13,'东南'],['岷江',-37.9,79,'南下'],['东汊',-18,86,'南偏西'],['平原西缘',-48,79,'东北至西南'],['涪水',3,86,'东南']
];
const result={offset:edition.offset,roots,sites:[],grades:{},crossings:crossings.map(({name,p,q,type})=>({name,p,q,type}))};
for(let [name,x,z,bearing] of places){
 const v=z-edition.offset,k=at(x,v),p=parent.at(x,z);
 const point={name,x,z,local:v,bearing,height:[parent.ground(x,z),ground(x,v)],water:[parent.water[p],water[k]],road:[parent.road[p],road[k]],level:[parent.head(x,z),head(x,v)]};
 result.sites.push(point);
 for(let key of ['height','water','road','level'])assert(Math.abs(point[key][0]-point[key][1])<.00001,JSON.stringify(point))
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
fs.writeFileSync('evidence/v35/'+zone+'/joins.json',JSON.stringify(result,null,2));
const fmt=n=>n.toFixed(3);
const lines=['# '+edition.name+' · 接边样本','',
 '全局 z = 本图 z '+(edition.offset<0?'− ':'+ ')+Math.abs(edition.offset)+'，x、y 沿用三道。按河水、通道与山前地貌分段定位，局部距离压缩程度不同。方向描述控制线趋势。水位只对水面有意义，水下为床面高程。','',
 '| 地点 | x | 三道 z | 分图 z | 地表 y（旧 / 新） | 水位 y | 方向 |','|---|---:|---:|---:|---|---|---|',
 ...result.sites.map(p=>'| '+[p.name,p.x,p.z,p.local,p.height.map(fmt).join(' / '),p.water[0]>0?'—':p.level.map(fmt).join(' / '),p.bearing].join(' | ')+' |'),'',
 '[采样原值与树根、路段检查](joins.json)。water、road 为到岸、到路缘的有符号距离，负数在内。grades 依次为离水超过 0.3 的路段数、压缩地形纵坡 P95 和峰值。',''];
fs.writeFileSync('evidence/v35/'+zone+'/JOINS.md',lines.join('\n'))
