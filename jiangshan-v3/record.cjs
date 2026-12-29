// Capture Chrome's composited frames (including the guide). Preserve presentation
// times at 24 fps. The recorder is deliberately separate from bench.cjs.
const fs=require('node:fs'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const {spawn}=require('node:child_process'),{once}=require('node:events');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 const old=!!process.env.FILE,dir='compare/v32/'+(old?'before':'after')+'/';
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720},offline:true});
 await page.goto(pathToFileURL(process.env.FILE||'江山行-三道.html').href);
 await page.waitForFunction('typeof atlas!=="undefined"&&!first&&!document.getElementById("poster")');
 const frames=[],client=await page.context().newCDPSession(page);
 client.on('Page.screencastFrame',f=>{
   client.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});
   frames.push({time:f.metadata.timestamp,jpg:Buffer.from(f.data,'base64')})
 });
 await client.send('Page.startScreencast',{format:'jpeg',quality:88,everyNthFrame:2});
 const log=await page.evaluate(async old=>{
   const tick=()=>new Promise(requestAnimationFrame),trace=[];
   async function segment(label,seconds,drive){
     let t=await tick(),last=t,steps=[];
     while(last-t<seconds*1000){
       drive((last-t)/(seconds*1000));
       const next=await tick();steps.push(next-last);last=next
     }
     trace.push({label,steps,error:gl.getError()})
   }
   for(let [a,b,x,y,label] of [[0,1,487,438,'褒水'],[2,1,856,296,'剑阁'],[2,12,616,359,'成都']]){
     select(a,b);changeSeason(2);
     const d=cam[2];
     await segment(label,3.8,f=>{
       const k=f<.21?-.71*f/.21:f<.36?-.71:f<.58?-.71+.95*(f-.36)/.22:
         f<.65?.24:f<.72?-.09:f<.8?-.3:f<.89?.03:0;
       if(abs(goal[2]-d*exp(k))>.001)canvas.onwheel({clientX:x,clientY:y,deltaY:(k-Math.log(goal[2]/d))/.00129,deltaMode:0,preventDefault(){}})
     })
   }
   select(0,2);changeSeason(2);gesture(83,640,360,'orbit');
   await segment('木栈',3.2,f=>canvas.onpointermove({pointerId:83,clientX:640+66*sin(2*PI*f),clientY:360+42*sin(PI*f)}));
   pointers.clear();
   if(!old){
     for(let [label,v] of [['长安西门',[78.37,-30,1.23,-PI/2,minPitch,.316]],['成都北门',[-34,73.8,1.84,PI,minPitch,.268]]]){
       setView(v);let previous=0;
       await segment(label,3.8,f=>{
         const d=-(label==='长安西门'?1.04:1.84)*(.5-.5*cos(2*PI*f));
         move(0,d-previous);previous=d
       })
     }
     for(let [label,v] of [['堰首',[-45.52,55.85,7.47,-.56,.89,.12]],['灌渠',[-37,68,14.9,-2.53,.756,.3]],['锦里',[-35.09,78.84,1.51,3.36,.328,.345]]]){
       setView(v);await segment(label,2.3,f=>orbit((v[3]+.23*sin(f*PI))-cam[3],0))
     }
   }
   return trace
 },old);
 await client.send('Page.stopScreencast');
 fs.writeFileSync(dir+'trace.json',JSON.stringify(log));
 const encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','pipe:0',
   '-vf','scale=960:540,format=yuv420p','-c:v','libx264','-crf','26','-preset','fast','-movflags','+faststart',dir+'walk.mp4'],{stdio:['pipe','ignore','inherit']});
 const done=once(encoder,'exit');
 let j=0;
 for(let k=0;k/24<=frames.at(-1).time-frames[0].time;k++){
   while(frames[j+1]&&frames[j+1].time-frames[0].time<=k/24)j++;
   if(!encoder.stdin.write(frames[j].jpg))await once(encoder.stdin,'drain')
 }
 encoder.stdin.end();
 if((await done)[0])throw Error('ffmpeg');
 console.log(dir,frames.length,log.map(t=>[t.label,t.steps.length,t.error]))
 }finally{await browser.close()}
})()
