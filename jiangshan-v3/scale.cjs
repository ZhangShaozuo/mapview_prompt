// Stress only the near mesh pager. A translated zone is a new identity with
// identical density. The backing coarse surface is shared, NOT 13 real maps.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});
 try{
 const samples=[];
 for(const count of [1,4,13]){
   const p=await b.newPage({viewport:{width:1920,height:1080},offline:true});
   await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
   await p.goto(require('node:url').pathToFileURL('江山行-三道.html').href);
   const result=await p.evaluate(count=>{
     const zones=Array.from({length:count},(_,i)=>({id:i,offset:i*256}));
     const mem=()=>performance.memory.usedJSHeapSize/1048576;
     const row={count,start:performance.now(),before:mem()},pixel=new Uint8Array(4),steady=[],cross=[];
     const original=prepareDetail;let page=0;
     prepareDetail=(x,z)=>original(x,z,page);
     function measure(target,i){
       const t=performance.now();
       setView([-35.5+.66*sin(i*.2),70.5,2.7,-.54,.38,.36]);
       render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
       target.push(performance.now()-t)
     }
     measure([],0);
     for(let i=0;i<80;i++)measure(steady,i);
     row.resident=detailStats.bytes;
     for(let i=0;i<78;i++){
       page=zones[i%count].id;measure(cross,i)
     }
     const stats=times=>{times.sort((a,b)=>a-b);return [times[times.length>>1],times[floor(times.length*.95)],times.at(-1)]};
     return {...row,steady:stats(steady),cross:stats(cross),after:mem(),tiles:detailCache.size,...detailStats,error:gl.getError()}
   },count);
   assert(result.tiles<=48&&!result.error);samples.push(result);console.log(result);
   await p.close()
 }
 fs.writeFileSync('evidence/three/scale.json',JSON.stringify(samples,null,1))
 }finally{await b.close()}
})()
