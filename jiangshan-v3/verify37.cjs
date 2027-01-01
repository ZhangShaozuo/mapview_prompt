// Evidence sanity checks. No scoring or simulated reviewer responses.
const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const k=process.argv[2]||'three',folder='evidence/v37/'+k+'/';
const read=f=>JSON.parse(fs.readFileSync(folder+f+'.json','utf8'));
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 const sha=read('offline').sha256;
 const report={sha,media:[],albums:[]};
 try{
 for(const file of ['compare.html','review/exam/index.html']){
  const p=await b.newPage({offline:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(folder+file).href);
  const n=await p.evaluate(async()=>{
   const entries=document.querySelectorAll('option').length;
   if(entries){
    for(let i=0;i<entries;i++){
     await Promise.all(Array.from(document.images,x=>x.decode()));
     document.querySelector('#next').click()
    }
    return entries
   }
   await Promise.all(Array.from(document.images,x=>{x.loading='eager';return x.decode()}));
   return document.querySelectorAll('textarea').length
  });
  assert.deepEqual(errors,[]);assert(n>0);report.albums.push([file,n]);
  if(file.includes('exam')){
   const key=read('review/key');assert.equal(key.length,n);
   assert(key.every(x=>x.sha===sha));
   assert(fs.readdirSync(folder+'review/exam').every(f=>/^([AB]\d+\.jpg|index\.html)$/.test(f)))
  }
  await p.close()
 }
 for(const j of [1,2]){
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height,duration,nb_frames','-of','json',folder+'walk'+j+'.mp4'])).streams[0];
  assert.equal(probe.width,1280);assert.equal(probe.height,720);
  assert(Math.abs(+probe.duration-read('walk'+j).duration)<.05);report.media.push(probe)
 }
 for(const [label,f] of Object.entries({graphics:'bench',software:'soft'})){
  const a=read(f);
  assert.equal(a.sha256,sha);assert.equal(a.runs.length,8);
  assert(a.runs.every(t=>t.seconds>=30&&!t.error));
  report[label]={minFPS:Math.min(...a.runs.map(v=>v.fps)),maxFPS:Math.max(...a.runs.map(v=>v.fps)),peak:Math.max(...a.runs.map(v=>v.peak)),p95:Math.max(...a.runs.map(v=>v.p95)),over100:a.runs.reduce((s,v)=>s+v.over100,0)}
 }
 fs.writeFileSync(folder+'verify.json',JSON.stringify(report,null,1));
 console.log(report)
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,480));process.exitCode=1})
