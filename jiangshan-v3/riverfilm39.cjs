// Continuous offline inspection. Only the third take uses user input.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),{spawn}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert');
const {root,names}=require('./du39.cjs'),dir=root+(process.env.STUDY39?'final/':'D/'),data=fs.readFileSync(process.env.STUDY39||process.argv[2]||root+names.D+'.html');
const hash=require('crypto').createHash('sha256').update(data).digest('hex');
const route=[
 [-48.1,52.48,5.31,-2.397,.537,.204],
 [-46.86,54.32,3.29,-2.44,.67,.184],
 [-46.49,54.66,1.91,-2.39,.61,.167],
 [-45.93,54.81,2.46,-2.29,.779,.184],
 [-44.68,55.91,3.15,-2.599,.959,.194],
 [-44.539,56.68,2.88,-3.09,.911,.384],
 [-44.201,56.55,2.67,-2.694,.74,.237],
 [-43.8,56.916,2.19,-2.414,.46,.187],
 [-43.21,57.65,1.86,-2.481,.312,.176],
 [-42.72,58.23,1.546,-2.46,.321,.17],
 [-42.25,58.98,2.03,-2.553,.538,.183],
 [-41.06,61.52,3.62,-2.63,.808,.166],
 [-39.05,64.26,5.01,-2.405,.921,.195],
 [-36.77,65.32,4.734,-2.327,1.074,.22],
 [-36.92,66.25,3.61,-2.959,.859,.169],
 [-37.195,66.31,2.5,-3.611,.661,.154]
];
const P=(keys,f)=>{
 const t=f*(keys.length-1),i=Math.floor(t),j=t-i;
 const at=k=>keys[Math.min(keys.length-1,Math.max(0,k))];
 return at(i).map((b,k)=>{const a=at(i-1)[k],c=at(i+1)[k],d=at(i+2)[k];
 return b+.5*j*(c-a+j*(2*a-5*b+4*c-d+j*(3*(b-c)+d-a)))})
};
async function main(){
 const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'weir39-')),file=path.join(tmp,'三道.html');
 fs.writeFileSync(file,data);
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,130))});
 await p.goto(require('url').pathToFileURL(file).href,{timeout:120000});
 await p.waitForFunction('!first&&!document.getElementById("poster")');
 await p.keyboard.press('g');
 const client=await p.context().newCDPSession(p);
 let frames=[];
 client.on('Page.screencastFrame',({data,sessionId,metadata})=>{
  client.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
  frames.push({time:metadata.timestamp,jpg:Buffer.from(data,'base64')})
 });
 const pause=t=>p.waitForTimeout(t);
 for(const [name,duration] of [['down',47],['upstream',32],['hands',33]]){
  if(process.argv[3]&&!process.argv.slice(3).includes(name))continue;
  const live=name==='hands',keys=name==='down'?route:route.slice().reverse().map(([x,z,l,a,b,h])=>[x,z,l,a+Math.PI,b,h]);
  if(!live){
   const fail=await p.evaluate(rows=>rows.map((v,i)=>[i,clearance(eyeAt(v,v[5]))]).filter(r=>r[1]<.112),Array.from({length:601},(_,i)=>P(keys,i/600)));
   if(fail.length){console.log(name,'needs reframe',fail.length,fail[0],fail.at(-1));continue}
  }
  if(process.env.PROBE)continue;
  await p.evaluate(v=>{atlas.show(false);setView(v);invalid=true},live?[-45.28,55.42,6.72,-2.35,.738,.238]:keys[0]);
  await pause(530);frames=[];
  const events=[],track=[],out=dir+name;
  await client.send('Page.startScreencast',{format:'jpeg',quality:87,everyNthFrame:2});
  const t0=Date.now(),after=()=>Date.now()-t0;
  if(live){
   const roll=async(d,n,t)=>{events.push([after(),'wheel',d,n,t]);await p.mouse.move(640,360);for(let i=0;i<n;i++){await p.mouse.wheel(0,d);await pause(t)}};
   const hold=async(k,t)=>{events.push([after(),k,t]);await p.keyboard.down(k);await pause(t);await p.keyboard.up(k)};
   const orbit=async(x,y)=>{events.push([after(),'right',x,y]);await p.mouse.move(640,360);await p.mouse.down({button:'right'});await p.mouse.move(640+x,360+y,{steps:112});await p.mouse.up({button:'right'})};
   const snap=async()=>track.push([after(),...await p.evaluate(()=>[...cam,cameraY,clearance(eye),gl.getError()])]);
   await snap();await roll(-62,15,238);await pause(620);await orbit(306,-85);await snap();
   await hold('q',1258);await hold('e',1094);await snap();await orbit(-304,81);
   await roll(302,4,95);await pause(888);await snap();await roll(-303,5,93);await pause(699);
   await hold('w',1398);await hold('s',1425);await snap();await orbit(-334,28);
   await roll(84,11,151);await hold('a',711);await hold('d',663);await snap();
   while(after()<duration*1000){await hold('q',989);await hold('e',1047)}
   await snap()
  }else{
   while(after()<duration*1000){
    const t=after(),v=P(keys,Math.min(1,t/duration/1000));
    await p.evaluate(v=>{setView(v);invalid=true},v);track.push([t,...v]);await pause(16)
   }
  }
  await pause(454);await client.send('Page.stopScreencast');
  const seconds=frames.at(-1).time-frames[0].time;
  fs.writeFileSync(out+'.json',JSON.stringify({hash,live,seconds,frames:frames.length,events,track,errors}));
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','pipe:0','-vf','format=yuv420p','-c:v','libx264','-crf','21','-preset','veryfast','-movflags','+faststart',out+'.mp4'],{stdio:['pipe','ignore','inherit']});
  const done=once(ff,'exit');
  let j=0;
  for(let k=0;k/24<=seconds;k++){
   while(frames[j+1]&&frames[j+1].time-frames[0].time<=k/24)j++;
   if(!ff.stdin.write(frames[j].jpg))await once(ff.stdin,'drain')
  }
  ff.stdin.end();assert.equal((await done)[0],0);console.log(name,seconds,frames.length,errors);
  assert(seconds>=duration-1&&errors.length===0)
 }
 }finally{await b.close();fs.unlinkSync(file);fs.rmdirSync(tmp)}
}
main().catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1})
