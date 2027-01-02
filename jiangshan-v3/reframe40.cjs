// Keep legacy failures in offline.json. Reshoot both builds at the same
// reachable stations, without modifying the old release or the trial.
const {plate,run}=require('./plates37.cjs'),assert=require('node:assert/strict'),base='evidence/v39/',f=base+'speed/';
const cases={
 hsGate:[4,24.68,1.34,.034,.477,.652],
 jianFoot:[0,30,1.26,3.214,.16,1.84],
 hcGate:[30.12,.7,1.74,1.764,.312,.592]
};
run(async b=>{
 for(const [mode,file,orig] of [['old','江山行-三道.html','baseline/three'],['trial',base+'three/三道整肃试游.html','three']]){
  process.env.STUDY39=file;
  const initial=require('./'+base+orig+'/offline.json');
  await plate(b,'three',mode,f+mode,async (p,shot,log)=>{
   assert.equal(log.sha,initial.sha256);
   log.source={};
   for(const [id,pose] of Object.entries(cases)){
    log.source[id]=initial.shots[id];
    await shot(id,pose);
    console.log(mode,id,log.shots[id].clear)
   }
  })
 }
 for(const mode of ['old','trial']){
  const {shots}=require('./'+f+mode+'/three-'+mode+'.json');
  for(const id in cases){
   assert.deepEqual(shots[id].pose,cases[id]);
   assert(shots[id].clear>=.065,id+' '+mode)
  }
 }
}).catch(e=>{console.error(e.stack.slice(0,460));process.exitCode=1})
