// Shared river settlement kit. +z faces south. Use measured shorelines
// for the length of a jetty, and check the draught of each boat.
const landings=[],hulls=[],lots=[];
function reserveLot(x,z,w,d){
 area(x,z,w,d,i=>{pad[i]=0;fields[i*4+3]=0})
}
function court(x,z,w,d,h,angle=0,rank=0){
 const y=ground(x,z),r=hypot(w,d)*.51;
 if(sample(water,x,z)<.21)return;
 const lo=min(...[-1,1].flatMap(a=>[-1,1].map(b=>ground(x+.5*(w*a*cos(angle)-d*b*sin(angle)),z+.5*(d*b*cos(angle)+w*a*sin(angle))))));
 base(x,y,z,angle);
 if(lo<y-.02)box(0,lo-y-.059,0,w*1.06,y-lo+.078,d*1.09,0x886f53,3);
 house(0,0,0,w,d,h,max(0,rank),rank<0);
 reserveLot(x,z,r,r);shade(x,z,r*1.19,.54);
 lots.push([x,z,r])
}
function rack(x,z,a,grain=true){
 base(x,ground(x,z),z,a);
 for(const s of [-1,1])box(.23*s,-.117,0,.031,.443,.036,wood,6);
 box(0,.306,0,.573,.028,.024,wood,6);
 for(let i=-3;i<=3;i++){
  if(!grain&&i===0)continue;
  const u=i*.055;
  if(grain)limb([u,.316,0],[u+.017,.147-.033*sin(i),.024],.012,.031,i%2?0xb8863b:0xe1b353,5);
  else box(u,.127,0,.056,.192,.019,i<0?0x874739:hemp,6)
 }
 shade(x,z,.33,.33)
}
function staple(x,z,a,n,kind=0){
 for(let j=0;j<n;j++){
   const u=x+.568*j*cos(a),v=z+.568*j*sin(a);
   if(sample(water,u,v)<.24||sample(road,u,v)<.12)continue;
   base(u,ground(u,v),v,a);
   for(const s of [-1,1])for(const t of [-1,1])box(.209*s,-.118,.126*t,.021,.399,.023,wood);
   roof(0,.268,0,.562,.412,.11,j%2?0x8e603c:0xaf8550,false);
   box(0,-.065,0,.463,.176,.199,wood);
   if((j+kind)%3===0)for(let k=-1;k<=1;k++)jar(.132*k,.119,0);
   else for(let k=-2;k<=2;k++)limb([k*.077,.143,-.057],[k*.077,.143,.084],.039,.033,k%2?ochre:hemp,6);
   const px=u-.261*sin(a),pz=v+.261*cos(a);
   if(sample(water,px,pz)>.08)figure(px,pz,j%2?ochre:hemp,a,undefined,!!(j%2));
   shade(u,v,.36,.57);reserveLot(u,v,.37,.31)
 }
}
function bags(x,z,a,n=3){
 for(let i=0;i<n;i++){
   const m=i*.124,u=x+m*cos(a),v=z+m*sin(a);
   base(u,ground(u,v),v,a);
   box(0,-.048,0,.115,.164,.162,i%2?ochre:0xbc8a49,6);
   for(const s of [-1,1])box(s*.037,.101,0,.007,.022,.171,wood);
   reserveLot(u,v,.14,.19)
 }
}
function vessel(x,z,a,kind='cargo',l=1){
 const fleet=kind==='fleet',light=kind==='skiff',width=fleet?.171:light?.079:.118;
 const depth=max(...[-.465,0,.465].flatMap(t=>[-width,width].map(w=>sample(water,x+t*l*cos(a)-w*sin(a),z+t*l*sin(a)+w*cos(a)))));
 if(depth>-.006||hulls.some(h=>hypot(h.x-x,h.z-z)<.657*(l+h.l)))return false;
 hulls.push({x,z,a,l,kind,depth});
 base(x,0,z,a);
 const point=(j,s,t)=>{
  let k=j/6,r=1-abs(k)**3;
  return [l*k*.52,(t?.113:-.067)+.087*(1-r),s*width*(.24+.76*r)*(t?1:.63)]
 };
 for(let j=-6;j<6;j++){
  for(const s of [-1,1]){
   quad(point(j,s,0),point(j+1,s,0),point(j+1,s,1),point(j,s,1),j%3?0x67402b:0x7c4930,6);
   limb(point(j,s,1),point(j+1,s,1),.013,.013,0x492b1e,4)
  }
  quad(point(j,-1,1),point(j,1,1),point(j+1,1,1),point(j+1,-1,1),j%2?0xa87642:0x956336,6)
 }
 if(fleet){
  for(const s of [-1,1])for(let j=-2;j<=2;j++){
   const p=j*.123*l;
   limb([p-.047,.187,width*.43*s],[p+.09,.008,s*(width+.241)],.011,.009,wood,4);
   limb([p+.09,.008,s*(width+.241)],[p+.14,-.016,s*(width+.322)],.024,.026,ochre,4);
   box(p,.107,s*width,.096,.116,.024,0x68362b,6)
  }
  for(let s of [-1,1])for(let t of [-1,1])box(-.173*l+.113*s,.105,t*.109,.024,.221,.024,wood);
  roof(-.17*l,.32,0,.412,.36,.079,0x604030,false);
  box(.157,.103,0,.02,.53,.02,wood);
  quad([.16,.62,0],[.33,.58,.03],[.28,.484,.02],[.16,.474,0],0x9d3421,6)
 }else if(!light){
  for(let i=-1;i<2;i++)box(i*.109,.11,0,.099,.088,.169,ochre,6);
  for(let j=0;j<7;j++){
   let k=j*PI/7,p=k+PI/7;
   const edge=(v,s)=>[l*(s*.189-.078),.16+.154*sin(v),.132*cos(v)];
   quad(edge(k,1),edge(k,-1),edge(p,-1),edge(p,1),j%2?0xb7884b:0xc89960,6)
  }
 }
 limb([.33*l,.304,0],[.555*l,-.011,-.22],.012,.019,wood,6);
 const px=x+.335*l*cos(a),pz=z+.335*l*sin(a);
 figure(px,pz,fleet?iron:hemp,PI/2-a,.142);
 return true
}
function jetty(x,z,a){
 // Start on dry ground and seek the actual wet edge in 2 cm steps.
 let d=0;const ca=cos(a),sa=sin(a),atD=k=>[x+k*ca,z+k*sa];
 while(d<4&&sample(water,...atD(d))>.08)d+=.02;
 if(d>=4)return false;
 const [u,v]=atD(max(0,d-.28)),h=.192;
 let steps=10;
 while(steps>5&&sample(water,u+.095*steps*ca,v+.095*steps*sa)>-.126)steps--;
 const length=steps*.095;
 base(u,0,v,a);
 for(let j=0;j<=steps;j++){
   const s=j*.095,g=ground(u+s*ca,v+s*sa);
   box(s,h,0,.093,.033,.433,j%3?0x9a663a:0xac7d43,6);
   if(j%3===1||j===steps)for(const t of [-1,1])box(s,g-.16,t*.207,.034,h-g+.317,.038,wood,6)
 }
 for(let j=0;j<=4;j++){
   const s=-.45+.09*j,g=ground(u-.45*ca,v-.45*sa);
   box(s,mix(g,h,j/5)-.012,0,.098,.055,.42,0x92653d,6)
 }
 landings.push([u,v,a,sample(water,u+ca*length,v+sa*length)]);
 reserveLot(u,v,.7,.7);return true
}
function shoal(x,z,r,qty){
 for(let j=0;j<qty;j++){
   let a=range(0,6.28),d=r*sqrt(rand()),u=x+d*cos(a),v=z+d*sin(a),w=sample(water,u,v);
   if(w<-.183||w>.252||sample(road,u,v)<.132||sample(pad,u,v)<.19||n(u*1.6,v*1.6)<-.16)continue;
   base(u,max(-.082,ground(u,v))-.074,v,a);
   for(let k=-1;k<2;k++){
     const h=range(.184,.404),t=k*.082;
     quad([-.016,0,0],[t-.014,h,0],[t+.008,h,.027],[.02,0,0],k?0x8a903c:0xc19348,5)
   }
 }
}

