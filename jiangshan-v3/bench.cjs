// 1080p, offline. Playwright starts a real drag, then rAF advances the pointer
// via the map handler. The zoom run drives the same anchored wheel pipeline.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),{pathToFileURL}=require('node:url');
const zone=process.argv[4]||'three',book=require('./'+zone+'.cjs');
const classic=zone==='three';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:[...(process.env.UNCAPPED?['--disable-frame-rate-limit','--disable-gpu-vsync']:[]),...(process.env.SOFTWARE?['--use-angle=swiftshader']:[]),'--enable-unsafe-swiftshader','--enable-precise-memory-info']});
 try{
 const page=await browser.newPage({viewport:{width:1920,height:1080},offline:true});
 const errors=[],duration=+(process.argv[2]||30);
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!/^(file|data):/.test(r.url()))errors.push(r.url())});
 await page.goto(pathToFileURL(process.env.FILE||'江山行-'+book.name+'.html').href,{timeout:150000});
 await page.waitForFunction('typeof atlas!=="undefined"&&!first&&!document.getElementById("poster")',null,{timeout:90000});
 let data=await page.evaluate(()=>({viewport:[innerWidth,innerHeight],full:[canvas.width,canvas.height],
   device:gpuInfo&&gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL),software,openMs:performance.now(),labels:atlas.enabled}));
 data.uncapped=!!process.env.UNCAPPED;
 data.idleFPS=await page.evaluate(async()=>{
   paused=true;
   const tick=()=>new Promise(requestAnimationFrame),start=await tick();
   let count=0,end=start;
   while(end-start<1100&&count<600){end=await tick();count++}
   paused=false;return 1000*count/(end-start)
 });
 Object.assign(data,{version:browser.version(),cpu:require('os').cpus()[0].model,errors,runs:[]});console.log(data);
 const extra=book.extra||{heluo:book.extra,three:['堰口分流',[[-47,54,5,.42,.54,.4],[-42,59,5,1.53,.48,.6]]],north:['河套城渡',[[-23,-16,6,.5,.49,.5],[-18,-18,5,-.68,.5,.47]]],south:['郡县湖滨',[[-34,71,6,.7,.45,3.78],[-37,68,8,1.52,.58,3.9]]]}[zone];
 const heavy=book.heavy||{heluo:book.heavy,three:['南郑门市',[[34.83,2,2.31,-1.42,.32,.587],[38.1,2,3.7,-1.26,.65,.512]]],north:['鸡鹿塞旧道',[[-55,-28.7,3,.2,.51,1],[-54.7,-32,3,-.31,.46,1]]],south:['味县桥市',[[.24,54.3,3.5,.6,.51,3.96],[2.4,54.8,4,-.3,.48,3.98]]]}[zone];
 const district=process.env.V37?{
 three:['成都桥门内外',[[-34,76.77,3.45,-.64,.412,.455],[-35,74.52,3.81,.714,.47,.522]]],
 north:['五原街巷',[[-21,-17,4,.44,.52,.43],[-21,-16,4,-.628,.48,.49]]],
 south:['滇池仓院',[[-32,72,3.41,.81,.51,3.82],[-32,71.52,4,-.92,.46,3.81]]],
 heluo:['故都坊巷',[[72,-11,4.7,.225,.612,.5],[74,-10.7,4,-.721,.59,.46]]],han:['襄阳近城',[[71,26.185,3.4,2.66,.53,.42],[70,28.11,4,3.69,.51,.44]]],jing:['江陵港街',[[47,37,3.8,.69,.58,.48],[46,35.4,4.7,-.72,.53,.452]]]
 }[zone]:null;
 if(district)data.sha256=require('node:crypto').createHash('sha256').update(fs.readFileSync(process.env.FILE||'江山行-'+book.name+'.html')).digest('hex');
 let ordinal=-1;
 for(let name of [...(classic?['剑阁横拖','栈道俯仰','成都缩放','密田低飞','跨区往返']:Object.keys(book.tests)),extra[0],heavy[0],...district?[district[0]]:[]]){
   ordinal++;if(process.env.TRACK39&&name!==process.env.TRACK39)continue;
   const track=name===district?.[0]?district[1]:name===heavy[0]?heavy[1]:name===extra[0]?extra[1]:classic?null:book.tests[name];
   await page.evaluate(async ({n,track})=>{
    if(track)setView(track[0]);else if(n>=3)setView([-35.5,70.5,n===3?2.7:9,0,.45,.55]);else{
    if(n===0)select(2,1);if(n===1)select(0,2);if(n===2)select(2,12)}
    changeSeason(2);dusk=0;
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
   },{n:ordinal,track});
   if(process.env.PACING40)await page.evaluate(()=>{
    const info=window.pacing40={start:performance.now(),visibility:[{at:performance.now(),state:document.visibilityState}],tasks:[],animation:[],gaps:[]};
    function visibility(){info.visibility.push({at:performance.now(),state:document.visibilityState})}
    document.addEventListener("visibilitychange",visibility);
    const monitors=[];
    for(const [type,key] of [['longtask','tasks'],['long-animation-frame','animation']]){
      if(!PerformanceObserver.supportedEntryTypes.includes(type))continue;
      const monitor=new PerformanceObserver(list=>{for(const t of list.getEntries())info[key].push([t.startTime,t.duration,t.blockingDuration,t.renderStart])});
      monitor.observe({type});monitors.push(monitor)
    }
    window.endPacing40=()=>{
     for(const m of monitors)m.disconnect();
     document.removeEventListener("visibilitychange",visibility);
     delete window.pacing40;
     return {...info,end:performance.now()}
    }
   });
   const route=ordinal;
   const button=route===1?'right':'left';
   if(classic&&route<2){await page.mouse.move(960,540);await page.mouse.down({button})}
   let row=await page.evaluate(async({name,route,duration,track})=>{
     const raf=()=>new Promise(r=>requestAnimationFrame(r)),mem=()=>performance.memory.usedJSHeapSize/1048576;
     let pointerId=[...pointers.keys()][0],times=[],peak=mem(),dims,initial=mem(),actual=0;
     let lo=Infinity,hi=0,firstFrame;
     let start=await raf(),last=start;
     while(last-start<duration*1000){
       let t=(last-start)/1000,u=sin(t*PI/3);
       if(track||route>=3){
         let q=(1-cos(t*PI/(route===4?5:3)))*.5;
         const [a,b]=track||(route===3?[[-41.2,69,2.7,-.42,.36,.42],[-33.5,70.5,2.7,-.42,.36,.42]]:[[-36,70,8,0,.91,4.8],[56,-32,8,0,.91,4.8]]);
         cam=a.slice(0,5).map((v,i)=>mix(v,b[i],q));cameraY=mix(a[5],b[5],q);
       }else if(route<2){
        canvas.onpointermove({pointerId,clientX:960+(route===0?835*u:0),clientY:540+(route===1?-32*u:0)})
       }else{
        let next=8.3*exp(-u*.69);
        canvas.onwheel({clientX:948,clientY:554,deltaY:Math.log(next/goal[2])/.00129,deltaMode:0,preventDefault(){}})
       }
       let ms=await raf();
       if(ms-last>33.3&&window.pacing40)window.pacing40.gaps.push({from:last,to:ms,now:performance.now(),eye:[...eye],focus:[...cam],heap:mem(),residency:{...residency},visibility:document.visibilityState});
       firstFrame??=ms-last;times.push(ms-last);last=ms;peak=max(peak,mem());
       if(movingView){dims=typeof viewWidth==='undefined'?[canvas.width,canvas.height]:[viewWidth,viewHeight];actual++}
       const value=track||route>=3?cam[0]+cam[2]+cam[3]+cam[1]:route===0?cam[0]:route===1?cam[4]*180/PI:cam[2];
       lo=min(lo,value);hi=max(hi,value)
     }
     let ended=performance.now();const samples=times.slice();times.sort((a,b)=>a-b);
     return {name,samples,firstFrame,residency:{...residency},initial,peak,dims,actual,lo,hi,seconds:(last-start)/1000,frames:times.length,
      fps:times.length*1000/(last-start),p95:times[ceil(.95*times.length)-1],over100:times.filter(x=>x>100).length,
      worst:times.at(-1),ended}
   },{name,route,duration,track});
   if(classic&&route<2)await page.mouse.up({button});

   let end=await page.evaluate(async ended=>{
     do{await new Promise(r=>requestAnimationFrame(r))}while(movingView||anchor||invalid);
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
     return {cache:{...detailStats,tiles:detailCache.size},settleMs:performance.now()-ended,restored:[canvas.width,canvas.height],endMiB:performance.memory.usedJSHeapSize/1048576,error:gl.getError()}
   },row.ended);
   if(process.env.PACING40)row.pacing=await page.evaluate(()=>endPacing40());
   Object.assign(row,end);delete row.ended;if(!district)delete row.samples;console.log(row.name,row.fps,row.p95,row.over100,row.peak);data.runs.push(row);
   fs.writeFileSync(process.argv[3]||'local-bench.json',JSON.stringify(data,null,2));
   assert.deepEqual(row.restored,data.full);assert.equal(row.error,0);assert(row.actual>0)
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
