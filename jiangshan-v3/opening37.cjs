// Paired cold processes, alternating order. Separate retained memory from GC timing.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const {pathToFileURL}=require('url'),sha=v=>require('crypto').createHash('sha256').update(v).digest('hex');
(async()=>{
 // Include all baseline warnings even when first requested with a subset.
 const selected=new Set(process.argv.slice(2));
 for(const id of ['three','south','north','heluo','han','jing']){
  const file='./evidence/v37/'+id+'/bench.json';
  if(!fs.existsSync(file))continue;
  const a=require('./evidence/v36/'+id+'/bench.json'),b=require(file);
  const peak=t=>Math.max(...t.runs.map(r=>r.peak));
  if(b.openMs>a.openMs*1.2||peak(b)>peak(a)*1.2)selected.add(id)
 }
 for(const k of selected){
  const dir='evidence/v37/'+k+'/',file='江山行-'+require('./'+k+'.cjs').name+'.html';
  const bytes=[execFileSync('git',['-c','safe.directory='+path.resolve('..').replaceAll('\\','/'),'show','47af2e3:jiangshan-v3/'+file],{maxBuffer:1e7}),fs.readFileSync(file)];
  const logs=[[],[]],result={sha:bytes.map(sha),logs};
  for(const j of [0,1,1,0,0,1]){
   const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'cold37-')),src=path.join(tmp,file);fs.writeFileSync(src,bytes[j]);
   const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});
   try{
    const p=await b.newPage({offline:true,viewport:{width:1920,height:1080}});
    await p.goto(pathToFileURL(src).href,{timeout:150000});
    await p.waitForFunction('typeof atlas!=="undefined"&&!first&&!document.getElementById("poster")',null,{timeout:90000});
    const data=await p.evaluate(()=>({ms:performance.now(),heap:performance.memory.usedJSHeapSize/1048576,software,size:[canvas.width,canvas.height],device:gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL)}));
    const session=await p.context().newCDPSession(p);
    await session.send('HeapProfiler.collectGarbage');
    data.postGC=await p.evaluate(()=>performance.memory.usedJSHeapSize/1048576);
    logs[j].push(data)
   }finally{await b.close();fs.unlinkSync(src);fs.rmdirSync(tmp)}
  }
  result.median=logs.map(log=>Object.fromEntries(['ms','heap','postGC'].map(id=>[id,log.map(d=>d[id]).sort((a,b)=>a-b)[1]])));
  console.log(k,result.median);fs.writeFileSync(dir+'opening.json',JSON.stringify(result,null,1))
 }
})().catch(e=>{console.error(e.message);process.exitCode=1})
