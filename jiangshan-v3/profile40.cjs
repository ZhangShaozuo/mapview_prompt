const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});try{
 const p=await b.newPage({offline:true,viewport:{width:1920,height:1080}}),cdp=await p.context().newCDPSession(p);
 await cdp.send('Profiler.enable');await cdp.send('Profiler.start');
 const file='evidence/v39/three/三道整肃试游.html';
 await p.goto(pathToFileURL(file).href,{timeout:90000});await p.waitForFunction('!first&&!document.getElementById("poster")');
 const {profile:r}=await cdp.send('Profiler.stop');
 const lines=fs.readFileSync(file,'utf8').split('\n');
 console.log((r.endTime-r.startTime)/1000,r.nodes.sort((a,b)=>b.hitCount-a.hitCount).slice(0,18).map(({hitCount,callFrame:{functionName:f,lineNumber:i}})=>[hitCount,f,i,lines[i]?.slice(0,37)]))
 }finally{await b.close()}
})();