const {plate,run}=require('./plates37.cjs'),fs=require('fs'),root='evidence/v39/speed/';
run(async b=>{
 for(const [name,page] of [['before',root+'prior.html'],['after',root+'fast.html']]){
  process.env.STUDY39=page;
  await plate(b,'three',name,root+name,async(p,shot,log)=>{
   log.test=await p.evaluate(()=>circuits.filter(c=>c.id==='汉城'||c.id==='乐城').map(c=>{
    const stair=log39.stairs.find(t=>t.id===c.id);
    const checks=[];
    for(let lane=-.164;lane<=.165;lane+=.041){
     let gap=1;
     for(let i=-68;i<=68;i++){
      const x=c.x+i*.02,z=c.z+lane;
      for(let dy of [.08,.165,.224,.286])gap=min(gap,clearance([x,floorAt(x,z)+dy,z]))
     }
     checks.push({lane,gap})
    }
    return {id:c.id,x:c.x,z:c.z,stair,checks}
   }));
   for(const {id,x,z,stair,checks} of log.test){
    console.log(id,stair.k,stair.gap,checks.map(c=>c.gap));
    for(const [n,d,a,t,y] of [['plan',4.01,.076,1.307,.38],['south',1.81,.21,.756,.48],['north',1.856,3.323,.742,.463],['lane',.531,-1.47,.075,.43],['east',2.65,1.52,.473,.433]]){
     await shot(id+n,[x,z,d,a,t,y])
    }
    await p.evaluate(()=>{chapter=1;invalid=true});
    await shot(id+'228',[x,z,4.01,.076,1.307,.38]);
    await p.evaluate(()=>{chapter=0;invalid=true});
   }
  })
 }
}).catch(e=>{console.error(e.stack.slice(0,560));process.exitCode=1})