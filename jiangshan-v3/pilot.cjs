// Offline experiment only. Supply Babylon.js 7.54.3 from
// https://cdn.jsdelivr.net/npm/babylonjs@7.54.3/babylon.js as pilot-babylon.js.
// The game engine owns the scene/camera lifecycle. The existing WebGL passes
// are a custom draw stage so materials, geometry and shadows are identical.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const code=fs.readFileSync('pilot-babylon.js');
assert.equal(hash(code),'420088fc4c31c22591703ce207c7736f15419faa556b0678d28f71dbf7ea523a');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 const rows=[];
 try{
 for(const engine of [false,true,true,false]){
   const p=await browser.newPage({viewport:{width:1920,height:1080},offline:true});
   p.warned=0;
   p.on('console',m=>{if(m.type()==='warning'&&!p.warned++)console.log(m.text())});
   p.on('pageerror',e=>console.error(e.message));
   await p.goto(pathToFileURL('江山行-三道.html').href);
   await p.waitForFunction('!first&&!document.getElementById("poster")');
   const idle=await p.evaluate(async()=>{
     paused=true;const tick=()=>new Promise(requestAnimationFrame),t=await tick();
     for(let j=0;j<90;j++)await tick();
     return 91000/((await tick())-t)
   });
   if(engine)await p.addScriptTag({content:code.toString()});
   const row=await p.evaluate(engine=>{
     select(2,1);changeSeason(2);movingView=true;now=.375;render();
     let draw=()=>{render();atlas.draw()};
     const tex=textures.map((_,i)=>{gl.activeTexture(gl.TEXTURE0+i);return gl.getParameter(gl.TEXTURE_BINDING_2D)});
     if(engine){
       gl.bindVertexArray(null);gl.useProgram(null);
       const e=new BABYLON.Engine(gl,false,{preserveDrawingBuffer:true,doNotHandleContextLost:true});
       const world=new BABYLON.Scene(e),c=new BABYLON.FreeCamera('剑阁',BABYLON.Vector3.Zero(),world);
       world.useRightHandedSystem=true;world.autoClear=false;world.autoClearDepthAndStencil=false;
       c.fov=2*Math.atan(1/1.98);c.minZ=.0725;c.maxZ=725;
       world.onAfterCameraRenderObservable.add(()=>{
         gl.bindVertexArray(waterMesh.vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,waterMesh.elements);gl.bindVertexArray(null);
         tex.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});
         gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
         gl.bindFramebuffer(gl.FRAMEBUFFER,null);render();atlas.draw();gl.bindVertexArray(null)
       });
       draw=()=>{
         c.position.set(...eyeAt(cam,cameraY));c.setTarget(new BABYLON.Vector3(cam[0],cameraY,cam[1]));
         gl.bindVertexArray(null);gl.useProgram(null);
         e.beginFrame();world.render();e.endFrame()
       }
     }
     if(canvas.width!==1920||canvas.height!==1080)resize();
     const ms=[],pixel=new Uint8Array(4),images=[];
     gesture(71,960,540,'pan');
     for(let i=-30;i<360;i++){
       const start=performance.now();
       canvas.onpointermove({pointerId:71,clientX:960+835*sin(i*PI/180),clientY:540});
       now=.375+i/60;draw();
       gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
       if(i>=0)ms.push(performance.now()-start);
       if(i===90||i===270||i===359)images.push(canvas.toDataURL('image/jpeg',.9))
     }
     return {engine:engine?'Babylon '+BABYLON.Engine.Version:'WebGL',renderer:gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL),ms,images,size:[canvas.width,canvas.height],error:gl.getError()}
   },engine);
   row.idle=idle;row.images=row.images.map(hash);
   row.mean=row.ms.reduce((s,t)=>s+t,0)/row.ms.length;
   row.p95=row.ms.slice().sort((a,b)=>a-b)[Math.ceil(row.ms.length*.95)-1];
   console.log(row.engine,row.mean,row.p95,row.idle,row.error,row.images[0]);
   assert.equal(row.error,0);
   if(rows.length)assert.deepEqual(row.images,rows[0].images);
   rows.push(row);await p.close()
 }
 fs.writeFileSync('compare/v32/pilot.json',JSON.stringify(rows,null,2))
 }finally{await browser.close()}
})()
