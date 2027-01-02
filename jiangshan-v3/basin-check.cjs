// Run on the packed HTML as delivered. Read the world inputs before WebGL;
// all sampling, tree contact repair and structure placement has already run.
const fs=require('node:fs'),assert=require('node:assert/strict');
const key=process.argv[2],book=require('./'+key+'.cjs'),dir=(process.env.RESULT_DIR||'evidence/v36/')+key+'/';
const {parent,dx,dz,box}=book.join;
function open(k){
 if(process.env.STUDY39)return require('./packed39.cjs')(k).run('({S,W,at,ground,sample,height,water,road,fields,maps,hydro,chunks,roots,roads,wallRecords,crossings,'+(k===key?'landings,hulls,lots,edition,curve,rivers,bareLand':'')+'})');
 const page=fs.readFileSync('江山行-'+require('./'+k+'.cjs').name+'.html','utf8');
 const code=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const chunks='));
 return Function(code+';return {S,W,at,ground,sample,height,water,road,fields,maps,hydro,chunks,roots,roads,wallRecords,crossings,'+
 (k===key?'landings,hulls,lots,edition,curve,rivers,bareLand':'')+'}')()
}
const a=open(parent),b=open(key);
const [x0,z0,x1,z1]=box;
const r={parent,dx,dz,box,step:1/b.S,points:0,height:0,water:0,road:0,hydro:0,fields:0,canopy:{},roots:b.roots,profiles:[],walls:[],landings:b.landings,vessels:b.hulls,lots:b.lots.length,crossings:b.crossings,grades:{}};
for(let j=(z0+2)*b.S;j<=(z1-2)*b.S;j++)for(let k=(x0+2)*b.S;k<=(x1-2)*b.S;k++){
 const x=k/b.S,z=j/b.S,p=a.at(x+dx,z+dz),q=b.at(x,z);r.points++;
 for(const m of ['height','water','road'])if(a[m][p]!==b[m][q])r[m]++;
 for(const m of ['hydro','fields'])for(let c=0;c<4;c++)if(a[m][4*p+c]!==b[m][4*q+c])r[m]++
}
function woods(src,xOff,zOff){
 const keys=new Set();
 for(let {trees:t} of src.chunks.values())for(let j=0;j<t.length;j+=8){
   const x=t[j]-xOff,z=t[j+2]-zOff;
   if(x<x0+2||x>x1-2||z<z0+2||z>z1-2)continue;
   keys.add([x,z,t[j+4]].map(n=>n.toFixed(4)).join('/'))
 }
 return keys
}
let one=woods(a,dx,dz),two=woods(b,0,0);
r.canopy={parent:one.size,here:two.size,missing:[...one].filter(k=>!two.has(k)).length,extra:[...two].filter(k=>!one.has(k)).length};
for(const w of b.wallRecords){
 const burial=Math.min(...w.flatMap(([x,z,low,,u,v])=>[-1,-.75,-.5,-.25,0,.25,.5,.75,1].map(s=>b.ground(x+u*s,z+v*s)-low)));
 r.walls.push({sections:w.length,burial,from:w[0].slice(0,2),to:w.at(-1).slice(0,2)})
}
for(const {path,name} of b.roads){
 const slopes=[];
 for(let j=1;j<path.length;j++){
  const [x,z]=path[j],[u,v]=path[j-1],d=Math.hypot(u-x,v-z);
  if(d<.001||Math.min(b.sample(b.water,x,z),b.sample(b.water,u,v))<.3)continue;
  slopes.push(Math.abs(b.ground(u,v)-b.ground(x,z))/d)
 }
 slopes.sort((u,v)=>u-v);
 r.grades[name]=[slopes.length,slopes[Math.floor(slopes.length*.95)],slopes.at(-1)]
}
// Compare across the local normal. Bracket an actual shore at each end
// and bisect the wet/dry transition. Width may include a tributary at a mouth.
function section(src,x,z,nx,nz){
 const water=t=>src.sample(src.water,x+nx*t,z+nz*t);
 if(water(0)>=0)return null;
 const banks=[-1,1].map(s=>{
   let lo=0,hi=.125;
   while(hi<12&&water(hi*s)<0){lo=hi;hi+=.125}
   if(hi>=12)return null;
   for(let i=0;i<10;i++){const m=(lo+hi)/2;if(water(m*s)<0)lo=m;else hi=m}
   return +(s*hi).toFixed(4)
 });
 return [...banks,+src.ground(x,z).toFixed(5)]
}
let pi=0;
b.curve(b.rivers[0],.25,(u,v)=>{
 const [x,z]=v;
 if(x< -121||x>121||z< -91||z>91)return;
 let nx=u[1]-z,nz=x-u[0],d=Math.hypot(nx,nz);
 if(!d)return;nx/=d;nz/=d;
 const here=section(b,x,z,nx,nz);
 const old=(x>x0+4&&z>z0+4&&x<x1-4&&z<z1-4)?section(a,x+dx,z+dz,nx,nz):undefined;
 if(old)pi++;
 r.profiles.push({x:+x.toFixed(4),z:+z.toFixed(4),here,old})
});
const dry=r.profiles.filter(p=>!p.here),diff=r.profiles.filter(p=>p.old&&JSON.stringify(p.old)!==JSON.stringify(p.here));
fs.writeFileSync(dir+'seam.json',JSON.stringify(r,null,1));
fs.writeFileSync(dir+'joins.json',JSON.stringify({roots:b.roots,crossings:b.crossings,grades:r.grades,landings:b.landings,canopy:r.canopy},null,2));
console.log('grid',r.points,r.height,r.road,r.water,r.hydro,r.fields,r.canopy,'wet',r.profiles.length,dry.length,'shared',pi,diff.length,'berths',r.landings.map(p=>p.at(-1).toFixed(2)),'hulls',r.vessels.length);
assert.equal(r.height+r.road+r.water+r.hydro+r.fields+r.canopy.missing+r.canopy.extra,0);
assert(pi>0);assert.equal(dry.length+diff.length,0);
assert(r.walls.every(t=>t.burial>0));
assert(r.landings.every(t=>t.at(-1)<0)&&r.vessels.every(t=>t.depth<0));
const n=q=>q.toFixed(3);
fs.writeFileSync(dir+'JOINS.md',['# '+book.name+' · 河谷与沿岸','','相对 '+require('./'+parent+'.cjs').name+' 的偏移为 ('+dx+', '+dz+')。局部 x 范围 '+(x0+2)+' 至 '+(x1-2)+'，z 范围 '+(z0+2)+' 至 '+(z1-2)+'。周围 2 单位以权重渐变。按每单位 '+b.S+' 格逐一比较成品输入。','','核心区 '+r.points+' 个格点的地形、水陆、道路、水文与田畴一致，'+one.size+' 个树位及树种吻合。全线法向抽查 '+r.profiles.length+' 个断面，中心均过水，接边内部另有 '+pi+' 个断面与上游对读。断面数组依次为左右岸有符号距离及床面高程。支流汇入口可能量入邻汊。','','| 路线 | 干路采样 | 坡度 P95 | 最大坡度 |','|---|---:|---:|---:|',...Object.entries(r.grades).map(([k,[count,p,w]])=>'| '+[k,count,n(p),n(w)].join(' | ')+' |'),'','坡度仅用于压缩场景自检。'+r.walls.length+' 条收分墙链横查九点。'+r.landings.length+' 座栈埠末端入水，'+r.vessels.length+' 艘船抽查艏、中、艉的两舷。未模拟载重、流速或通航水深。','','[断面、树位、墙基与船位](seam.json) · [桥渡、道路与栈埠](joins.json)'].join('\n')+'\n');
