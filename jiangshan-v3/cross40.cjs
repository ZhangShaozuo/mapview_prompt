// Cross distance thresholds on the production path. No camera movement
// constraints, shader constants, buffers or draw decisions are changed.
const {plate,run}=require('./plates37.cjs'),base='evidence/v39/',assert=require('node:assert/strict');
function pair({x,z,kind,angle}){
 const nearest=c=>(c.x-x)**2+(c.z-z)**2;
 const target=kind==='trees'||kind==='model'?
  objects.filter(c=>active(c.layer)&&(kind==='trees'?c.trees.length:c.index.length)).sort((a,b)=>nearest(a)-nearest(b))[0]:
  land.filter(c=>!c.ext).sort((a,b)=>nearest(a)-nearest(b))[0];
 const tx=target.x,tz=target.z,h=ground(tx,tz)+.24,pitch=.737;
 const limit={land:56,distant:112,model:65,trees:62,detail:22}[kind];
 // Mesh distance is measured to the chunk centre at height zero.
 const center=kind==='detail'?limit:sqrt(limit*limit-(h*cos(pitch))**2)-h*sin(pitch);
 const width=gl.drawingBufferWidth,heightPx=gl.drawingBufferHeight,pixels=width*heightPx;
 function capture(step){
  const pose=[tx,tz,center+step*.00001,angle,pitch,h];
  setView(pose);now=.375;render();
  const buf=new Uint8Array(pixels*4);
  gl.readPixels(0,0,width,heightPx,gl.RGBA,gl.UNSIGNED_BYTE,buf);
  const dist=kind==='detail'?span:hypot(eye[0]-tx,eye[1],eye[2]-tz);
  if(gl.getError()||!target.mesh&&kind!=='trees'||kind==='trees'&&!target.forest)throw Error('missing '+kind);
  return {buf,dist,pose}
 }
 function delta(a,b){
  let changed=0,peak=0,total=0,most=0,region=null;
  const width16=Math.ceil(width/16),counts=new Uint16Array(width16*Math.ceil(heightPx/16));
  for(let i=0;i<pixels;i++){
   const j=i*4;
   const contrast=max(abs(a.buf[j]-b.buf[j]),abs(a.buf[j+1]-b.buf[j+1]),abs(a.buf[j+2]-b.buf[j+2]));
   total+=contrast;peak=max(peak,contrast);
   if(contrast>=16){
    changed++;
    const col=floor((i%width)/16),row=floor((heightPx-1-floor(i/width))/16);
    const n=++counts[row*width16+col];
    if(n>most){most=n;region=[col*16,row*16]}
   }
  }
  return {changed,peak,most,region,mean:total/pixels}
 }
 capture(-4);
 const left=capture(-3),a=capture(-1),b=capture(1),right=capture(3);
 if(!(a.dist<limit&&b.dist>limit)||!visible(target,1))throw Error('no crossing '+kind+' '+a.dist+' '+b.dist);
 return {kind,limit,before:a.dist,after:b.dist,angle,pose:b.pose,controlLeft:delta(left,a),cross:delta(a,b),controlRight:delta(b,right)}
}
run(async browser=>{
 for(const k of process.argv.slice(2)){
  const shots=require('./'+base+k+'/map/'+k+'-after.json').shots;
  const [x,z]=Object.values(shots)[0].pose;
  process.env.STUDY39=base+k+'/'+require('./'+k+'.cjs').name+'整肃试游.html';
  const work=process.env.PROBE40;
  if(work)process.env.STUDY39=base+'speed/'+work+'/'+k+'.html';
  await plate(browser,k,'zoom',base+'speed/'+(work?work+'/':'')+k,async (p,shot,log)=>{
   log.rows=[];
   for(const kind of ['detail','land','trees','model','distant']){
    for(const angle of [.437,-2.705]){
     const r=await p.evaluate(pair,{x,z,kind,angle});
     assert(r.before<r.limit&&r.after>r.limit);
     log.rows.push(r);
     if(angle>0)await shot(work&&k==='north'&&kind==='land'?'nearTerrain':kind,r.pose);
    }
   }
   console.log(k,log.rows.map(r=>r.kind+' '+r.cross.changed+'/'+r.cross.most).join(', '));
  })
 }
}).catch(e=>{console.error(e.stack.slice(0,620));process.exitCode=1});
