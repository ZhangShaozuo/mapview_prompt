// Follow explicit cargo lanes at eye height, using the actual camera solver.
// Report the first obstruction. No auto-climb and no invisible bypass.
const {run,plate}=require('./plates37.cjs');
const routes={
 three:['南郑西门到郡署',.466,[[34.53,2],[37,2],[37,1.45]]],
 north:['鸡鹿塞南北',null,[[-54.9,-29.21],[-54.9,-30.76]]],
 south:['湖埠西门到仓街',3.747,[[-33.49,72],[-31.9,72],[-30.271,72]]],
 heluo:['关仓道穿弘农北门至郡院',.466,[[-65,-32.91],[-65,-31],[-65,-30.514]]],
 han:['汉水栈埠到襄阳西仓',.466,[[71,25.56],[71,27.09],[70.199,27.09]]],
 jing:['江津中埠到江陵仓门',.466,[[47,37.96],[47,35.7],[46.263,35.7],[46.263,34.62]]]
};
run(async b=>{
 for(const key of process.argv.slice(2))await plate(b,key,'cargo',(process.env.RESULT_DIR||'evidence/v37/')+key+'/cargo',async(p,shot,log)=>{
  const [name,y,route]=routes[key];Object.assign(log,{name,y,route});
  log.runs=await p.evaluate(({y,route})=>[1,-1].map(sign=>{
   const stops=sign<0?route.slice().reverse():route,poses=[],samples=[];
   let last;
   for(let j=1;j<stops.length;j++){
    const [x,z]=stops[j-1],[u,v]=stops[j],m=ceil(hypot(u-x,v-z)/.024),a=atan2(x-u,z-v);
    for(let i=last===undefined?0:-18;i<=m;i++){
     const r=max(0,i/m),X=mix(x,u,r),Z=mix(z,v,r),h=y??(ground(X,Z)+.176);
     const yaw=i<0?mix(last,a,(i+19)/19):a;
     const pose=[X-.34*sin(yaw),Z-.34*cos(yaw),.34,yaw,0];
     if(!samples.length)setView([...pose,h]);
     const ok=travel(pose,h),eye=eyeAt(cam,cameraY),d=clearance(eye),err=hypot(eye[0]-X,eye[2]-Z);
     samples.push([X,Z,d,err,ok]);if(!ok||err>.005||d<.043)return {sign,fail:samples.at(-1),samples,poses};
     if(i===0||i===m||i===Math.round(m/2))poses.push([...cam,cameraY])
    }
    last=a
   }
   return {sign,samples,poses}
  }),{y,route});
  for(const r of log.runs){
   console.log(key,r.sign,r.samples.length,r.fail||'ok');
   for(const [i,v] of r.poses.entries())await shot((r.sign>0?'in':'out')+i,v)
  }
 })
}).catch(e=>{console.error(e.stack.slice(0,400));process.exitCode=1})
