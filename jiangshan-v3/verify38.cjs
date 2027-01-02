// Verify the shipped versions, not obsolete data from the art review.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root='evidence/v38/',data=path=>JSON.parse(fs.readFileSync(root+path+'.json')),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const wanted={three:['葭萌关','定军山','兴势山','雒县','西汉水','白龙江','嘉陵江'],north:['五原郡'],south:['雅砻江'],heluo:['砥柱山','伊阙'],han:['水淹七军','新野','淯水','堵水'],jing:['长江','猇亭','夷道','夷水']};
const summary=[];
for(const k of Object.keys(wanted)){
 const file='江山行-'+require('./'+k+'.cjs').name+'.html',id=sha(file);
 const before=data('before/'+k),after=data('after/'+k),check=data(k+'/checks'),offline=data(k+'/offline'),def=data(k+'/defense/'+k+'-check');
 for(const test of [after,check,offline,def]){
  assert.equal(test.sha||test.sha256,id,k+' '+Object.keys(test).slice(0,3));
  if(test.errors)assert.deepEqual(test.errors,[])
 }
 assert.equal(after.gl,0);assert(Math.abs(after.reset)<.001);
 assert(after.needle.includes('1.570'));
 for(const n of wanted[k])assert(after.points.includes(n),n);
 assert(!after.points.some(n=>['来援渡口','大江','大江东段','引水口','溢流口'].includes(n)));
 assert.deepEqual(offline.labels,after.points);
 assert(offline.trip.every(t=>t.clear>0&&!t.error));assert(check.views.every(v=>!v[2]));
 let gates=0;
 assert.equal(after.gates.length,def.defenses.length);
 for(const d of def.defenses){
  assert.deepEqual(d.flaws,[],d.id);
  assert(d.gates.length>=2);assert.equal(d.orbit.length,72);
  for(const g of d.gates){
   assert(g.sweeps.length===6&&g.sweeps.every(s=>s.done&&s.gap>=.043));gates++
  }
 }
 if(k==='han')assert(after.low===0&&after.mid>0&&after.mid<1&&after.high===1);
 const play=fs.existsSync(root+k+'/play.json')?data(k+'/play'):null;
 if(play){
  assert.equal(play.sha,id);assert.deepEqual(play.errors,[]);
  assert(play.passes.every(t=>t.transects.every(v=>v>.074)&&!t.wet&&t.reach===.91));
  if(play.clip)assert.equal(play.clip,sha(root+k+'/replay.mp4'))
 }
 assert(!after.passes.length||play&&play.passes.length===after.passes.length);
 const seam=k==='three'?null:data(k+(k==='heluo'?'/joins':'/seam'));
 if(seam){
  for(const m of ['height','water','road','hydro'])assert.equal(seam[m].changes??seam[m],0);
  if(seam.canopy)assert.equal(seam.canopy.missing+seam.canopy.extra,0);
  if(k==='north')assert(seam.walls.every(t=>t.margin>0&&t.burial>0))
 }
 summary.push({k,file,sha:id,bytes:fs.statSync(file).size,circuits:after.gates.length,gates,passes:after.passes.length,searches:Object.keys(check.search).length,shots:offline.trip.length,shared:seam?.points||0,added:after.points.filter(n=>!before.points.includes(n)),removed:before.points.filter(n=>!after.points.includes(n))})
}
const totals=Object.fromEntries(['circuits','gates','passes','searches','shots','shared'].map(m=>[m,summary.reduce((n,d)=>n+d[m],0)]));
console.log(totals);
fs.writeFileSync(root+'verified.json',JSON.stringify({summary,totals},null,2)+'\n')
