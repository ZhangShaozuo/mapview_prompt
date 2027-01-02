// Same lenses, same wall distance and fixed daylight, from unmodified offline binaries.
const {plate,run}=require('./plates37.cjs'),fs=require('node:fs');
const views={
 three:[['南郑',35.07,2,-Math.PI/2],['汉城',28.598,.7,-Math.PI/2],['剑阁',0,30,Math.PI],['潼关',103,-27.75,-1.55],['祁山堡',-12,-27.4,0]],
 north:[['鸡鹿塞',-54.9,-30,.12]],south:[['滇池县',-33.037,72,-Math.PI/2]],heluo:[['洛阳',73,-6.49,0],['秦函谷关',-73,-29,1.56],['汉函谷关',38,-19,1.27]],
 han:[['襄阳',71,26.184,Math.PI]],jing:[['江陵',47,37.37,0]]
};
const du={
 up:[-47.7,53.4,4.5,-2.42,.46],split:[-46.2,55.2,7.64,0,1.51],outer:[-46.22,55.9,4.1,-1.54,.54],
 inner:[-45.51,54.5,3.38,1.51,.53],spill:[-44.74,56.91,1.74,-.51,.436],bend:[-44.72,56.9,5.6,-.68,.86],
 inlet:[-43.41,57.45,2.76,-2.448,.43],outlet:[-43.41,57.45,2.76,.758,.43],rock:[-43.91,57.99,4.2,-1.28,.526],
 fan:[-37.8,66.1,23,-2.43,.919],fork:[-41.1,61.55,4.2,.65,.722],field:[-35.12,68.89,2.95,.36,.529]
};
module.exports={views,du};
if(require.main===module)run(async b=>{
 for(const [k,list] of Object.entries(views)){
  if(process.argv.length>2&&!process.argv.slice(2).includes(k))continue;
  const folder='evidence/v39/before';
  await plate(b,k,'before',folder,async(p,shot,log)=>{
   const baseline=require('./evidence/v39/baseline/'+k+'/offline.json');
   if(log.sha!==baseline.sha256)throw Error('not baseline '+k);
   log.gpu=baseline.initial;
   log.defense=await p.evaluate(()=>circuits.map(({id,r,b,datum,rise,ports})=>({id,r,b,datum,rise,ports})));
   log.passes=await p.evaluate(()=>keeps38.map(t=>{
    const entries=roads.flatMap(({name,path})=>path.slice(1,-1).map(([x,z],i)=>[hypot(x-t.x,z-t.z),name,atan2(path[i+2][1]-path[i][1],path[i+2][0]-path[i][0])-PI/2]));
    const [distance,route,a]=entries.sort((a,b)=>a[0]-b[0])[0];
    return {...t,distance,route,normal:a,deviation:Math.acos(abs(cos(a-t.a)))*180/PI}
   }));
   for(const [n,x,z,a] of list){
    const y=await p.evaluate(([x,z])=>ground(x,z),[x,z]);
    for(const [s,d,angle,h] of [['outer',2.18,.234,.32],['inner',2.18,.413,.3],['high',5.56,.907,.278]])
     await shot(n+'-'+s,[x,z,d,a+(s==='inner'?Math.PI:0)+.295,angle,y+h])
   }
   if(k==='three')for(const [id,v] of Object.entries(du))await shot(id,[...v,.142])
  })
 }
}).catch(e=>{console.error(e.stack.slice(0,540));process.exitCode=1})
