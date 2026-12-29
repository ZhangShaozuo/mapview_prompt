// End-to-end offline navigation and deterministic camera checks.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},offline:true});
  let errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('request',r=>{if(!/^(file|data):/.test(r.url()))errors.push(r.url())});
  await p.goto(pathToFileURL(process.env.FILE||'江山行-三道.html').href,{timeout:150000});
  const wait=()=>p.waitForFunction('!movingView&&!invalid&&!anchor&&lastPose===cam.join(",")+","+cameraY',null,{timeout:90000});
  await p.waitForFunction('typeof atlas!=="undefined"&&!first&&!document.getElementById("poster")',null,{timeout:60000});
  const snapshot=()=>p.evaluate(()=>[...cam,cameraY,eye[1],Math.asin(-front[1])]);
  const check=await p.evaluate(()=>[chapter,phase,season,dusk,atlas.enabled,atlas.boxes.some(b=>b.s.name==='褒谷'),active('228')||active('263')]);
  assert.deepEqual(check,[0,0,2,0,true,true,false]);
  const click=await p.evaluate(()=>{let b=atlas.boxes.find(b=>b.s.name==='褒谷');return [(b.l+b.r)/2,(b.t+b.b)/2]});
  await p.mouse.click(...click);assert.equal(await p.textContent('#note h2'),'褒谷');await p.keyboard.press('Escape');
  const start=await snapshot();
  await p.mouse.move(...click);await p.mouse.down();await p.mouse.move(870,360,{steps:4});await p.mouse.up();
  let release=await p.evaluate(()=>[...cam,cameraY]);await wait();let after=await snapshot();
  assert.deepEqual(after.slice(0,6),release);assert.notEqual(after[0],start[0]);assert.deepEqual(after.slice(2),start.slice(2));
  await p.keyboard.down('w');await p.waitForTimeout(350);await p.keyboard.up('w');await wait();
  let key=await snapshot();assert.deepEqual(key.slice(2),start.slice(2));assert.notEqual(key[1],after[1]);
  await p.mouse.move(510,460);await p.keyboard.down('Alt');await p.mouse.down();
  await p.mouse.move(810,460);assert.deepEqual(await snapshot(),key);
  await p.mouse.move(810,30);await p.keyboard.up('Alt');await p.mouse.move(945,28);
  let top=await p.evaluate(()=>[...cam,cameraY]);assert.equal(top[4],Math.PI/2);
  await p.mouse.move(825,705);await p.mouse.up();await wait();
  let bottom=await snapshot();assert.equal(bottom[4],Math.PI/36);
  for(let k of [0,1,2,3,5])assert(top[k]===key[k]&&bottom[k]===key[k]);
  await p.keyboard.press('Home');await wait();
  const names=await p.evaluate(()=>atlas.boxes.map(b=>b.s.name));
  for(const n of ['剑阁','街亭候选','秦岭','成都','长安'])assert(names.includes(n),n);
  let wide=await snapshot();
  await p.keyboard.press('n');assert.equal(await p.evaluate(()=>atlas.boxes.length),0);
  await p.keyboard.press('n');assert.deepEqual(wide,await snapshot());
  await p.keyboard.press('Slash');await p.keyboard.type('wasdgnvx4');await p.keyboard.press('Home');
  assert.deepEqual(await snapshot(),wide);assert.deepEqual(await p.evaluate(()=>[chapter,phase,season,atlas.enabled]),[0,0,2,true]);
  await p.fill('#query','葭萌');await p.keyboard.press('Enter');await wait();assert.equal(await p.textContent('#note h2'),'汉寿');
  await p.keyboard.press('Slash');await p.fill('#query','陇城');await p.keyboard.press('Enter');await wait();
  assert.equal(await p.textContent('#note h2'),'街亭候选');assert(await p.isVisible('#areaRing'));
  await p.keyboard.press('Escape');
  let anchor=await p.evaluate(()=>zoomPivot(548,380));
  await p.mouse.move(548,380);await p.mouse.wheel(0,-235);
  await p.waitForFunction('cam[2]<12');await wait();
  let zoomError=await p.evaluate(a=>{
    const d=a.map((v,i)=>v-eye[i]),dot=v=>v.reduce((s,c,i)=>s+c*d[i],0);
    return hypot(640+360*1.98*dot(right)/dot(front)-548,360-360*1.98*dot(up)/dot(front)-380)
  },anchor);assert(zoomError<.001);
  const pans=await p.evaluate(()=>{
   const list=[];
   for(let [name,a,b] of [['剑阁',2,1],['栈道',0,2],['褒谷',0,1],['街亭',1,1]])for(let step of [5,75]){
    select(a,b);camera();
    const measure=()=>[eye[1],atan2(-front[1],hypot(front[0],front[2])),atan2(right[2],right[0]),hypot(eye[0]-cam[0],eye[1]-cameraY,eye[2]-cam[1]),cam[2]];
    const s=measure(),reference=[cam[0],cam[1]];
    let worst=[0,0,0,0,0],cutFrames=0;
    gesture(99,640,360,'pan');
    for(let dx=0;dx<=4800;dx+=step){
      const x=dx<=1200?dx:dx<=3600?2400-dx:dx-4800;
      canvas.onpointermove({pointerId:99,clientX:640+x,clientY:360});camera();
      let state=measure();worst=worst.map((v,i)=>max(v,abs(state[i]-s[i])));if(section>0)cutFrames++;
    }
    pointers.clear();
    list.push({name,step,initial:s,maxDelta:worst,returnError:hypot(reference[0]-cam[0],reference[1]-cam[1]),cutFrames})
   }
   return list
  });
  assert(pans.every(q=>q.maxDelta.every(v=>v<1e-10)&&q.returnError<1e-10));
  assert.equal(await p.evaluate(()=>gl.getError()),0);assert.deepEqual(errors,[]);
  const report={check,release,after,key,top,bottom,names,zoomError,pans,errors};
  console.log(JSON.stringify(report));if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
