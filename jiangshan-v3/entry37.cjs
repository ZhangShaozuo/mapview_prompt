// Boot the editable source as an additional check. Acceptance evidence uses the packaged pages.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true});
 const errors=[],rows=[];
 p.on('pageerror',e=>errors.push(e.message));
 const wait=()=>p.waitForFunction('!first&&!movingView&&!anchor&&!invalid&&!document.getElementById("poster")');
 await p.goto(pathToFileURL('index.html').href,{timeout:160000});await wait();
 for(const k of ['','Space','x','Space','c','Space','z','Home']){
  if(k)await p.keyboard.press(k);await wait();
  rows.push(await p.evaluate(k=>({k,chapter,current,season,phase,anchor:[...cam,cameraY],clear:clearance(eye),gl:gl.getError()}),k))
 }
 assert.deepEqual(rows.filter(s=>['','x','c','z'].includes(s.k)).map(s=>s.chapter),[0,1,2,0]);
 assert.equal(rows[0].season,2);
 assert(rows.every(r=>!r.gl&&r.clear>.04));assert.deepEqual(errors,[]);
 fs.writeFileSync((process.env.RESULT_DIR||'evidence/v37/')+'three/index-check.json',JSON.stringify({rows,errors},null,2));
 console.log('index',rows.length,rows.map(r=>r.chapter+'/'+r.current).join(' '))
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,500));process.exitCode=1})
