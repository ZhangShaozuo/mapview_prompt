// Real pointer events on the offline page. Fixed pose resource scaling is a
// visibility-index test, not a simulated frame rate or a second rendered map.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),key=process.argv[2];
const book=require('./'+key+'.cjs'),dir='evidence/v35/'+key+'/';
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
 try{
 const p=await b.newPage({viewport:{width:800,height:450},offline:true});
 await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
 await p.goto(require('node:url').pathToFileURL('江山行-'+book.name+'.html').href,{timeout:180000});
 const result=await p.evaluate(key=>{
   if(key==='three')select(0,1);
   const coord=key==='three'?[37-1.93,2]:key==='north'?[-21,-30]:[-34,71];
   let [x,z]=coord;
   setView(key==='three'?[x+.88,z,1.32,-PI/2,.08,.383]:[x,z-.88,1.32,0,.08,ground(x,z)+.121]);now=.375;render();
   const scales=[];
   for(let repeat of [1,4,13]){
     const items=objects.slice(),blocks=land.slice();
     for(let j=1;j<repeat;j++){
       for(const o of objects)items.push({...o,x:o.x+512*j});
       for(const o of land)blocks.push({...o,x:o.x+512*j})
     }
     const start=performance.now(),a=spatial(items),b=spatial(blocks),built=performance.now();
     let count=0;
     for(let i=0;i<200;i++)count+=a(40).length+b(40).length;
     scales.push({repeat,records:items.length+blocks.length,build:built-start,queries:performance.now()-built,returned:count/200})
   }
   return {coord,scales,stationary:{height:height.byteLength,unbenched:natural.byteLength,trees:treeCount,modelChunks:objects.length,collisionCells:surfaces.size,shadowSize},poses:[]}
 },key);
 const shot=async name=>{
   let pose=await p.evaluate(()=>{now=.375;render();return {eye,cam:[...cam,cameraY],gap:clearance(eye),error:gl.getError()}});
   result.poses.push({name,...pose});assert.equal(pose.error,0)
 };
 const drag=async(button,x,y,u,v)=>{await p.mouse.move(x,y);await p.mouse.down({button});await p.mouse.move(u,v,{steps:9});await p.mouse.up({button})};
 await shot('approach');
 await drag('left',400,60,400,388);await shot('pass');
 await drag('right',735,230,70,302);await shot('back');
 for(let delta of [-310,380,-340,310]){
   await p.mouse.wheel(0,delta);await p.waitForTimeout(90);
   await p.evaluate(()=>{if(goal[2]!==cam[2]){const v=goal[2];scaleTo(v,anchor?.p||zoomPivot(400,225));camera()}});
   await shot('wheel'+delta)
 }
 fs.writeFileSync(dir+'explore.json',JSON.stringify(result,null,1));
 console.log(result.poses.map(a=>[a.name,a.eye,a.gap]));
 assert.equal(new Set(result.scales.map(v=>v.returned)).size,1)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
