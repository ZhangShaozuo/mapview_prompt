// Keep the original V3.7 evidence and blind IDs bound to their original hashes.
// Accept the new binaries only after exact data, rendering and independent
// runtime regressions are tied to both their own hash and the old reference.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const read=file=>JSON.parse(fs.readFileSync(file+'.json'));
const stats=data=>({
 fps:Math.min(...data.runs.map(t=>t.fps)),p95:Math.max(...data.runs.map(t=>t.p95)),
 over100:data.runs.reduce((a,t)=>a+t.over100,0),peak:Math.max(...data.runs.map(t=>t.peak)),openMs:data.openMs
});
function check(k,sha,ref){
 const root='evidence/v37/'+k+'/',dir='evidence/v37/fast/'+k+'/';
 const get=file=>read(dir+file),old=file=>read(root+file);
 const eq=old('performance/equal'),pairs=old('performance/paired');
 assert.equal(eq.after,sha);assert.equal(eq.before,ref);assert.deepEqual(eq.bad,[]);
 assert.equal(old('performance/before').sha,ref);assert.equal(old('performance/after').sha,sha);
 for(const [key,id] of [['before',ref],['after',sha]]){
  const runs=pairs[key];assert.equal(runs.length,5);
  for(const r of runs){
   assert.deepEqual(r.size,[1920,1080]);assert(!r.software);
   assert.equal(r.sha,id);assert.equal(r.device,pairs.before[0].device);assert.equal(r.version,pairs.before[0].version)
  }
  for(const metric of ['ms','heap','postGC'])assert.equal(pairs.summary[key][metric],runs.map(a=>a[metric]).sort((a,b)=>a-b)[2])
 }
 const files=['checks','offline','frames','bench','soft','walk1','walk2','defense/'+k+'-check','cargo/'+k+'-cargo'];
 for(const f of files){const r=get(f);assert.equal(r.sha||r.sha256,sha,k+' '+f)}
 const frames=get('frames');
 assert.equal(frames.before,ref);// Archive JPEG alerts stay visible, including any below 60 dB.
 const native=get('pixels'),pixels=get('controlled'),crown=get('crown');
 assert(!native.control&&pixels.control===true);
 for(const p of [native,pixels]){
  assert.equal(p.before,ref);assert.equal(p.sha,sha);
  assert.equal(p.device,pairs.before[0].device);assert.equal(p.version,pairs.before[0].version);
  assert.equal(p.same+p.different.length,frames.count);
  assert.deepEqual(Object.values(p.groups).flatMap(t=>Object.keys(t)).sort(),Object.keys(frames.sums).sort());
 }
 assert.deepEqual(native.size,pixels.size);
 for(const group of [crown.native,crown.control])assert.deepEqual(group.map(t=>t.sha),[ref,sha,ref]);
 assert.equal(new Set(crown.control.map(t=>t.texture)).size,1);
 assert.equal(pixels.same,frames.count);assert.deepEqual(pixels.different,[]);
 assert.deepEqual(frames.poses,[]);
 const sets=[['','offline'],['defense/',k+'-check'],['cargo/',k+'-cargo'],['streets/',k+'-detail'],['review/',k+'-forms'],['review/',k+'-quiet']];
 let expected=0;
 for(const [folder,f] of sets)for(const id of Object.keys(old(folder+f).shots)){
  const img=folder+id+'.jpg';
  const diff=frames.diffs.find(d=>d.rel===img);
  assert.equal(hash(fs.readFileSync(root+img)),diff?diff.previous:frames.sums[img],img);
  if(diff)assert.equal(hash(fs.readFileSync(dir+img)),diff.current,img);
  if(!['streets/','review/'].includes(folder))assert.equal(hash(fs.readFileSync(dir+img)),frames.sums[img],img);
  expected++
 }
 assert.equal(frames.count,expected);
 const cargo=get('cargo/'+k+'-cargo'),d=get('defense/'+k+'-check');
 assert.deepEqual(d.defenses,old('defense/'+k+'-check').defenses);
 assert.deepEqual(d.pass,old('defense/'+k+'-check').pass);
 assert.deepEqual(cargo.runs,old('cargo/'+k+'-cargo').runs);
 assert.deepEqual(get('checks').errors,[]);
 const media=[];
 for(let i=1;i<=2;i++){
  const w=get('walk'+i),file=dir+'walk'+i+'.mp4';
  assert(w.duration>=30&&w.duration<=60&&w.navigation.every(a=>a.clear>0&&!a.error&&!a.conflicts.length));
  const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height,duration,nb_frames','-of','json',file])).streams[0];
  assert(Math.abs(+meta.duration-w.duration)<.05);assert.equal(meta.width,1280);assert.equal(meta.height,720);
  media.push(meta)
 }
 const bench=get('bench'),soft=get('soft');
 assert(soft.software&&!bench.software);
 for(const [name,f] of [['bench',bench],['soft',soft]]){
  assert.deepEqual(f.errors,[]);assert.equal(f.runs.length,8);
  assert.equal(f.device,old(name).device);assert.equal(f.version,old(name).version);
  for(const [i,r] of f.runs.entries()){
   const p=old(name).runs[i];
   assert.equal(r.name,p.name);assert.deepEqual(r.dims,p.dims);
   assert(r.seconds>=30&&r.samples.length===r.frames&&!r.error);
   assert.deepEqual(r.restored,f.full)
  }
 }
 const previous=get('previous'),repeat=get('repeat');
 assert.equal(previous.sha256,ref);assert.equal(repeat.sha256,sha);
 for(const r of [previous,repeat]){
  assert(!r.software);assert.equal(r.device,bench.device);assert.equal(r.version,bench.version);
  assert.deepEqual(r.errors,[]);assert.equal(r.runs.length,8);
  for(const [i,t] of r.runs.entries()){
   assert.equal(t.name,bench.runs[i].name);assert.deepEqual(t.dims,[1920,1080]);
   assert(t.seconds>=30&&t.samples.length===t.frames&&!t.error)
  }
 }
 const summary={sha,ref,paired:pairs.summary,frames:expected,controlledIdentical:pixels.same,nativeIdentical:native.same,
  archivalJPEG:{identical:expected-frames.diffs.length,alerts:frames.diffs.filter(r=>r.psnr<60).length},
  media,before:stats(old('bench')),gpu:stats(bench),soft:stats(soft),
  comparison:{before:stats(previous),after:stats(repeat)}};
 return summary
}
module.exports={check};
if(require.main===module)for(const k of ['north','heluo']){
 const file='江山行-'+require('./'+k+'.cjs').name+'.html',ref=read('evidence/v37/'+k+'/offline').sha256;
 const s=check(k,hash(fs.readFileSync(file)),ref);
 fs.writeFileSync('evidence/v37/fast/'+k+'/verify.json',JSON.stringify(s,null,1));
 console.log(k,s.frames,s.gpu,s.soft)
}
