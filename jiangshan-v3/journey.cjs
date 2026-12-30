// Deterministic flight through the offline map, no cuts. Encode the actual
// framebuffer with Chromium WebCodecs. One silent VP8 cluster per route.
const {chromium}=require('playwright'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const key=process.argv[2],book=require('./'+key+'.cjs'),dir='evidence/v35/'+key+'/';
const fps=12,width=480,height=270,frames=96;
function mux(packets){
 const num=(x,n=1)=>{const b=Buffer.alloc(n);b.writeUIntBE(x,0,n);return b};
 const el=(tag,...data)=>{
   const payload=Buffer.concat(data),l=payload.length,n=l<127?1:l<16383?2:3;
   return Buffer.concat([Buffer.from(tag,'hex'),num(l+2**(7*n),n),payload])
 };
 const duration=Buffer.alloc(8);duration.writeDoubleBE(1000*frames/fps);
 const header=el('1a45dfa3',el('4286',num(1)),el('42f7',num(1)),el('42f2',num(4)),el('42f3',num(8)),el('4282',Buffer.from('webm')),el('4287',num(2)),el('4285',num(2)));
 const info=el('1549a966',el('2ad7b1',num(1000000,3)),el('4d80',Buffer.from('JSX')),el('5741',Buffer.from('JSX')),el('4489',duration));
 const tracks=el('1654ae6b',el('ae',el('d7',num(1)),el('73c5',num(1)),el('83',num(1)),el('86',Buffer.from('V_VP8')),el('23e383',num(Math.round(1e9/fps),4)),el('e0',el('b0',num(width,2)),el('ba',num(height,2)))));
 const cluster=el('1f43b675',el('e7',num(0)),...packets.map(([t,k,b])=>el('a3',num(129),num(Math.round(t/1000),2),num(k?128:0),Buffer.from(b,'base64'))));
 return Buffer.concat([header,el('18538067',info,tracks,cluster)])
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width,height},offline:true});
 await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
 await p.goto(pathToFileURL('江山行-'+book.name+'.html').href,{timeout:240000});
 let logs=process.env.ROUTE?JSON.parse(fs.readFileSync(dir+'flight.json','utf8')):{};
 for(const [name,route] of Object.entries(book.films)){
   if(name==='divide'||process.env.ROUTE&&name!==process.env.ROUTE)continue;
   const {packets,...log}=await p.evaluate(async({key,route,name,width,height,fps,frames})=>{
     if(key==='three')select(2,1);
     if(key==='south')select(name==='lu'?1:2,1);
     changeSeason(key==='south'&&name==='lu'?1:2);
     atlas.show(false);dusk=0;
     const packets=[],errors=[],path=[route[0]],flight=[];
     const encoder=new VideoEncoder({output:chunk=>{
       const bytes=new Uint8Array(chunk.byteLength);
       chunk.copyTo(bytes);let s='';
       for(let i=0;i<bytes.length;i+=4096)s+=String.fromCharCode(...bytes.subarray(i,i+4096));
       packets.push([chunk.timestamp,chunk.type==='key',btoa(s)])
     },error:e=>errors.push(e.message)});
     encoder.configure({codec:'vp8',width,height,framerate:fps,bitrate:238000,latencyMode:'realtime'});
     curve(route,.025,(_,p)=>path.push(p));
     // Ease above the actual mountain silhouette before the bend. Test
     // swept samples too, not just the original control points.
     const lift=path.map(v=>{
       let y=v[5],e=eyeAt(v,y);
       y+=max(0,floorAt(e[0],e[2])+.24-e[1]);
       while(clearance(eyeAt(v,y))<.09&&y<14)y+=.09;
       return y-v[5]
     });
     for(let i=0;i<frames;i++){
       const index=Math.round(i*(path.length-1)/(frames-1)),v=path[index].slice();
       let rise=0;
       for(let j=0;j<path.length;j++)rise=max(rise,lift[j]*ease(250,18,abs(j-index)));
       v[5]+=rise;
       while(clearance(eyeAt(v,v[5]))<.08&&v[5]<14)v[5]+=.085;
       setView(v);now=.375+i/fps;movingView=true;render();
       flight.push([...eye,clearance(eye)].map(n=>+n.toFixed(4)));
       const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps)});
       encoder.encode(frame,{keyFrame:i%48===0});frame.close();
       if(encoder.encodeQueueSize>6)await encoder.flush()
     }
     await encoder.flush();encoder.close();
     return {packets,errors,flight,error:gl.getError(),size:[canvas.width,canvas.height],chapter,season}
   },{key,route,name,width,height,fps,frames});
   if(log.flight.some(v=>v[3]<.04)||log.error||log.errors.length||packets.length!==frames)throw Error(JSON.stringify(log.errors)+packets.length);
   const file=dir+name+'.webm',data=mux(packets);fs.writeFileSync(file,data);
   const playback=await p.evaluate(async url=>{
     let v=document.createElement('video');v.muted=true;v.src=url;await v.play();
     const result=[v.videoWidth,v.videoHeight,v.duration];v.pause();return result
   },pathToFileURL(file).href);
   logs[name]={...log,playback,fps,frames};console.log(name,data.length,playback);
   fs.writeFileSync(dir+'flight.json',JSON.stringify(logs))
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
