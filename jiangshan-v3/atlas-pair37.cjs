// Sample the leaf texture at the WebGL upload boundary, not just the
// final framebuffer. Two independent runs of the original act as controls.
const {bytes}=require('./profile37.cjs'),fs=require('fs'),path=require('path'),os=require('os');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const hash=data=>require('crypto').createHash('sha256').update(data).digest('hex');
async function sample(browser,data){
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}});
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'crown-')),file=path.join(tmp,'map.html');
 fs.writeFileSync(file,data);
 try{
  await p.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   const proto=WebGL2RenderingContext.prototype,upload=proto.texImage2D;
   proto.texImage2D=function(...args){
    const c=args.at(-1);
    if(c instanceof HTMLCanvasElement&&c.width===1024&&c.height===256){
     const rgba=c.getContext('2d').getImageData(0,0,1024,256).data;
     window.crownDigest=crypto.subtle.digest('SHA-256',rgba).then(buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join(''))
    }
    return upload.apply(this,args)
   }
  });
  await p.goto(pathToFileURL(file).href,{timeout:120000});
  const texture=await p.evaluate(()=>window.crownDigest);
  assert(texture);return {sha:hash(data),texture}
 }finally{await p.close();fs.unlinkSync(file);fs.rmdirSync(tmp)}
}
(async()=>{
 for(const k of process.argv.slice(2)){
  const inputs=[bytes(k,true),bytes(k,false)],result={};
  for(const mode of ['native','control']){
   const b=await chromium.launch({channel:'chrome',args:mode==='control'?['--disable-accelerated-2d-canvas']:[]});
   try{
    const group=result[mode]=[];
    for(const i of [0,1,0])group.push(await sample(b,inputs[i]));
    const count=new Set(group.map(t=>t.texture)).size;
    console.log(k,mode,'distinct texture digests',count);
    if(mode==='control')assert.equal(count,1)
   }finally{await b.close()}
  }
  fs.writeFileSync('evidence/v37/fast/'+k+'/crown.json',JSON.stringify(result,null,1))
 }
})().catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1})
