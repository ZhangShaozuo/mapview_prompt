'use strict';
// Crop boundaries share a warped coordinate system within each cultivated valley.
function cultivate(x,z,rx,rz,angle){
  let c=cos(angle),s=sin(angle),salt=range(10,160),wet=z>7;
  area(x,z,rx+rz,rx+rz,(i,u,v)=>{
    let a=u*c-v*s,b=u*s+v*c;
    if(a*a/(rx*rx)+b*b/(rz*rz)>1+.44*fb(u,v)||height[i]>.91||water[i]<.37||pad[i]<.22)return;
    if(abs(height[i-1]-height[i+1])+abs(height[i-W]-height[i+W])>.113)return;
    let q=b*1.23+.19*n(.54*u,.54*v)+.21*sin(.67*a)+salt;
    let t=a*(.51+.18*n(floor(q),salt))+.16*n(.7*u,.7*v)+n(salt,floor(q))*2;
    let dx=abs(t-round(t))*1.8,dy=abs(q-round(q))*.86;
    let type=.5+.5*n(floor(t)+salt,floor(q)*3);
    let k=i*4;
    fields[k]=round(22+207*type);
    fields[k+1]=round(255*ease(.016,.192,min(dx,dy)));
    fields[k+2]=wet&&type>.68?245:round(80+66*sin(angle)*cos(angle));
    fields[k+3]=round(255*ease(-.03,.23,road[i]));
    if(wet&&water[i]>.65&&road[i]>.1){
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
cultivate(-5.9,-1.2,2.7,2.3,-.38);cultivate(4.95,3.83,2.9,1.8,.39);
cultivate(-4.3,4.1,3.1,1.8,-.3);cultivate(13,-3.5,2.6,1.89,-.36);
const chunks=new Map();
function chunk(x,z){
  let i=floor(x/12),j=floor(z/12),id=i+j*100;
  if(!chunks.has(id))chunks.set(id,{x:i*12+6,z:j*12+6,v:[],index:[],far:[],trees:[]});
  return chunks.get(id);
}
function shade(x,z,r,amt){
  area(x,z,r,r,(i,u,v)=>{
    let t=1-(u*u+v*v)/(r*r);
    if(t>0)maps[4*i]=max(52,maps[4*i]*(1-amt*t));
  });
}
let batch,ox,oy,oz,cs,sn;
function base(x,y,z,a=0){
  batch=chunk(x,z);ox=x;oy=y;oz=z;cs=cos(a);sn=sin(a);
}
function quad(a,b,c,d,color,kind=1){
  let ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2];
  let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=hypot(x,y,z)||1;
  let nx=(cs*x-sn*z)/l,ny=y/l,nz=(sn*x+cs*z)/l;
  let k=batch.v.length/8;
  for(let [u,h,v] of [a,b,c,d]){
    batch.v.push(ox+u*cs-v*sn,oy+h,oz+u*sn+v*cs,nx,ny,nz,color,kind);
  }
  batch.index.push(k,k+1,k+2,k,k+2,k+3);
  if(kind===3||kind===5||kind===6||kind===2&&max(abs(ax),abs(az),abs(bx),abs(bz))>.115)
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
  box(x,y,z,.012,.52,.012,wood);
  for(let side of [1,-1]){
    let q=[[x,y+.51,z],[x+.168,y+.47,z+.024],[x+.14,y+.24,z+.04],[x,y+.27,z]];
    quad(...(side===1?q:q.reverse()),0xa52b18);
  }
}
function rampart(x,z,len,turn,scale){
  base(x,.275,z,turn);
  const h=.38*scale,w=.21*scale,g=.245*scale;
  for(let s of [-1,1]){
    let l=len/2-g;
    box(s*(g+l/2),-.065,0,l,h+.065,w,0xb7a581,3);
    box(s*(g+l/2),-.065,0,l,.15,w+.092,0x84745d,3);
    box(s*(g+l/2),h-.042,0,l,.042,w+.03,0x947751,3);
    for(let i=1;i<l/.84;i++){
      let x=s*(g+i*.84);
      box(x,-.015,w*.45,.095,h,.115,0x988363,3);
      box(x,h-.056,w*.5,.124,.045,.134,0x847561);
    }
    box(s*(g+l/2),h,0,l,.035,w+.032,0x72675a);
    let steps=round(l/.142);
    for(let i=0;i<steps;i++)box(s*(g+(i+.5)*l/steps),h+.028,w*.42,.083,.064,.052,0xc9af82);
  }
  for(let s of [-1,1]){
    box(s*g,0,.076,.119,h*.92,.367,0xad9774,3);
    box(s*g,0,.253,.072,h*.86,.056,red);
    box(s*g,h*.81,.265,.109,.048,.086,0xb88443);
  }
  box(0,h*.71,.239,g*2.26,.073,.061,wood);
  for(let s of [-1,1]){
    box(s*g*.87,.003,.163,.028,h*.719,.091,0x8e3622);
    box(s*g*.66,h*.48,.285,.042,.073,.044,0xc13f1e);
    box(s*g*.66,h*.48+.069,.285,.053,.011,.052,0xc69144);
  }
  box(0,h*.78,0,g*2.5,h*.35,w*1.56,stone);
  for(let s of [-1,1]){
    box(s*g,0,0,.096,h*1.09,w*1.7,0x75634f);
    banner(s*(g+.135),h+.03,.102);
  }
  house(0,h*1.12,0,.59*scale,.32*scale,.224*scale,2);
}
function city({x,z,r,b,kind}){
  let scale=r>2?1:.8;
  for(let s of [-1,1]){
    rampart(x,z+s*b,2*r,s<0?PI:0,scale);
    rampart(x+s*r,z,2*b,-s*PI/2,scale);
  }
  base(x,.275,z);
  for(let u of [-r,r])for(let v of [-b,b]){
    box(u,-.06,v,.39,.51*scale,.39,0x92816c,3);
    house(u,.51*scale-.06,v,.358,.34,.211,1);
  }
  box(0,-.01,0,2*r,.021,.27,0xc6ac80);
  box(0,-.009,0,.27,.023,2*b,0xc6ac80);
  box(0,0,-.59,1.37*scale,.089,.79*scale,0xbca881);
  house(0,.089,-.59,1.01*scale,.51*scale,.352*scale,2);
  for(let j=0;j<4;j++)box(0,.021*j,-.088-.04*j,.58*scale,.024,.091,0xbda88a);
  if(r>1.3)for(let a of [-1,1]){
    let q=r*.51*a;
    box(q,.004,0,r-.12,.013,.172,0x97836a);
    for(let k=0;k<6;k++)box(a*.104,.015,.12+(b-.22)*k/6,.021,.009,.12,0xc5ad8a);
  }
  if(r>2){
    for(let s of [-1,1]){
      house(s*.85,0,-.66,.32,.55,.194,1);
      banner(s*.58,.06,-.21);
      box(s*.465,0,.35,.067,.36,.067,red);
    }
    box(0,.34,.35,1.04,.05,.084,wood);
    roof(0,.39,.35,1.13,.19,.092,slate,true);
    house(0,0,-1.54,.84,.4,.226,1);
  }
  // Vary plot widths, courtyard depth and the direction of the wings.
  for(let s of [-1,1])for(let t of [-1,1]){
    let rows=max(1,round((b-.41)/.525)),dz=(b-.41)/rows;
    for(let j=0;j<rows;j++){
      let start=.197;
      while(start<r-.46){
        let end=min(r-.2,start+range(.41,.76));
        if(r-.2-end<.34)end=r-.2;
        let dx=end-start,u=s*(start+dx*.5),v=t*(.193+dz*(j+.5));start=end;
        if((t<0&&abs(u)<1.25&&abs(v)<1.18)||(t<0&&abs(u)<.63&&abs(v)<1.93&&r>2))continue;
        if(abs(u)<1.274&&t>0&&j===0&&r>2)continue;
        if(dx<.33||rand()<.154){
          chunk(x+u,z+v).trees.push(x+u,.235,z+v,range(.26,.53),0,rand(),rand()*.49+.21,rand());
          shade(x+u,z+v,.26,.34);continue;
        }
        let turn=rand()<.237,large=dx>.591&&dz>.385;
        base(x+u,.275,z+v,turn?PI/2:0);
        let w=turn?dz:dx,l=turn?dx:dz;
        let ht=range(.12,.201);
        house(0,0,-l*.092,w*range(.54,.69),l*range(.41,.52),ht,large&&rand()<.28?1:0,rand()<.078);
        if(large){
          box(w*.42,-.012,l*.184,.026,.117,l*.574,0xbfa073);
          box(w*.42,.104,l*.184,.045,.024,l*.574,slate);
          box(w*.219,0,l*.451,w*.434,.086,.025,0xd4b88a);
        }
        shade(x+u,z+v,max(w,l)*.7,.45);
      }
    }
  }
  base(x,.275,z);
  if(r>2){
    for(let s of [-1,1]){
      for(let j=0;j<3;j++){
        let xx=s*(.32+j*.284);
        box(xx,.012,.524,.235,.082,.156,wood);
        for(let q of [-1,1])box(xx+.098*q,.013,.524,.012,.169,.018,wood);
        box(xx,.17,.524,.264,.019,.21,pick([0xb45636,0xe3ca8d,0xb99055]));
      }
      house(s*.54,ground(x+s*.54,z+b+.39)-.287,b+.39,.39,.255,.16);
      banner(s*.296,0,b+.265);
      shade(x+s*.54,z+b+.39,.385,.52);
    }
  }
  for(let u=-r;u<=r;u+=.29)for(let v of [b,-b])shade(x+u,z+v,.39,.42);
  for(let v=-b;v<=b;v+=.29)for(let u of [r,-r])shade(x+u,z+v,.39,.42);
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
  if(site.r&&['village','port','pass'].includes(site.kind))city(site);
  else village(site);
}
function bridge(p,q,w){
  let dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz),a=atan2(dz,dx);
  let wid=w*2.6+.038,steps=ceil(len/.094);
  base((p[0]+q[0])/2,0,(p[1]+q[1])/2,a);
  let y0=ground(...p),y1=ground(...q);
  for(let j=0;j<=steps;j++){
    let t=j/steps,x=len*(t-.5),y=mix(y0,y1,t)+.18*sin(t*PI);
    box(x,y-.062,0,len/steps*1.04,.067,wid,j%3===0?0x986039:0xb18251,6);
    for(let s of [-1,1]){
      box(x,y+.071,s*wid*.47,len/steps*1.08,.018,.018,wood);
      if(j%3===0)box(x,-.12,s*wid*.47,.034,y+.23,.034,wood);
    }
  }
}
let bridgeCount=0;
for(let {path,w} of roads){
  let bank=-1;
  for(let k=0;k<path.length;k++){
    let d=sample(water,...path[k]);
    if(d<.36&&bank<0)bank=max(0,k-1);
    if(d>=.36&&bank>=0){
      if(k-bank>4){bridge(path[bank],path[k],w);bridgeCount++}
      bank=-1;
    }
  }
}
function port(x,z,turn,dist){
  base(x,.19,z,turn);
  for(let j=0;j<=dist*9;j++){
    box(j/9,.025,0,.11,.04,.49,0xad7945);
    if(j%3===0)for(let s of [-1,1])box(j/9,-.29,s*.21,.05,.64,.05,wood);
  }
  house(.3,.06,0,.43,.29,.18,1);
}
port(34.77,23,0,2.68);port(64,-.37,-PI/2,2.18);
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
for(let [x,z,a] of [[9.75,-1,1.7],[8.3,6,1.2],[-4,-6.53,-.3],[-12,-2,.14],[20,9,-.2],[39,23,.28],[42,20,2],[46,18,.2],[64,-2,.7],[67,-2,-.2],[-10,-44,-.3],[-62,11,.21],[32,55,-.1]]){
  if(sample(water,x,z)<-.32)boat(x,z,a,range(.66,1.14));
}
// Randomly sampled stands share climate and soil, never a fixed planting lattice.
let treeCount=0;
for(let k=0;k<1120000;k++){
  let x=range(-121,94),z=range(-89,85),i=at(x,z),y=height[i],m=4*i;
  if(water[i]<.14||pad[i]<.28||road[i]<.175||fields[m+3]>50||y>6.3)continue;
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
    if(water[k]>.084&&road[k]>.102&&pad[k]>.195&&fields[k*4+3]<51&&abs(height[k]-y)<.298){
      chunk(u,v).trees.push(u,ground(u,v)-.024,v,size*range(.28,.67),0,rand(),n(.32*u,.32*v)*.18+rand()*.44+.19,rand());
      shade(u,v,.24,.47);treeCount++;
    }
  }
}
// Exposed weathered boulders at the waterline and on talus.
for(let j=0;j<46000;j++){
  let x=range(-108,88),z=range(-82,78),i=at(x,z);
  if(pad[i]<.23||road[i]<.14||fields[i*4+3]>0||water[i]<-.15)continue;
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
