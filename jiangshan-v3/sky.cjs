// Isolate the open steppe after the regular suite. Track two clocks and tile churn.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const [name,track]=Object.entries(require('./north.cjs').tests)[0];
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1920,height:1080}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!/^(file|data):/.test(r.url()))errors.push(r.url())});
  await page.goto(pathToFileURL('江山行-北疆.html').href,{timeout:150000});
  await page.waitForFunction('typeof atlas!=="undefined"&&!first&&!document.getElementById("poster")',null,{timeout:90000});
  const data=await page.evaluate(async([a,b])=>{
   const raf=()=>new Promise(requestAnimationFrame);
   const tasks=[],anomalies=[],runs=[];
   const collect=entries=>entries.forEach(e=>tasks.push({start:e.startTime,ms:e.duration}));
   const obs=new PerformanceObserver(list=>collect(list.getEntries()));
   setView(a);changeSeason(2);dusk=0;await raf();await raf();
   gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
   obs.observe({type:'longtask'});
   const before={...detailStats};
   for(let pass=1;pass<=3;pass++){
     const times=[],wall=[];
     let start=await raf(),stamp=start,begin=performance.now(),now=begin,made=detailStats.made,frames=0;
     while(stamp-start<30000){
       let q=(1-cos((stamp-start)*PI/3000))*.5;
       cam=a.slice(0,5).map((v,i)=>mix(v,b[i],q));cameraY=mix(a[5],b[5],q);
       const next=await raf(),wallNext=performance.now(),dt=next-stamp,elapsed=wallNext-now;
       if(dt<=0||dt>33.3||elapsed>33.3)
        anomalies.push({pass,at:now,stamp,dt,elapsed,made:detailStats.made-made,hidden:document.hidden});
       times.push(dt);wall.push(elapsed);stamp=next;now=wallNext;made=detailStats.made;frames++;
     }
     const summary=values=>{
       values.sort((x,y)=>x-y);
       return {min:values[0],p95:values[Math.ceil(.95*frames)-1],worst:values.at(-1),over100:values.filter(x=>x>100).length}
     };
     runs.push({pass,frames,seconds:(stamp-start)/1000,fps:frames*1000/(stamp-start),raf:summary(times),elapsed:summary(wall)});
   }
   collect(obs.takeRecords());obs.disconnect();
   return {device:gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL),software,dims:[canvas.width,canvas.height],
     before,after:{...detailStats},runs,anomalies,tasks,error:gl.getError()}
  },track);
  Object.assign(data,{name,version:browser.version(),errors});
  console.log(data);assert.deepEqual(errors,[]);assert.equal(data.error,0);if(!data.software)assert.deepEqual(data.dims,[1920,1080]);
  fs.writeFileSync('evidence/v35/north/sky.json',JSON.stringify(data,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
