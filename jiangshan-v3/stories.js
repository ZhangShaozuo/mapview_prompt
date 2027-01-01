'use strict';
// Layer IDs are separate from season. Only one of the three campaigns can be active.
let chapter=0,phase=0,hideFort=false,hideArmy=false;
function active(tag){
  if(tag==='always')return true;
  if(tag==='pass')return !hideFort;
  if(tag==='gate')return !hideFort&&chapter!==1;
  if(tag==='barrier')return !hideFort&&chapter===2;
  if(tag==='span')return chapter!==0||!phase;
  if(hideArmy)return false;
  if(tag==='watch')return !hideFort;
  return tag===[234,228,263][chapter]+''||tag===chapter+'.'+phase;
}
const ochre=0xb08851,iron=0x34383a,hemp=0xc1aa76,coal=0x32291f,shu=0x983c29,wei=0x3d5466;
function limb(a,b,r,t,c,n=6){
  let [dx,dy,dz]=b.map((v,i)=>v-a[i]),l=hypot(dx,dy,dz)||1,q=hypot(dx,dz);
  let u=q?[dz/q,0,-dx/q]:[1,0,0],v=[dy*u[2]/l,(dz*u[0]-dx*u[2])/l,-dy*u[0]/l];
  const point=(p,i,r)=>p.map((s,j)=>s+r*(cos(i*2*PI/n)*u[j]+sin(i*2*PI/n)*v[j]));
  let top=[];
  for(let i=0;i<n;i++){
    let e=point(b,i,t),f=point(b,i+1,t);
    quad(point(a,i,r),point(a,i+1,r),f,e,c);top.push(e);
  }
  for(let i=2;i<n;i++)quad(top[0],top[i-1],top[i],top[i],c);
}
function jar(x,y,z){
  limb([x,y,z],[x,y+.053,z],.033,.045,0xb27144,9);
  limb([x,y+.053,z],[x,y+.082,z],.045,.027,0x985036,9);
  limb([x,y+.083,z],[x,y+.086,z],.023,.023,0x38231a,9);
}
function figure(x,z,color=shu,a=0,y=ground(x,z)-.009,carry=false){
  base(x,y,z,a); // Local forward is -z
  for(let s of [-1,1]){
    limb([.019*s,0,.019*s],[.017*s,.087,0],.013,.017,0x483c35);
    box(.019*s,.004,.019*s-.01,.024,.012,.043,coal);
    limb([.03*s,.144,0],[.052*s,.097,-.017],.016,.012,color);
  }
  limb([0,.065,0],[0,.124,0],.048,.032,color,8);
  limb([0,.109,0],[0,.161,0],.031,.042,color===hemp?ochre:0x48423a,8);
  limb([0,.101,0],[0,.111,0],.041,.04,coal);
  limb([0,.158,0],[0,.202,-.004],.024,.026,0xc28c60,8);
  if(carry){
    limb([0,.193,0],[0,.22,0],.062,.009,ochre,9);
    box(0,.152,.003,.264,.009,.014,wood);
    for(let s of [-1,1]){
      for(let b of [-1,1])limb([s*.104,.15,0],[s*.104,.088,.031*b],.002,.002,hemp,4);
      jar(.104*s,.018,0);
    }
  }else{
    limb([0,.186,0],[0,.22,0],.033,.019,iron,8);
    limb([0,.218,0],[0,.239,.01],.011,.006,color);
    limb([.055,0,-.02],[.055,.359,-.02],.004,.004,wood,4);
    limb([.055,.35,-.02],[.055,.394,-.02],.011,.001,0xa99d85,4);
    box(-.049,.058,-.041,.061,.104,.019,color);
  }
}
function animal(x,z,y,a,c){
  base(x,y,z,a);
  for(let s of [-1,1])for(let t of [-1,1]){
    let k=.036*s*t;
    limb([.038*s,.008,.092*t+k],[.043*s,.132,.092*t],.012,.022,c);
    box(.038*s,0,.092*t+k,.027,.019,.033,coal);
  }
  limb([0,.152,-.122],[0,.151,.116],.059,.064,c,10);
  limb([0,.15,-.097],[0,.246,-.158],.056,.032,c,8);
  limb([0,.243,-.146],[0,.194,-.225],.039,.023,c,8);
  for(let s of [-1,1])limb([s*.017,.258,-.156],[s*.025,.298,-.149],.012,.003,c);
  limb([0,.174,.127],[.012,.051,.171],.016,.011,coal);
  box(0,.211,0,.143,.019,.141,0x723523);
  for(let s of [-1,1]){
    box(.072*s,.141,.01,.045,.102,.133,0xc59a59);
    for(let j of [-1,1])box(.072*s,.137,.01+.039*j,.049,.108,.009,wood);
  }
}
function wagon(x,z,a){
  base(x,ground(x,z),z,a);
  box(0,.092,0,.254,.029,.39,wood,6);
  for(let s of [-1,1]){
    box(s*.084,.077,-.32,.024,.022,.51,wood);
    box(s*.12,.108,0,.015,.09,.387,0xa27849);
    for(let k=0;k<12;k++){
      const rim=j=>[s*.151,.112+.107*cos(j*PI/6),.107*sin(j*PI/6)];
      limb(rim(k),rim(k+1),.013,.013,coal,4);
      if(k%2===0)limb([s*.151,.112,0],rim(k),.006,.006,ochre,4);
    }
  }
  for(let j=-1;j<=1;j++)limb([-.11,.194,j*.123],[.11,.194,j*.123],.06,.06,hemp,8);
  box(0,.241,0,.14,.045,.302,0x997241);
}
function tent(x,z,a=0){
  base(x,ground(x,z)-.032,z,a);
  let c=pick([0xb29469,0xd1b886,0xa78a5d]);
  for(let s of [-1,1]){
    let b=[[s*.25,0,.31],[s*.25,0,-.31],[0,.348,-.273],[0,.348,.274]];
    quad(...(s>0?b:b.reverse()),c,6);
    limb([s*.25,-.05,.315],[0,.352,.275],.009,.012,wood,4);
    quad([s*.26,0,.308],[s*.049,0,.308],[0,.348,.274],[0,.348,.274],c);
    quad([s*.26,0,-.308],[0,0,-.308],[0,.348,-.274],[0,.348,-.274],c);
  }
  box(0,.34,0,.018,.019,.688,wood);
}
function stakes(x,z,u,v,h=.221,c=0x69442a){
  let steps=ceil(hypot(x-u,z-v)/.089);
  for(let j=0;j<=steps;j++){
    let a=mix(x,u,j/steps),b=mix(z,v,j/steps);
    base(a,ground(a,b)-.061,b);
    limb([0,0,0],[0,h+range(.041,.093),0],.043,.033,c,5);
    limb([0,h+.041,0],[0,h+.13,0],.034,.002,ochre,5);
  }
}
function standard(x,z,c=shu,h=.73){
  if(reviewMode==='quiet'||reviewMode==='forms')return;
  base(x,ground(x,z),z,.27);
  box(0,-.04,0,.018,h+.11,.018,wood);
  for(let s of [-1,1]){
    let p=[[0,h,0],[.26,h-.056,.037],[.232,h-.342,.018],[0,h-.264,0]];
    quad(...(s===1?p:p.reverse()),c,6);
  }
}
// Bedded sandstone: neighbouring segments share a strike, not a repeated cone.
function block(x,y,z,r,h,d,a,c,lean=0){
  base(x,y,z,a);
  const shape=[[-1,-.57],[-.53,-1],[.79,-.9],[.98,-.37],[.91,.67],[.37,.96],[-.61,.83],[-.94,.28]];
  let prev;
  for(let [t,w] of [[-.43,.91],[.08,1],[.58,.94],[.91,.87],[1,.64]]){
    let edge=shape.map(([u,v])=>[u*r*w+lean*t+r*range(-.068,.068),t*h+u*h*.055+range(-.042,.042)*h,v*d*w]);
    if(prev)for(let i=0;i<8;i++)quad(prev[i],edge[i],edge[(i+1)%8],prev[(i+1)%8],c,4);
    prev=edge;
  }
  for(let i=2;i<8;i++)quad(prev[0],prev[i],prev[i-1],prev[i-1],c,4);
}
// Closed trapezoidal strip. Heights are absolute. Both outside edges and
// the middle bear on the terrain, even where the section crosses a gully.
function revet(path,width,h,color,kind=3){
 let last;
 for(let i=0;i<path.length;i++){
   const [x,z]=path[i],p=path[max(0,i-1)],q=path[min(path.length-1,i+1)];
   const a=atan2(q[1]-p[1],q[0]-p[0]),cx=-sin(a)*width,cz=cos(a)*width;
   const top=(path[i][2]??ground(x,z))+h;
   const foot=min(ground(x,z),ground(x+cx,z+cz),ground(x-cx,z-cz))-.09;
   const next=[[x-cx,foot,z-cz],[x-.65*cx,top,z-.65*cz],[x+.65*cx,top,z+.65*cz],[x+cx,foot,z+cz]];
   base(x,0,z);
   const local=([u,y,v])=>[u-x,y,v-z],r=next.map(local);
   if(!last)quad(...r.slice().reverse(),color,kind);
   else{
     const l=last.map(local);
     for(let j=0;j<3;j++)quad(l[j],l[j+1],r[j+1],r[j],color,kind)
   }
   if(i===path.length-1)quad(...r,color,kind);
   last=next
 }
}
const granite=[0x82776b,0x95826a,0x6f6d62,0x8a7d68];
for(let j=0;j<24;j++){
  let z=-5.86-j*.24,x=bend(z)+1.435;
  block(x,head(x,z)-.12,z,.536,range(1.84,3.57),range(.36,.68),0,pick(granite),-.18);
  if(j%3===0)block(x,head(x,z)+1.64,z,.83,.77,.71,.12,pick(granite),-.21);
  let u=bend(z)-1.03;
  block(u,head(u,z)-.18,z,range(.17,.37),range(.35,1.06),.34,.14,pick(granite));
}
// Tilted strata, continuous across joints. Keep the throat clear.
for(const s of [-1,1]){
 let prev;
 for(let j=0;j<=74;j++){
   const x=s*(1.02+j*.147),z=30-.395*x+.15+.18*n(x*1.7,4);
   let h=(3.31+1.38*n(x*.49,2)+.47*n(2.6*x,6))*ease(.78,1.65,abs(x));
   let section=[0,.34,.38,.69,.74,1].map((t,k)=>[x,t*h-.09,z-.44-.17*t+.09*(k%2)+.079*n(x*3.4,k)]);
   section.push([x,h-.14,z+.45],[x,-.1,z+.48]);
   base(x,0,z);
   if(prev){
     const loc=([u,y,v])=>[u-x,y,v-z];
     for(let k=0;k<7;k++){
       let face=[prev[k],prev[k+1],section[k+1],section[k]].map(loc);
       quad(...(s<0?face.reverse():face),[0x796d60,0x554a40,0x928172,0x716156,0x99877a,0x827766,0x6d6256][k],4)
     }
   }
   prev=section
 }
}
// Old sockets and braces persist after the withdrawal. Only the middle frame is lost.
const deckY=z=>head(deckX(z),z)+.357+.167*ease(-5,-6.1,z)*ease(-13,-11.74,z);
for(let j=0;j<100;j++){
  let z=-5-(j+.5)*.08,x=deckX(z),y=deckY(z),gap=j>=36&&j<=55;
  let a=atan2(deckX(z+.034)-deckX(z-.034),.068);
  layer=gap?'span':'always';
  base(x,y,z,0);
  box(0,-.047,0,.473,.047,.081,j%9===0?0xb5905f:pick([0x805737,0x785538,0x896445,0x745138]),6);
  for(let s of [-1,1])box(s*.174,-.092,0,.054,.059,.107,wood);
  if(j%5===0){
    box(.181,-.147,0,.944,.085,.078,0x624529,6);
    limb([.592,-.51,0],[-.147,-.147,0],.041,.036,0x8b613a);
    box(-.192,-.24,0,.047,.367,.052,wood);
    layer='always';base(x,y,z,0);
    box(.389,-.264,.06,.131,.066,.072,coal);
    if(gap){
      layer='0.1';base(x,y,z,0);
      box(.354,-.151,0,.35,.071,.064,0x302921);
      limb([.514,-.5,0],[.162,-.35,0],.045,.021,coal);
    }
  }
}
layer='always';
// Exchange yard and river landing. The quay and store share one cart track.
for(let i=0;i<2;i++){
  let x=33.61+i*.77;
  base(x,ground(x,-1.42),-1.42);
  house(0,0,0,.531,.494,.275,1,true);
  for(let j=-1;j<=1;j++)box(j*.166,0,.378,.14,.156,.147,ochre);
}
for(let i=0;i<27;i++){
  let x=32.47+rand()*.37,z=-.43+rand()*.45;
  base(x,ground(x,z),z);limb([0,0,0],[.024,range(.067,.19),.015],.009,.002,0x8c823e,4);
}
layer='234';
for(let j=0;j<4;j++)tent(37.11+j*.62,-29.39);
standard(37.25,-28.84);
for(let j=0;j<6;j++)figure(37.14+j*.284,-30.56,hemp,.34,undefined,true);
layer='0.0';
for(let j=0;j<4;j++)wagon(33.05+j*.035,-.34+j*.568,.05);
for(let j=0;j<6;j++){
  let z=-2.12-j*.411;
  animal(32.76+(-z-2.12)*.204,z,ground(32.76+(-z-2.12)*.204,z),-.13,pick([0x5e3924,0x926144,0x513823]));
}
for(let z of [-5.89,-6.53,-7.33,-9.82,-11.45]){
  animal(deckX(z),z,deckY(z),-atan2(deckX(z+.03)-deckX(z-.03),.06),pick([0x925631,0x643c22]));
}
figure(deckX(-7.69),-7.69,hemp,.2,deckY(-7.69));
figure(deckX(-10.34),-10.34,ochre,3.14,deckY(-10.34));
layer='0.1';
for(let z of [-7.56,-7.19,-9.69,-10.11])figure(deckX(z),z,shu,z< -9?PI:0,deckY(z));
// A camp on the broad southern tableland. The low town stays unoccupied.
layer='228';
for(let j=0;j<3;j++)for(let i=0;i<4;i++){
  if(j===0&&(i===1||i===2))continue;
  tent(10.91+i*.736,-44.67+j*.672,PI);
}
for(let s of [-1,1]){
  stakes(12+s*.268,-45.13,12+s*1.58,-45.13);
  stakes(12+s*1.58,-45.13,12+s*1.58,-42.99);
  standard(12+s*.282,-45.106);
}
stakes(10.42,-42.99,13.58,-42.99);
for(let j=0;j<7;j++){
  base(11.14+j*.103,ground(11.14+j*.103,-44.96),-44.96);jar(0,0,0);
}
for(let j=0;j<4;j++)wagon(16+j*.656,-49.79-j*.047,-PI/2);
layer='1.0';
for(let [x,z] of [[12,-45.42],[11.15,-46.36],[12.67,-48.06],[12.39,-49.8],[12.38,-51.44]])figure(x,z,hemp,0,undefined,true);
layer='1.1';
for(let j=0;j<10;j++)for(let s=0;s<2;s++)figure(11.34+.248*j,-49.16-s*.263,wei,PI);
for(let x of [11.48,13.32])standard(x,-49.55,wei);
stakes(11.38,-48.92,12.28,-48.92,.126);
stakes(12.64,-48.92,13.54,-48.92,.126);
figure(12.96,-48.13,hemp,0,undefined,true);
layer='1.2';
standard(8.8,-47.32);
for(let j=0;j<21;j++)figure(8+(j%7)*.21,-47.63+.225*floor(j/7),shu,1.38);
for(let j=0;j<10;j++)figure(10+rand()*2,-48+rand()*1.46,shu,1.6);
base(8.7,ground(8.7,-47.98),-47.98);limb([0,.091,-.081],[0,.091,.08],.096,.096,red,10);
// The timber barrier is a small part of the rock breach.
layer='gate';
for(let s of [-1,1]){
  const datum=ground(0,30);
  // End the rails inside the first rock contact, never follow the cliff up.
  let end=.21;
  while(end<.63&&ground(s*end,30)<datum+.344)end+=.005;
  for(let u=.245;u<end-.013;u+=.049){
    const toe=min(ground(s*u,29.961),ground(s*u,30.039),ground(s*u,30))-.072;
    base(s*u,toe,30);
    box(0,0,0,.046,datum+.387+.015*sin(u*72)-toe,.063,wood,6)
  }
  base(0,datum,30);
  for(const y of [.14,.314])box(s*(end+.18)/2,y,.039,end-.164,.04,.032,ochre,6);
  box(s*.193,-.105,0,.078,.598,.135,wood,6);
}
base(0,ground(0,30),30);
box(0,.452,0,.516,.074,.244,red,6);
roof(0,.553,0,.681,.344,.143,slate,true);
layer='barrier';base(0,ground(0,30),30);
for(let j=-3;j<=3;j++)box(.052*j,0,0,.043,.472,.055,0x6c452c,6);
layer='263';
for(let [x,z] of [[-1.27,32.7],[-1.45,33.67],[.29,32.97]])tent(x,z,PI);
standard(-.51,31.67);
for(let [x,z] of [[.43,28.6],[-.42,27.64],[.32,26.72],[1.41,26.52],[2.71,26.08],[4,25.57]])standard(x,z,wei);
const column=roads.find(q=>q.name==='金牛').path;
let tick=0;
for(let [x,z] of column){
  if(z>=29.47||z<12||abs(z-24)<1.32||sample(water,x,z)<.34)continue;
  if(++tick%3)continue;
  if(tick%15===0&&z<27)wagon(x,z,PI);
  else for(let u of z>27?[0]:[-.086,.086])figure(x+u,z,wei,PI);
}
layer='2.1';
let pathWest=roads.find(q=>q.name==='阴平').path;
for(let j=0;j<pathWest.length;j+=4){
  let [x,z]=pathWest[j];if(sample(water,x,z)>.33&&z<30.93)figure(x,z,wei,PI);
}
for(let j=0;j<5;j++){
  let z=14.72+j*.184;
  base(-19.03,ground(-19.03,z),z,.19);limb([-.41,0,0],[.16,.022,0],.046,.043,ochre,6);
}
standard(-19.06,15.59,wei,.55);
for(let [x,z] of [[-19.46,15.64],[-18.72,14.47],[-19.06,14.66]]){
  figure(x,z,hemp,.94);
  base(x,ground(x,z),z,.94);
  limb([.03,.26,-.093],[.03,.03,-.243],.009,.009,wood);
  box(.03,.034,-.247,.096,.025,.052,iron);
}
for(let j=0;j<11;j++)figure(-21.03+.158*(j%3),30.17+.166*floor(j/3),wei,PI);
for(let j=0;j<6;j++)figure(-27+j*.14,56.7,wei,PI);
layer='always';
