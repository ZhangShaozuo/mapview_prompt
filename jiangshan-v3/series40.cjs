// Serial trials. Keep the accepted baseline and the review workbooks intact.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process'),dir='evidence/v39/speed/probe/';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
for(const k of process.argv.slice(2)){
 const name=require('./'+k+'.cjs').name;
 const base=dir+k+'/',file=base+name+'整肃试游.html';
 require('./smooth40.cjs').probe(k);
 const sha=hash(file),zoom=read(base+k+'-zoom.json');
 assert.equal(sha,zoom.sha);assert.equal(zoom.rows.length,10);
 const env={...process.env,V37:'1',PACING40:'1',PROBE40:'probe',RESULT_DIR:dir,STUDY39:file,FILE:file};
 function run(script,...args){
  execFileSync(process.execPath,[script+'.cjs',...args],{env,stdio:'inherit'})
 }
 const full=base+'bench.json',fresh=f=>fs.existsSync(f)&&(read(f).sha256||read(f).sha)===sha;
 if(k==='north'&&fresh(dir+'north-bench.json')&&read(dir+'north-bench.json').runs.length===8&&!fs.existsSync(full))fs.copyFileSync(dir+'north-bench.json',full);
 if(!fresh(full)||read(full).runs.length!==8)run('bench','30',full,k);
 const b=read(full);assert.equal(b.runs.length,8);assert.equal(b.sha256,sha);
 assert.deepEqual(b.errors,[]);assert(!b.software&&b.full.join()==='1920,1080');
 for(const r of b.runs)assert(r.seconds>=30&&!r.error);
 if(!fresh(base+'offline.json'))run('offline',k);
 const old=read('evidence/v39/'+k+'/offline.json'),offline=read(base+'offline.json');
 assert.equal(offline.sha256,sha);
 assert.deepEqual(offline.trip,old.trip);
 assert.deepEqual(offline.search,old.search);
 if(!fresh(base+'input.json'))run('input39',k);
 const input=read(base+'input.json');
 assert.equal(input.sha,sha);assert.deepEqual(input.errors,[]);
 if(![1,2].every(i=>fresh(base+'walk'+i+'.json')&&fs.existsSync(base+'walk'+i+'.mp4')))run('walk36',k);
 const clips=[1,2].map(i=>read(base+'walk'+i+'.json'));
 for(const w of clips){
  assert.equal(w.sha256,sha);assert(w.duration>=30&&w.duration<60)
  assert(w.navigation.every(v=>v.clear>0&&!v.error&&!v.conflicts.length))
 }
 const source=read('evidence/v39/'+k+'/baseline4133ddc.json');
 const data={sha,previous:old.sha256,shots:Object.keys(offline.shots).length,changed:Object.keys(offline.shots).filter(id=>!offline.shots[id].unchanged),
  trip:offline.trip.length,search:input.search.length,clips:clips.map(w=>w.duration),
  open:b.openMs,ratio:b.openMs/source.openMs,peak:Math.max(...b.runs.map(r=>r.peak)),fps:Math.min(...b.runs.map(r=>r.fps)),
  p95:Math.max(...b.runs.map(r=>r.p95)),long:b.runs.reduce((n,r)=>n+r.over100,0),worst:Math.max(...b.runs.map(r=>r.worst))};
 fs.writeFileSync(base+'result.json',JSON.stringify(data,null,1));
 console.log(k,'check',data.long,data.p95,data.changed.length,data.ratio)
}
