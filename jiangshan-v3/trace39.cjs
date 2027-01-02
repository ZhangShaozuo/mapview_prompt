const fs=require('fs'),{root:folder}=require('./du39.cjs'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert');
const stage=process.argv[2]||'A',root=folder+(stage==='A'?'':(process.env.STUDY39?'final':stage)+'/');
fs.mkdirSync(root,{recursive:true});
function profile(){
 const rows=[],cuts=[],stages=globalThis.terrain39;
 for(const [id,points] of Object.entries(minSystem39)){
  let rise=0,mindepth=10,worst,high=10,count=0,arc=0;
  curve(points,.038,(a,p)=>{
   const [x,z,w]=p;
   if(z<42||z>94)return;
   const depth=head(x,z)-fine39(x,z);
   rise=max(rise,head(x,z)-head(a[0],a[1]));
   if(depth<mindepth){mindepth=depth;worst=p}
   high=min(high,depth+.044);count++;arc+=hypot(a[0]-x,a[1]-z)
  });
  rows.push({id,count,arc,rise,mindepth,high,worst})
 }
 for(const [type,x,z,angle,r] of [['上游',-48.5,52.42,-.806,1.52],['分水',-46.237,55.1,-.69,2.35],['侧溢堰轴',-44.73,56.97,.693,1.1],['侧溢纵剖',-44.73,56.97,2.262,.95],['山口',-43.41,57.45,-.623,1.37],['干渠',-41.75,59.94,-.422,1.16],['田渠',-36.76,66.32,-.07,.67]]){
  const samples=Array.from({length:161},(_,i)=>{
   const d=r*(i/80-1),u=x+d*cos(angle),v=z+d*sin(angle);
   return [d,fine39(u,v),head(u,v),head(u,v)+.044]
  });
  cuts.push({type,x,z,angle,r,samples})
 }
 const plots=stages.paddies.map(({x,z,inlet:[u,v]})=>{
  let draft=2;
  for(let i=0;i<90;i++){
   const a=mix(x,u,i/89),b=mix(z,v,i/89);
   draft=min(draft,head(a,b)-ground(a,b))
  }
  return draft
 });
 const banks=[];
 for(const [id,path] of Object.entries(minSystem39)){
  for(let j=1;j<path.length;j++){
   const [x,z,w]=path[j],a=path[j-1],dx=x-a[0],dz=z-a[1],l=hypot(dx,dz);
   if(l<1.05||z>96)continue;
   // Cross-section in mid-reach, outside the common junction pools.
   const u=x-dx*.5,v=z-dz*.5,sides=[];
   for(const sign of [-1,1]){
    let margin=-9,edge;
    for(let step=0;step<w*1.74+.43;step+=.012){
     const px=u-sign*step*dz/l,pz=v+sign*step*dx/l,h=fine39(px,pz)-head(px,pz);
     if(h>0&&edge===undefined)edge=step;
     margin=max(margin,h)
    }
    sides.push({sign,margin,edge})
   }
   banks.push({id,j,u,v,sides})
  }
 }
 const barrier= cuts[2].samples.map(p=>p[1]-p[2]);
 const apex=min(...barrier);
 const waterPaths=[['inner','north','eastField','middle','south','drain'],['inner','middle','westField','south','drain'],['inner','spill','outer']];
 for(const seq of waterPaths)for(let j=1;j<seq.length;j++){
  const a=minSystem39[seq[j-1]],b=minSystem39[seq[j]];
  if(!a.some(p=>b.some(q=>p[0]===q[0]&&p[1]===q[1])))throw Error(seq.join('/'))
 }
 return {plots,stages,rows,cuts,banks,system:minSystem39,apex,waterPaths}
}
function diagrams(d){
 const svg=(w,h,c)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" style="background:#f5f0e2">'+c+'</svg>';
 const lines=(pts,color,w=2)=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>';
 let panel='';
 for(const [i,{type,samples,r}] of d.cuts.entries()){
  const m=Math.max(.39,...samples.map(s=>s[1])),sy=y=>180-(y+.34)*154/(m+.34),sx=x=>60+(x/r+1)*450;
  panel+='<g transform="translate(0 '+(i*200)+')"><text x="48" y="22">'+type+'　左缘 / 最低床 / 中轴 / 右缘　'+[samples[0][1],Math.min(...samples.map(p=>p[1])),samples[80][1],samples[160][1]].map(y=>y.toFixed(3)).join(" / ") +'　常水 '+samples[80][2].toFixed(3)+'　高水 '+samples[80][3].toFixed(3)+'　褐线为地表，青线为水面</text>';
  for(const [k,c] of [[1,'#72543b'],[2,'#116170'],[3,'#55accd']])panel+=lines(samples.map(p=>[sx(p[0]),sy(p[k])]),c,k===1?3:1.55);
  panel+='</g>'
 }
 fs.writeFileSync(root+'sections.svg',svg(1024,1400,panel));
 let plan='';
 const at=([x,z])=>[(x+51)*39,(z-50)*39];
 for(const [id,path] of Object.entries(d.system)){
  const wide=id==='outer'?27:id==='inner'?19:id==='spill'?11:id.endsWith('Field')?4:9;
  plan+=lines(path.map(at),id==='spill'?'#b78249':'#528c96',wide);
  for(let j=1;j<path.length;j++){
   const [x,y]=at(path[j]),[u,v]=at(path[j-1]);
   const a=Math.atan2(y-v,x-u)*180/Math.PI;
   plan+='<path transform="translate('+(x+u)/2+' '+(y+v)/2+') rotate('+a+')" d="M-6,-5 L6,0 L-6,5 Z" fill="#153d42"/>'
  }
 }
 fs.writeFileSync(root+'topology.svg',svg(1014,1236,plan))
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}});
 const file=process.env.STUDY39||folder+require('./du39.cjs').names[stage]+'.html',errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,288))});
 await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
 await p.goto(pathToFileURL(file).href,{timeout:150000});
 if(errors.length)throw Error(errors[0]);
 if(stage==='D')await p.evaluate(()=>atlas.show(false));
 const d=await p.evaluate(profile);
 d.sha=require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
 d.shots={};d.size=[1280,720];d.time=.375;
 console.table(d.rows.map(({id,mindepth,rise,worst})=>[id,mindepth.toFixed(4),rise.toFixed(4),worst.slice(0,2).map(x=>x.toFixed(2)).join(',')]));
 const shots={...require('./baseline39.cjs').du,plan:[-44.9,56,12.13,0,1.546],flood:[-44.74,56.91,1.74,-.51,.436],tail:[-36.8,66.35,8,.03,1.47]};
 if(stage!=='A'){
  d.works=await p.evaluate(()=>works39);
  console.log(d.plots,d.works.tip,d.works.stone,d.works.basket.length);
  for(const [name,x,z,r] of [['point',-46.63,54.61,1.23],['foot',-44.73,56.97,1.28],['slot',-43.41,57.45,2.22]])
   for(let k=0;k<4;k++)shots[name+k]=[x,z,r,k*1.570796+.612,name==='slot'?(k===1?1.314:.932):.648];
 }
 if(stage==='C'||stage==='D')Object.assign(shots,{
   lattice:[-46.58,54.65,.772,2.798,.39],shallows:[-44.73,56.97,.992,-.684,.414],
   high:[-44.73,56.97,.992,-.684,.414],intake:[-43.41,57.45,1.4,-2.435,.277],
   west:[-37.36,66.33,2.76,-.76,1.137],east:[-34.2,66.24,2.65,1.89,.856],channel:[-36.76,66.32,1.58,.92,.467]
 });
 for(const [id,v] of Object.entries(shots)){ 
  const {jpg,...meta}=await p.evaluate(([v,k])=>{
   changeSeason(k);dusk=0;setView([...v,.142]);now=.375;render();
   return {pose:[...cam,cameraY],season,error:gl.getError(),clear:clearance(eye),jpg:canvas.toDataURL('image/jpeg',.92).split(',')[1]}
  },[v,id==='flood'||id==='high'?1:2]);
  assert(!meta.error);fs.writeFileSync(root+id+'.jpg',Buffer.from(jpg,'base64'));d.shots[id]=meta
 }
 fs.writeFileSync(root+'measure.json',JSON.stringify(d,null,1));diagrams(d);
 console.log(d.banks.filter(b=>b.sides.some(s=>s.margin<.044)).map(b=>[b.id,b.j]),d.apex,d.stages,Object.keys(d.shots).filter(s=>d.shots[s].clear<.05))
 for(const r of d.rows){
   assert(r.high>.02&&r.rise<.0001&&r.count>24,r.id);
   if(r.id!=='spill')assert(r.mindepth>.055,r.id)
 }
 assert(d.plots.every(v=>v>.015));
 assert(d.apex>.008&&d.apex<.04,'spill level');
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,480));process.exitCode=1})
