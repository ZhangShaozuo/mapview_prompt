// Check the evidence set, not the artistic verdict.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto');
const root='evidence/v37/',read=f=>JSON.parse(fs.readFileSync(f)),hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const sheet=fs.readFileSync(root+'exam.html','utf8'),report=[],cards=read(root+'answers.json'),exam=read(root+'exam-check.json'),missing=[];
assert.equal(hash(root+'exam.html'),exam.exam);assert.equal(hash(root+'answers.json'),exam.key);
assert.equal(cards.length,exam.images);assert.equal(new Set(cards.map(i=>i.code)).size,cards.length);
const checkLinks=f=>{
 const file=path.resolve(f);
 for(const [all,url] of fs.readFileSync(file,'utf8').matchAll(/\]\(([^\s)]+)\)/g)){
  if(/^(?:https?:|#)/i.test(url))continue;
  const p=path.resolve(path.dirname(file),decodeURIComponent(url.split('#')[0]));
  if(!fs.existsSync(p))missing.push([f,url])
 }
};
for(const {key:k,sha:current,file,unchanged} of read(root+'packed.json')){
 // Never relabel the original art review or feedback as new captures.
 const optimized=k==='heluo'||k==='north';
 const sha=optimized?read(root+k+'/performance/equal.json').before:current;
 const dir=root+k+'/',get=f=>read(dir+f+'.json'),off=get('offline'),delta=get('delta'),def=get('defense/'+k+'-check'),inv=get('inventory'),cargo=get('cargo/'+k+'-cargo'),bench=get('bench');
 const attached=[off,get('checks'),def,get('review/'+k+'-forms'),get('review/'+k+'-quiet'),get('walk1'),get('walk2'),delta,inv,cargo,bench,get('streets/'+k+'-detail')];
 const more=fs.existsSync(dir+'verify.json')&&fs.existsSync(dir+'soft.json');
 if(more)attached.push(get('verify'),get('soft'));
 assert(unchanged);assert.equal(hash(file),current);
 for(const data of attached)assert.equal(data.sha||data.sha256,sha,k);
 assert.equal(delta.height.count+delta.water.count,0);if(k!=='jing')assert.equal(delta.road.count,0);
 assert.equal(inv.rows.length,read(root+'base/'+k+'/survey.json').rows.length);
 for(const row of inv.rows)for(const field of ['after','before'])assert(fs.existsSync(dir+row[field]));
 assert.equal(def.defenses.flatMap(t=>t.flaws).length,0);assert(cargo.runs.length===2&&cargo.runs.every(t=>!t.fail&&t.samples.length>30));
 let gates=0;
 for(const t of def.defenses){
  assert.equal(t.orbit.length,72);assert.equal(t.seams.length,4);
  for(const g of t.gates){
   gates++;assert.equal(g.sweeps.length,6);assert(g.sweeps.every(s=>s.done&&s.gap>=.043))
  }
 }
 const subset=cards.filter(t=>t.map===k);assert(subset.length>=6);
 for(const c of subset){
  assert.equal(c.sha,sha);assert(get('review/key').some(t=>t.code===c.source&&t.id===c.id));
  assert(sheet.includes(fs.readFileSync(dir+'review/exam/'+c.source+'.jpg').toString('base64')))
 }
 const stats=data=>({fps:Math.min(...data.runs.map(r=>r.fps)),p95:Math.max(...data.runs.map(r=>r.p95)),over100:data.runs.reduce((n,r)=>n+r.over100,0),peak:Math.max(...data.runs.map(r=>r.peak)),openMs:data.openMs});
 const gpu=stats(bench);
 assert.equal(bench.runs.length,8);
 assert(bench.runs.every(t=>t.dims[0]===1920&&t.dims[1]===1080&&t.seconds>=30));
 const line={key:k,sha,inventory:inv.rows.length,circuits:def.defenses.length,gates,cargo:cargo.name,questions:subset.length,gpu,base:stats(read('evidence/v36/'+k+'/bench.json'))};
 if(more){
  assert(get('soft').software);line.soft=stats(get('soft'));line.pairs=get('verify').albums[0][1];line.media=get('verify').media.length
 }
 if(fs.existsSync(dir+'opening.json')){
  const o=get('opening');assert.deepEqual(o.sha,[delta.base,sha]);line.median=o.median
 }
 if(optimized){
  const fast=require('./fast-check37.cjs').check(k,current,sha);
  assert.deepEqual(fast,read(root+'fast/'+k+'/verify.json'));
  line.original={sha,gpu:line.gpu,soft:line.soft,median:line.median};
  Object.assign(line,{sha:current,gpu:fast.gpu,soft:fast.soft,median:fast.paired,comparison:fast.comparison,imagesCompared:fast.frames,controlledIdenticalImages:fast.controlledIdentical,nativeIdenticalImages:fast.nativeIdentical,archivalJPEG:fast.archivalJPEG})
 }
 report.push(line);
 for(const f of ['records.md','README.md','JOINS.md'])if(fs.existsSync(dir+f))checkLinks(dir+f)
}
for(const f of ['README.md','BASE.md','PROTOTYPES.md','fast/README.md'])if(fs.existsSync(root+f))checkLinks(root+f);
if(missing.length)console.log(missing.slice(0,20));
assert.equal(missing.length,0);assert.equal(report.length,6);
if(!process.argv.includes('--draft')){
 assert(report.every(t=>t.soft&&t.media===2&&t.pairs>0));
 fs.writeFileSync(root+'checks.json',JSON.stringify({report,exam,missing,externalReviews:0},null,1))
}
console.log(report.map(r=>[r.key,r.inventory,r.gates,r.questions,r.pairs,r.media]))
