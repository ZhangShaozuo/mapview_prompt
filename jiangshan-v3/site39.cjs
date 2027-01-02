const {run,plate}=require('./plates37.cjs'),{root,file}=require('./town39.cjs'),fs=require('node:fs');
process.env.STUDY39=file;
const folder=root+(process.argv[2]||'pilot');
run(b=>plate(b,'three','after',folder,async(p,shot,log)=>{
 const {shots}=require('./evidence/v39/before/three-before.json');
 const scene=await p.evaluate(()=>{
  const pass=log39.passes;
  for(const g of pass){
   g.transverse=[];
   for(let j=-18;j<=18;j++){
    const u=j*.1,x=g.x+cos(g.a)*u,z=g.z+sin(g.a)*u;
    g.transverse.push([u,ground(x,z)-g.y,sample(road,x,z),sample(water,x,z)])
   }
  }
  return {log39,circuits:circuits.map(({id,x,z,r,b,ports,datum})=>({id,x,z,r,b,ports,datum})),rooms:buildings37.filter(b=>circuits.some(c=>c.id===b[0]))}
 });
 log.scene=scene;
 const {stairs,portals,passes}=scene.log39;
 console.log('stairs',stairs.map(s=>[s.id,s.k,+s.gap.toFixed(3),+s.low.toFixed(3)]));
 console.log('ends',passes.map(s=>[s.name,+s.a.toFixed(3),...s.ends.map(r=>+r[2].toFixed(3))]));
 const test=await p.evaluate(()=>log39.portals.map(t=>{
  const {id,side,a,x,z,datum}=t;let gap=1,bump=-9;
  for(let i=-12;i<=12;i++)for(const d of [-.084,0,.084]){
   const X=x-sin(a)*i*.026+cos(a)*d,Z=z+cos(a)*i*.026+sin(a)*d;
   gap=min(gap,clearance([X,datum+.165,Z]));bump=max(bump,floorAt(X,Z)-datum)
  }
  return {id,side,gap,bump}
 }));
 log.crossing=test;console.log('gap',test.filter(t=>t.gap<.074||t.bump>.04));
 for(const [id,s] of Object.entries(shots))if(/^(南郑|汉城|剑阁|祁山堡|潼关)-/.test(id))await shot(id,s.pose);
 for(const {id,x,z,r,b,datum} of scene.circuits){
  if(!stairs.some(s=>s.id===id))continue;
  const scale=Math.max(r,b);
  const first=portals.find(t=>t.id===id);
  await shot(id+'-open',[first.x,first.z,1.29,-first.a+.18,.265,datum+.272]);
  await shot(id+'-plan',[x,z,3.86*scale,.165,1.314,datum+.22]);
  const st=stairs.find(s=>s.id===id),a=st.a;
  const t=st.s*(st.t+st.run*.5);
  await shot(id+'-steps',[x+st.u+Math.cos(a)*t-Math.sin(a)*st.offset,z+st.v+Math.sin(a)*t+Math.cos(a)*st.offset,1.56,-a-.318,.648,datum+.241])
 }
 for(const [k,v] of Object.entries({ferry:[20.75,1.49,3.51,-.393,.77,.16],boat:[31.43,-1.48,2.16,-1.434,.417,.12],bridge:[4.24,20.89,3.76,-.945,.584,.26],crop:[-34.4,66.6,4.94,-.379,.826,.225]}))await shot(k,v);
 for(const t of passes){
  for(const [id,d,k,h] of [['outside',1.87,0,.273],['inside',1.87,Math.PI,.29],['sky',5.9,0,1.497]]){
   await shot(t.name+'-'+id,[t.x,t.z,d,-t.a+k,h,t.y+.211])
  }
 }
 await p.evaluate(()=>{chapter=1;invalid=true});
 await shot('汉城-228',[29.2,.7,3.86,.165,1.314,.495]);
 await p.evaluate(()=>{chapter=2;invalid=true});
 await shot('剑阁-263',[0,30,1.92,Math.PI+.073,.228,passes.find(t=>t.name==='剑阁').y+.2]);
 console.log('bad lens',Object.entries(log.shots).filter(([k,t])=>t.clear<.04).map(([k])=>k))
})).catch(e=>{console.error(e.stack.slice(0,480));process.exitCode=1})
