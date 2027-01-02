// Every run starts in a new empty temporary directory, with the network disabled.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),os=require('node:os'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 for(const zone of process.argv.slice(2)){
   const book=require('./'+zone+'.cjs'),folder=fs.mkdtempSync(path.join(os.tmpdir(),'jsxtest-'));
   const file=process.env.STUDY39||'江山行-'+book.name+'.html',target=path.join(folder,path.basename(file));
   fs.copyFileSync(file,target);
   const errors=[],p=await b.newPage({viewport:{width:1280,height:720},offline:true});
   p.on('pageerror',e=>errors.push(e.message));
   p.on('request',r=>{if(!/^(file|data):/.test(r.url()))errors.push(r.url())});
   p.setDefaultTimeout(180000);
   const wait=()=>p.waitForFunction('!first&&!movingView&&!invalid&&!anchor&&!document.getElementById("poster")');
   await p.goto(pathToFileURL(target).href,{timeout:150000});await wait();
   const report=await p.evaluate(()=>{
     const device=gpuInfo&&gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL);
     const initial={device,software,pose:[...cam,cameraY],size:[canvas.width,canvas.height]};
     const start=[chapter,current,season,dusk],trip=[],labels=atlas.points.map(s=>s.name);
     const pose=()=>({chapter,current,clear:clearance(eye),labels:atlas.boxes.map(b=>b.s.name),error:gl.getError()});
     for(let i=0;i<sequences.length;i++)for(let j of order[i]){
       select(i,j);render();atlas.draw();trip.push(pose())
     }
     return {initial,start,trip,labels}
   });
   assert.equal(report.start[2],2);assert(report.trip.every(s=>!s.error));
   for(let k of ['z','x','c']){
     await p.keyboard.press(k);await wait();
     const a=await p.evaluate(()=>[chapter,current,nextStop()]);
     await p.keyboard.press('Space');await wait();
     assert.equal(await p.evaluate(()=>current),a[2])
   }
   report.sha256=require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
   report.version=b.version();
   if(process.env.RESULT_DIR){
     const dir=process.env.RESULT_DIR+zone+'/';
     fs.mkdirSync(dir,{recursive:true});
     for(const key of ['1','2','3','4','g','g'])await p.keyboard.press(key);
     await p.keyboard.press('3');await wait();
     report.shots={};
     for(const [id,s] of Object.entries(require('./evidence/v36/'+zone+'/shots.json'))){
       let shot=await p.evaluate(v=>{setView(v);now=.375;render();return {pose:[...cam,cameraY],error:gl.getError(),clear:clearance(eye),jpg:canvas.toDataURL('image/jpeg',.9).split(',')[1]}},s.v);
       if(process.env.PROBE40){
         const hash=b=>require('crypto').createHash('sha256').update(b).digest('hex');
         shot.image=hash(Buffer.from(shot.jpg,'base64'));
         shot.unchanged=shot.image===hash(fs.readFileSync('evidence/v39/'+zone+'/'+id+'.jpg'));
         if(!shot.unchanged)fs.writeFileSync(dir+id+'.jpg',Buffer.from(shot.jpg,'base64'));
       }else fs.writeFileSync(dir+id+'.jpg',Buffer.from(shot.jpg,'base64'));
       delete shot.jpg;
       assert(!shot.error);report.shots[id]=shot
     }
   }
   report.search=[];
   for(let q of Object.values(book.labels)){
     await p.keyboard.press('Slash');await p.fill('#query',q);await p.keyboard.press('Enter');await wait();
     assert(await p.isVisible('#note'));
     let s=await p.textContent('#note h2');
     if(await p.isVisible('#enter')){await p.click('#enter');await wait()}
     report.search.push({q,s,after:await p.evaluate(()=>[chapter,current])});
     await p.keyboard.press('Escape')
   }
   const v=()=>p.evaluate(()=>cam.slice());
   await p.keyboard.press('Home');await wait();
   await p.keyboard.press('n');assert(!await p.evaluate(()=>atlas.enabled));
   await p.keyboard.press('n');await p.keyboard.press('4');await p.keyboard.press('f');await wait();
   assert.deepEqual(await p.evaluate(()=>[atlas.enabled,season,dusk]),[true,3,1]);
   await p.keyboard.press('F3');assert(await p.isVisible('#metrics'));await p.keyboard.press('F3');
   for(let button of ['left','right']){
     const a=await v();await p.mouse.move(640,360);await p.mouse.down({button});
     await p.mouse.move(772,415,{steps:6});await p.mouse.up({button});await wait();
     assert.notDeepEqual(a,await v())
   }
   let a=await v();await p.mouse.wheel(0,-258);await wait();assert((await v())[2]<a[2]);
   assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>gl.getError()),0);
   await p.close();fs.unlinkSync(target);fs.rmdirSync(folder);
   console.log(zone,report.trip.length,report.trip.filter(s=>s.clear<=0));
   fs.writeFileSync((process.env.RESULT_DIR||'evidence/v36/')+zone+'/'+(process.env.BASELINE?'before/':'')+'offline.json',JSON.stringify(report,null,1))
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
