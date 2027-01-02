const assert=require('node:assert/strict'),fs=require('node:fs');
const src=require('./editions.cjs').source('heluo');
const desc=';return {W,S,height,road,water,hydro,chunks,at,sample,ground,roots,roads,wallRecords,passChecks}';
const a=Function(['land','model','stories','plains','passes','detail'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+desc)(),b=Function(src+desc)();
const x0=94,x1=118,z0=-84,z1=84;
const r={offsetX:212,x0,x1,z0,z1,points:0,water:0,road:0,height:0,hydro:0,roots:b.roots,sites:[],grades:{}};
for(let x=x0*a.S;x<=x1*a.S;x++)for(let z=z0*a.S;z<=z1*a.S;z++){
 const p=a.at(x/a.S,z/a.S),q=p-a.S*212;
 r.points++;
 for(const k of ['height','road','water'])if(a[k][p]!==b[k][q])r[k]++;
 for(let i=0;i<4;i++)if(a.hydro[4*p+i]!==b.hydro[4*q+i])r.hydro++
}
function forest({chunks},dx){
 const out=new Set();
 for(let c of chunks.values())for(let i=0;i<c.trees.length;i+=8){
  const t=c.trees,x=t[i]+dx,z=t[i+2];
  if(x>=x0&&x<=x1&&z>=z0&&z<=z1)out.add([x,z,t[i+4]].map(n=>n.toFixed(4)).join('/'))
 }
 return out
}
let u=forest(a,0),v=forest(b,212);
r.trees=[u.size,v.size,[...u].filter(k=>!v.has(k)).length,[...v].filter(k=>!u.has(k)).length];
for(const [name,x,z] of [['河曲',115,-33.5],['潼关',103,-27.75],['河岸陡坡',103,-30.35],['东路',114,-30.28],['蒲坂津',99,-47],['汉水',104,18]]){
 const p=a.at(x,z),q=b.at(x-212,z);
 r.sites.push([name,x,x-212,z,+a.height[p].toFixed(4),+b.height[q].toFixed(4),+b.road[q].toFixed(4),+b.water[q].toFixed(4)])
}
for(const {name,path} of b.roads){
 let slopes=[];
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i],[m,n]=path[i-1],d=Math.hypot(x-m,z-n);
  if(d<.001||Math.min(b.sample(b.water,x,z),b.sample(b.water,m,n))<.3)continue;
  slopes.push(Math.abs(b.ground(x,z)-b.ground(m,n))/d)
 }
 slopes.sort((a,b)=>a-b);
 r.grades[name]=[slopes.length,slopes[Math.floor(slopes.length*.95)],slopes.at(-1)]
}
r.walls=b.wallRecords.map(w=>({sections:w.length,depth:Math.min(...w.flatMap(([x,z,y,h,dx,dz])=>[-1,-.5,0,.5,1].map(s=>b.ground(x+s*dx,z+s*dz)-y)))}));
r.pass=b.passChecks.filter(c=>c.route==='崤函').map(({sign,run})=>({sign,profiles:run.map(([x,z,y])=>({x,z,y,terrain:b.ground(x,z),bank:b.sample(b.water,x,z)}))}));
assert.equal(r.pass.length,2);
r.wings=b.wallRecords.filter(w=>w.every(([x,z])=>Math.abs(x-38)<.5&&Math.abs(z+19)<3));
assert.equal(r.wings.length,2);
for(const wing of r.wings){
 const [x,z]=wing.at(-1);
 assert(Math.abs(Math.hypot(x-wing[0][0],z-wing[0][1])-.694)<.0001)
}
const base=(process.env.RESULT_DIR||'evidence/v36/')+'heluo/';
fs.writeFileSync(base+'joins.json',JSON.stringify(r,null,2));
fs.writeFileSync(base+'JOINS.md',['# 向东衔接三道','','世界 x 为本图 x 加 212。z 不变。完全继承至世界 x 为 118，之后 8 单位过渡到独立地形。比较范围为世界 x 94 至 118、z −84 至 84，共 '+r.points+' 个格点。地表、水系、道路和水文纹理逐格核对。树位按平面坐标四位小数与树型比较。','','| 地点 | 世界 x | 河洛 x | z | 三道高程 | 河洛高程 | 路缘距离 | 岸线距离 |','|---|---:|---:|---:|---:|---:|---:|---:|',...r.sites.map(row=>'| '+row.join(' | ')+' |'),'','负值在路内或水内。压缩坡度依次记录样本数、P95 和峰值。旋转视角与远山延伸不参与拼接。[逐格比较、墙基与坡度](joins.json)'].join('\n')+'\n');
console.log(r.points,r.trees,r.height,r.road,r.water,r.hydro,r.grades['崤函']);
assert.equal(r.height+r.road+r.water+r.hydro+r.trees[2]+r.trees[3],0);
assert(r.walls.every(w=>w.depth>0))
