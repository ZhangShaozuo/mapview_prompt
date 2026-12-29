'use strict';
// Controls are offsets from a travelled path, not unconnected ornamental gates.
function saddle(route,x,z,angle,left,right,style,scale){
 const path=roads.find(v=>v.name===route).path;
 [x,z]=path.reduce((p,q)=>hypot(q[0]-x,q[1]-z)<hypot(p[0]-x,p[1]-z)?q:p);
 const atWall=(u,v=0)=>[x+u*cos(angle)-v*sin(angle),z+u*sin(angle)+v*cos(angle)];
 const tall=style==='earth',timber=style==='pale',h=scale*.48;
 for(const sign of [-1,1]){
   const reach=sign<0?left:right;
   for(let d=.203;d<reach;d+=.106){
     const [a,b]=atWall(sign*(d+.052),.09*max(0,d-.72));
     if(sample(water,a,b)<-.05)break;
     base(a,ground(a,b),b,angle);
     if(timber||d>1.12&&!tall){
       for(const u of [-.027,.027])box(u,-.19,0,.049,.19+h*range(.74,.94),.07,wood,6);
       box(0,.157,.048,.119,.04,.039,ochre,6)
     }else{
       box(0,-.31,0,.114,h+.25,.207,tall?0xb28a5b:stone,3);
       box(0,h-.064,-.067,.074,.094,.066,0x966d48,3);
       box(0,h*.48,-.104,.109,.016,.012,wood);
     }
   }
   const [a,b]=atWall(sign*.214);
   base(a,ground(a,b),b,angle);
   for(const k of [-1,1])box(0,-.12,k*.108,.044,.67,.045,wood,6);
 }
 base(x,ground(x,z),z,angle);
 box(0,.468,0,.538,.069,.37,wood,6);
 if(!timber){
   for(let u of [-1,1])for(let v of [-1,1])box(.204*u,.53,.117*v,.03,.188,.03,wood);
   roof(0,.69,0,.708,.478,.138,tall?slate:0x826044,true)
 }
 for(const [u,v] of (tall?[[.57,0],[.72,-.75]]:timber?[[.96,-.04],[-.71,.73]]:[[-.56,0],[.82,.5]])){
   let [a,b]=atWall(u,v);
   if(sample(water,a,b)<.24||sample(road,a,b)<.19)continue;
   base(a,ground(a,b),b,angle);
   box(0,-.36,0,.409,h+.35,.366,tall?0x9d734a:0x91745a,3);
   house(0,h-.01,0,.389,.355,.199,tall?1:0,timber);
   if(!timber){
     layer='watch';standard(a+.12,b,route==='金牛'?shu:wei,h+.71);layer='always'
   }
 }
}
saddle('金牛',22,1.13,-1.718,.83,1.54,'stone',1);
saddle('白水',-7.1,13,.282,2.41,2.4,'pale',.9);
saddle('陈仓',28.44,-29.03,-2.463,1.12,2.07,'stone',.8);
saddle('潼关',103,-30.35,1.723,.53,1.19,'pale',.78);
saddle('塬关',103,-27.75,1.55,1.43,2.72,'earth',1.18);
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
train('潼关',99,-30.56,6,.49);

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
   let x=u+j*.21,z=v+sin(j)*.28;
   if(fields[at(x,z)*4+3]>94)figure(x,z,j%2?hemp:ochre,.31,undefined,true)
 }
}
// Field offtakes on the low side of the irrigation network.
let sluices=[];
area(-37,68,6,6,(i,u,v)=>{
 if(fields[i*4+3]<145||water[i]>.54||road[i]<.19)return;
 const x=u-37,z=v+68;
 if(sluices.some(p=>hypot(x-p[0],z-p[1])<2))return;
 const angle=atan2(water[i-W]-water[i+W],water[i-1]-water[i+1]);
 const y=height[i]+.029;
 base(x,y,z,angle);
 for(let s of [-1,1]){
   box(.214,-.086,s*.058,.57,.102,.031,wood,6);
   box(.315,-.28,s*.079,.038,.44,.037,wood)
 }
 box(.21,-.011,0,.59,.015,.09,0x719490);
 box(.317,.086,0,.052,.043,.212,ochre);
 sluices.push([x,z])
});