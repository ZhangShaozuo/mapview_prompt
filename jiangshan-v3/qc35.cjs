const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir='evidence/v35',sums=JSON.parse(fs.readFileSync(dir+'/checks.json'));
for(const [k,name] of Object.entries({three:'三道',north:'北疆',south:'南中'})){
 const file='江山行-'+name+'.html',bytes=fs.readFileSync(file),r=sums[k];
 assert.equal(r.sha256,crypto.createHash('sha256').update(bytes).digest('hex'));
 const read=s=>JSON.parse(fs.readFileSync(dir+'/'+k+'/'+s+'.json'));
 const before=read('before/log'),after=read('after/log'),raw=read('natural/log'),o=read('offline'),bench=read('bench'),fly=read('flight');
 assert.equal(bench.runs.length,6);assert(bench.runs.every(a=>a.seconds>=30&&a.error===0));
 assert(!r.errors.length&&r.views.length===12&&r.views.every(t=>!t[2]));
 assert(o.trip.every(f=>f.clear>0&&f.error===0));
 for(const a of [before,after,raw]){
  assert.equal(a.errors.length,0);
  for(let [n,v] of Object.entries(a.shots))assert(!v.error&&v.clear>0,k+' '+n)
 }
 const flights=Object.entries(fly);assert.equal(flights.length,2);
 for(const [route,v] of flights){
  assert.equal(v.flight.length,v.frames);
  assert(v.flight.every(p=>p[3]>.04),route);
  assert(v.playback[2]>0&&!v.error)
 }
 console.log(name,r.bytes,r.names,o.trip.length,r.views.length,bench.runs.reduce((s,v)=>s+v.over100,0),flights.map(([k,v])=>[k,Math.min(...v.flight.map(p=>p[3]))]))
}
for(const f of [dir+'/README.md',...['three','north','south'].flatMap(k=>['README','RESULTS'].map(n=>dir+'/'+k+'/'+n+'.md'))]){
 for(let m of fs.readFileSync(f,'utf8').matchAll(/\]\(([^)]+)\)/g)){
  if(!/^https?:|^#/.test(m[1]))assert(fs.existsSync(path.join(path.dirname(f),m[1])),f+' '+m[1])
 }
}
