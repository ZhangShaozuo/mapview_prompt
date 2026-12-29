const fs=require('node:fs');
const {byName,towns,sites,lines,lakes}=Function(fs.readFileSync('gazetteer.js','utf8')+'\n'+fs.readFileSync('network.js','utf8')+'\nreturn {byName,towns,sites,lines,lakes}')();
{
let clash=[],lone=[],dry=[],bad=[];
for(let {x,z,size:r,links,name} of towns){
 if(!links.size)lone.push(name);
 let h=1e4,who='';
 for(let {points,kind,w,name:n} of lines){
  for(let i=1;i<points.length;i++){
   let [u,v]=points[i-1],[a,b]=points[i],dx=a-u,dz=b-v;
   if(Math.abs(x-u)+Math.abs(z-v)>25)continue;
   if(kind){
    let t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(Math.max(0,Math.abs(x-u-dx*t)-r),Math.max(0,Math.abs(z-v-dz*t)-r*.8))-w*.55;
    if(d<h){h=d;who=n}
   }else for(let [a1,b1,c,d,e,f,g] of [[u-x,a-x,v-z,b-z,r,r*.8,'EW'],[v-z,b-z,u-x,a-x,r*.8,r,'SN']])for(let side of [1,-1]){
    if((a1>side*e)===(b1>side*e))continue;
    let err=Math.abs(c+(d-c)*(side*e-a1)/(b1-a1));
    if(err<f&&(err>.08||!links.has(g[side===1?0:1])))bad.push([name,err.toFixed(2)])
   }
  }
 }
 if(h<.02)clash.push(name+'/'+who+'/'+h.toFixed(2));
}
let lakeRoads=[];
for(let {x,z,name,rx,rz} of lakes){
 for(let l of lines)if(!l.kind&&l.points.some(([u,v])=>Math.hypot((x-u)/rx,(z-v)/rz)<1.16))lakeRoads.push(name);
}
console.log({n:towns.length,s:sites.length,lone,clash,bad,lakeRoads})
if(lone.length+clash.length+bad.length+lakeRoads.length)process.exitCode=1;
}
