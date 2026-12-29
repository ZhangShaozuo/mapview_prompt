// Run in the V4 directory. Timings are requestAnimationFrame intervals, not GPU timestamps.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const secs=+(process.argv[2]||30),rounds=+(process.argv[3]||3);
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
 try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}});
 let errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 page.on('request',r=>assert(r.url().startsWith('file:')||r.url().startsWith('data:')));
 const results={secs,rounds,errors,version:browser.version(),cpu:require('os').cpus()[0].model,pan:[],runs:[]};
 await page.goto(pathToFileURL(process.env.FILE||'江山行-天下.html').href,{timeout:120000});
 await page.waitForFunction('typeof ready!=="undefined"&&ready',null,{timeout:60000});
 let baseline=await page.evaluate(()=>{
  const read=()=>[cam.x,cam.z,cam.span,cam.tilt,cam.yaw];
  const namesSeen=boxes.map(b=>b[4].name);
  const before=read();toggle();labels();toggle();labels();
  if(JSON.stringify(read())!==JSON.stringify(before))throw Error('label movement');
  return {...stats,viewport:[innerWidth,innerHeight],pixels:[map.width,map.height],namesSeen,jsMB:performance.memory.usedJSHeapSize/1048576,
   webGL:gl.getParameter(gl.VERSION),heaps:performance.memory.jsHeapSizeLimit/1048576}
 });
 results.baseline=baseline;console.log(baseline);
 for(let n of ['洛阳','成都','建业'])assert(baseline.namesSeen.includes(n));
 await page.mouse.move(950,550);await page.mouse.down();await page.mouse.move(908,550,{steps:4});await page.mouse.up();
 results.firstDrag=await page.evaluate(()=>({moved:cam.x!==57,ms:performance.now()}));assert(results.firstDrag.moved);
 results.pan=await page.evaluate(()=>{
   let report=[];
   for(let [name,r,a,b] of [['剑阁',20,3,.56],['秦岭',335,.31,.86],['江陵',56,0,.92],['石门',7,-.7,.66]]){
    for(let speed of [1,10]){
     goTo(byName.get(name),r);cam.yaw=a;cam.tilt=b;
     let first={...cam},grabbed=plane(270,290),height0=focus()+(r*4+12)*sin(b),err=0;
     for(let u=0;u<=480;u+=speed){
      let t=(240-abs(u-240))*6;
      grab(grabbed,270+t,290+t*.25);
      let [x,y]=project(...grabbed);
      err=max(err,abs(x-270-t),abs(y-290-t*.25))
     }
     report.push({name,step:speed*6,height0,tilt:b*180/PI,span:r,
      delta:[focus()+(cam.span*4+12)*sin(cam.tilt)-height0,cam.tilt-b,cam.span-r],
      returnError:hypot(first.x-cam.x,first.z-cam.z),errorPx:err});
    }
   }
   home();return report
 });
 assert(results.pan.every(p=>p.errorPx<1e-6&&p.returnError<1e-6&&p.delta.every(n=>n===0)));
 for(let run=1;run<=rounds;run++)for(let route=+(process.argv[5]||0);route<5;route++){
   let value=await page.evaluate(async({secs,route})=>{
     let at=n=>byName.get(n),begin=performance.now(),intervals=[],last=0,framesBefore=frame,maxMem=0;
     if(!names)toggle();if(route===1)toggle();motion=0;
     if(route===2){goTo(at('成都'),38);cam.tilt=.52}
     else if(route===3)goTo(at('江陵'),75);else home();
     let base={...cam};
     const raf=()=>new Promise(res=>requestAnimationFrame(res));
     await raf();await raf();
     gl.readPixels(10,10,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));await raf();
     const warm=performance.now()-begin;
     let start=await raf(),ms=start;last=start;
     const coord=n=>{let s=at(n);return [s.x,s.z]};
     let path=route===2?['成都','雒','绵竹','涪','梓潼','剑阁'].map(coord):
           ['江陵','113.12,29.47','赤壁','夏口','武昌','柴桑','皖口','牛渚','建业'].map(n=>n.includes(',')?geo(...n.split(',')):coord(n));
     while(ms-start<secs*1000){
       let t=(ms-start)/(secs*1000);
       if(route<2){
         grab([base.x,base.z],960+sin(t*2*PI)*615,540+sin(t*4*PI)*47,focus())
       }else if(route===2||route===3){
         let u=t*(path.length-1),i=floor(u),a=path[i],b=path[i+1];
         cam.x=mix(a[0],b[0],u-i);cam.z=mix(a[1],b[1],u-i);
       }else{
         let target=t<.5?at('襄平'):at('龙编'),u=sin(t*2*PI)**2;
         cam.span=zoomGoal=base.span*pow(12/base.span,u);
         cam.x=mix(base.x,target.x,u);cam.z=mix(base.z,target.z,u)
       }
       invalidate();motion=ms;
       ms=await raf();intervals.push(ms-last);last=ms;
       maxMem=max(maxMem,performance.memory.usedJSHeapSize/1048576)
     }
     let px=[map.width,map.height];
     await new Promise(r=>setTimeout(r,420));let settled=await raf();await raf();
     gl.readPixels(10,10,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));let settleMS=performance.now()-ms;let check=gl.getError();
     let n=intervals.length;intervals.sort((a,b)=>a-b);
     return {route,warm,px,seconds:(ms-start)/1000,frames:n,draws:frame-framesBefore,p50:intervals[floor(n*.5)],p95:intervals[ceil(n*.95)-1],
      stalls:intervals.filter(t=>t>100).length,slowest:intervals[n-1],peakJS:maxMem,endJS:performance.memory.usedJSHeapSize/1048576,kept:memory.size,settleMS,check}
   },{route,secs});
   console.log(run,route,value.frames,value.p95,value.stalls,value.slowest,value.endJS);
   results.runs.push({run,...value});assert.equal(value.check,0);
   fs.writeFileSync(process.argv[4]||'timings.json',JSON.stringify(results,null,2))
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
