// Ground-level walk through a measured opening. Only the starting pose is
// scripted. Send real key strokes and sample the eye on animation frames.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const key=process.argv[2],book=require('./'+key+'.cjs'),dir='evidence/v36/'+key+'/';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 const out={widths:[],gates:[],errors:[]};
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768},offline:true});
 page.on('pageerror',e=>out.errors.push(String(e)));
 await page.goto(pathToFileURL('江山行-'+book.name+'.html').href);
 const settle=()=>page.waitForFunction('!first&&!movingView&&!anchor&&!invalid&&!document.getElementById("poster")');
 await settle();
 for(const [width,height] of [[1366,768],[1024,768],[1920,1080]]){
  await page.setViewportSize({width,height});
  const data=await page.evaluate(async()=>{
   const rows=[];
   for(let c=0;c<sequences.length;c++)for(let i=0;i<sequences[c].length;i++){
    select(c,i);
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    let collisions=[];
    const boxes=atlas.boxes.map(({s})=>[s.name,s.node.getBoundingClientRect()]);
    for(const [i,[a,v]] of boxes.entries()){
     for(const [b,r] of boxes.slice(i+1))if(a===b||v.left<r.right&&r.left<v.right&&v.top<r.bottom&&r.top<v.bottom)collisions.push([a,b])
    }
    rows.push({c,i,clear:clearance(eye),error:gl.getError(),count:boxes.length,collisions})
   }
   return rows
  });
  out.widths.push({width,height,data})
 }
 await page.setViewportSize({width:1280,height:720});
 for(const [name,x,z,a] of book.gates){
  const d=1.23,pitch=.099;
  const v=[x-(d*Math.cos(pitch)-.49)*Math.sin(a),z-(d*Math.cos(pitch)-.49)*Math.cos(a),d,a,pitch,.342];
  await page.evaluate(v=>setView(v),v);await settle();
  for(const k of ['w','s']){
   await page.keyboard.down(k);
   const rec=await page.evaluate(async({k,x,z,a})=>{
    let minGap=Infinity,frames=0,start=performance.now(),offset,near=Infinity;
    do{
     await new Promise(requestAnimationFrame);
     minGap=Math.min(minGap,clearance(eye));
     offset=(eye[0]-x)*Math.sin(a)+(eye[2]-z)*Math.cos(a);
     near=Math.min(near,Math.abs(offset));frames++
    }while(performance.now()-start<2600&&(k==='w'?-offset:offset)<.455);
    return {minGap,frames,offset,near,eye:eye.slice(),error:gl.getError()}
   },{k,x,z,a});
   await page.keyboard.up(k);await settle();out.gates.push({name,x,z,a,k,...rec})
  }
 }
 fs.writeFileSync(dir+'approach.json',JSON.stringify(out,null,1));
 console.log(out.widths.map(t=>[t.width,t.data.length,t.data.filter(r=>r.collisions.length||r.error||r.clear<=0)]),out.gates.map(t=>[t.name,t.k,t.minGap,t.offset]));
 assert(!out.errors.length);
 assert(out.widths.every(t=>t.data.some(r=>r.count)&&t.data.every(r=>!r.collisions.length&&!r.error&&r.clear>0)));
 assert(out.gates.every(t=>t.minGap>.042&&!t.error&&t.near<.05&&(t.k==='w'?-t.offset:t.offset)>.45))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
