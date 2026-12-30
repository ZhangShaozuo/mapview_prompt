// Alternate fresh Chrome processes with and without map draws following the initial view.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const fs=require('node:fs'),assert=require('node:assert/strict');
const track=Object.values(require('./north.cjs').tests)[0];
(async()=>{
 const data=[];
 for(let mode of [true,false,false,true,true,false]){
  const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});
  try{
   const p=await b.newPage({offline:true,viewport:{width:1920,height:1080}});
   await p.goto(pathToFileURL('江山行-北疆.html').href);
   await p.waitForFunction('typeof atlas!=="undefined"&&!first&&!document.getElementById("poster")');
   const row=await p.evaluate(async({track:[a,b],freeze})=>{
    const raf=()=>new Promise(requestAnimationFrame);
    setView(a);changeSeason(2);dusk=0;await raf();await raf();
    gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    const stamps=[],clock=[],gaps=[];
    paused=freeze;
    let start=await raf(),ms=start,now=performance.now();
    while(ms-start<5000){
     const q=(1-cos((ms-start)*PI/3000))*.5;
     cam=a.slice(0,5).map((v,i)=>mix(v,b[i],q));cameraY=mix(a[5],b[5],q);
     const t=await raf(),w=performance.now(),dt=t-ms,delta=w-now;
     stamps.push(dt);clock.push(delta);
     if(dt>33.3||dt<=0||delta>33.3)gaps.push({after:ms-start,dt,delta});
     ms=t;now=w
    }
    return {paused,software,screen:[canvas.width,canvas.height],start,frames:clock.length,
      longestStamp:Math.max(...stamps),longestInterval:Math.max(...clock),gaps,error:gl.getError()}
   },{track,freeze:mode});
   assert(!row.software&&row.error===0&&row.paused===mode);console.log(row);data.push(row)
  }finally{await b.close()}
 }
 fs.writeFileSync('evidence/retest/first-motion.json',JSON.stringify(data,null,2))
})().catch(e=>{console.error(e);process.exitCode=1})
