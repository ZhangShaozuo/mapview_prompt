'use strict';
// Controls are offsets from a travelled path, not unconnected ornamental gates.
const passChecks=[];
function saddle(route,x,z,angle){
 const path=roads.find(v=>v.name===route).path;
 [x,z]=path.reduce((p,q)=>hypot(q[0]-x,q[1]-z)<hypot(p[0]-x,p[1]-z)?q:p);
 layer='pass';
 keep38(route==='金牛'?(z>10?'葭萌关':'阳平关'):route==='陈仓'?'散关':route==='白水'?'白水关':route==='崤函'?'汉函谷关':route,x,z,angle).forEach((run,i)=>passChecks.push({route,sign:i?1:-1,run}));
 layer='always'
}
saddle('金牛',22,1.13,-1.718);
saddle('白水',-7.1,13,.282);
saddle('陈仓',28.44,-29.03,-2.463);
saddle('潼关',103,-27.75,1.55);
saddle('金牛',5.47,18.92,.98);
port(6.27,23.47,-.18,.87);
boat(7.59,23.17,1.44,.96);boat(7.37,24.63,1.72,.67);
// Trail traffic follows arc length so hairpins do not collect people.
function train(name,x,z,count,spacing,foot=false){
 const path=roads.find(r=>r.name===name).path;
 let d=0,k=0;
 for(let i=path.findIndex(([a,b])=>hypot(x-a,z-b)<.24)+1;i>0&&i<path.length&&k<count;i++){
   const [a,b]=path[i-1],[u,v]=path[i],l=hypot(u-a,v-b);
   if((d+=l)<spacing||sample(water,a,b)<.39)continue;
   const angle=Math.atan2(u-a,b-v);
   if(k%4===0||foot)figure(a,b,pick([hemp,ochre,iron]),angle,undefined,true);
   else animal(a,b,ground(a,b)-.017,angle,pick([wood,0x583627,0x9a6440]));
   d=0;k++
 }
}
train('傥骆',54.8,-16.51,10,.44);
train('斜谷',33.53,-17.08,9,.4);
train('陈仓',26,-27,6,.56);
train('子午',68.07,-15.6,8,.39,true);
train('金牛',13.7,10.6,11,.41);
train('白水',-8.32,16.82,8,.43);
train('潼关',98,-28.33,6,.49);

// Down from the Mianyang threshing yards to the Han.
{
 // The single pier is now built with the ramp in plains.js.
 for(let v=1.82;v<2.67;v+=.064){
  area(26,v,.158,.16,(i,a,b)=>{if(a*a+b*b<.021){maps[4*i+1]=211;fields[4*i+3]=0}})
 }
 figure(25.61,2.247,hemp,.18,undefined,true);
 figure(26.54,2.365,hemp,-.37,undefined,true);
}
// Extra-mural loading yards leave a cart-width in front of each gate.
function yard(x,z,angle,kind){
  base(x,ground(x,z),z,angle);
  box(0,-.183,0,.74,.226,.397,0x937657,3);
  if(kind==='grain'){
    for(let s of [-1,1])for(let t of [-1,1])box(s*.24,.043,t*.104,.063,.135,.056,wood);
    house(0,.167,0,.603,.282,.211,0,true)
  }else{
    for(let s of [-1,1])for(let t of [-1,1])box(.297*s,.04,.137*t,.024,.238,.026,wood);
    roof(0,.273,0,.764,.44,.082,kind==='market'?0xaa4c2a:0x907046,false);
    for(let j=-2;j<3;j++)box(j*.116,.052,.062,.096,.098,.13,j%2?ochre:wood,6)
  }
}
for(let j=0;j<3;j++){
  yard(35.29+j*.87,.013,0,'grain');
  yard(4.38+j*.817,-34.48,.027,'market');
  figure(4.23+j*.68,-34.11,pick([hemp,shu,iron]),1.2,undefined,true);
  yard(36.12+j*.83,-34.42,0,'relay');
  figure(6.03+j*.219,23.74-j*.112,hemp,1.25,undefined,true)
}
train('陈仓',34,-36,2,.43);
train('汉中',34,2,1,.42);
train('白水',2,22,3,.4);
for(const [u,v] of [[-35.54,70.5],[-41.4,69],[34.5,-2.5],[52,-31],[42,-34.5]]){
 for(let j=0;j<4;j++){
   let x=u+j*.519,z=v+sin(j*3.63)*.57;
   if(fields[at(x,z)*4+3]>94)figure(x,z,j%2?hemp:ochre,.31,undefined,true)
 }
}
// Only the cut terrain channels carry irrigation water.
// Drain uphill, retain the outer edge. No wall through a ford or a town.
for(const {name,path,w} of roads){
 if(!['金牛','阴平','子午','陈仓','傥骆','陇右','斜谷','白水'].includes(name))continue;
 for(let j=1;j<path.length;j++){
   const [x,z]=path[j-1],[u,v]=path[j],a=atan2(v-z,u-x),l=hypot(u-x,v-z);
   if(sample(water,x,z)<.5||sample(pad,x,z)<.62||l<.045||hypot(x,z-30)<1)continue;
   const edge=(p,t)=>[p[0]-sin(a)*t,p[1]+cos(a)*t];
   const side=ground(...edge([x,z],.31))>ground(...edge([x,z],-.31))?1:-1;
   const rise=ground(u,v)-ground(x,z),y=ground(x,z);
   if(abs(rise)>.46*l){
     base(x,y,z,a);
     for(let k=0;k<2;k++)box(l*(.25+.5*k),rise*(.25+.5*k)-.043,0,.52*l,.064,w*1.69,0x928369,4)
   }
   if(abs(y-sample(natural,x,z))<.158||ground(...edge([x,z],-side*.36))>y-.11)continue;
   revet([[...edge([x,z],-side*(w+.041)),y],[...edge([u,v],-side*(w+.041)),y+rise]],.044,.023,0x817260,4);
   base(x,y,z,a);
   limb([0,.009,side*(w+.01)],[l,rise+.009,side*(w+.01)],.015,.014,0x594935,4)
 }
}