// A riverside gallery. Raised floor and linked upper guard room suggested
// by the Yunmeng mingqi, without reconstructing a whole estate from it.
function loft37(id,x,z,a=0){
 const y=ground(x,z);
 buildings37.push([id,x,z,.247,.171,'loft',y]);
 base(x,y,z,a);
 box(0,-.157,0,.477,.219,.309,0x8b7458,3);
 for(const i of [-1,0,1])for(const s of [-1,1]){
  box(.192*i,0,.119*s,.028,.584,.029,wood,6);
  if(i)limb([.192*i,.19,s*.119],[.117*i,.29,s*.119],.017,.016,wood,6)
 }
 box(0,.286,0,.49,.044,.344,0x835734,6);
 box(0,.329,-.054,.309,.201,.152,0xb8966c,5);
 for(const j of [-1,1]){
  box(j*.213,.328,0,.018,.091,.308,wood,6);
  box(j*.105,.363,.028,.052,.129,.019,0x523c2d,6)
 }
 for(let i=-3;i<=3;i++)box(i*.068,.327,.146,.019,.107,.018,wood,6);
 box(0,.429,.146,.455,.014,.02,wood,6);
 roof(0,.56,0,.575,.446,.139,slate,true);
 shade(x,z,.37,.53)
}
function riverHouse37(x,z,a,w,raised,id){
 const bank=sample(water,x,z)<1.32;
 block37(id,()=>{
  const d=district37(id,x,z);
  d.room(0,0,w,.67*w,.208,raised||bank?'barn':n(x,z)>.16?'home':'shed',2*a/PI);
  if(bank){
   base(x,ground(x,z),z,a);
   for(let i of [-1,1])box(i*w*.32,-.097,w*.462,.02,.347,.02,wood,6);
   box(0,.24,w*.462,w*.763,.016,.025,wood);
   for(let j=-2;j<=2;j++)limb([.048*j,.231,w*.46],[.048*j+.01,.146,w*.45],.008,.016,j%2?hemp:ochre)
  }
 })
}
function bankTown37([id,x,z,r,b,routes,rise,styles,cuts],build){
 circuit37(id,{x,z,r,b,gates:new Set(Object.keys(routes)),routes},rise,styles,cuts);
 block37(id,()=>build(district37(id,x,z),x,z,id))
}
