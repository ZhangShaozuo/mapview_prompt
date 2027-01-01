'use strict';
// Crop boundaries share a warped coordinate system within each cultivated valley.
function cultivate(x,z,rx,rz,angle){
  let c=cos(angle),s=sin(angle),salt=range(10,160),wet=z>7||z>0&&x<47&&x>22;
  area(x,z,rx+rz,rx+rz,(i,u,v)=>{
    let a=u*c-v*s,b=u*s+v*c;
    if((x+u>8&&x+u<16&&z+v> -49&&z+v< -40)||(abs(x+u)<4&&abs(z+v-30)<5))return;
    if(a*a/(rx*rx)+b*b/(rz*rz)>1+.44*fb(u,v)||height[i]>(x>34&&x<41&&z< -27?1.26:1.05)||water[i]<.37||pad[i]<.22)return;
    if(abs(height[i-1]-height[i+1])+abs(height[i-W]-height[i+W])>.147)return;
    let q=b*1.23+.19*n(.54*u,.54*v)+.21*sin(.67*a)+salt;
    let t=a*(.51+.18*n(floor(q),salt))+.16*n(.7*u,.7*v)+n(salt,floor(q))*2;
    let dx=abs(t-round(t))*1.8,dy=abs(q-round(q))*.86;
    let type=.5+.5*n(floor(t)+salt,floor(q)*3);
    let k=i*4;
    fields[k]=round(22+207*type);
    fields[k+1]=round(255*ease(.016,.192,min(dx,dy)));
    fields[k+2]=wet&&type>.68?245:round(80+66*sin(angle)*cos(angle));
    fields[k+3]=round(255*ease(-.03,.23,road[i]));
    if(road[i]>.18&&pad[i]>.49)height[i]+=.032*ease(.11,.016,min(dx,dy))+.008*sin(36*q)-.025*ease(.035,0,dx);
    if(wet&&pad[i]>.49&&water[i]>.65&&road[i]>.1){
      let y=height[i];height[i]=mix(y,round(y*9)/9,.8);
    }
  });
}
for(let {x,z,r,kind} of sites){
  if(!['village','port'].includes(kind))continue;
  let count=r?6:3;
  for(let i=0;i<count;i++){
    let a=(i+rand()*.54)*2*PI/count,l=r+range(1.95,4.7);
    cultivate(x+cos(a)*l,z+sin(a)*l,range(2,4),range(1.2,2.43),range(-1,1));
  }
}
cultivate(35.51,-1.73,1.18,1.46,-.29);
cultivate(29.14,-1.5,1.37,2.1,.43);
cultivate(10.12,-50.81,1.68,.72,-.16);
cultivate(36.93,-30.86,2.63,1.02,-.14);
const fieldSeed=seed;
// Broader, nearly level dryland strips along the Wei. Sparse upland plots
// above the basin are short and narrow, with permanent gaps for the trail.
for(let [x,z,w,d,a] of [[46,-30,5,2,.09],[55,-30,4.6,1.8,-.22],[63,-32,5,2.45,.08],[73,-31,4.2,2,.36],[85,-30,3.4,1.84,.06],[39,2,4,2.6,-.21],[43,.62,3.7,2,.02],[29,2,2,1,.36],[17,-9,1.23,.64,-.7],[13,8,.8,.65,.24],[-40,61,3,2,.31],[-34,68,3.5,2.7,.09]])cultivate(x,z,w,d,a);
seed=fieldSeed;
let layer='always';
const chunks=new Map();
function chunk(x,z){
  let i=floor(x/12),j=floor(z/12),id=layer+"."+(i+j*100);
  if(!chunks.has(id))chunks.set(id,{layer,x:i*12+6,z:j*12+6,v:[],index:[],far:[],trees:[]});
  return chunks.get(id);
}
function shade(x,z,r,amt){
  area(x,z,r,r,(i,u,v)=>{
    let t=1-(u*u+v*v)/(r*r);
    if(t>0)maps[4*i]=max(52,maps[4*i]*(1-amt*t));
  });
}
let scattering=false;
let batch,ox,oy,oz,cs,sn;
function base(x,y,z,a=0){
  batch=chunk(x,z);ox=x;oy=y;oz=z;cs=cos(a);sn=sin(a);
}
function quad(a,b,c,d,color,kind=1){
  if(reviewMode==="forms"&&(!drawing37||drawing37==="wall"||drawing37==="street"))return;
  if(kind===3&&drawing37==="wall")kind=3.25;
  if(kind===4&&scattering&&((ox< -19&&ox> -49&&oz>52&&oz<83)||(ox>70&&oz< -24&&oz> -35)))return;
  let ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2];
  let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=hypot(x,y,z)||1;
  let nx=(cs*x-sn*z)/l,ny=y/l,nz=(sn*x+cs*z)/l;
  let k=batch.v.length/8;
  for(let [u,h,v] of [a,b,c,d]){
    batch.v.push(ox+u*cs-v*sn,oy+h,oz+u*sn+v*cs,nx,ny,nz,color,kind);
  }
  batch.index.push(k,k+1,k+2,k,k+2,k+3);
  if(kind===3||kind===3.25||kind===5||kind===6||kind===2&&max(abs(ax),abs(az),abs(bx),abs(bz))>.115)
    batch.far.push(k,k+1,k+2,k,k+2,k+3);
}
function box(x,y,z,w,h,d,color,kind=1){
  let a=x-w*.5,b=x+w*.5,c=z-d*.5,e=z+d*.5,t=y+h;
  const A=[a,y,c],B=[b,y,c],C=[b,y,e],D=[a,y,e],E=[a,t,c],F=[b,t,c],G=[b,t,e],I=[a,t,e];
  quad(E,I,G,F,color,kind);quad(A,E,F,B,color,kind);quad(B,F,G,C,color,kind);
  quad(C,G,I,D,color,kind);quad(D,I,E,A,color,kind);
}
const wood=0x683825,red=0x963e26,plaster=0xe6c899,stone=0xa78d6a,slate=0x424243;
function roof(x,y,z,w,d,h,color,fine){
  let f=w*.5,g=d*.5,r=f*(fine?.61:.73);
  function edge(i,t){
    let p=[-1,-.55,.55,1][i],a=mix(f,r,t);
    return [x+a*p,y+h*(t*t*.62+t*.38+pow(abs(p),6)*(.224-.139*t)),z];
  }
  for(let sign of [-1,1]){
    let prev;
    for(let t of (fine?[0,.46,1]:[0,1])){
      let pts=[0,1,2,3].map(k=>{let p=edge(k,t);p[2]+=sign*g*(1-t);return p});
      if(prev)for(let i=0;i<3;i++){
        let row=[prev[i],prev[i+1],pts[i+1],pts[i]];
        if(sign<0)row.reverse();
        quad(...row,color,2);
      }
      prev=pts;
    }
  }
  for(let s of [-1,1]){
    let a=[x+s*f,y+.27*h,z-g],b=[x+s*f,y+.27*h,z+g],c=[x+s*r,y+1.11*h,z];
    quad(...(s<0?[a,b,c,c]:[b,a,c,c]),color,2);
  }
  box(x,y+h*.98,z,2*r+.035,.021,.033,fine?0x98866c:0x706357);
  if(fine)for(let s of [-1,1]){
    box(x,y-.013,z+g*s*.9,w*.88,.024,.033,0x723b22);
    for(let i=-3;i<=3;i++)box(x+i*w*.127,y-.032,z+g*s*.77,.027,.043,d*.174,0xb47b3d);
  }
  if(fine)for(let s of [-1,1])box(x+s*r,y+h,z,.026,.067,.037,0x86735c);
}
function house(x,y,z,w,d,h,rank=0,thatch=false){
  let tile=thatch?0x99703a:pick([0x474848,0x555757,0x383e42,0x605952,0x494342,0x394249]);
  box(x,y-.045,z,w*1.09,.078,d*1.1,stone);
  box(x,y+.028,z,w,h,d,pick([plaster,0xc99464,0xc6a87f,0xe6d3ac]),5);
  box(x,y+h*.82,z,w*1.13,h*.21,d*1.12,wood);
  for(let s of [-1,1]){
    box(x,y+.025,z+s*d*.502,w*.19,h*.73,.016,wood);
    if(rank){
      for(let k=-2;k<=2;k++)box(x+w*k*.225,y+.012,z+s*d*.53,.025,h,.032,red);
      box(x,y+h*.38,z+s*d*.51,w*.88,h*.34,.016,0x473328);
      for(let j=-5;j<=5;j++)box(x+w*.073*j,y+h*.38,z+s*d*.548,.006,h*.34,.008,0xc59357);
    }else if(w>.27){
      for(let k of [-1,1])box(x+k*w*.315,y+h*.37,z+s*d*.505,w*.173,h*.31,.011,0x493225);
    }
  }
  roof(x,y+h,z,w*1.34,d*1.44,h*.78,tile,rank);
  if(rank===2){
    box(x,y+h*1.39,z,w*.71,h*.72,d*.73,red);
    box(x,y+h*1.56,z,w*.74,h*.33,d*.74,0x362724);
    for(let s of [-1,1]){
      box(x,y+h*1.51,z+s*d*.42,w*.86,.024,.022,0xb26231);
      for(let j=-2;j<=2;j++)box(x+j*w*.161,y+h*1.43,z+s*d*.386,.022,h*.595,.025,red);
    }
    roof(x,y+h*2.04,z,w*1.11,d*1.13,h*.82,slate,true);
  }
}
function banner(x,y,z){
  if(reviewMode==='quiet'||reviewMode==='forms')return;
  box(x,y,z,.012,.52,.012,wood);
  for(let side of [1,-1]){
    let q=[[x,y+.51,z],[x+.168,y+.47,z+.024],[x+.14,y+.24,z+.04],[x,y+.27,z]];
    quad(...(side===1?q:q.reverse()),0xa52b18);
  }
}
// Each section is shared by the two incident segments, including bends.
// Width is the half-width at the toe. Carry the courses across sloping ground.
const wallRecords=[];
function battered(path,w,h,color,stonework=false){
 let prev;
 const levels=[0,.26,.57,.86,1],steps=[];
 for(let i=0;i<path.length;i++){
  const [x,z,y=ground(x,z)]=path[i];
  const a=path[max(i-1,0)],b=path[min(i+1,path.length-1)],theta=atan2(b[1]-a[1],b[0]-a[0]);
  const dx=-sin(theta)*w,dz=cos(theta)*w;
  const low=min(...[-1,-.5,0,.5,1].map(s=>ground(x+s*dx,z+s*dz)))-.094;
  const top=drawing37==="wall"?y+h:y+h+.009*n(x*6,z*6);
  const side=s=>levels.map(t=>[x+dx*s*(1-.48*t),mix(low,top,t),z+dz*s*(1-.48*t)]);
  const section=[...side(-1),...side(1).reverse()];
  steps.push([x,z,low,top,dx,dz]);
  base(x,0,z);
  const local=([u,v,k])=>[u-x,v,k-z],r=section.map(local);
  if(i===0||i===path.length-1)for(let j=0;j<4;j++){
   const cap=[r[j],r[j+1],r[8-j],r[9-j]];
   quad(...(i?cap:cap.reverse()),color,3)
  }
  if(prev){
   const l=prev.map(local);
   for(let j=0;j<9;j++){
    let k=min(j,8-j);
    const tint=k===0?0x796852:k===4?0x998065:color-(k===2?0x090705:0)-(stonework&&i%3===1?0x080706:0);
    quad(l[j],l[j+1],r[j+1],r[j],tint,3)
   }
  }
  prev=section
 }
 wallRecords.push(steps)
}
function portal(x,z,a,type){
 const grand=type==='court',watch=type==='watch',deep=type==='store',bare=type==='posts',open=type==='avenue';
 const g=grand?.336:open?.311:deep?.28:.243,d=grand?.482:deep?.38:watch?.29:bare?.107:.211,h=grand?.54:deep?.424:.397;
 base(x,.275,z,a);
 for(let s of [-1,1]){
  const u=s*(g+.024);
  if(!bare&&!open){
   box(s*(g+.074),-.079,0,.148,h+.079,d,deep?0xb28a5a:0x998261,3);
   box(s*(g+.074),-.075,0,.176,.151,d+.045,0x806957,3);
   box(s*(g-.015),0,-d*.09,.022,h*.95,d*.77,wood,6);
   for(let y of [.082,h*.76])box(s*(g-.03),y,-d*.09,.01,.016,d*.78,0x422e22)
  }
  for(let t of [-1,1]){
   box(u,-.064,t*d*.49,.05,h+.114,.048,grand?red:wood,6);
   box(u,h-.038,t*d*.49,.082,.033,.084,0xaf783e,6)
  }
  if(open||bare)box(u,h+.047,0,.092,.04,d+.102,wood,6)
 }
 if(open)return g;
 for(let t of [-1,1])box(0,h,t*d*.48,g*2+.18,.052,.046,wood,6);
 if(bare)return g;
 if(grand||watch){
  box(0,h+.043,0,g*2+.32,.06,d+.126,0x61402d,5);
  const width=grand?1.11:.7;
  for(let t of [-1,1]){
   for(let i=-2;i<=2;i++)box(i*width*.182,h+.095,t*d*.47,.026,.211,.03,grand?red:wood,6);
   for(let y of [.126,.173,.295])box(0,h+y,t*d*.49,width*.84,.02,.022,wood,6)
  }
  if(grand)box(0,h+.111,0,.54,.19,.27,0x945239,5);
  roof(0,h+.305,0,width,d+.253,grand?.228:.131,slate,true)
 }else if(deep){
  box(0,h+.05,0,.765,.081,d+.017,0x977954,3);
  for(let i=-3;i<=3;i++)box(i*.111,h+.131,d*.41,.064,.093,.071,0xbb9b71,3)
 }else {
  box(0,h+.046,0,g*2+.182,.049,d+.025,wood,6);
  for(let k=-2;k<=2;k++)box(.123*k,h+.049,0,.034,.034,d+.156,0x956240);
  roof(0,h+.082,0,.81,d+.215,.143,type==='shed'?0x967046:slate,false)
 }
 return g
}
// Compass-side access is fixed by the routed approach. Corners can retreat
// independently, with open waterfronts and paddocks in place of circuits.
function enclosure(site,plan){
 const {x,z,r,b,gates}=site,{rise,cut,faces}=plan;
 const pts=[[0,-b],[r,0],[0,b],[-r,0]],ends=[];
 for(let i=0;i<4;i++){
  const [u,v]=pts[i],side='NESW'[i],style=faces[i];
  const gap=gates.has(side)?portal(x+u,z+v,PI-i*PI/2,style):0;
  ends.push(gap);
  if(gap){
   base(x+u*.5,.275,z+v*.5,PI-i*PI/2);
   box(0,-.016,0,min(.36,gap*1.24),.029,hypot(u,v)+.084,0xc7a478,5)
  }
 }
 for(let i=0;i<4;i++){
  const j=(i+1)%4,[a,c]=pts[i],[u,v]=pts[j],q=cut[i];
  const arc=[[a+Math.sign(u)*ends[i],c+Math.sign(v)*ends[i]],[a+u*(1-q),c+v*(1-q)],[u+a*(1-q*.69),v+c*(1-q*.69)],[u+Math.sign(a)*ends[j],v+Math.sign(c)*ends[j]]];
  const chain=[];
  for(let l=0;l<3;l++){
   const [m,p]=arc[l],[f,t]=arc[l+1],k=ceil(hypot(f-m,t-p)/.11);
   for(let s=0;s<k;s++)chain.push([x+mix(m,f,s/k),z+mix(p,t,s/k)])
  }
  chain.push([x+arc[3][0],z+arc[3][1]]);
  const style=plan.sides[i];if(style==='-')continue;
  if(style==='p'){
   for(let k=0;k<chain.length;k++){
    const [m,p]=chain[k];base(m,ground(m,p),p);
    box(0,-.077,0,.047,rise+.094+.018*sin(k),.049,wood,6);
    if(k){
     const [f,t]=chain[k-1];base((m+f)/2,.275,(p+t)/2,atan2(p-t,m-f));
     box(0,rise*.54,0,hypot(m-f,p-t)+.02,.029,.026,wood,6)
    }
   }
  }else{
   battered(chain,rise*.24+.027,rise,style==='s'?0x958572:0xb69765,style==='s');
   if(rise>.29)for(let k=1;k<chain.length-1;k+=2){
    const [m,p]=chain[k];base(m,ground(m,p)+rise-.011,p,atan2(chain[k+1][1]-p,chain[k+1][0]-m));
    box(0,0,0,.116,.066,.064,stone,3)
   }
  }
  for(let k=0;k<chain.length;k+=2)shade(...chain[k],.187,.26)
 }
}
// V3.7. Coordinates in a block are local to the street intersection.
// Layer switches are for the unpublished review plates, never tied to zoom.
const reviewMode=typeof location==='undefined'?'':new URLSearchParams(location.search).get('plate');
let drawing37='';
const circuits=[],buildings37=[];
function block37(id,fn){
 const before=drawing37,s=seed;
 drawing37=id;
 try{fn()}finally{drawing37=before;seed=s}
}
function district37(id,x,z){
 const baseY=(u,v)=>ground(x+u,z+v);
 function lane(u,v,p,q,w=.102,color=0xc8a675){
  const d=hypot(p-u,q-v);
  base(x+(u+p)/2,.275,z+(v+q)/2,atan2(q-v,p-u));
  box(0,-.009,0,d+.005,.015,w,color,5)
 }
 function fence(u,v,p,q,h=.139){
  const d=hypot(p-u,q-v);
  base(x+(u+p)/2,.275,z+(v+q)/2,atan2(q-v,p-u));
  box(0,-.061,0,d+.018,h+.061,.038,0xad835a,3);
  box(0,h,0,d+.022,.021,.058,0x75604c,6)
 }
 function room(u,v,w,d,h,mode='home',turn=0){
   const X=x+u,Z=z+v,foot=baseY(u,v),a=turn*PI/2;
   const raised=mode==='barn'||mode==='lake',open=['stall','loom','porch'].includes(mode);
   const state=mode==='office',shed=mode==='shed'||mode==='stall'||mode==='lake';
   const y=raised?(mode==='lake'?.208:.098):state?.062:.025;
   const f=w/2,g=d/2,post=state?.025:.016;
   const woodwork=state?0x833920:0x68412c;
   const l=abs(cos(a))*f+abs(sin(a))*g,t=abs(cos(a))*g+abs(sin(a))*f;
   buildings37.push([id,X,Z,l,t,mode,foot]);
   const bottom=min(...[-1,1].flatMap(i=>[-1,1].map(j=>ground(X+i*l,Z+j*t))))-foot-.053;
   base(X,foot,Z,a);
   if(raised){
    for(let i of [-1,0,1]){
      for(const j of [-1,1])box(f*.79*i,bottom,g*.74*j,.026,y-bottom,.026,wood,6);
      box(f*.79*i,y-.043,0,.042,.039,d+.046,wood,6)
    }
    box(0,y-.018,.019,w+.023,.022,d+.064,0x996339,6);
    if(mode==='lake')for(const s of [-1,1]){
     if(s<0)for(let k=0;k<5;k++)box(f*.17,.041*k,g+.154-.029*k,.124,.037,.045,wood);
     for(let k of [-1,1])box(s*f*.8,y,g*k,.016,.138,.016,wood);
     box(s*f*.8,y+.122,0,.023,.022,d+.022,wood);
     for(let k=0;k<6;k++)box(s*f*.84,.019+k*.027,0,.016,.017,d*.68,wood);
     box(s*f*.62,y+.038,g+.04,w*.31,.019,.02,wood)
    }
   }else box(0,bottom,0,w+.023,y-bottom,d+.013,0x9a7958,3);
   if(!open){
    box(0,y,-d*.089,w-.012,h,d*.78,raised?0x99613a:mode==='barrack'?0xb49068:0xd3b181,5);
    box(0,y,g*.622,min(.126,w*.27),h*.82,.016,0x503324,6);
    if(raised)for(let j=0;j<4;j++)box(0,y+.028+j*h*.225,-.012,w+.011,.011,d*.823,0x683d25,6);
    if(w>.29)for(const s of [-1,1]){
      box(s*f*.56,y+h*.436,g*.624,w*.187,h*.287,.012,0x37291f,6);
      for(let k=-1;k<=1;k++)box(s*f*.56+k*w*.053,y+h*.425,g*.655,.006,h*.308,.012,0xcf9d67)
    }
   }
   for(const s of [-1,1]){
    box(0,y+h-.024,g*s*.89,w+.013,.022,.023,woodwork,6);
    for(let i=0,m=state?5:w>.53?3:1;i<=m;i++){
     const p=w*(i/m-.5)*.93;
     box(p,y-.006,g*s*.89,post,h+.018,post,woodwork,6);
     if(state||open)box(p,y+h-.038,g*s*.89,.038,.029,.045,0xa56535)
    }
   }
   if(mode==='barrack'){
    for(let s of [-1,1])box(s*f*.67,.01,g+.048,.018,h+.012,.018,wood);
    box(0,.112,g+.048,w*.81,.016,.02,wood);
    for(let i=-2;i<=2;i++)box(i*w*.116,.014,g+.058,.008,.196,.009,0x644226)
   }
   if(state)for(let i=0;i<3;i++)box(0,.019*i,g+.052-i*.021,w*.39,.024,.035,stone,3);
   const tile=shed?0x996c3d:mode==='loom'?0x5b5447:state?0x34393b:mode==='home'?0x63594b:0x534a40;
   const rise=min(.169,d*.477);
   if(state)roof(0,y+h,0,w+.114,d+.131,rise,tile,true);
   else{
    // Through ridge and exposed gable rafters. Open eaves over the working side.
    const r=f+.033,top=y+h+rise;
    for(let s of [-1,1]){
     const e=(g+(s>0?.054:.032))*s,b=y+h;
     const row=[[-r,b,e],[r,b,e],[r,top,0],[-r,top,0]];
     quad(...(s<0?row.reverse():row),tile,2);
     quad([s*f,b,s*g],[s*f,b,-s*g],[s*f,top,0],[s*f,top,0],woodwork,6);
     if(!open)box(0,b-.022,-d*.068,w+.015,.031,d*.885,woodwork,6);
     box(0,b-.009,e,w+.069,.018,.017,woodwork,6);
     for(let j=-2;j<=2;j++)box(f*j*.447,b-.018,e*.94,.013,.014,.045,0xa36e46)
    }
    box(0,top,0,w+.106,.021,.026,shed?wood:0x776859,6)
   }
   if(mode==='stall'||mode==='loom'){
    box(0,.078,0,w*.85,.022,d*.64,wood,6);
    for(let j=-3;j<=3;j++){
     const p=w*j/10;
     if(mode==='loom')box(p,.085,0,w*.086,.097,.041,j%2?0xa34c2f:0xd1ae69,6);
     else box(p,.099,0,w*.084,.027+.015*cos(j),d*.47,j%2?0xb08040:0xd6af6c,6)
    }
   }
   shade(X,Z,max(w,d)*.84,.49)
 }
 function well(u,v){
  base(x+u,.275,z+v);
  box(0,0,0,.136,.047,.143,0x4c402c,6);
  for(const s of [-1,1]){
   box(s*.073,.002,0,.025,.073,.161,stone,3);box(0,.002,s*.073,.14,.073,.023,stone,3);
   box(s*.087,0,0,.018,.233,.018,wood)
  }
  box(0,.214,0,.243,.025,.028,wood);box(0,.07,0,.008,.145,.008,wood)
 }
 function stack(u,v,n=3,a=0){
  base(x+u,baseY(u,v),z+v,a);
  for(let j=0;j<2;j++)for(let i=0;i<n-j;i++){
   let p=(i+.5*j-(n-1)*.5)*.081;
   box(p,j*.064,0,.078,.066,.118,0xbd8d4a,6);
   for(let s of [-1,1])box(p,j*.064,.032*s,.081,.07,.01,wood)
  }
 }
 return {room,fence,lane,well,stack}
}
// One earth circuit. Roads fix openings. Corners, wall toes and gate
// returns are generated from the same ordered boundary.
function circuit37(id,site,rise,styles,cuts=[.198,.213,.172,.22]){
 const {x,z,r,b,gates}=site,edges=[],ports=[];
 const dirs='NESW',mid=[[0,-b],[r,0],[0,b],[-r,0]];
 const rec={id,x,z,r,b,rise,ports,edges};
 circuits.push(rec);
 block37('wall',()=>{
  for(let i=0;i<4;i++){
   const side=dirs[i],style=styles[i],a=PI-i*PI/2,[u,v]=mid[i];
   if(!gates.has(side)){ports.push(null);continue}
   const half=portal(x+u,z+v,a,style);
   const deep=style==='court'?.49:style==='store'?.404:.314;
   for(const k of [-1,1]){
    box(k*(half+.065),-.126,0,.132,rise+.126,deep,0xad8356,3);
    box(k*(half+.064),rise,0,.149,.021,deep+.009,0x88704c,3);
    box(k*(half+.057),-.096,0,.156,.153,deep+.037,0x886244,3)
   }
   ports.push({side,x:x+u,z:z+v,half,style,to:site.routes?.[side]||'既有通路'})
  }
  for(let i=0;i<4;i++){
   const j=(i+1)%4,[u,v]=mid[i],[p,q]=mid[j],g=ports[i]?.half||0,h=ports[j]?.half||0;
   const t=cuts[i],knots=[[u+Math.sign(p)*g,v+Math.sign(q)*g],[u+p*(1-t),v+q*(1-t)],[p+u*(1-t*.81),q+v*(1-t*.81)],[p+Math.sign(u)*h,q+Math.sign(v)*h]];
   const path=[];
   for(let k=0;k<3;k++){
    const [a,b]=knots[k],[c,d]=knots[k+1],m=ceil(hypot(a-c,b-d)/.093);
    for(let s=0;s<m;s++)path.push([x+mix(a,c,s/m),z+mix(b,d,s/m),.275])
   }
   path.push([x+knots[3][0],z+knots[3][1],.275]);
   battered(path,.066+rise*.198,rise,0xb18b60,false);
   edges.push(wallRecords.length-1);
   for(let k=1;k<path.length;k++){
    const [a,b]=path[k-1],[c,d]=path[k],length=hypot(c-a,d-b);
    base((a+c)/2,.275+rise,(b+d)/2,atan2(d-b,c-a));
    box(0,-.024,0,length+.017,.051,.082+rise*.216,0x99734d,3);
    if(k%2===0&&k<path.length-1)box(0,.021,-.027,.114,.051,.063,0xb18a5c,3);
    shade(a,b,.184,.23)
   }
  }
 });
 block37('street',()=>{
  const {lane}=district37(id,x,z);
  for(const g of ports)if(g)lane(0,0,g.x-x,g.z-z,g.style==='court'?.34:.255)
 });
}
function county37(site,id){
 const {x,z}=site;
 const {room:R,lane:L,fence:F,well:W,stack:S}=district37(id,x,z);
 if(id==='南郑'){
  block37(id,()=>{
   L(0,-1.22,0,1.347,.173);L(-1.65,.792,1.64,.792);
   L(-1,-1.31,-1,.06);L(.98,-1.26,.98,.12);
   R(0,-1.065,.948,.382,.302,'office');
   for(let s of [-1,1]){
    R(.71*s,-.79,.64,.191,.177,'porch',s);
    F(s*.871,-1.31,s*.871,-.335);F(s*.871,-.335,s*.196,-.335);
    R(s*1.372,-1.127,.49,.216,.18,s<0?'barn':'home');
    R(s*1.39,-.565,.482,.236,.182,s<0?'barn':'shed',2);
    R(s*1.371,1.113,.468,.199,.163,'home',2);
    R(s*.626,1.082,.546,.223,.176,'home',2);
    F(s*1.048,.925,s*1.048,1.373);
   }
   R(-1.241,.468,.694,.186,.186,'stall');R(-.426,.468,.487,.202,.162,'stall');
   R(1.326,.478,.576,.215,.2,'barn');R(.667,.475,.517,.208,.182,'barn');W(.226,.462);
   S(-1.41,-.829,4);S(1.63,.72,2);
   F(-1.015,-1.26,-1.015,-.93);F(-1.015,-.674,-1.015,-.348);
   F(.372,1.339,1.53,1.339);F(-.37,1.34,-1.42,1.34);
   R(1.44,-.836,.354,.097,.138,'porch');
   R(-.449,-.552,.262,.138,.149,'home',1);
  });
  circuit37(id,site,.352,['tile','store','tile','court'],[.148,.18,.184,.163]);return true
 }
 if(id==='沔阳'){
  block37(id,()=>{
   L(0,.027,0,.885,.228);
   R(-.478,-.433,.497,.218,.18,'home');
   R(.499,-.439,.498,.199,.195,'shed');
   R(.498,.431,.433,.203,.182,'barn',2);
   R(-.616,.429,.226,.198,.164,'stall',2);
   W(-.326,.454);S(.324,.61,2);
   F(-.763,-.613,-.235,-.613);F(-.235,-.613,-.235,-.291);
  });
  circuit37(id,{...site,gates:new Set([...site.gates,'S']),routes:{S:'晒场、汉水埠'}},.254,['shed','tile','store','tile']);return true
 }
 if(id==='乐城'){
  block37(id,()=>{
   for(let s of [-1,1]){
    R(.258*s,-.336,.363,.139,.166,'barrack');
    R(.254*s,.346,.366,.156,.142,s>0?'barn':'shed',2);S(.407*s,.203,2)
   }
  });
  circuit37(id,site,.312,['tile','store','tile','watch'],[.114,.13,.165,.115]);return true
 }
 return false
}

