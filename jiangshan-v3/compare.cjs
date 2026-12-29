// Keep comparison images out of the original views directory.
const {chromium}=require('playwright'),fs=require('node:fs'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const before=process.argv[2]==='before',dir='compare/'+(before?'before':'after');
 if(before&&fs.existsSync(dir+'/bao.jpg'))throw Error('Baseline already exists');
 fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720},offline:true});
 p.on('pageerror',e=>console.log(e.message));
 await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
 await p.goto(pathToFileURL(process.env.FILE||'江山行-三道.html').href,{timeout:180000});
 const result=await p.evaluate(()=>({device:gpuInfo&&gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL),size:[canvas.width,canvas.height],ms:performance.now(),shots:[],cost:[]}));
 result.browser=browser.version();
 console.log(result);
 let shots=[['bao',0,1],['deck',0,2],['jie',1,1],['jian',2,1],['chengdu',2,12]];
 for(let [name,a,b] of shots){
   const shot=await p.evaluate(([name,a,b])=>{
    if(typeof atlas!=='undefined')atlas.show(false);
    select(a,b);changeSeason(2);dusk=0;now=.375;render();
    return {name,a,b,phase,season,cam,cameraY,eye,pitch:Math.asin(-front[1]),jpg:canvas.toDataURL('image/jpeg',.856).split(',')[1],error:gl.getError()}
   },[name,a,b]);
   const buf=Buffer.from(shot.jpg,'base64');delete shot.jpg;assert.equal(shot.error,0);
   fs.writeFileSync(dir+'/'+name+'.jpg',buf);
   if(!before)shot.identical=buf.equals(fs.readFileSync('compare/before/'+name+'.jpg'));
   console.log(shot);result.shots.push(shot)
 }
 await p.setViewportSize({width:1920,height:1080});
 for(let [n,a,b] of [shots[3],shots[1],shots[4]]){
   const sample=await p.evaluate(([name,a,b])=>{
    select(a,b);changeSeason(2);movingView=true;fast=!!software;resize();let times=[];
    for(let i=0;i<9;i++){
      if(name==='jian')cam[0]+=.07;else if(name==='deck')cam[4]+=.01;else cam[2]*=.975;
      let t=performance.now();render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));if(i)times.push(performance.now()-t)
    }
    return {name,size:[canvas.width,canvas.height],times,error:gl.getError()}
   },[n,a,b]);console.log(sample);result.cost.push(sample)
 }
 fs.writeFileSync(dir+'/results.json',JSON.stringify(result,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
