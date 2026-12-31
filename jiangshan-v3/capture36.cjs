// Run from jiangshan-v3. Browser inputs are always local and offline.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),fs=require('node:fs');
const {spawn}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict');
const [zone='three',job='shots',filter='']=process.argv.slice(2);
const dir='evidence/v36/'+zone+'/'+(process.env.PHASE?process.env.PHASE+'/':''),book=require('./views36.cjs')(zone);
fs.mkdirSync(dir,{recursive:true});
const path=process.env.FILE||'江山行-'+book.name+'.html';
if(process.env.PHASE==='before'&&book.join){
 const copy=require('node:path').join(require('node:os').tmpdir(),zone+'-land-'+process.pid+'.html');
 const raw=fs.readFileSync(path,'utf8').replace('edition.life();','height.set(bareLand);fields.fill(0);for(let i=0;i<N;i++)maps[i*4+1]=0;');
 fs.writeFileSync(copy,raw);process.on('exit',()=>fs.unlinkSync(copy));process.env.FILE=copy
}else if(process.env.PHASE==='before'&&zone==='heluo'){
 const copy=require('node:path').join(require('node:os').tmpdir(),'heluo-'+process.pid+'.html');
 fs.writeFileSync(copy,fs.readFileSync(path,'utf8').replace('edition.life();','/* natural */ height.set(eastTerrain);fields.fill(0);for(let i=0;i<N;i++)maps[i*4+1]=0;'));
 process.on('exit',()=>fs.unlinkSync(copy));process.env.FILE=copy
}else if(process.env.PHASE==='before'){
 const {execFileSync}=require('node:child_process');
 const original=execFileSync('git',['-c','safe.directory='+require('node:path').resolve('..').replaceAll('\\','/'),'show','09f44f0:jiangshan-v3/'+path],{maxBuffer:5e6});
 const copy=require('node:path').join(require('node:os').tmpdir(),'jsx35-'+process.pid+'.html');
 fs.writeFileSync(copy,original);process.on('exit',()=>fs.unlinkSync(copy));process.env.FILE=copy
}
if(process.env.PHASE==='natural'){
 const copy=require('node:path').join(require('node:os').tmpdir(),'jsx36-relief-'+process.pid+'.html');
 const src=fs.readFileSync(path,'utf8');
 const setup='height.set(natural);chunks.clear();fields.fill(0);for(let i=0;i<N;i++){maps[4*i]=255;maps[i*4+1]=maps[i*4+3]=0}';
 fs.writeFileSync(copy,src.replace('texture(0,noise(),',setup+'texture(0,noise(),'));
 process.on('exit',()=>fs.unlinkSync(copy));process.env.FILE=copy
}
async function photo(p,shots){
 const summary={};
 for(const [name,v] of Object.entries(shots)){
   if(filter&&!filter.split(',').includes(name))continue;
   const saved='evidence/v36/'+zone+'/shots.json';
   const match=process.env.PHASE&&fs.existsSync(saved)?JSON.parse(fs.readFileSync(saved))[name]?.v:null;
   const shot=await p.evaluate(v=>{
     const [x,z,l,a,b,y]=v;
     const view=[x,z,l,a,b,y??ground(x,z)+.12];
     for(let i=0;i<40&&clearance(eyeAt(view,view[5]))<.08;i++)view[5]+=.1;
     setView(view);now=.375;render();
     return {v:[...cam,cameraY],eye,clear:clearance(eye),error:gl.getError(),jpg:canvas.toDataURL('image/jpeg',.873).split(',')[1]}
   },match||v);
   assert.equal(shot.error,0);
   fs.writeFileSync(dir+name+'.jpg',Buffer.from(shot.jpg,'base64'));delete shot.jpg;summary[name]=shot;
   if(shot.clear<.04)console.warn('check pose',name,shot)
 }
 if(!filter)fs.writeFileSync(dir+job+'.json',JSON.stringify(summary,null,1))
}
async function fly(p,name,route){
 // Equal arc length, smoothed cubic track. Camera follows the actual world,
 // without selecting scenes during a shot. Export one rendered frame per tick.
 const count=route.length*29,fps=24;
 const child=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0',
 '-vf','scale=960:540,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','24','-movflags','+faststart',dir+name+'.mp4'],{stdio:['pipe','ignore','inherit']});
 const done=once(child,'exit');
 const stats=await p.evaluate(({route,count})=>{
   const out=[route[0]];
   curve(route,.06,(_,b)=>out.push(b));
   const cameras=[];
   for(let i=0;i<count;i++){
     const u=(out.length-1)*i/(count-1),k=floor(u);
     const [x,z,l,a,b,h]=out[k].map((x,j)=>mix(x,(out[k+1]||out[k])[j],u-k));
     const py=ground(x,z),v=[x,z,l,a,b,h??max(head(x,z),py)+.1];
     const [u0,y,v0]=eyeAt(v,v[5]);
     v[5]+=max(0,ground(u0,v0)+.9-y);
     cameras.push(v)
   }
   for(let pass=0;pass<5;pass++){
     const old=cameras.map(v=>v[5]);
     cameras.forEach((v,i)=>{let h=0;for(let j=-7;j<=7;j++)h+=old[bound(i+j,0,count-1)]/15;v[5]=max(old[i]-.04,h)})
   }
   window.track=cameras;
   return {frames:count,start:cameras[0],end:cameras.at(-1),minGap:min(...cameras.map(v=>clearance(eyeAt(v,v[5]))))}
 },{route,count});
 for(let i=0;i<count;i++){
   const jpg=await p.evaluate(i=>{
     setView(window.track[i]);now=.375+i/24;render();
     if(gl.getError())throw Error('render');
     return canvas.toDataURL('image/jpeg',.895).split(',')[1]
   },i);
   if(!child.stdin.write(Buffer.from(jpg,'base64')))await once(child.stdin,'drain')
 }
 child.stdin.end();assert.equal((await done)[0],0);console.log(name,stats.minGap);return stats
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720},offline:true}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('request',r=>{if(!/^(file|data):/.test(r.url()))errors.push(r.url())});
 if(job!=='labels')await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
 await p.goto(pathToFileURL(process.env.FILE||path).href,{timeout:160000});
 if(job==='labels'){
   await p.waitForFunction('!first&&!document.getElementById("poster")');
   const state=()=>p.evaluate(()=>[chapter,current,season,cam.slice(),atlas.enabled]);
   console.log('Start',await state());
   for(const [file,query] of Object.entries(book.labels)){
     await p.keyboard.press('Slash');await p.fill('#query',query);await p.keyboard.press('Enter');
     await p.waitForFunction('!invalid&&!movingView');assert(await p.isVisible('#note'));
     await p.screenshot({path:dir+file+'.jpg',quality:89});
     if(await p.isVisible('#enter')){
       await p.click('#enter');await p.waitForFunction('!invalid&&!movingView');
       if(file==='may')await p.screenshot({path:dir+'crossing.jpg',quality:89})
     }
     await p.keyboard.press('Escape')
   }
   for(const key of ['Home','0','Space','ArrowLeft','n','n','4','f','g','g','F3','F3'])await p.keyboard.press(key);
   await p.waitForTimeout(370);console.log('Navigation',await state());
   assert.equal(await p.evaluate(()=>gl.getError()),0)
 }else{
   await p.evaluate(zone=>{if(zone==='three')select(2,1);atlas.show(false);changeSeason(2);dusk=0},zone);
   fs.writeFileSync(dir+'device.json',JSON.stringify(await p.evaluate(()=>({dims:[canvas.width,canvas.height],device:gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL),clock:.375,season}))));
   if(job==='shots'&&zone==='three'&&!filter){
    for(const [key,a,b] of [['bao',0,1],['deck',0,2],['jie',1,1],['sword',2,1],['chengdu',2,12]])book.shots[key]=await p.evaluate(([a,b])=>{select(a,b);changeSeason(2);return [...cam,cameraY]},[a,b]);
    await p.evaluate(()=>select(2,1))
   }
   if(job==='shots'&&process.env.PHASE==='natural'){
    book.shots=Object.fromEntries(Object.entries(book.shots).filter(([k])=>['zi','weir','trial','jian','jianSide','tong','bai','mouth'].includes(k)))
   }
   if(job.startsWith('cost')){
     const cost=await p.evaluate(poses=>{
       const result={build:performance.now(),objects:objects.length,trees:treeCount,full:objects.reduce((s,o)=>s+(o.mesh?.count||0)/3,0)};
       const times=[],pixels=new Uint8Array(4);
       for(let j=0;j<=6;j++)for(let v of poses){
         let start=performance.now();setView(v);render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
         if(j)times.push(performance.now()-start)
       }
       times.sort((a,b)=>a-b);
       return {...result,frames:times.length,median:times[times.length>>1],p95:times[floor(times.length*.95)]}
     },[[28,-29,7,2,.58],[-7,13,7,2,.58],[103,-30,5,1.8,.4],[53,-17,10,1,.9],[-38,67,5,.3,.45],[35,-2,5,.4,.39],[37,2,7,.21,.7],[5,-36,6,.4,.63]]);
     console.log(cost);fs.writeFileSync(dir+job+'.json',JSON.stringify(cost))
   }else if(job==='films'){
     const stats={};
     for(const [name,route] of Object.entries(book.films))if(!filter||name===filter)stats[name]=await fly(p,name,route);
     fs.writeFileSync(dir+'films.json',JSON.stringify(stats,null,1))
   }else if(job==='base'||job==='compare'){
     const shots={};
     for(const [name,a,b] of [['bao',0,1],['deck',0,2],['jie',1,1],['jian',2,1],['chengdu',2,12]]){
       shots[job+'/'+name]=await p.evaluate(([a,b])=>{select(a,b);changeSeason(2);return [...cam,cameraY]},[a,b]);
       await photo(p,{[job+'/'+name]:shots[job+'/'+name]})
     }
     fs.writeFileSync(dir+job+'.json',JSON.stringify(shots))
   }else await photo(p,book[job])
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
