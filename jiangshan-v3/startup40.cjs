// Alternate launch order. A new offline browser process on each launch.
// Wall time starts at navigation and ends only after a presented frame.
const fs=require('fs'),crypto=require('crypto'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
const base='evidence/v39/',k=process.argv[2]||'three',name=require('./'+k+'.cjs').name;
const tests={old:'江山行-'+name+'.html',trial:k==='three'?base+'speed/prior.html':base+k+'/'+name+'整肃试游.html',fast:base+'speed/'+(k==='three'?'fast':k)+'.html'};
(async()=>{
 const runs=[];
 for(const order of [['trial','old','fast'],['fast','trial','old'],['old','fast','trial']])for(const id of order){
  const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});
  try{
   const p=await b.newPage({offline:true,viewport:{width:1920,height:1080}});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(pathToFileURL(tests[id]).href,{timeout:60000});
   await p.waitForFunction('typeof atlas!=="undefined"&&!first&&!document.getElementById("poster")');
   const info=await p.evaluate(()=>({ms:performance.now(),heap:performance.memory.usedJSHeapSize/1048576,renderer:gpuInfo&&gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL),actual:[canvas.width,canvas.height],error:gl.getError()}));
   if(info.error||errors.length||info.actual.join()!=='1920,1080')throw Error(JSON.stringify({info,errors}));
   const sha=crypto.createHash('sha256').update(fs.readFileSync(tests[id])).digest('hex');
   runs.push({id,sha,version:b.version(),...info});console.log(id,info.ms,Math.round(info.heap));
   fs.writeFileSync(base+'speed/'+(process.argv.includes('--garrison')?'garrison':k)+'-startup.json',JSON.stringify(runs,null,1))
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
