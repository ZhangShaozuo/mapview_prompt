// Re-render archived and current bytes in the same browser, never relying
// on a JPEG encoder or captures from a different Chrome session. Hash RGBA
// before compression, with exactly the same view path and clock.
const {bytes}=require('./profile37.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('fs'),os=require('os'),path=require('path'),{pathToFileURL}=require('url');
const hash=t=>require('crypto').createHash('sha256').update(t).digest('hex');
async function play(browser,file,mode,queue){
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[];
 try{
  p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
  await p.goto(pathToFileURL(file).href+'?plate='+mode,{timeout:90000});
  assert.deepEqual(errors,[]);
  const out=await p.evaluate(async queue=>{
   atlas.show(false);changeSeason(2);dusk=0;
   const rgb=new Uint8Array(canvas.width*canvas.height*4),poses={};
   for(const [id,v] of queue){
    setView(v);now=.375;render();
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,rgb);
    if(gl.getError())throw Error(id+' readback');
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',rgb));
    poses[id]=Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')
   }
   return {device:gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL),size:[canvas.width,canvas.height],poses}
  },queue);
  assert.deepEqual(errors,[]);assert.deepEqual(out.size,[1280,720]);
  return out
 }finally{await p.close()}
}
(async()=>{
 const control=process.env.STABLE_2D==='1';
 // Only the canvas used to paint the procedural leaf atlas switches to
 // CPU rasterization in this control. WebGL still uses the real GPU.
 const b=await chromium.launch({channel:'chrome',args:control?['--disable-accelerated-2d-canvas']:[]});
 try{
 for(const k of process.argv.slice(2)){
  const root='evidence/v37/'+k+'/',dir='evidence/v37/fast/'+k+'/';
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'pair-')),files=['before','after'].map(n=>path.join(temp,n+'.html'));
  const inputs=[bytes(k,true),bytes(k,false)];
  const result={control,version:b.version(),before:hash(inputs[0]),sha:hash(inputs[1]),same:0,different:[],groups:{}};
  try{
   files.forEach((file,i)=>fs.writeFileSync(file,inputs[i]));
   for(const mode of ['detail','forms','quiet']){
    const sets=mode==='detail'?[['','offline'],['streets/',k+'-detail'],['defense/',k+'-check'],['cargo/',k+'-cargo']]:[['review/',k+'-'+mode]];
    const queue=sets.flatMap(([folder,name])=>Object.entries(JSON.parse(fs.readFileSync(root+folder+name+'.json')).shots).map(([id,t])=>[folder+id+'.jpg',t.pose]));
    const a=await play(b,files[0],mode,queue),c=await play(b,files[1],mode,queue);
    result.size=c.size;result.device=c.device;assert.equal(c.device,a.device);
    result.groups[mode]=a.poses;
    for(const [id] of queue){
     if(a.poses[id]===c.poses[id])result.same++;
     else result.different.push({id,current:c.poses[id]})
    }
    console.log(k,mode,queue.length,result.same,result.different.length)
   }
   fs.writeFileSync(dir+(control?'controlled.json':'pixels.json'),JSON.stringify(result,null,1));
   if(result.different.length)process.exitCode=1
  }finally{
   for(const f of files)if(fs.existsSync(f))fs.unlinkSync(f);
   fs.rmdirSync(temp)
  }
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,420));process.exitCode=1})