function city(site){
 const id=Object.keys(places).find(k=>places[k][0]===site.x&&places[k][1]===site.z);
 if(county37(site,id)){seed=({南郑:1515432398,沔阳:4042631268,乐城:326270483})[id];return}
 const {x,z,r,b}=site;
 const hall=(u,v,w,d,h,t=0,a=0)=>{base(x+u,.275,z+v,a);house(0,0,0,w,d,h,max(t,0),t<0);shade(x+u,z+v,w*.68,.44)};
 const stack=(u,v,num=3)=>{base(x+u,.275,z+v);for(let j=0;j<num;j++){
  const l=j*.093;box(l,0,0,.081,.095,.151,0xb08749,6);box(l,.064,0,.087,.012,.155,wood)
 }};
 const build=(rise,cut,sides,west,east='posts',north='posts',south='posts')=>enclosure(site,{rise,cut,sides,faces:[north,east,south,west]});
 if(x===48){
  build(.18,[.43,.13,.5,.28],'ee-p','avenue','posts','tile');
  hall(.492,-.393,.31,.199,.151,1);hall(-.515,-.44,.363,.19,.152);
  for(let i=0;i<4;i++)hall(-.64+.389*i,.418+.079*sin(i),.225,.202,.132,i%2?-1:0,.174*i);
  return
 }
 if(x===29.2){
  build(.284,[.21,.18,.24,.22],'eeee','store','posts');
  for(let s of [-1,1]){stack(-.443,.323*s,5);hall(.316,.325*s,.342,.153,.146,-1)}
  return
 }
 if(x===-12){
  build(.365,[.36,.28,.3,.26],'ssss','posts','posts','store','watch');
  for(let s of [-1,1]){hall(s*.41,-.188,.328,.172,.159,0,PI/2);stack(s*.39-.071,.207,2)}
 }else if(x===5){
  build(.197,[.35,.42,.1,.2],'ep-e','tile','posts','avenue');
  hall(.578,-.579,.583,.258,.189,1);
  for(let s of [-1,1])for(let i=0;i<3;i++){
   hall(s*(.412+i*.238),.48,.167,.338,.126,i===1?0:-1);
   stack(s*(.39+.237*i),.227,1)
  }
  hall(-.58,-.492,.381,.213,.179,-1,-.23)
 }else if(x===37){
  build(.249,[.33,.16,.37,.16],'espe','store');
  for(let s of [-1,1]){
   hall(.421,.48*s,.73,.298,.19,s>0?-1:0);
   stack(-.728,.432*s,6)
  }
  hall(.902,0,.438,.154,.149,0,PI/2)
 }else if(x===4){
  build(.18,[.48,.28,.21,.39],'--ep','posts','avenue','posts','shed');
  for(let s of [-1,1]){
   hall(-.55,.416*s,.417,.214,.157,-1,.13);
   hall(.523,s*.489,.431,.214,.206,0,.15);stack(.292,s*.269)
  }
 }else if(x===-20.8){
  build(.156,[.37,.22,.47,.29],'p-p-','posts','posts','shed','avenue');
  for(let s of [-1,1])for(let t of [-1,1])hall(.51*s,.327*t,.373,.225,.144,-1,.22*s*t)
 }else if(x===6){
  build(.233,[.12,.43,.24,.22],'epee','posts','watch','posts','posts');
  hall(.401,-.458,.508,.233,.176);
  for(let s of [-1,1]){stack(.42*s-.09,.377);hall(.541*s,.569,.37,.151,.123,-1)}
  hall(-.54,-.466,.416,.179,.159,-1)
 }else{
  const south=z>0,major=x===-10||x===-8||x===67;
  build(major?.248:.174,south?[.37,.23,.32,.11]:[.21,.38,.14,.31],major?'eeep':south?'p-ep':'eppe',major?'tile':'posts',x===51?'shed':'posts',x===-8?'watch':'posts',south?'shed':'tile');
  for(let s of [-1,1]){
   hall(s*r*.486,-b*.52,r*.4,b*.236,s<0?.202:.153,major&&s<0?1:south?-1:0,south?.19:0);
   if(s>0)stack(.273,b*.481,ceil(4*r));
   else for(let j=0;j<2;j++)hall(-r*(.329+j*.293),b*.51,.195,b*.32,.139,j?-1:0,.1)
  }
 }
}
function village({x,z,kind}){
  for(let k=0;k<11;k++){
    let a=k*2.4,l=range(.48,1.19),u=x+l*cos(a),v=z+l*sin(a);
    if(sample(road,u,v)<.15||sample(water,u,v)<.25)continue;
    base(u,ground(u,v)-.02,v,range(-.49,.49));
    house(0,0,0,range(.26,.46),.25,range(.125,.19),0,rand()<.54);
    shade(u,v,.48,.52);
  }
  base(x,.275,z);
  if(kind==='timber'){
    for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)box(.53,j*.063,.34+(i+.5*j)*.066,.74,.06,.063,0x874d2c);
  }
  if(kind==='mine'){
    for(let j=0;j<4;j++)box(-.62,j*.12,-.6-j*.14,1.45-j*.14,.145,.7,0x82766b);
    box(-.46,0,-.227,.32,.36,.21,0x3c3329);
    for(let k of [-.65,-.28])box(k,0,-.11,.057,.396,.06,wood);
    box(-.46,.37,-.11,.52,.056,.075,wood);
  }
}
for(let site of sites){
  // Separate random streams at the two redesigned sites. These are the
  // original post-city seeds, keeping the other thirteen towns reproducible.
  if(site.r>2){seed=site.x>0?1214213574:4135636429;continue}
  if(site.r&&['village','port','pass'].includes(site.kind))city(site);
  else village(site);
}
function bridge(p,q,w,trestle=false){
  let dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz),a=atan2(dz,dx);
  let wid=w*2.6+.038,steps=ceil(len/.094);
  base((p[0]+q[0])/2,0,(p[1]+q[1])/2,a);
  let y0=p[1]===-13?head(...p)+.357:ground(...p),y1=ground(...q);
  for(let j=0;j<=steps;j++){
    let t=j/steps,x=len*(t-.5),y=mix(y0,y1,t)+(trestle?.035:p[1]>76?.118:.18)*sin(t*PI);
    box(x,y-.062,0,len/steps*1.04,.067,wid,j%3===0?0x986039:0xb18251,6);
    for(let s of [-1,1]){
      if(!trestle)box(x,y+.071,s*wid*.47,len/steps*1.08,.018,.018,wood);
      if(j%3===0)box(x,-.12,s*wid*.47,.034,y+.23,.034,wood);
    }
  }
}
const crossings=[];
let bridgeCount=0;
function buildCrossings(routes){
for(let {path,w,name} of routes){
  if(name==='栈'||name==='仓场'||name==='葭萌埠')continue;
  let bank=-1;
  for(let k=0;k<path.length;k++){
    let d=sample(water,...path[k]);
    if(d<.276&&bank<0)bank=max(0,k-1);
    if((d>=.276||k===path.length-1)&&bank>=0){
      let p=path[bank],q=path[k];
      if(k-bank>3&&path.slice(bank,k+1).some(v=>sample(water,...v)<.03)){
        let type=name==='蒲坂津'||name==='来援'||name==='金牛'&&p[0]>17?'ferry':name==='祁山'&&p[0]>10?'ford':'beam';
        layer=name==='阴平'?'2.1':'always';
        crossings.push({p,q,name,type});
        if(type==='beam'){bridge(p,q,w,name==='阴平'||name==='斜谷');bridgeCount++}
        if(type==='ferry'){
          let a=atan2(q[1]-p[1],q[0]-p[0]);
          for(let [b,t] of [[p,a],[q,a+PI]]){
            base(b[0],ground(...b),b[1],t);
            for(let j=0;j<9;j++)box(.084*j,-.045,0,.08,.046,.435,0x976136,6);
            for(let j of [-1,1])box(.6,-.38,j*.195,.04,.54,.04,wood);
          }
          boat((p[0]+q[0])/2,(p[1]+q[1])/2,a,1);
        }
        if(type==='ford')for(let j=1;j<13;j++){
          base(mix(p[0],q[0],j/13),.024,mix(p[1],q[1],j/13),rand());
          box(0,-.18,0,.135,.18,range(.13,.23),0x948370);
        }
        layer='always';
      }
      bank=-1;
    }
  }
}
}
buildCrossings(roads);
function port(x,z,turn,dist){
  base(x,.19,z,turn);
  for(let j=0;j<=dist*9;j++){
    box(j/9,.025,0,.11,.04,.49,0xad7945);
    if(j%3===0)for(let s of [-1,1])box(j/9,-.29,s*.21,.05,.64,.05,wood);
  }
  house(.3,.06,0,.43,.29,.18,1);
}
port(32.63,-.61,PI,.97);
function boat(x,z,turn,scale){
  base(x,0,z,turn);
  let l=scale;
  box(0,-.034,0,.69*l,.102*l,.215*l,0x573922);
  for(let s of [-1,1]){
    box(.35*l*s,0,0,.14*l,.095*l,.134*l,wood);
    box(0,.05,.096*l*s,.67*l,.04,.021,wood);
  }
  box(.04,.06,0,.022,.64*l,.022,wood);
  for(let j=0;j<6;j++){
    let y=(.185+j*.078)*l,b=(.174-j*.012)*l;
    let q=[[-b,y,.01],[b,y,.01],[b-.011,y+.075*l,-.003],[-b+.011,y+.075*l,-.003]];
    quad(...q,0xead2a1);quad(...q.reverse(),0xead2a1);
    box(0,y,0,2*b,.008,.015,wood);
  }
}
boat(31.43,-1.48,1.32,.77);boat(34,5.48,.18,1.17);boat(48,-32.6,-.14,1.23);
function clearing(x,z){
  if(x< -15&&x> -22&&z>12&&z<30&&sample(grade,x,z)<.53)return true;
  if(abs(x-33)<.65&&abs(z+13.47)<.96)return true;
  return (abs(x-12)<2.19&&abs(z+44)<1.96)||
    (abs(x-12)<2.28&&z< -46&&z> -52.4)||
    (abs(x)<2&&abs(z-30)<4.1&&sample(grade,x,z)<1.34)||
    (abs(x-32.45)<1.11&&abs(z+8.9)<4.3)||
    (abs(x-33.1)<.89&&abs(z+2.92)<2.84)||
    (abs(x-38)<1.63&&abs(z+29.6)<1.28);
}
// Randomly sampled stands share climate and soil, never a fixed planting lattice.
seed=253525473; // independent pre-forest stream, matching the V3.5 sample
let treeCount=0;
for(let k=0;k<1120000;k++){
  let x=range(-121,94),z=range(-89,85),i=at(x,z),y=height[i],m=4*i;
  if(clearing(x,z)||water[i]<.14||pad[i]<.28||road[i]<.175||fields[m+3]>50||y>6.3)continue;
  let slope=abs(height[i+1]-height[i-1])+abs(height[i+W]-height[i-W]);
  if(slope>.59)continue;
  let climate=1-maps[m+2]/265,stand=fb(x*.43,z*.43)+.31*n(x*.13,z*.13);
  let chance=(.016+.95*ease(-.012,.441,stand+.238*min(1,y)+.055*ease(2,0,water[i])))*climate*ease(6.65,2.43,y);
  if(rand()>chance||maps[m]<90)continue;
  let alpine=rand()<.164+min(y*.106,.52)+.16*n(z*.4,x*.4);
  let type=alpine?1:z>11&&n(.3*x,.3*z)>.29?2:0;
  let size=range(.231,.753)*(1+type*.14)*(1.01+.29*stand);
  if(rand()<.17)size*=.53;
  if(min(pad[i],road[i])<.35)size*=.63;
  chunk(x,z).trees.push(x,ground(x,z)-.054,z,size,type,rand(),n(x*.32,z*.32)*.27+rand()*.43+.27,rand());
  shade(x,z,size*.61,.63);shade(x+size*.32,z+size*.21,size*.58,.31);
  treeCount++;
  if(rand()<.51&&size>.38){
    let a=rand()*PI*2,l=size*range(.42,.755),u=x+cos(a)*l,v=z+sin(a)*l,k=at(u,v);
    if(!clearing(u,v)&&water[k]>.084&&road[k]>.102&&pad[k]>.195&&fields[k*4+3]<51&&abs(height[k]-y)<.298){
      chunk(u,v).trees.push(u,ground(u,v)-.024,v,size*range(.28,.67),0,rand(),n(.32*u,.32*v)*.18+rand()*.44+.19,rand());
      shade(u,v,.24,.47);treeCount++;
    }
  }
}
scattering=true;
// Exposed weathered boulders at the waterline and on talus.
for(let j=0;j<46000;j++){
  let x=range(-108,88),z=range(-82,78),i=at(x,z);
  if(clearing(x,z)||pad[i]<.23||road[i]<.14||fields[i*4+3]>0||water[i]<-.15)continue;
  if(abs(water[i])>.39&&(height[i]<1||rand()>.25))continue;
  let r=range(.048,.25),h=r*range(.56,1.62),c=pick([0x817c6d,0x7a715e,0x918572]);
  base(x,ground(x,z)-.42*r,z,rand()*PI);
  let ring=[],cap=[];
  for(let k=0;k<6;k++){
    let a=PI*k/3,t=r*range(.79,1.3);
    ring.push([cos(a)*t,-r*.45,sin(a)*t*.8]);
    cap.push([cos(a)*t*.67,h*range(.68,1),sin(a)*t*.53]);
  }
  for(let k=0;k<6;k++){
    let m=(k+1)%6;
    quad(ring[k],cap[k],cap[m],ring[m],c,4);
    quad(cap[k],cap[m],[0,h,0],[0,h,0],c,4);
  }
  shade(x,z,1.43*r,.49);
}
scattering=false;
connectPlains();
const approach=roads.find(r=>r.name==='成都');
buildCrossings([...roads.slice(originalRoadCount),{...approach,path:approach.path.filter(p=>p[1]>61)}]);
for(const [x,z,rx,rz,a] of [[-36,66.7,3.8,2.45,.39],[-32,71,3.95,1.94,-.22],[-39.9,70,2.4,4,.38],[-30,74,2.37,3,.17],[-36,80,3,1.6,.22]])
  cultivate(x,z,rx,rz,a);
for(const c of chunks.values()){
  if(!(c.x< -12&&c.z>=42||c.x>64&&c.z< -16))continue;
  const a=c.trees;
  let k=0;
  for(let j=0;j<a.length;j+=8){
    const x=a[j],z=a[j+2],i=at(x,z);
    if((x> -50&&x< -18&&z>50&&z<84||x>70&&z< -24&&z> -35)){
      if(x>73&&x<77.62&&abs(z+30)<.58||water[i]<.18||road[i]<.18||fields[4*i+3]>50||pad[i]<.43||
         (x> -36&&x< -33&&z>78&&z<80)||(x> -46.8&&x< -43.7&&z>53&&z<57.5)){
        treeCount--;continue
      }
      a[j+1]=ground(x,z)-.047
    }
    for(let l=0;l<8;l++)a[k++]=a[j+l]
  }
  a.length=k
}
seed=4086089134; // Original stream at the start of the historical layers.
