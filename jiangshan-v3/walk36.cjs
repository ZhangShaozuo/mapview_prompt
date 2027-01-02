// Use live input and the browser compositor, not the WebGL canvas exporter.
const fs=require('node:fs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const zone=process.argv[2],book=require('./views36.cjs')(zone),dir=(process.env.RESULT_DIR||'evidence/v36/')+zone+'/';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('node:url').pathToFileURL(process.env.STUDY39||'江山行-'+book.name+'.html').href);
 const wait=()=>p.waitForFunction('!first&&!movingView&&!anchor&&!invalid&&!document.getElementById("poster")');
 await wait();
 const log={navigation:[],queries:[],errors};
 const poses=book.poses||{heluo:book.poses,three:[[35.7,2,1.49,-1.571,.085,.354],[37,2,14,.1,.85,.4],[-7,13,6,.31,.49,.6],[103,-27.75,8,1.58,.74,3.2]],
 north:[[-54.98,-30,1.82,0,.19,null],[-55,-30,8,.15,.58,1],[-21,-17,9,.22,.54,.6],[59,-13,7,.2,.54,.6]],
 south:[[-47,25,4,2,.49,.6],[-5.74,11.95,7,.26,.81,null],[2,54,6,.22,.48,4],[-34,71,7,1,.4,3.77]]}[zone];
 async function pose(v){
   await p.evaluate(v=>{
    v[5]??=ground(...v)+.19;
    for(let i=0;i<30&&clearance(eyeAt(v,v[5]))<.082;i++)v[5]+=.1;
    setView(v)
   },v);await wait()
 }
 const sample=async name=>{
  const s=await p.evaluate(()=>{
   const conflicts=[];
   const tags=atlas.boxes.map(({s})=>({name:s.name,x:s.x,z:s.z,rect:s.node.getBoundingClientRect().toJSON()}));
   for(let i=0;i<tags.length;i++){
    const a=tags[i];
    if(!Number.isFinite(a.x+a.z)||/[①-⑳]|五月渡泸/.test(a.name))conflicts.push(a.name);
    for(const b of tags.slice(i+1)){
     const u=a.rect,v=b.rect;
     if(a.name===b.name||u.x<v.right&&v.x<u.right&&u.y<v.bottom&&v.y<u.bottom)conflicts.push([a.name,b.name])
    }
   }
   return {season,dusk,now,v:[...cam,cameraY],eye,clear:clearance(eye),tags,conflicts,error:gl.getError(),live:{...residency}}
  });
  log.navigation.push({name,...s})
 };
 const queries=book.queries||{heluo:book.queries,three:['蒲坂津','汉城','乐城','南郑','都江堰','街亭'],north:['鸡鹿塞','高阙','五原','九原'],south:['五月渡泸','泸水','朱提','味县','滇池']}[zone];
 const revised=process.env.STUDY39&&zone==='heluo';
 for(const q of revised?[...queries,'抵柱']:queries){
  await p.keyboard.press('Slash');await p.fill('#query',q);
  const buttons=await p.locator('#results button').allTextContents();
  if(revised&&q==='秦函谷关'){
   assert.deepEqual(buttons,[]);
   log.queries.push({q,buttons,removed:true});await p.keyboard.press('Escape');continue
  }
  if(revised&&q==='抵柱')assert(buttons.includes('砥柱山'));
  assert(buttons.length);
  if(q==='蒲坂津')assert(buttons.includes('蒲坂津 · 东岸')&&buttons.includes('蒲坂津 · 西岸'));
  await p.keyboard.press('Enter');await wait();await sample(q);
  log.queries.push({q,buttons,title:await p.textContent('#note h2')});
  await p.screenshot({path:dir+'search'+log.queries.length+'.jpg',quality:89});
  await p.keyboard.press('Escape')
 }
 const frames=[],client=await p.context().newCDPSession(p);
 client.on('Page.screencastFrame',f=>{
  client.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});
  frames.push({time:f.metadata.timestamp,jpg:Buffer.from(f.data,'base64')})
 });
  async function live(part,start,places){
  frames.length=0;
  log.navigation=[];log.events=[];
  const pause=ms=>p.waitForTimeout(ms),stamp=label=>log.events.push([label,Date.now()-epoch]);
  const hold=async(k,ms)=>{stamp(k+' down');await p.keyboard.down(k);await pause(ms);await p.keyboard.up(k);stamp(k+' up')};
  const roll=async(delta,count)=>{
   stamp('wheel '+delta+' × '+count);
   await p.mouse.move(635,387);
   for(let i=0;i<count;i++){await p.mouse.wheel(0,delta);await pause(144)}
   await wait()
  };
  const goto=async name=>{
   stamp('search');
   await p.keyboard.press('Slash');await p.fill('#query',name);await pause(436);await p.keyboard.press('Enter');await wait();
   await p.keyboard.press('Escape');await pause(477);await sample(name)
  };
  const drag=async(button,dx,dy)=>{
    stamp([button,dx,dy]);
    await p.mouse.move(640,362);await p.mouse.down({button});
    for(let j=1;j<=60;j++){
     const t=.5-.5*Math.cos(Math.PI*j/60);
     await p.mouse.move(640+t*dx,362+t*dy);
     await pause(13)
    }
    await p.mouse.up({button});await wait()
  };
  await p.keyboard.press('3');await pose(start);await sample('start');
  const epoch=Date.now();
  await client.send('Page.startScreencast',{format:'jpeg',quality:86,everyNthFrame:2});
  await pause(614);
  await hold('w',part===1?2760:2124);await sample('forward');
  await hold('s',part===1?1936:1565);await sample('reverse');
  await roll(83,7);await hold('e',1328);await hold('q',742);await sample('back');
  await goto(places[0]);await drag('right',248,-61);await drag('left',-126,43);
  await roll(-64,6);await pause(509);await roll(74,8);await sample('zoom');
  await p.keyboard.press('n');await hold('q',2530);await hold('e',1169);
  await p.keyboard.press('n');await goto(places[1]);
  await drag('right',-419,13);await roll(-53,5);await pause(706);await sample('turn');
  await hold('a',738);await hold('d',653);
  while(Date.now()-epoch<33300){
   await hold('e',1333);await hold('q',892)
  }
  await sample('finish');await client.send('Page.stopScreencast');
  log.frames=frames.length;log.duration=frames.at(-1).time-frames[0].time;
  const out=dir+'walk'+part;
  fs.writeFileSync(out+'.json',JSON.stringify(log,null,1));
  await encode(out);
  console.log(zone,part,log.duration,log.frames,log.navigation.map(r=>[r.name,r.clear,r.conflicts.length]));
  assert.deepEqual(errors,[]);assert(log.navigation.every(s=>!s.conflicts.length&&!s.error&&s.clear>0));
  assert(log.duration>=30&&log.duration<60)
 }
 if(process.env.V37){
  log.sha256=require('node:crypto').createHash('sha256').update(fs.readFileSync(process.env.STUDY39||'江山行-'+book.name+'.html')).digest('hex');
  log.size=[1280,720];log.season=2;
  const routes={
    three:[[[35.37,2,1.155,-Math.PI/2,.074,.386],['沔阳','成固']],[[-34,76.57,1.172,0,.081,.378],['成都','都江堰']]],
    south:[[poses[0],['泸水','邛都']],[poses[3],['滇池','味县']]],
    north:[[poses[0],['鸡鹿塞','高阙']],[poses[2],['五原','九原']]],
    heluo:[[poses[0],['弘农','汉函谷关']],[poses[2],['洛阳','孟津']]],
    han:[[poses[0],['房陵','上庸']],[[71,26.42,1.189,Math.PI,.075,.381],['襄阳','樊城']]],
    jing:[[poses[0],['江陵','公安']],[poses[2],['麦城','夷陵']]]
  }[zone];
  for(const part of [1,2])if(!process.argv[3]||+process.argv[3]===part)await live(part,...routes[part-1]);
  return
 }
