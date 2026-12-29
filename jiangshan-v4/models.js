'use strict';
// Coordinates within a model are in the local horizontal frame. Dimensions exaggerated for strategic scale.
let meshData=[],ox,oz,oy,oxc,ozs,refX,refZ;
const tile=0x445155,timber=0x784625,rammed=0xb19770,plaster=0xe7c694,vermilion=0x9c3d29,iron=0x3c4246;
function origin(x,z,a=0,y=0,ax=x,az=z){ox=x;oz=z;oy=y;oxc=cos(a);ozs=sin(a);refX=ax;refZ=az}
function face(a,b,c,d,color,style=0){
 let [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z,u=c[0]-x,v=c[1]-y,w=c[2]-z;
 let A=dy*w-dz*v,B=dz*u-dx*w,C=dx*v-dy*u;
 const k=1/(hypot(A,B,C)||1),l=clamp((abs(B)*.84+(-.66*(A*oxc-C*ozs)-.41*(A*ozs+C*oxc))*(B>0?-1:1))*k,-.74,1.24);
 const lit=style===3?1:.79+l*.335;
 for(let p of [a,b,c,a,c,d]){
  meshData.push(ox+oxc*p[0]-ozs*p[2],oy+p[1],oz+ozs*p[0]+oxc*p[2],refX,refZ,color,lit,style)
 }
}
function box(x,y,z,w,h,d,c,style=0){
 let l=x-w*.5,r=x+w*.5,m=z-d*.5,n=z+d*.5,t=y+h;
 let a=[l,y,m],b=[r,y,m],e=[r,y,n],f=[l,y,n],A=[l,t,m],B=[r,t,m],E=[r,t,n],F=[l,t,n];
 face(a,b,B,A,c,style);face(b,e,E,B,c,style);face(e,f,F,E,c,style);face(f,a,A,F,c,style);face(A,B,E,F,c,style)
}
function shade(x,z,w,d,y=.013){
 face([x-w*.38,y,z-d*.39],[x+w*.67,y,z-d*.39],[x+w*.68,y,z+d*.66],[x-w*.31,y,z+d*.66],0x504432,3)
}
function roof(x,y,z,w,h,d,grand=false){
 let a=x-w*.5,b=x+w*.5,t=y+h,k=grand?.24:.13;
 for(let side of [-1,1]){
  let u=z+side*d*.5;
  let P=[a,y+h*.12,u],Q=[b,y+h*.12,u],R=[x+w*(.5-k),t,z],S=[x-w*(.5-k),t,z];
  const m=[a+w*.084,y+h*.29,mix(u,z,.41)],n=[b-w*.084,y+h*.29,mix(u,z,.41)];
  face(P,Q,n,m,tile,1);face(m,n,R,S,tile,1);
  face(P,[a,y+h*.1,z-side*d*.5],S,S,0x50565b,1);
  face(Q,[b,y+h*.1,z-side*d*.5],R,R,0x4d5051,1);
  box(x,y,u,w,h*.115,.014,0x382e2a);
 }
 box(x,t-.006,z,w*(1.14-k*2),.018,.021,0x737065);
 if(grand)for(let s of [-1,1])box(x+s*w*(.57-k),t-.009,z,.025,.048,.022,0x816d4a)
}
function house(x,y,z,w,d,h,rank=0,rich=false){
 if(y<.08)shade(x,z,w*1.35,d*1.44);
 if(rank)box(x,y,z,w*1.15,.038,d*1.2,0x938573);
 let bottom=y+(rank?.034:0);
 box(x,bottom,z,w,h,d,rank?vermilion:plaster);
 if(rich||rank){
   for(let side of [-1,1]){
    box(x,bottom+.021,z+side*d*.5,w*.92,h*.68,.012,rank?0x50281d:0x503120);
    for(let i=-2;i<=2;i++)box(x+i*w*.221,bottom,z+side*d*.53,.014,h,.022,rank?0xae472a:timber);
    box(x,bottom+.79*h,z+side*d*.521,w+.017,.017,.022,0xbf8742);
   }
 }
 roof(x,bottom+h,z,w*1.32,.42*d+.026,d*1.47,rank>0);
 if(rank>1){
  let t=bottom+h+.31*d;
  box(x,t,z,w*.76,h*.82,d*.71,vermilion);
  for(let s of [-1,1])box(x,t+.29*h,z+d*s*.36,w*.74,.36*h,.02,0x382624);
  roof(x,t+.78*h,z,w*1.09,.39*d+.021,d*1.22,true)
 }
}
function makeTown(s,preset){
 const {x,z,size:r,links}=s,deep=preset===2,cap=s.level===0,b=r*.8,main=r>1.1;
 seed=s.id*617+29;
 const rot=cap&&s.name==='成都'?PI:0;
 origin(x,z,0,.019);
 box(0,-.24,0,r*2.02,.258,b*2.02,0xb09363);
 box(0,.018,0,r*2,.004,.155,0xd5b374);
 box(0,.018,0,.155,.005,b*2,0xcaa06e);
 if(!preset){
  for(let i of [-1,1]){
   box(i*r,0,0,.12,.145,2*b,rammed);box(0,0,i*b,r*2,.145,.12,rammed);
   for(let j of [-1,1])box(i*r*.47,.03,j*b*.47,r*.7,.134,b*.62,tile)
  }
  house(0,.04,0,r*.45,b*.34,.245,1);return
 }
 for(let [k,dx,dz,l,angle] of [['N',0,-b,r,PI],['S',0,b,r,0],['W',-r,0,b,PI/2],['E',r,0,b,-PI/2]]){
  origin(x+dx,z+dz,angle,.026,x,z);
  let open=links.has(k),gap=open?.113:0,h=cap?.219:main?.178:.146;
  for(let side of [-1,1]){
   let a=side*(l+gap)*.5;
   shade(a,.07,l-gap,.27,.016);
   box(a,-.132,0,l-gap,h+.132,.106,rammed,2);
   box(a,-.112,0,l-gap,.162,.135,0x7c7261,2);
   box(a,h-.012,0,l-gap,.024,.129,0x766552);
   if(deep){
    let steps=ceil((l-gap)/.084);
    for(let i=0;i<steps;i++)box(side*(gap+(i+.5)*(l-gap)/steps),h,.048,.049,.046,.041,0xc9b18b);
    for(let i=.67;i<l-.11;i+=.66)box(side*i,-.04,.045,.078,h+.03,.081,0x91785e);
   }
   if(open){
    box(side*.115,0,.074,.052,h+.02,.241,0x82705a);
    box(side*.097,0,.18,.017,h,.032,vermilion)
   }
  }
  if(open){
   box(0,h*.78,.018,.365,h*.32,.22,timber);
   house(0,h*1.1,.018,cap?.431:.325,.191,.11,cap?2:1,deep);
   if(deep&&main)for(let t of [-1,1]){
    if(rand()<.87)house(t*.51,-.049,.58,.19,.14,.099,0,true);
    for(let j=-1;j<2;j++)box(t*.29,-.028,.36+j*.068,.096,.094,.06,timber)
   }
  }
 }
 origin(x,z,0,.04);
 for(let a of [-1,1])for(let d of [-1,1]){
   box(a*r,-.14,d*b,.19,.367,.19,0x93816d,2);house(a*r,.217,d*b,.184,.144,.094,0,false)
 }
 // Each ward has a different courtyard width. Keep both axial streets clear.
 const cols=max(1,floor(r/.37)),rows=max(1,floor(b/.31));
 const north=links.has('N')?1:-1;
 for(let i=-cols;i<cols;i++)for(let j=-rows;j<rows;j++){
  let u=(i+.5)*(r-.16)/cols+Math.sign(i+.5)*.068,v=(j+.5)*(b-.16)/rows+Math.sign(j+.5)*.07;
  if(cap&&abs(u)<.9&&abs(v-north*.98)<.73)continue;
  if(abs(u)<.63&&abs(v+north*.48)<.23&&main)continue;
  if(rand()<.16)continue;
  let w=(r-.17)/cols*(.49+rand()*.2),d=(b-.16)/rows*(.37+rand()*.17),h=.067+rand()*.059;
  house(u,.003,v,w,d,h,0,deep);
  if(deep&&rand()>.38){
    box(u+w*.49,.01,v+d*.69,.016,.056,d*.69,plaster);
    box(u+w*.24,.01,v+d,w*.56,.056,.016,plaster)
  }
 }
 if(cap){
  let v=north*1.018;
  box(0,0,v,1.62,.069,1.09,0xb69e82);
  house(0,.061,v,.757,.373,.201,2,true);
  for(let a of [-1,1]){
   house(.593*a,.071,v,.196,.533,.129,1);
   house(.274*a,.068,v+north*.412,.322,.126,.098,0);
   box(.428*a,.069,v-north*.47,.644,.069,.054,vermilion)
  }
  for(let i=0;i<4;i++)box(0,.025*i,v-north*(.663-i*.053),.358,.027,.077,0xab9c81)
 }
 if(main)for(let t of [-1,1])for(let i=0;i<3;i++){
   let u=t*(.21+.168*i),v=-north*.49;
   box(u,.012,v,.114,.065,.133,timber);
   for(let side of [-1,1])box(u+side*.052,.05,v,.012,.093,.012,timber);
   box(u,.142,v,.151,.016,.164,[0xba582a,0xdab472,0x814539][(i+s.id)%3])
 }
}
function vessel(x,z,a,s=1){
 origin(x,z,a,.024);
 let w=.186*s,d=.55*s;
 for(let j of [-1,1]){
  let end=[0,.113,d*.69*j],l=[-.5*w,.079,d*.44*j],r=[.5*w,.079,d*.44*j];
  face(l,r,end,end,0x996238);face(l,end,[0,-.038,d*.55*j],l,timber);face(r,end,[0,-.038,d*.55*j],r,timber);
  box(j*w*.46,0,0,.031,.09,d*.93,timber)
 }
 box(0,.008,0,w*.83,.052,d*.86,0xb4804a);
 box(0,.057,0,.015,.49*s,.014,0x392a1c);
 for(let k=0;k<5;k++){
  let b=(.147-.011*k)*s,y=.148+.069*k*s,u=.06*sin(k*.63);
  face([-b,y,u],[b,y,u],[b-.011,y+.069*s,.06*sin((k+1)*.63)],[-b+.011,y+.069*s,.06*sin((k+1)*.63)],0xead8a6);
  box(0,y,u,2*b,.009,.011,timber)
 }
}
function worker(x,z,a,load=true){
 origin(x,z,a,.024);
 for(let t of [-1,1]){
  box(t*.012,0,t*.009,.015,.047,.016,iron);box(t*.026,.05,.002,.012,.034,.016,timber)
 }
 box(0,.04,0,.042,.049,.03,load?0x936345:0x44546a);
 box(0,.089,0,.026,.024,.024,0xc08452);
 box(0,.113,0,.057,.009,.06,0xb99756);
 if(load){
  box(0,.085,0,.171,.006,.009,timber);
  for(let t of [-1,1]){box(t*.07,.032,0,.039,.035,.033,0x956638);box(t*.07,.05,0,.004,.035,.005,timber)}
 }
}
function pier(x,z,a,length=.75){
 origin(x,z,a,.02);
 for(let j=0;j<=length/.055;j++){
  box(0,.026,j*.055,.285,.032,.054,j%3?0xad7e50:0x9c623a);
  if(j%4===0)for(let t of [-1,1])box(t*.119,-.26,j*.055,.027,.39,.027,timber)
 }
 for(let s of [-1,1]){
  house(.45*s,0,-.321,.35,.254,.137,0,true);
  for(let i=0;i<6;i++)box(s*(.21+.061*(i%3)),0,.042+.068*floor(i/3),.056,.088,.059,0xbf8a4a)
 }
 worker(x+.21,z-.11,a);
}
function village(x,z,a){
 origin(x,z,a,.012);
 for(let j=-1;j<=1;j++){
  let u=.214*j;
  house(u,-.026,sin(x*14+j)*.075,.138,.111,.104);
  box(u,-.024,.174,.126,.113,.104,0xb79246)
 }
}
