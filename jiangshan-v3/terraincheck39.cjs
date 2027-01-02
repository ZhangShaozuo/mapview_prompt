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
 if(k==='jing'){
  await shot('oil',[53.19,46.24,3.82,2.268,.897,.424]);
  await shot('oil-gate',[52.25,46.24,1.83,-1.382,.422,.421]);
  await shot('jetties',[47,37.12,5.12,.337,.627,.42]);
  await shot('grain',[45.813,35.323,1.86,.424,.66,.53]);
  await shot('relief',[22.6,1,3.55,2.957,.703,.52]);
  await shot('gorge',[-29,5.15,2.837,.239,.642,.446])
 }
 if(k==='han'){
  await shot('upstream',[-16.37,24.1,3.82,2.53,.539,.464]);
  await shot('yard',[-16.37,24.29,1.8,2.948,.813,.51]);
  await shot('landing',[-16.37,23.27,1.925,2.891,.32,.425]);
  await shot('fangling',[-15.236,24.26,2.98,1.092,.682,.51]);
  await shot('fan-bank',[74,21.31,2.31,.58,.255,.461]);
  await shot('wharf',[71,25.89,2.64,2.846,.495,.533])
 }
 if(k==='heluo'){
  await shot('palace',[71.47,-13.11,3.42,.351,.575,.7]);
  await shot('avenue',[73,-9.99,4.2,.085,.283,.51]);
  await shot('southern',[71.58,-9.47,3.09,.63,.582,.55]);
  await shot('east-market',[74.52,-9.32,2.709,.15,.72,.544]);
  await shot('old-road',[-73,-29,3.5,1.86,.29,await p.evaluate(()=>ground(-73,-29)+.19)]);
  log.legacy=await p.evaluate(()=>{
    const lane=roads.find(t=>t.name==='崤函').path.filter(([x])=>x>=-74.2&&x<=-71.8);
    const samples=lane.map(([x,z])=>[x,z,ground(x,z),clearance([x,ground(x,z)+.171,z])]);
    return {samples,keeps:keeps38.map(t=>t.name),nearest:Math.min(...wallRecords.flat().map(r=>Math.hypot(r[0]+73,r[1]+29)))}
  });
  if(log.legacy.keeps.indexOf('汉函谷关')<0||log.legacy.nearest<3||log.legacy.samples.length<5||log.legacy.samples.some(r=>r[3]<.043))throw Error(JSON.stringify(log.legacy));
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