await pose(poses[0]);await sample('start');
 await client.send('Page.startScreencast',{format:'jpeg',quality:83,everyNthFrame:2});
 await p.keyboard.down('w');await p.waitForTimeout(1650);await p.keyboard.up('w');await wait();await sample('forward');
 for(let i=0;i<poses.length;i++){
  if(i)await pose(poses[i]);
  for(let button of ['right','left']){
   await p.mouse.move(598,379);await p.mouse.down({button});
   await p.mouse.move(button==='right'?866:490,button==='right'?334:416,{steps:29});
   await p.mouse.up({button});await wait();await sample(button)
  }
  await p.mouse.move(647,375);
  for(let d of [-273,375]){await p.mouse.wheel(0,d);await wait();await sample('wheel')}
 }
 await client.send('Page.stopScreencast');
 log.frames=frames.length;log.duration=frames.at(-1).time-frames[0].time;
 fs.writeFileSync(dir+'walk.json',JSON.stringify(log,null,1));
 await encode(dir+'walk');
 async function encode(out){
 const encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','pipe:0',
 '-vf',process.env.V37?'format=yuv420p':'scale=960:540,format=yuv420p','-c:v','libx264','-crf',process.env.V37?'21':'25','-preset','veryfast','-movflags','+faststart',out+'.mp4'],{stdio:['pipe','ignore','inherit']});
 const done=once(encoder,'exit');
 let j=0;
 for(let i=0;i/24<=log.duration;i++){
  while(frames[j+1]&&frames[j+1].time-frames[0].time<=i/24)j++;
  if(!encoder.stdin.write(frames[j].jpg))await once(encoder.stdin,'drain')
 }
 encoder.stdin.end();assert.equal((await done)[0],0);
 }
 console.log(zone,frames.length,log.duration,log.navigation.filter(s=>s.conflicts.length||s.error||s.clear<=0).map(s=>[s.name,s.conflicts,s.clear]));
 assert.deepEqual(errors,[]);assert(log.navigation.every(s=>!s.conflicts.length&&!s.error&&s.clear>0))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
