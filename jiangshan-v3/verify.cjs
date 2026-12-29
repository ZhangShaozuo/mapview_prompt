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
  await p.evaluate(()=>setView([8,10,32,0,.55,10]));
  const orbitStart=await snapshot();
  await p.mouse.move(510,345);await p.mouse.down({button:'right'});
  await p.mouse.move(510,681,{steps:6});
  let top=await snapshot();assert.equal(top[4],Math.PI/2);
  await p.mouse.move(510,30,{steps:6});await p.mouse.up({button:'right'});await wait();
  let bottom=await snapshot();assert.equal(bottom[4],Math.PI/36);
  for(let k of [0,1,2,3,5])assert(top[k]===orbitStart[k]&&bottom[k]===orbitStart[k]);
  await p.keyboard.down('Shift');await p.mouse.down();await p.mouse.move(680,136);await p.mouse.up();await p.keyboard.up('Shift');
  assert.notEqual((await snapshot())[3],bottom[3]);
  await p.keyboard.press('Home');await wait();
  const names=await p.evaluate(()=>atlas.boxes.map(b=>b.s.name));
  for(const n of ['剑阁','街亭','秦岭','成都','长安'])assert(names.includes(n),n);
  let wide=await snapshot();
  await p.keyboard.press('n');assert.equal(await p.evaluate(()=>atlas.boxes.length),0);
  await p.keyboard.press('n');assert.deepEqual(wide,await snapshot());
  await p.keyboard.press('Slash');await p.keyboard.type('wasdgnvx4');await p.keyboard.press('Home');
  assert.deepEqual(await snapshot(),wide);assert.deepEqual(await p.evaluate(()=>[chapter,phase,season,atlas.enabled]),[0,0,2,true]);
  await p.fill('#query','葭萌');await p.keyboard.press('Enter');await wait();assert.equal(await p.textContent('#note h2'),'汉寿');
  await p.keyboard.press('Slash');await p.fill('#query','陇城');await p.keyboard.press('Enter');await wait();
  assert.equal(await p.textContent('#note h2'),'街亭');assert.equal(await p.locator('#areaRing').count(),0);
  await p.keyboard.press('Escape');
  let anchor=await p.evaluate(()=>zoomPivot(548,380));
  await p.mouse.move(548,380);await p.mouse.wheel(0,-235);
  await p.waitForFunction('cam[2]<12');await wait();
  let zoomError=await p.evaluate(a=>{
    const d=a.map((v,i)=>v-eye[i]),dot=v=>v.reduce((s,c,i)=>s+c*d[i],0);
    return hypot(640+360*1.98*dot(right)/dot(front)-548,360-360*1.98*dot(up)/dot(front)-380)
  },anchor);assert(zoomError<.001);
  await p.keyboard.press('Slash');await p.fill('#query','鱼嘴');await p.keyboard.press('Enter');await wait();
  assert.equal(await p.textContent('#note h2'),'都江堰');
  await p.keyboard.press('Slash');await p.fill('#query','剑阁');await p.keyboard.press('Enter');await wait();
  assert.equal(await p.evaluate(()=>chapter),0);
  await p.click('#enter');await wait();
  assert.deepEqual(await p.evaluate(()=>[chapter,current]),[2,1]);
  await p.keyboard.press('Space');await wait();assert.equal(await p.evaluate(()=>current),2);
  await p.keyboard.press('F3');assert(await p.isVisible('#metrics'));
  const exported=p.waitForEvent('download');await p.click('#save');
  const metric=JSON.parse(fs.readFileSync(await (await exported).path(),'utf8'));assert(metric.renderer&&metric.size[0]===1280);
  await p.keyboard.press('F3');
  await p.setViewportSize({width:1920,height:1080});await wait();
  const pans=await p.evaluate(()=>{
    const list=[];
    for(const angle of [5,15,30])for(const y of [108,540,972]){
      select(2,1);cam[4]=angle*PI/180;camera();
      const s=eye.slice(),l=cam[2];
      gesture(99,960,y,'pan');
      canvas.onpointermove({pointerId:99,clientX:1060,clientY:y});camera();
      const distance=hypot(eye[0]-s[0],eye[2]-s[2]);
      list.push({angle,y,distance,heightError:eye[1]-s[1],rangeError:cam[2]-l});
      pointers.clear()
    }
    return list
  });
  for(let a of [5,15,30]){
    const d=pans.filter(r=>r.angle===a).map(r=>r.distance);
    assert(Math.min(...d)>0&&Math.max(...d)/Math.min(...d)<=2)
  }
  assert(pans.every(q=>!q.heightError&&!q.rangeError));
  const checks=await p.evaluate(()=>{
    const gates=[];
    for(const {x,z,r,b,gates:sides} of sites.filter(s=>s.r))for(const side of sides){
      let a=({N:PI,E:PI/2,S:0,W:-PI/2})[side];
      const dx=sin(a),dz=cos(a),l=abs(dx)>.5?r:b;
      const u=x+dx*l,v=z+dz*l;
      setView([u-dx*.66,v-dz*.66,1.2,a,minPitch,.423-1.2*sin(minPitch)]);
      move(0,-1.03);camera();
      const incoming=(eye[0]-u)*dx+(eye[2]-v)*dz;
      move(0,1.03);camera();
      gates.push({x,z,side,incoming,outgoing:(eye[0]-u)*dx+(eye[2]-v)*dz})
    }
    setView([81.7,-29.32,1.2,PI/2,minPitch,.45-1.2*sin(minPitch)]);
    move(0,-2);camera();const wall=eye.slice();move(0,.3);camera();const retreat=eye.slice();
    select(0,2);const start=eye.slice();
    for(let i=0;i<90;i++)orbit(.035,0);
    camera();const orbitGap=clearance(eye);
    const anchors=[];
    for(const [a,b] of [[2,12],[0,1],[2,1]]){
      select(a,b);const point=zoomPivot(958,557);
      for(const k of [.8,.65,.9,1.2,1]){
        scaleTo(sequences[a][b][2]*k,point);camera();
        const d=point.map((v,i)=>v-eye[i]);
        anchors.push(hypot(960+540*1.98*dot3(right,d)/dot3(front,d)-958,540-540*1.98*dot3(up,d)/dot3(front,d)-557))
      }
    }
    return {gates,wall,retreat,start,orbitGap,anchors}
  });
  console.log(checks.gates.filter(g=>g.incoming>-.4||g.outgoing<.45),checks.wall,checks.retreat,checks.orbitGap,pans);
  console.log(checks.gates.filter(g=>g.incoming>=-.4||g.outgoing<=.45));assert(checks.gates.every(g=>g.incoming<-.4&&g.outgoing>.45));
  assert(checks.wall[0]>82.4&&checks.wall[0]<82.55&&checks.retreat[0]>checks.wall[0]+.25&&checks.orbitGap>.042);
  assert(Math.max(...checks.anchors)<.001);
  assert.equal(await p.evaluate(()=>gl.getError()),0);assert.deepEqual(errors,[]);
  const report={check,release,after,key,top,bottom,names,zoomError,pans,checks,errors};
  console.log('Verified',checks.gates.length,'gates');if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
