// Run from jiangshan-v3. Offline, deterministic photography. Do not replace released baselines.
const fs=require('node:fs'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const opts=process.argv.slice(2),stage=opts.shift()||'after';
const jobs={three:'bao deck jie jian chengdu tong crest trial zi quay plain',north:'first pass loess cut land dune grass ruin',south:'first qiong town shore lake trail top'};
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
try{
for(const k of opts){
 const book=require(process.cwd()+'/'+k+'.cjs'),dir='evidence/v35/'+k+'/'+stage+'/';
 fs.mkdirSync(dir,{recursive:true});
 const p=await b.newPage({viewport:{width:960,height:540},offline:true});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.on('request',r=>{if(!/^(file|data):/.test(r.url()))errors.push(r.url())});
 await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
 const file='江山行-'+book.name+'.html';
 const raw=stage==='natural';
 if(raw){
   // Restore the unbenched heights before relief meshes and shadows are built.
   // Omit all buildings, vegetation and constructed surfaces on this diagnostic.
   const html=fs.readFileSync(file,'utf8').replace("const canvas=document.querySelector('canvas');",
     "height.set(natural);chunks.clear();surfaces.clear();for(let i=0;i<N;i++){maps[i*4+1]=0;fields[i*4+3]=0}const canvas=document.querySelector('canvas');");
   await p.setContent(html,{timeout:180000})
 }else await p.goto(pathToFileURL(file).href,{timeout:180000});
 let meta=await p.evaluate(()=>{now=.375;render();atlas.draw();return {cam:[...cam,cameraY],season,chapter,current,gl:gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL),size:[canvas.width,canvas.height],points:atlas.points.length,trees:treeCount,objects:objects.length,first:performance.now(),names:atlas.boxes.map(b=>b.s.name)}});
 Object.assign(meta,{version:b.version(),file:book.name,date:new Date().toISOString(),errors,shots:{}});
 console.log(k,JSON.stringify(meta));
 for(let n of (process.env.SHOTS||jobs[k]).split(' ')){
   let {jpg,...s}=await p.evaluate(([k,n,v])=>{
    const tour={bao:[0,1],deck:[0,2],jie:[1,1],jian:[2,1],chengdu:[2,12]};
    if(tour[n])select(...tour[n]);else{if(k==='three')select(2,1);setView([...v.slice(0,5),v[5]??ground(v[0],v[1])+.12])}
    hideFort=!!window.hideWorks;atlas.show(false);changeSeason(2);dusk=0;now=.375;render();
    return {cam:[...cam,cameraY],eye,chapter,phase,season,clear:clearance(eye),error:gl.getError(),jpg:canvas.toDataURL('image/jpeg',.86).split(',')[1]}
   },[k,n,book.shots[n]||JSON.parse(process.env.EXTRA||'{}')[n]]);
   assert.equal(s.error,0);meta.shots[n]=s;fs.writeFileSync(dir+n+'.jpg',Buffer.from(jpg,'base64'));
   fs.writeFileSync(dir+'log.json',JSON.stringify(meta,null,1));console.log(n,s.clear)
 }
 assert.deepEqual(errors,[]);await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
