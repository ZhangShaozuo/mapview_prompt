// Walk the shipped mesh in both directions through each registered opening.
// Sample foundations and sweep an actual camera along every quarter of the ring.
const {plate,run}=require('./plates37.cjs'),fs=require('node:fs');
function tour(){
 const out=[];
 for(const {id,x,z,r,b,rise,ports,edges,datum=.275,phase} of circuits){
  if(ports.filter(Boolean).length<2)throw Error(id+' fewer than two gates');
  if(phase==="settled")select(2,6);
  const flaws=[],seams=[],gates=[],orbit=[];
  let depth=Infinity,maxStep=0,samples=0;
  const arcs=edges.map(j=>wallRecords[j]);
  for(let j=0;j<4;j++){
   const path=arcs[j],a=arcs[(j+3)%4].at(-1),c=path[0],g=ports[j];
   const span=hypot(a[0]-c[0],a[1]-c[1]);
   const residual=g?max(...[a,c].map(p=>abs(hypot(p[0]-g.x,p[1]-g.z)-g.half))):span;
   if(residual>1e-5||abs(span-2*(g?.half||0))>1e-5)flaws.push('seam '+j);
   seams.push({span,residual});
   for(let k=0;k<path.length;k++){
    const [u,v,low,top,dx,dz]=path[k];
    if(k)maxStep=max(maxStep,abs(path[k-1][3]-top));
    for(let t=-4;t<=4;t++){
     const h=ground(u+dx*t/4,v+dz*t/4);
     depth=min(depth,h-low);samples++
    }
   }
   if(g){
    const a=PI-j*PI/2,dx=sin(a),dz=cos(a);
    const sweeps=[];
    for(const sign of [1,-1])for(const offset of [-.09,0,.09]){
     const pos=d=>[g.x+dx*(d-.49)*sign+dz*offset,g.z+dz*(d-.49)*sign-dx*offset,.49,a+(sign<0?PI:0),0,(g.y??datum)+.191];
     setView(pos(.425));let gap=1,done=true;
     for(let k=0;k<=34;k++){
      const v=pos(.425-k*.025);
      if(!travel(v.slice(0,5),v[5])){done=false;break}
      gap=min(gap,clearance(eyeAt(cam,cameraY)))
     }
     if(!done||gap<.043)flaws.push(g.side+' '+sign+' '+offset+' '+gap);
     sweeps.push({sign,offset,gap,done})
    }
    gates.push({...g,sweeps})
   }
  }
  if(depth<=0||maxStep>.033)flaws.push('bearing');
  const d=hypot(r,b)+1.63;
  let pitch=.495;
  const attempts=[];
  for(;pitch<1.51;pitch+=.087){
   orbit.length=0;setView([x,z,d,0,pitch,datum+.187]);
   let step=1;
   for(;step<=72;step++){
    if(!travel([x,z,d,PI*step/36,pitch],datum+.187))break;
    orbit.push(+clearance(eyeAt(cam,cameraY)).toFixed(4))
   }
   attempts.push([pitch,step-1,clearance(eyeAt(cam,cameraY))]);
   if(step===73&&min(...orbit)>.043)break
  }
  if(pitch>=1.51)flaws.push('orbit');
  const units=buildings37.filter(p=>p[0]===id);
  for(const [i,a] of units.entries()){
   if(abs(a[1]-x)+a[3]>r-.117||abs(a[2]-z)+a[4]>b-.117)flaws.push('wall footprint '+i);
   for(const c of units.slice(i+1))if(abs(a[1]-c[1])<a[3]+c[3]&&abs(a[2]-c[2])<a[4]+c[4])flaws.push('house overlap '+i)
  }
  out.push({id,x,z,r,b,rise,datum,phase,flaws,depth,maxStep,samples,seams,gates,orbit,pitch,attempts,
   units,paths:arcs.map(path=>path.map(p=>p.map(n=>+n.toFixed(5))))})
 }
 return out
}
const [key='three',job='probe',ids='']=process.argv.slice(2),folder=(process.env.RESULT_DIR||'evidence/v37/')+(job==='prototype'?'prototypes/check':key+'/defense');
run(browser=>plate(browser,key,'check',folder,async(p,shot,log)=>{
 const rows=await p.evaluate(tour);
 if(key==='heluo'){
  log.pass=await p.evaluate(()=>{
   const tracks=[]; 
   for(const sign of [-1,1])for(const hand of [-1,0,1]){
    const points=[];
    for(let i=0;i<=64;i++){
     const x=38+sign*(.8-i*.025),z=-19+hand*.071,y=ground(x,z)+.176;
     const pose=[x-sign*.23,z,.23,sign*PI/2,0];
     if(!i)setView([...pose,y]);
     const done=travel(pose,y),eye=eyeAt(cam,cameraY);
     points.push([x,z,done,clearance(eye),hypot(eye[0]-x,eye[2]-z)])
    }
    tracks.push({sign,hand,points})
   }
   return tracks
  });
  for(const r of log.pass)if(r.points.some(([, ,ok,d,e])=>!ok||d<.043||e>.005))throw Error('汉函谷关 '+r.sign+' '+r.hand+' blocked')
 }
 if(key==='north'){
  // Walk the opening on the travelled surface. This mountain pass has two
  // open returns, not a town circuit. Keep its checks separate.
  log.pass=await p.evaluate(()=>{
   const x=-54.9,z=-30;
   const g=keeps38.find(t=>t.name==='鸡鹿塞');
   const axis=roads.find(t=>t.name==='旧塞').path;
   const at=axis.findIndex(p=>hypot(p[0]-g.x,p[1]-g.z)<.001);
   const along=(d,h)=>{
    const s=d>0?-1:1;
    let left=abs(d),j=at;
    while(true){
     const [a,b]=axis[j],[c,e]=axis[j+s],len=hypot(c-a,e-b);
     if(left<=len)return [mix(a,c,left/len)+h*cos(g.a),mix(b,e,left/len)+h*sin(g.a)];
     left-=len;j+=s
    }
   };
   const tracks=[];
   for(const mode of at>=0?['legacy','route']:['legacy'])for(const sign of [-1,1])for(const hand of [-1,0,1]){
    const points=[];
    for(let i=0;i<=64;i++){
     const [u,v]=mode==='legacy'?[x+hand*.071,z+sign*(.8-i*.025)]:along(sign*(.8-i*.025),hand*.071);
     const y=ground(u,v)+.176,pose=[u,v-sign*.23,.23,sign>0?0:PI,0];
     if(i===0)setView([...pose,y]);
     const done=travel(pose,y),eye=eyeAt(cam,cameraY);
     points.push([u,v,done,clearance(eye),hypot(eye[0]-u,eye[2]-v)])
    }
    tracks.push({sign,hand,points,mode,measured:at>=0})
   }
   return tracks
  });
  log.legacy=log.pass.filter(t=>t.mode==='legacy');
  log.pass=log.pass.filter(t=>t.mode==='route'||!t.measured);
  // The release check must still fail if the previous camera route sticks.
  if(log.legacy.some(t=>t.points.some(([, ,ok,d,e])=>!ok||d<.043||e>.005))){console.error('鸡鹿塞旧直线复测未通过');process.exitCode=1}
  for(const r of log.pass)if(r.points.some(([, ,ok,d,e])=>!ok||d<.043||e>.005))throw Error('鸡鹿塞 '+r.sign+' '+r.hand+' blocked')
 }
 log.defenses=rows.filter(r=>!ids||ids.split(',').includes(r.id));
 for(const t of log.defenses){
  const {id,x,z,r,b,rise,flaws,gates,datum}=t;
  console.log(id,gates.length,flaws.length,flaws.slice(0,3));
  if(job==='probe')continue;
  if(process.env.STUDY39&&key==='three')await p.evaluate(()=>{chapter=0;hideFort=false;invalid=true});
  await shot(id+'-top',[x,z,b*2.67+1.04,0,1.459,datum+.131]);
  for(let j=0;j<4;j++)await shot(id+'-'+'NESW'[j],[x,z,Math.hypot(r,b)+1.63,Math.PI-j*Math.PI/2,t.pitch,datum+.187]);
  for(const g of gates){
   const a=Math.PI-'NESW'.indexOf(g.side)*Math.PI/2;
   const tag=id+'-'+g.side+'-gate',v=[g.x,g.z,1.774,a+.275,.242,(g.y??datum)+.013+rise*.91];
   const changes=await p.evaluate(v=>{
    const attempts=[];
    for(const angle of [0,-.21,.124,-.439])for(const pitch of [0,.122,.246,.42,.598]){
     const next=[...v];next[3]+=angle;next[4]+=pitch;
     const gap=clearance(eyeAt(next,next[5]));attempts.push([next,gap]);
     if(gap>.085)return attempts
    }
    return attempts
   },v);
   g.camera=changes;
   await shot(tag,changes.at(-1)[0]);
  }
 }
 if(log.defenses.some(t=>t.flaws.length))process.exitCode=1;
})).catch(e=>{console.error(e.stack.slice(0,640));process.exitCode=1})
