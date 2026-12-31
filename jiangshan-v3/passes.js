'use strict';
// Controls are offsets from a travelled path, not unconnected ornamental gates.
const passChecks=[];
function saddle(route,x,z,angle,left,right,style,scale){
 const path=roads.find(v=>v.name===route).path;
 [x,z]=path.reduce((p,q)=>hypot(q[0]-x,q[1]-z)<hypot(p[0]-x,p[1]-z)?q:p);
 const atWall=(u,v=0)=>[x+u*cos(angle)-v*sin(angle),z+u*sin(angle)+v*cos(angle)];
 const tall=style==='earth',timber=style==='pale',h=scale*.48;
 const floorY=ground(x,z);
 layer='pass';
 for(const sign of [-1,1]){
   const reach=sign<0?left:right,run=[];
   const toe=d=>atWall(sign*d,tall?0:.06*max(0,d-.66));
   const limit=tall&&sign>0?2.46:reach;
   for(let d=.204;d<=limit;d+=.064){
     const [a,b]=toe(d),y=ground(a,b);
     if(sample(water,a,b)<-.052)break;
     const cliff=y-floorY>h*.9&&y-ground(...toe(d-.128))>.115;
     if(cliff&&run.length){run.push([a,b,run.at(-1)[2]]);break}
     run.push([a,b,y]);
     if(tall&&d>2.8&&y<floorY-.81)break
   }
   if(run.length>1){
     const color=tall?0xab8559:timber?0x795339:0x91816d;
     battered(run,timber?.068:tall?.158:.121,timber?.115:h,color,!tall&&!timber);
     for(let j=1;j<run.length;j++){
       let [a,b,y]=run[j],[u,v,g]=run[j-1];
       const tilt=atan2(b-v,a-u);
       base(a,0,b,tilt);
       if(timber){
         box(0,y-.08,0,.056,h+.08+.017*sin(j),.081,wood,6);
         limb([-.072,g+.23,.049],[.008,y+.23,.049],.018,.018,ochre,6)
       }else if(j%3!==0)box(0,y+h-.041,-.043,.069,.134,.065,color,3)
     }
     passChecks.push({route,sign,run})
   }
   for(const k of [-1,1]){
     const [u,v]=atWall(sign*.214,k*.108),bottom=ground(u,v)-.115;
     base(u,bottom,v,angle);
     box(0,0,0,.05,floorY+.501-bottom,.054,wood,6)
   }
 }
 base(x,floorY,z,angle);
 box(0,.468,0,.538,.069,.37,wood,6);
 if(!timber){
   for(let u of [-1,1])for(let v of [-1,1])box(.204*u,.53,.117*v,.03,.188,.03,wood);
   roof(0,.69,0,.708,.478,.138,tall?slate:0x826044,true)
 }
 for(const [u,v] of (tall?[[.8,-.41]]:timber?[[1.264,-.37],[-.86,.67]]:[[-.56,0],[.82,.5]])){
   let [a,b]=atWall(u,v);
   if(sample(water,a,b)<.33||sample(road,a,b)<.33)continue;
   const foot=[-.215,.215].flatMap(dx=>[-.207,.207].map(dz=>ground(a+dx,b+dz)));
   if(max(...foot)-min(...foot)>.245)continue;
   base(a,ground(a,b),b,angle);
   box(0,-.36,0,.409,h+.35,.366,tall?0x9d734a:0x91745a,3);
   house(0,h-.01,0,.389,.355,.199,tall?1:0,timber);
   if(!timber){
     layer='watch';standard(a+.12,b,route==='金牛'?shu:wei,h+.71);layer='pass'
   }
 }
 layer='always'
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

// Down from the Mianyang threshing yards to the Han.
{
 const x=25.88;
 let z=1.94;
 while(z<4&&sample(water,x,z)>.08)z+=.02;
 for(let v=1.82;v<z;v+=.064){
  const u=x+.26*sin((v-1.82)*2.85);
  area(u,v,.158,.16,(i,a,b)=>{if(a*a+b*b<.021){maps[4*i+1]=211;fields[4*i+3]=0}});
 }
 for(let i=0;i<10;i++){
  const v=z-.17+i*.079;base(x,.162,v);
  box(0,-.044,0,.306,.05,.076,0x906137,6);
  if(i%4===0)for(let s of [-1,1])box(.113*s,-.64,0,.029,.767,.029,wood)
 }
 boat(x+.36,z+.441,.137,.68);
 for(let j=0;j<3;j++)figure(x-.32-.125*j,z-.22-j*.12,hemp,.85,undefined,true)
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
