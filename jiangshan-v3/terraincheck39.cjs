const {plate,run}=require('./plates37.cjs'),k=process.argv[2];
const folder='evidence/v39/'+k+'/map';
run(b=>plate(b,k,'after',folder,async(p,shot,log)=>{
 const pre=require('./evidence/v39/before/'+k+'-before.json');
 for(const [name,row] of Object.entries(pre.shots))await shot(name,row.pose);
 log.passes=await p.evaluate(()=>keeps38.map(t=>{
   let {name,x,z,a,y,ends,step}=t;
   const samples=[];
   for(let j=-12;j<=12;j++){
    const X=x+sin(a)*j*.042,Z=z-cos(a)*j*.042;
    samples.push([X,Z,ground(X,Z)-y,clearance([X,ground(X,Z)+.172,Z])])
   }
   return {name,x,z,a,y,ends,step,samples}
 }));
 for(const t of log.passes){
  const {name,x,z,a,y}=t;
  console.log(name,t.ends?.map(p=>p[2].toFixed(3)),Math.min(...t.samples.map(r=>r[3])));
  for(const [id,d,r,h] of [['front',2.21,0,.287],['back',2.21,Math.PI,.312],['plan',5.55,0,1.463],['side',2.87,1.19,.757],['foot',1.457,.052,.083]]){
   const view=await p.evaluate(v=>{
    while(clearance(eyeAt(v,v[5]))<.11&&v[4]<1.46)v[4]+=.057;
    return v
   },[x,z,d,-a+r,h,y+.207]);
   await shot(name+'-'+id,view)
  }
 }
 if(k==='south'){
  log.sills=await p.evaluate(()=>seats39);
  await shot('west-bank',[-56.144,-8.24,2.33,-1.891,.685,.461]);
  await shot('bank-steps',[-56.01,-8.19,1.52,-1.349,.293,.332]);
  await shot('lake-gallery',[-32.79,72,1.88,-1.02,.513,3.73]);
  await shot('east-yard',[-31.92,72,1.796,-.331,1.06,3.714])
 }
 if(k==='north'){
  await shot('south-post',[-55.36,-26.64,3.12,.358,.537,.571]);
  await shot('post-walk',[-55.36,-26.64,2.24,2.984,.898,.483]);
  await shot('ridge',[-55.1,-28.6,8,.04,.871,.53]);
  await shot('yard',[59.6,-13.2,4.1,.38,.623,.5])
 }
 console.log(Object.entries(log.shots).filter(([k,s])=>s.clear<.054).map(([k])=>k));
})).catch(e=>{console.error(e.stack.slice(0,440));process.exitCode=1})