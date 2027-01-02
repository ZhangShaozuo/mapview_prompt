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
// Trees consumed the pre-settlement light map in the legacy scatter loop.
// Defer new architectural occlusion until the independent forest has run.
let pendingShade37=[];
function shade(x,z,r,amt){
  if(pendingShade37&&drawing37){pendingShade37.push([x,z,r,amt]);return}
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
  const tower=color===0x334955;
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
  box(x,y+h*.98,z,2*r+.035,.021,.033,tower?0x839ba4:fine?0x98866c:0x706357);
  if(fine)for(let s of [-1,1]){
    box(x,y-.013,z+g*s*.9,w*.88,.024,.033,tower?0x304e61:0x723b22);
    for(let i=-3;i<=3;i++)box(x+i*w*.127,y-.032,z+g*s*.77,.027,.043,d*.174,tower?0x99343b:0xb47b3d);
  }
  if(fine)for(let s of [-1,1])box(x+s*r,y+h,z,.026,.067,.037,tower?0x78949d:0x86735c);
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
  const top=max(low+.012,y+h);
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
    const tint=k===0?0x646966:k===4?0x939893:color;
    quad(l[j],l[j+1],r[j+1],r[j],tint,3)
   }
  }
  prev=section
 }
 wallRecords.push(steps)
}
// The clear span excludes the two returns. A solid upper room rests on
// the beams, with recessed screens and a continuous line of brackets.
function tower38(x,z,a,y,g,d,h,style){
 const high=style==='court'||style==='pass',field=style==='field',open=style==='open';
 const ash=0x78878a,ink=0x253c4b,seal=0x9d3434,lime=0xe0ded0;
 const w=2*g+.268,top=h+.076,rise=high?.247:field?.126:.176;
 base(x,y,z,a);
 for(const s of [-1,1]){
  box(s*(g+.071),-.175,0,.142,h+.19,d,ash,3);
  box(s*(g+.081),-.12,0,.161,.198,d+.04,0x586972,3);
  for(const t of [-1,1]){
   box(s*(g+.025),.016,t*(d/2+.01),.046,h,.036,seal,6);
   box(s*(g+.029),h-.059,t*(d/2+.013),.078,.048,.062,ink,6)
  }
 }
 box(0,h,0,w,.075,d+.086,ink,5);
 for(const s of [-1,1])box(0,h+.016,s*(d/2+.046),w+.022,.028,.013,seal,6);
 if(open||field){
  for(const s of [-1,1]){
   box(0,top-.003,s*(d/2+.021),w,.046,.032,ash,3);
   box(s*(w/2-.018),top,0,.036,.09,d+.034,ash,3);
   for(let i=-2;i<=2;i++)box(i*w*.193,top+.039,s*(d/2+.022),w*.127,.071,.031,lime,3)
  }
  if(open)return
 }
 const width=field?w*.63:w*.895,depth=field?d*.72:d+.026;
 box(0,top-.004,0,width,rise,depth,lime,5);
 for(const s of [-1,1]){
  const v=s*(depth/2+.006);
  box(0,top+rise*.34,v,width,.36*rise,.016,ink,5);
  for(let i=-2;i<=2;i++){
   box(i*.243*width,top,v,.024,rise+.017,.03,seal,6);
   if(i<2)box((i+.5)*.243*width,top+rise*.36,v+s*.012,.013,rise*.31,.014,ash,6)
  }
  box(0,top+rise-.022,v,width+.082,.032,.059,seal,6);
  for(let i of [-1,0,1])box(i*width*.38,top+rise-.012,v,.061,.043,.131,ink,6)
 }
 roof(0,top+rise+.003,0,width+.223,depth+.234,high?.188:.126,0x334955,true)
}
function portal(x,z,a,type,y=.275){
 const g=type==='court'?.336:type==='store'?.28:.243;
 tower38(x,z,a,y,g,type==='court'?.454:type==='store'?.364:.292,type==='court'?.485:type==='field'?.333:.404,type);
 return g
}
const keeps38=[];
function keep38(name,x,z,a,taper=false){
 const y=ground(x,z),runList=[],g=.216,reach=.91,half=.212;
 tower38(x,z,a,y,g,.455,.46,'pass');
 for(const side of [-1,1]){
  const path=[];
  for(let i=0;i<=14;i++){
   const f=i/14,u=side*mix(g,reach,f),X=x+cos(a)*u,Z=z+sin(a)*u;
   const land=ground(X,Z),slope=max(-.12,min(.133,land-y));
   const top=mix(y+.452+slope,land-.055,taper?ease(.49,1,f):0);
   path.push([X,Z,top])
  }
  battered(path,half,0,0x909a99,true);
  for(let i=3;i<=13;i+=2){
   const [u,v,H]=path[i],scale=taper?1-ease(.47,.94,i/14):1;
   if(scale<.08)continue;
   base(u,H-.014,v,a);
   for(const sign of [-1,1]){
    box(0,0,sign*.093,.099,.046*scale,.032,0x63747b,3);
    box(0,.037*scale,sign*.094,.064,.08*scale,.03,0xafb6ad,3)
   }
  }
  runList.push(path)
 }
 keeps38.push({name,x,z,a,y,reach});
 return runList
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
  base(x+(u+p)/2,id==='祁山堡'?ground(x,z):.275,z+(v+q)/2,atan2(q-v,p-u));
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
   if(!raised&&!state&&mode!=='shed')h=max(h,.216);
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
    box(0,y,g*.622,min(.126,w*.27),h*.927,.016,0x503324,6);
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
  base(x+u,id==='祁山堡'?ground(x,z):.275,z+v);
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
 const datum=id==='祁山堡'?ground(x,z):.275;
 const rec={id,x,z,r,b,rise,datum,ports,edges};
 circuits.push(rec);
 block37('wall',()=>{
  for(let i=0;i<4;i++){
   const side=dirs[i],style=styles[i],a=PI-i*PI/2,[u,v]=mid[i];
   if(!gates.has(side)){ports.push(null);continue}
   const half=portal(x+u,z+v,a,style,datum);
   ports.push({side,x:x+u,z:z+v,half,style,to:site.routes?.[side]||'既有通路'})
  }
  for(let i=0;i<4;i++){
   const j=(i+1)%4,[u,v]=mid[i],[p,q]=mid[j],g=ports[i]?.half||0,h=ports[j]?.half||0;
   const t=cuts[i],knots=[[u+Math.sign(p)*g,v+Math.sign(q)*g],[u+p*(1-t),v+q*(1-t)],[p+u*(1-t*.81),q+v*(1-t*.81)],[p+Math.sign(u)*h,q+Math.sign(v)*h]];
   const path=[];
   for(let k=0;k<3;k++){
    const [a,b]=knots[k],[c,d]=knots[k+1],m=ceil(hypot(a-c,b-d)/.093);
    for(let s=0;s<m;s++)path.push([x+mix(a,c,s/m),z+mix(b,d,s/m),datum])
   }
   path.push([x+knots[3][0],z+knots[3][1],datum]);
   const fort=['祁山堡','汉城','乐城'].includes(id);
   const toe=fort?.154:.066+rise*.198;
   battered(path,toe,rise,fort?0x8c9893:0xb6a78c,fort);
   edges.push(wallRecords.length-1);
   for(let k=1;k<path.length;k++){
    const [a,b]=path[k-1],[c,d]=path[k],length=hypot(c-a,d-b);
    base((a+c)/2,datum+rise,(b+d)/2,atan2(d-b,c-a));
    const lip=-toe*.52+.015;
    box(0,-.007,lip,length+.001,.036,.03,0x929788,3);
    if(k%2===0&&k<path.length-1)box(0,.028,lip,length*1.18,.068,.029,fort?0xabb4ad:0xc3bba5,3);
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
 if(id==='汉城'||id==='乐城'){
  const west=id==='汉城';
  block37(id,()=>{
   R(-.061,-.311,.651,.123,.137,west?'barn':'barrack');
   R(.17,.307,.389,.114,.133,west?'barrack':'barn',2);
   S(-.304,.267,3);
   for(const s of [-1,1]){
    base(x+.428*s,ground(x,z),z-.229);
    box(0,0,0,.052,.397,.047,0x344853,6);
    box(.067,.288,0,.124,.086,.013,0x9c3538,6)
   }
  });
  circuit37(id,{...site,r:.602,b:.519},.235,Array(4).fill('field'),[.3,.23,.3,.23]);return true
 }
 // Road axes are reserved first. These lots use the sign of the existing
 // approaches but do not consume random numbers from the terrain generator.
 const {r,b}=site;
 const plan={
  祁山堡:['ridge',.356],成固:['fork',.264],陈仓:['supply',.326],
  郿:['court',.246],武功:['fair',.247],槐里:['county',.29],
  冀城:['post',.295],上邽:['county',.315],街亭:['relay',.267],
  汉寿:['transfer',.274],梓潼:['weave',.293],涪:['quay',.258],
  绵竹:['loom',.253],江由:['valley',.247]
 }[id];
 if(!plan)throw Error('missing building plan '+id);
 const [type,rise]=plan;
 block37(id,()=>{
  if(type==='ridge'){
   for(const s of [-1,1]){
    R(.399*s,-.169,.521,.184,.18,s<0?'barrack':'barn',s);
    S(.404*s,.26,3,s*PI/2)
   }
  }else if(type==='fork'){
   // A T junction feeds a market lane along the south side.
   R(-.518,-.483,.51,.232,.218,'office');F(-.818,-.637,-.818,-.258);
   R(.544,-.463,.48,.236,.203,'barn');S(.439,-.241,3);
   L(-.834,.31,.814,.31,.126);
   R(-.654,.523,.301,.166,.208,'home',2);R(-.238,.512,.35,.18,.193,'porch',2);
   R(.223,.508,.397,.174,.199,'stall',2);R(.676,.505,.321,.171,.196,'shed',2)
  }else if(type==='supply'){
   L(.197,0,.922,0,.22);
   for(const s of [-1,1]){
    R(-.56,.532*s,.683,.265,.217,'barn',s>0?2:0);
    S(-.58,s*.265,5);F(-.117,.312*s,-.117,.762*s)
   }
   R(.51,-.537,.719,.249,.231,'office');
   R(.42,.55,.601,.246,.211,'barrack',2);R(.898,.502,.438,.16,.181,'porch',1);
  }else if(['court','county','post','fair'].includes(type)){
   // Enclosed rear yard and front work ranges on the dry terraces.
   const seat=type==='county'||type==='post',small=type==='court';
   const c=type==='post'?-1:1;
   R(-.505*r,-.557*b,.497*r,.251*b,seat?.247:.213,seat?'office':'home');
   R(.544*r,-.546*b,.471*r,.248*b,.201,type==='post'?'barrack':'barn');
   F(-.816*r,-.702*b,-.816*r,-.357*b);F(-.816*r,-.357*b,-.648*r,-.357*b);
   if(!small){
    F(-.236*r,-.72*b,-.236*r,-.313*b);
    L(0,-.695*b,0,.621*b);
    S(.49*r,-.253*b,3);
   }
   if(type==='fair'){
    for(let i=0;i<4;i++)R(-.701+i*.47,.477,.342,.256,.207,i%3?'stall':'home',2)
   }else{
    R((id==='上邽'?.429:.513)*r*c,.521*b,(id==='上邽'?.37:.508)*r,.244*b,.208,type==='post'?'shed':'home',2);
    R(-.67*r*c,.496*b,.251*r,.289*b,.192,'home',2);
    R(-.291*r*c,.501*b,.282*r,.276*b,.192,small?'shed':'porch',2);
    if(!small)F(.253*r*c,.761*b,.728*r*c,.761*b)
   }
   if(id==='上邽'){
    R(.959,.476,.39,.136,.216,'stall',1);
    F(-.896,.805,-.232,.805)
   }
  }else if(type==='relay'){
   // A staging yard, with frontage for pack animals south of the cross road.
   R(-.554,-.492,.534,.228,.208,'barn');
   R(.461,-.459,.596,.232,.224,'home');F(.829,-.698,.829,-.3);
   R(.601,.462,.411,.215,.173,'porch',2);
   R(-.592,.483,.437,.195,.191,'shed',2);S(-.361,.285,2);
   F(-.794,.657,-.226,.657);F(.26,.659,.736,.659)
  }else if(type==='valley'){
   // The only through route is longitudinal.
   R(-.564,-.126,.821,.233,.217,'barn',-1);R(.536,-.304,.451,.221,.215,'home',1);
   R(.532,.277,.492,.189,.192,'porch',1);S(-.487,.434,3)
  }else{
   const textile=type==='weave'||type==='loom',port=type==='transfer'||type==='quay';
   R(-.55*r,-.516*b,.516*r,.288*b,.215,port?'barn':'home');
   R(.51*r,-.543*b,.495*r,.286*b,.221,type==='weave'?'office':'home');
   if(type==='transfer')S(-.47,-.224,4);
   F(.847*r,-.674*b,.847*r,-.328*b);
   L(-.74*r,.298*b,-.099,.298*b,.111);
   R(-.668*r,.558*b,.278*r,.266*b,.2,textile?'loom':'porch',2);
   R(-.319*r,.562*b,.269*r,.257*b,.204,textile?'loom':'shed',2);
   R(.51*r,.539*b,.468*r,.269*b,.215,type==='quay'?'barn':'stall',2);
   if(textile)F(-.766*r,.766*b,-.198*r,.766*b);
   if(type==='weave')W(.907,.51);
   if(type==='quay')S(.419,.675,4)
  }
 });
 const guard=['relay','ridge','fort'].includes(type);
 const doors=id==='祁山堡'?Array(4).fill('open'):guard?['store','watch','tile','store']:['tile','tile','store',type==='supply'?'watch':'tile'];
 circuit37(id,site,rise,doors,guard?[.144,.159,.129,.154]:undefined);
 return true
}

function city(site){
 const id=Object.keys(places).find(k=>places[k][0]===site.x&&places[k][1]===site.z);
 county37(site,id);
 // V3.6 exit states, in lieu of advancing a global stream inside each block.
 seed={"郿":441024134,"槐里":971406603,"汉城":2899356021,"乐城":326270483,"祁山堡":1083236599,"武功":3576242507,"陈仓":3841119554,"南郑":1515432398,"沔阳":4042631268,"成固":3886549406,"上邽":3696269159,"冀城":604413648,"街亭":2192119443,"汉寿":448177345,"梓潼":3694743551,"涪":3039531132,"绵竹":1274298895,"江由":3624224435}[id]
}
function village({x,z,kind}){
  const id='hamlet-'+x+'-'+z,d=district37(id,x,z),lots=[];
  const fieldsouth=z>6;
  drawing37=id;
  for(let k=0;k<11;k++){
    let a=k*2.4,l=range(.48,1.19),u=x+l*cos(a),v=z+l*sin(a);
    if(sample(road,u,v)<.15||sample(water,u,v)<.25)continue;
    const turn=range(-.49,.49),w=range(.26,.46),h=range(.125,.19),reed=rand()<.54;
    // Original wall and roof colour draws. Rejected sites advance too.
    rand();if(!reed)rand();
    if(lots.some(([p,q,f])=>hypot(p-u,q-v)<.13+(w+f)*.5))continue;
    if(sites.some(s=>s.r&&abs(u-s.x)<s.r+.345&&abs(v-s.z)<s.b+.341))continue;
    if(sample(road,u,v)<.208||sample(water,u,v)<.283)continue;
    if(kind==='mine'&&u<x+.32&&v<z+.11||kind==='timber'&&u>x-.062&&v>z+.11&&v<z+.773)continue;
    const use=lots.length===1?'barn':lots.length===3&&fieldsouth?'loom':reed?'shed':'home';
    const face=(v>z?2:0)+turn*.483;
    d.room(u-x,v-z,w,.231,.084+h*.742,use,face);
    lots.push([u,v,w]);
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
  drawing37='';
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
            for(let j=0;j<(name==='金牛'?4:8);j++)box(.084*j,-.045,0,.08,.046,.435,0x829597,6);
            for(let j of [-1,1])box(name==='金牛'?.25:.6,-.38,j*.195,.04,.54,.04,0x374e58);
          }
          if(name==='金牛'){
            const x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;
            // Moor upstream of the crossing, following the actual channel.
            const [u,v]=[1.05,-1.05,.79,-.79].map(d=>[x-d*sin(a),z+d*cos(a)])
              .sort(([u,v],[r,s])=>sample(water,u,v)-sample(water,r,s))[0];
            boat(u,v,a+PI/2,.76)
          }else boat((p[0]+q[0])/2,(p[1]+q[1])/2,a,1);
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
function boat(x,z,turn,scale,level=0){
  base(x,level,z,turn);
  const ink=0x243e50,gray=0x80989e,ivory=0xd3d9cf,l=scale;
  const ribs=[[-.48,.028,.133],[-.31,.118,.082],[.21,.129,.081],[.378,.082,.112],[.513,.007,.169]];
  const p=(i,s,t)=>{let [u,w,h]=ribs[i];return [u*l,mix(-.05,h,t)*l,w*l*s*mix(.58,1,t)]};
  for(let i=1;i<ribs.length;i++){
    for(const s of [-1,1]){
     quad(p(i-1,s,0),p(i,s,0),p(i,s,1),p(i-1,s,1),ink,5);
     quad(p(i-1,s,.79),p(i-1,s,1),p(i,s,1),p(i,s,.79),ivory,5)
    }
    quad(p(i-1,-1,1),p(i-1,1,1),p(i,1,1),p(i,-1,1),gray,5)
  }
  for(const i of [0,4])quad(p(i,-1,0),p(i,1,0),p(i,1,1),p(i,-1,1),ink,5);
  for(let i=-4;i<=4;i++)box(i*.06*l,.081*l,0,.054*l,.014*l,.195*l,i%2?0xa3b2ac:0xbbc5be);
  box(0,0,0,.02*l,.659*l,.02*l,ink);
  for(let i=0;i<5;i++){
    const y=(.194+.081*i)*l,r=(.182-i*.014)*l;
    const strip=[[-r,y,0],[r,y,0],[r-.014*l,y+.08*l,.016*l],[-r+.014*l,y+.08*l,.016*l]];
    quad(...strip,ivory);quad(...strip.reverse(),ivory);box(0,y,0,r*2,.008,.014,ink)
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
// 47af2e3: the only eligible grid samples once darkened by old house lots.
const legacyShade37=[[420461,249],[420462,235],[420463,252],[421995,222],[421996,221],[421997,225],[421998,180],[421999,166],[422000,183],[422001,232],[423531,192],[423532,160],[423533,159],[425067,227],[425068,162],[426604,228],[434286,232],[434287,171],[435824,191],[437361,200],[438898,211],[440435,251],[440436,139],[441973,187],[441974,143],[443510,230],[443511,187],[443512,176],[445049,250],[445051,216],[451102,223],[452639,198],[455713,242],[612712,242],[614248,253],[614249,187],[615785,230],[615803,222],[617322,239],[617340,193],[618877,196],[620396,254],[620414,211],[621933,235],[621934,166],[621951,227],[623470,248],[623471,179],[623486,154],[623487,188],[623488,254],[625008,224],[625009,187],[625022,179],[625023,212],[625024,246],[626548,214],[626558,178],[626559,240],[628087,186],[628094,203],[628095,233],[629625,198],[629626,191],[629627,216],[921502,221],[921503,188],[921504,186],[921505,217],[923036,206],[923037,182],[923038,178],[923039,157],[923041,140],[923042,170],[923043,233],[924572,217],[924573,161],[930732,201],[930733,227],[932270,172],[932271,230],[933807,150],[933808,208],[935344,160],[935345,218],[936881,201],[938403,126],[938417,249],[941478,113],[943016,148],[944553,205],[944554,219],[1256417,244],[1257954,218],[1257955,156],[1257969,127],[1257970,155],[1257971,216],[1259491,225],[1259492,146],[1259506,130],[1259507,158],[1259508,219],[1261029,156],[1261043,164],[1261044,193],[1261045,253],[1262566,198],[1262567,138],[1262579,207],[1262580,231],[1264103,231],[1264104,179],[1264105,159],[1264115,191],[1265641,244],[1265642,224],[1265643,217],[1265644,172],[1265645,143],[1265649,253],[1265650,221],[1265651,221],[1265652,253],[1267181,223],[1267182,194],[1267183,197],[1267184,232]];
for(const [i,light] of legacyShade37)maps[4*i]=light;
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
const deferred37=pendingShade37;pendingShade37=null;
for(const args of deferred37)shade(...args);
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
seed=1756753699; // Sichuan field strips get their own V3.6 draw sequence.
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
