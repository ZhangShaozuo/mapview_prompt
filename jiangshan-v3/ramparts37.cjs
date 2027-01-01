// Walk the shipped mesh in both directions through each registered opening.
// Sample foundations and sweep an actual camera along every quarter of the ring.
const {plate,run}=require('./plates37.cjs'),fs=require('node:fs');
function tour(){
 const out=[];
 for(const {id,x,z,r,b,rise,ports,edges} of circuits){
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
     const pos=d=>[g.x+dx*(d-.49)*sign+dz*offset,g.z+dz*(d-.49)*sign-dx*offset,.49,a+(sign<0?PI:0),0,.466];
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
  setView([x,z,d,0,.495,.462]);
  for(let i=1;i<=72;i++){
   const done=travel([x,z,d,PI*i/36,.495],.462);
   if(!done)flaws.push('orbit '+i);
   orbit.push(+clearance(eyeAt(cam,cameraY)).toFixed(4))
  }
  out.push({id,x,z,r,b,rise,flaws,depth,maxStep,samples,seams,gates,orbit,
   units:buildings37.filter(p=>p[0]===id),paths:arcs.map(path=>path.map(p=>p.map(n=>+n.toFixed(5))))})
 }
 return out
}
const [key='three',job='probe',ids='']=process.argv.slice(2),folder='evidence/v37/'+(job==='prototype'?'prototypes/check':key+'/defense');
run(browser=>plate(browser,key,'check',folder,async(p,shot,log)=>{
 const rows=await p.evaluate(tour);
 log.defenses=rows.filter(r=>!ids||ids.split(',').includes(r.id));
 for(const t of log.defenses){
  const {id,x,z,r,b,rise,flaws,gates}=t;
  console.log(id,gates.length,flaws.length,flaws.slice(0,3));
  if(job==='probe')continue;
  await shot(id+'-top',[x,z,b*2.67+1.04,0,1.459,.406]);
  for(let j=0;j<4;j++)await shot(id+'-'+'NESW'[j],[x,z,Math.hypot(r,b)+1.63,Math.PI-j*Math.PI/2,.495,.462]);
  for(const g of gates){
   const a=Math.PI-'NESW'.indexOf(g.side)*Math.PI/2;
   await shot(id+'-'+g.side+'-gate',[g.x,g.z,1.66,a+.344,.184,.275+rise*.78]);
  }
 }
 if(log.defenses.some(t=>t.flaws.length))process.exitCode=1;
})).catch(e=>{console.error(e.stack.slice(0,640));process.exitCode=1})
