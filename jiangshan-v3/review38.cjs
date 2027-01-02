const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert');
const before=process.argv.includes('before'),folder=(process.env.RESULT_DIR||'evidence/v38/')+(before?'before':'after');
fs.mkdirSync(folder,{recursive:true});
const views={
 three:{tong:[103,-27.75,6,-1.3,.57,2.85],jian:[0,30,9,3,.47,1.82],jia:[5.47,18.92,3.6,2.11,.57,1.04],fort:[29.2,.7,3.3,-1.4,.58],qi:[-12,-28,5,-.19,.51],du:[-45.52,55.85,7,-.56,.89,.12],fan:[-37,68,13,-2.5,.75,.22],gate:[32.3,2,1.91,-1.24,.29,.58]},
 north:{ji:[-54.9,-30,3,.3,.4]},south:{dian:[-31.9,72,4,-1.4,.65]},heluo:{luo:[73,-11,12,.31,.72,.55],qin:[-73,-29,4,-1.35,.46],hanpass:[38,-19,3.6,1.27,.55]},
 han:{dry:[74,16,14,.05,.81,.35]},jing:{river:[42,35,97,.04,1.22,1]}}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{for(const k of Object.keys(views)){
  if(process.argv.length>3&&!process.argv.slice(3).includes(k))continue;
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true});
  const errors=[];p.on('pageerror',e=>{console.log(e.stack.slice(0,390));errors.push(e.message)});
  const file=process.env.STUDY39||'江山行-'+require('./'+k+'.cjs').name+'.html',dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'review38-')),url=path.join(dir,'map.html');
  let data=before?require('child_process').execFileSync('git',['-c','safe.directory='+path.dirname(process.cwd()).replaceAll('\\','/'),'show','15df9cb:jiangshan-v3/'+file],{maxBuffer:5000000}):fs.readFileSync(file);
  fs.writeFileSync(url,data);
  try{
   await p.goto(pathToFileURL(url).href,{timeout:120000});assert.deepEqual(errors,[]);
   const log=await p.evaluate(()=>({ms:performance.now(),points:atlas.points?.map(p=>p.name),gates:circuits.map(t=>[t.id,t.ports.filter(Boolean).length]),gl:gl.getError(),passes:typeof keeps38!=='undefined'?keeps38:[],ferries:crossings.filter(t=>t.type==='ferry')}));
   console.log(k,Math.round(log.ms),log.gates.filter(g=>g[1]<2),log.gl);if(!before)assert(!log.gates.some(g=>g[1]<2));
   if(k==='three'){let t=log.ferries.find(f=>f.name==='金牛');if(t)views.three.boat=[(t.p[0]+t.q[0])/2,(t.p[1]+t.q[1])/2,3.2,.45,.8,.12]}
   const shot=async n=>{await p.waitForTimeout(220);await p.screenshot({path:folder+'/'+n+'.jpg',quality:90})};
   for(const [n,v] of Object.entries(views[k])){
    await p.evaluate(v=>{v[5]??=ground(v[0],v[1])+.27;setView(v);invalid=true},v);
    await shot(n)
   }
   if(!before){
    await p.evaluate(()=>{cam[3]=Math.PI/2;invalid=true});await p.waitForTimeout(180);
    log.needle=await p.evaluate(()=>document.getElementById('needle').style.transform);
    assert(log.needle.includes('1.570'));
    await p.click('#compass');await p.waitForTimeout(140);
    log.reset=await p.evaluate(()=>cam[3]);assert(Math.abs(log.reset)<.001);
    if(k==='han'){
     const capture=async name=>{
      await shot(name);
      const state=await p.evaluate(()=>({
       pose:[...cam,cameraY],stage:flood38,camps:camps38.map(([x,z])=>{
        const a=max(0,min(1,flood38*1.55-(23-z)*.031)),h=.456*a*a*(3-2*a);
        const d=rainy(x,z),t=max(0,min(1,(d+.614)/1.037));
        return [x,z,ground(x,z),d,h-.59*t*t*(3-2*t)-ground(x,z)]
       }),err:gl.getError()
      }));
      log.stages??={};log.stages[name]=state;
      assert(!state.err&&state.camps.length===7);
      assert.deepEqual(state.pose,log.stages.camps.pose)
     };
     await p.evaluate(()=>select(1,4));await capture('camps');await p.keyboard.press('Space');await p.waitForTimeout(1250);log.mid=await p.evaluate(()=>flood38);await capture('rise');
     await p.waitForTimeout(3200);await capture('flood');log.high=await p.evaluate(()=>flood38);assert(log.mid>0&&log.mid<1&&log.high===1);
     await p.keyboard.press('Shift+Space');await p.waitForTimeout(1190);await capture('ebb');assert(log.stages.ebb.stage>0&&log.stages.ebb.stage<1);await p.waitForTimeout(3070);await capture('returned');log.low=await p.evaluate(()=>flood38);assert.equal(log.low,0)
    }
   }
   log.errors=errors;assert.deepEqual(errors,[]);log.sha=require('crypto').createHash('sha256').update(data).digest('hex');
   fs.writeFileSync(folder+'/'+k+'.json',JSON.stringify(log,null,1))
  }finally{await p.close();fs.unlinkSync(url);fs.rmdirSync(dir)}
 }}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})