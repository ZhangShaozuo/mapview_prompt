// Aggregate only the independently tested maps. Make sure their links stay
// valid after ignoring intermediate JPEGs. Run AFTER repacking all pages.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),path=require('node:path');
const root='evidence/v36/',target=process.argv[2],maps=target?[target]:['three','north','south'],release={};
for(const k of maps){
 const name=require('./'+k+'.cjs').name,dir=root+k+'/',read=f=>JSON.parse(fs.readFileSync(dir+f+'.json','utf8'));
 const checks=read('checks'),off=read('offline'),a=read('albums'),walk=read('walk'),v=read('decode');
 const bytes=fs.readFileSync('江山行-'+name+'.html');
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),checks.sha256,name);
 assert.deepEqual(checks.errors,[]);assert.equal(checks.views.length,12);
 assert.deepEqual(walk.errors,[]);assert.deepEqual(a.errors,[]);
 assert.equal(a.views,Object.keys(read('shots')).length);
 assert(Object.keys(v).length>2);
 assert(off.trip.every(s=>s.clear>0&&!s.error));
 assert(!off.labels.some(l=>/[①-⑳]|[甲乙]$/.test(l)),name);
 if(target){
  const s=read('seam');
  assert.equal(s.height+s.road+s.water+s.hydro+s.fields+s.canopy.missing+s.canopy.extra,0);
  assert(s.points>0&&s.profiles.some(p=>p.old)&&s.profiles.every(p=>p.here));
  assert(walk.navigation.every(n=>!n.conflicts.length&&!n.error&&n.clear>0));
  assert(s.vessels.every(v=>v.depth<0)&&s.walls.every(w=>w.burial>0));
  assert.equal(a.images,2*a.views);
  const p=read('approach');
  assert(!p.errors.length&&p.widths.length===3&&p.gates.length===require('./'+k+'.cjs').gates.length*2);
  assert(p.widths.every(t=>t.data.length===off.trip.length&&t.data.some(r=>r.count)&&t.data.every(r=>!r.collisions.length&&!r.error&&r.clear>0)));
  assert(p.gates.every(t=>t.minGap>.042&&!t.error&&t.near<.05&&(t.k==='w'?-t.offset:t.offset)>.45))
 }else if(k!=='three'){
  const seam=read('seam');
  assert(['road','water','height','hydro'].every(t=>!seam[t].changes));
  assert(!seam.canopy.missing&&!seam.canopy.extra)
 }
 if(k==='south'){
  assert(walk.queries.some(q=>q.q==='五月渡泸'&&q.title==='五月渡泸'));
  assert(walk.navigation.every(n=>n.tags.every(t=>t.name!=='五月渡泸')))
 }
 const result=release[k]={name,sha256:checks.sha256,bytes:bytes.length,poses:off.trip.length,seasons:checks.views.length,searches:Object.keys(checks.search).length,views:a.views,images:a.images,movies:Object.keys(v)};
 for(const t of ['bench','soft']){
  const p=read(t);
  assert.equal(p.software,t==='soft');assert.equal(p.runs.length,7);
  assert(p.runs.every(r=>r.seconds>=29.99&&r.error===0&&r.actual>0));
  const column=field=>p.runs.map(r=>r[field]),rate=column('fps');
  result[t]={openMs:p.openMs,fps:[Math.min(...rate),Math.max(...rate)],worstP95:Math.max(...column('p95')),over100:column('over100').reduce((s,c)=>s+c,0),target:p.runs.filter(r=>r.fps>=60&&r.p95<=33.3&&!r.over100).length}
 }
 for(const f of ['README.md','HISTORY.md'])for(const [,url] of fs.readFileSync(dir+f,'utf8').matchAll(/\]\(([^)]+)\)/g)){
  if(!(target&&url==='release.json')&&!/^https?:/.test(url))assert(fs.existsSync(path.resolve(dir,url)),dir+url)
 }
}
fs.writeFileSync(root+(target?target+'/':'')+'release.json',JSON.stringify(release,null,2)+'\n');console.table(Object.values(release).map(({name,bytes,poses,views,images,bench,soft})=>({name,bytes,poses,views,images,hardware:bench.target,software:soft.target})))
