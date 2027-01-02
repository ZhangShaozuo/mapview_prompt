// Offline camera replay. Frames are sampled on a fixed clock, not a benchmark.
const fs=require('node:fs'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const {spawn}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict');
const base='evidence/v38/',hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex');
async function replay(p,k,log){
 const wet=k==='han',fps=24,count=wet?240:168;
 const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','-','-pix_fmt','yuv420p','-vcodec','libx264','-preset','veryfast','-crf','18','-movflags','+faststart',base+k+'/replay.mp4'],{stdio:['pipe','ignore','inherit']});
 const finish=once(encoder,'close');
 try{
  await p.evaluate(wet=>{if(wet)select(1,4);else select(0,1);atlas.show(false);first=false;invalid=true},wet);
  log.frames=[];
  for(let i=0;i<count;i++){
   if(wet&&(i===18||i===128)){
    await p.keyboard.press(i===18?'Space':'ArrowLeft');
    await p.evaluate(t=>floodTime38=t,10000+i*1000/fps)
   }
   const {jpg,...row}=await p.evaluate(([i,fps,wet])=>{
    const ms=10000+i*1000/fps;
    if(!wet){
     const u=.5+.5*cos(i*PI/84);
     setView([37,2,5.5*pow(15,u),.185,.72,.58]);
    }
    invalid=true;animate(ms);
    return {pose:[...cam,cameraY],water:flood38,error:gl.getError(),jpg:canvas.toDataURL('image/jpeg',.93).split(',')[1]}
   },[i,fps,wet]);
   assert(!row.error);log.frames.push(row);
   if(!encoder.stdin.write(Buffer.from(jpg,'base64')))await once(encoder.stdin,'drain')
  }
 }finally{encoder.stdin.end();assert.equal((await finish)[0],0)}
 if(wet){
  assert(log.frames.every(t=>JSON.stringify(t.pose)===JSON.stringify(log.frames[0].pose)));
  assert.equal(log.frames[105].water,1);assert.equal(log.frames.at(-1).water,0);
  for(let i=1;i<count;i++)assert(i<=128?log.frames[i].water>=log.frames[i-1].water:log.frames[i].water<=log.frames[i-1].water)
 }
 log.fps=fps;log.clip=hash(fs.readFileSync(base+k+'/replay.mp4'))
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const k of process.argv.slice(2)){
  const p=await browser.newPage({viewport:{width:1280,height:720},offline:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
  const f='江山行-'+require('./'+k+'.cjs').name+'.html';
  await p.goto(pathToFileURL(f).href,{timeout:120000});assert.deepEqual(errors,[]);
  const log=await p.evaluate(()=>{
   const passes=keeps38.map(({x,z,a,name,reach,y})=>{
    const transects=[];
    for(const hand of [-.065,0,.065]){
     let gap=1;
     for(let j=-12;j<=12;j++){
      const u=x+hand*cos(a)-j*.025*sin(a),v=z+hand*sin(a)+j*.025*cos(a);
      gap=min(gap,clearance([u,ground(u,v)+.164,v]))
     }
     transects.push(+gap.toFixed(5))
    }
    return {name,x,z,y,reach,wet:sample(water,x,z)<0,transects}
   });
   return {passes,initial:[chapter,current],device:gpuInfo&&gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL)}
  });
  console.log(k,log.passes.map(g=>[g.name,g.wet,Math.min(...g.transects)]));
  log.sha=hash(fs.readFileSync(f));log.errors=errors;
  if(['three','han'].includes(k)&&!process.env.NOMOVIE)await replay(p,k,log);
  fs.writeFileSync(base+k+'/play.json',JSON.stringify(log,null,1));
  await p.close();assert.deepEqual(errors,[])
 }}finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,530));process.exitCode=1})
