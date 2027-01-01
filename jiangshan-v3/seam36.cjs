// Compare the final rendered terrain inputs, including post-layout edits.
// Both sides are constructed independently, using actual script order.
const fs=require('node:fs'),assert=require('node:assert/strict');
const zone=process.argv[2],dir=(process.env.RESULT_DIR||'evidence/v36/')+zone+'/';fs.mkdirSync(dir,{recursive:true});
const parent=['land','model','stories','plains','passes','detail'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n');
const open=src=>Function(src+';return {height,road,water,hydro,at,ground,wallRecords,sample,S,W,chunks}')();
const a=open(parent),b=open(require('./editions.cjs').source(zone).replace('edition.life();','wallRecords.length=0;edition.life();'));
const north=zone==='north',offset=north?-136:160;
const {S,W}=a;
const out={offset,grid:{x:[-120,120],z:north?[-87,-50]:[73,88],step:1/S},points:0};
for(let k of ['height','water','road','hydro'])out[k]={changes:0,max:0,classification:0};
for(let row=out.grid.z[0]*S;row<=out.grid.z[1]*S;row++){
 const z=row/S;
 const start=a.at(-120,z),end=a.at(120,z);
 for(let i=start;i<=end;i++){
  out.points++;
  const j=i-offset*W*S;
  for(let k of ['height','water','road','hydro']){
   let d=k==='hydro'?Math.max(...[0,1,2,3].map(c=>Math.abs(a[k][4*i+c]-b[k][4*j+c]))):Math.abs(a[k][i]-b[k][j]);
   if(d>1e-5){
    const item=out[k];item.changes++;
    if(k!=='hydro'&&(a[k][i]<0)!==(b[k][j]<0))item.classification++;
    if(d>item.max){item.max=d;item.worst=[-120+(i-start)/S,z]}
   }
  }
 }
}
function trees(m,shift){
 let keys=new Set();
 for(const {trees:t} of m.chunks.values())for(let i=0;i<t.length;i+=8){
  const z=t[i+2]+shift;
  if(z<out.grid.z[0]||z>out.grid.z[1]||Math.abs(t[i])>120)continue;
  keys.add([t[i],z,t[i+4]].map(x=>x.toFixed(4)).join('/'))
 }
 return keys
}
const x=trees(a,0),y=trees(b,offset);
out.canopy={parent:x.size,region:y.size,missing:[...x].filter(k=>!y.has(k)).length,extra:[...y].filter(k=>!x.has(k)).length};
if(north){
 out.walls=b.wallRecords.map(path=>{
  let burial=Infinity,margin=Infinity;
  for(const [u,v,low,top,dx,dz] of path){
   for(let i=-4;i<=4;i++){
    const x=u+i*dx/4,z=v+i*dz/4;
    burial=Math.min(burial,b.ground(x,z)-low);
    margin=Math.min(margin,b.sample(b.road,x,z))
   }
  }
  return {from:path[0].slice(0,2),to:path.at(-1).slice(0,2),sections:path.length,burial,margin}
 });
}
console.log({...out,walls:out.walls?.length});
fs.writeFileSync(dir+'seam.json',JSON.stringify(out,null,2));
assert.equal(out.water.classification+out.road.classification,0);
for(const k of ['height','road','water','hydro'])assert.equal(out[k].changes,0,k);
assert.equal(out.canopy.missing+out.canopy.extra,0);
if(north)for(const section of out.walls){
 assert(section.burial>0,'unsupported wall');
 assert(section.margin>0,'road encroachment')
}
