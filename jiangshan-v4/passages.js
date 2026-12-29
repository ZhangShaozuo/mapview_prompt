'use strict';
// Intersections of the two independent geographic networks. Short beam bridges are
// restricted to tributaries; pair of landings and a ferry on broader streams.
const crossings=[];
function waterways(add){
 const bins=new Map(),index=(x,z)=>floor(x/30)+1000*floor(z/30);
 function segments(kind,fn){
  for(let road of lines)if(!!road.kind===kind){
   const p=road.points;
   for(let j=1;j<p.length;j++){
    let [x,z]=p[j-1],[u,v]=p[j];fn(x,z,u-x,v-z,road.w)
   }
  }
 }
 segments(true,(x,z,u,v,w)=>{
   let id=index(x,z);
   if(!bins.has(id))bins.set(id,[]);
   bins.get(id).push([x,z,u,v,w])
 });
 segments(false,(x,z,u,v)=>{
   let id=index(x,z);
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    let bin=bins.get(id+i+j*1000);if(!bin)continue;
    for(let [a,b,c,d,w] of bin){
      const det=u*d-v*c;if(abs(det)<.001)continue;
      let t=((a-x)*d-(b-z)*c)/det,k=((a-x)*v-(b-z)*u)/det;
      if(t<0||t>1||k<0||k>1)continue;
      const X=x+u*t,Z=z+v*t;
      if(crossings.some(p=>hypot(p.X-X,p.Z-Z)<3.3))continue;
      if(towns.some(p=>hypot(p.x-X,p.z-Z)<p.size*.89))continue;
      if(hypot(X-197,Z+2.7)<2.5)continue;
      const angle=Math.atan2(v,u),sn=abs(det)/hypot(u,v)/hypot(c,d),r=.57*w/max(.51,sn)+.074;
      let beam=w<.81&&r<1.05;
      crossings.push({X,Z,beam,w});
      add(X,Z,()=>{
        if(beam){
         let steps=ceil(r*2/.072);
         for(let q=0;q<=steps;q++){
           let l=r*(2*q/steps-1);
           origin(X+cos(angle)*l,Z+sin(angle)*l,angle);
           let h=.062+.064*sin(q*PI/steps);
           box(0,h-.03,0,2.1*r/steps,.033,.214,q%4?timber:0x986841);
           if(!(q%3))for(let s of [-1,1])box(0,-.14,.091*s,.019,h+.19,.021,timber);
           for(let s of [-1,1])box(0,h+.045,.091*s,2.2*r/steps,.009,.012,timber)
         }
        }else{
         for(let s of [-1,1]){
           origin(X+cos(angle)*s*r,Z+sin(angle)*s*r,angle);
           for(let i=0;i<8;i++){
             box(-s*i*.061,.012,0,.062,.046,.23,0xa36c40);
             if(i===1||i===7)for(let f of [-1,1])box(-s*i*.061,-.146,f*.1,.023,.271,.028,timber)
           }
           for(let j=0;j<3;j++)box(.07,.014,.23+j*.084,.12,.115,.076,0xb58b51)
         }
         vessel(X,Z,angle,1)
        }
      });
    }
   }
 })
}
function ledge(x,z,r,h,d,a){
 origin(x,z,a);
 let prev;
 for(let [v,k] of [[-.85,1.22],[.24,1.1],[.72,.92],[.96,.48]]){
   let rim=[];
   for(let i=0;i<7;i++){
     let q=i*PI*2/7,w=k*(.87+.21*rand());
     rim.push([r*(cos(q)*w-.14*v),h*(v+.094*rand()),sin(q)*d*w])
   }
   if(prev)for(let i=0;i<7;i++)face(prev[i],rim[i],rim[(i+1)%7],prev[(i+1)%7],i%2?0x807766:0x968672,4);
   prev=rim;
 }
 for(let i=1;i<6;i++)face(prev[0],prev[i],prev[i+1],prev[i+1],0xab9778,4)
}
function monuments(add){
 for(let s of sites.filter(s=>s.type==='隘'&&s.name.endsWith('关')||s.name==='剑阁'||s.name==='卢龙塞')){
   add(s.x,s.z,()=>{
    origin(s.x,s.z,0,.012);
    for(let side of [-1,1]){
      box(.245*side,-.09,0,.33,.276,.09,rammed,2);
      box(.121*side,-.043,0,.051,.331,.129,timber);
      for(let j=0;j<6;j++)box(side*(.155+j*.046),.151,0,.038,.092,.063,timber)
    }
    box(0,.233,0,.375,.056,.159,vermilion);roof(0,.284,0,.506,.117,.302,true)
   })
 }
 let {x,z}=byName.get('剑阁');
 add(x,z,()=>{
  seed=318;
  for(let side of [-1,1])for(let j=0;j<26;j++){
   let u=side*(1.01+j*.365),v=-.42*u-.22*sin(u*1.8);
   ledge(x+u,z+v-.055, .591,1.03+.71*rand(),.63,-.41);
   ledge(x+u,z+v-.605,.429,.32+rand()*.72,.455,-.41);
   for(let i=0;i<3;i++)ledge(x+u+.15*rand(),z+v-.78-.61*rand(),.17,.097+.22*rand(),.16,.28)
  }
 });
 let stone=byName.get('石门');
 add(stone.x,stone.z,()=>{
   seed=875;
   for(let i=-17;i<=17;i++){
    let u=i*.154;
    ledge(stone.x+.77-u*.156,stone.z+u,.318,1.1+rand()*.8,.281,.12)
   }
   for(let i=-42;i<=42;i++){
     let v=i*.059,x=stone.x-.007-.144*v+.062*sin(v*1.85),z=stone.z+v;
     let h=.191*(1-smooth(1.62,2.51,abs(v)));
     origin(x,z,.14,h);
     box(0,-.024,0,.227,.026,.061,i%11?0x905836:0xbc9357);
     if(i%4===0){
       box(.154,-.066,0,.591,.039,.054,timber);
       box(-.085,-.371,0,.042,.471,.039,0x6a4629);
       box(.346,-.15,.041,.062,.062,.071,0x3f392e)
     }
   }
   worker(stone.x+.212,stone.z-2.33,.13)
 });
 for(let [name,dx,dz] of [['五丈原',0,-2.7],['定军山',1.7,-3],['街亭',-1,-1.6],['都江堰',-1,-1]]){
   let t=byName.get(name);
   add(t.x,t.z,()=>{
    for(let i=-2;i<3;i++)village(t.x+dx+i*1.14,t.z+dz+sin(i)*.61,.36);
   })
 }
}
