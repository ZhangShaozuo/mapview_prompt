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
  if(kind===4&&scattering&&((ox< -19&&ox> -49&&oz>52&&oz<83)||(ox>70&&oz< -24&&oz> -35)))return;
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
  const h=.41*scale,w=.21*scale,g=.32*scale+.03;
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
  // Give even the small towns space for the .298-high loaded pack animal.
  const lintel=.441+.022*scale;
  for(let s of [-1,1]){
    box(s*g,0,.076, .119,lintel*.92,.367,0xad9774,3);
    box(s*g,0,.253,.072,lintel*.86,.056,red);
    box(s*g,lintel*.81,.265,.109,.048,.086,0xb88443);
  }
  box(0,lintel*.77,.239,g*2.26,.066,.061,wood,5);
  for(let s of [-1,1]){
    box(s*g*.87,.003,.163,.028,lintel*.763,.091,0x8e3622);
    box(s*g*.82,lintel*.48,.285,.042,.073,.044,0xc13f1e);
    box(s*g*.82,lintel*.48+.069,.285,.053,.011,.052,0xc69144);
  }
  box(0,lintel*.79,0,g*2.5,lintel*.34,w*1.56,stone,5);
  // Open leaves lie against the jambs. Their outer faces clear the cart track.
  for(let s of [-1,1]){
    box(s*(g-.077),.012,-.026,.025,lintel*.707,.244,red,5);
    for(let y of [.058,lintel*.59])box(s*(g-.091),y,-.026,.008,.019,.24,wood);
  }
  for(let s of [-1,1]){
    box(s*g,0,0,.096,lintel*1.09,w*1.7,0x75634f);
    banner(s*(g+.135),h+.03,.102);
  }
  house(0,lintel*1.12,0,.732*scale,.32*scale,.224*scale,2);
}
function parapet(x,z,len,turn,scale){
  base(x,.275,z,turn);
  box(0,-.088,0,len,.088+.38*scale,.2*scale,0xb7a581,3);
  box(0,.38*scale,0,len,.035,.24*scale,slate);
  for(let k=.06;k<len;k+=.14)box(k-len/2,.38*scale+.034,0,.075,.054,.096,stone);
}
function stakePost(x,z){base(x,.275,z);box(0,-.106,0,.075,.29,.067,wood,6)}
function city({x,z,r,b,kind,gates}){
  const market=x===5,edge=x===6||x===-20.8,landing=x===4;
  let scale=r>2?1:edge?.76:market?.81:landing?.84:.87;
  for(let s of [-1,1]){
    if(edge&&x<0){
      for(let u=-r;u<=r;u+=.082){
        if(abs(u)>.235)stakePost(x+u,z+s*b);
        if(abs(u)<=b)stakePost(x+s*r,z+u)
      }
      continue
    }
    if(gates.has(s>0?'S':'N'))rampart(x,z+s*b,2*r,s<0?PI:0,scale);
    else parapet(x,z+s*b,2*r,0,scale);
    if(gates.has(s>0?'E':'W'))rampart(x+s*r,z,2*b,-s*PI/2,scale);
    else parapet(x+s*r,z,2*b,PI/2,scale);
  }
  base(x,.275,z);
  for(let u of [-r,r])for(let v of [-b,b]){
    if(edge&&v>0||market||landing&&u>0){box(u,-.09,v,.24,.42*scale+.08,.24,0x987b52,3);continue}
    box(u,-.06,v,.39,.51*scale,.39,0x92816c,3);
    house(u,.51*scale-.06,v,.358,.34,.211,1);
  }
  box(0,-.01,0,2*r,.021,.27,0xc6ac80);
  box(0,-.009,0,.27,.023,2*b,0xc6ac80);
  // Separate grain yards and barracks. Leave the axial supply lane open.
  if(x===29.2||x===44||x===-12){
    for(const s of [-1,1]){
      if(x===44)house(s*.368,0,-.336,.29,.204,.163,0,true);
      else for(let i=0;i<3;i++)box(s*(.236+i*.116),0,-.326,.092,.132,.218,0xb58747,6);
      house(s*.376,0,.327,x===29.2?.36:.251,.194,x===-12?.208:.142,1)
    }
    return
  }
  if(x===45||x===67||x===-10){
    const west=x===-10;
    house(-r*.49,0,-b*.51,.4,.217,west?.198:.235,1);
    for(let i=0;i<3;i++){
      house(r*(.29+i*.213),0,-b*.58,.142,.239,.145,0,true);
      box(-r*(.28+i*.226),0,b*.43,.117,.087,.146,0x926939)
    }
    if(west)box(.52,0,.47,.45,.047,.34,0xb49362);
    else house(.425,0,.392,.345,.209,.149,0,true);
    return
  }
  if(r<1.55){
    for(let s of [-1,1])for(let t of [-1,1]){
      if(market){
        if(t<0)house(s*.55,0,-.59,.52,.24,.181,1);
        else for(let j=0;j<3;j++)house(s*(.31+j*.248),0,.52,.191,.246,.12,0,j%2);
      }else if(landing||x===37){
        house(s*r*.55,0,t*b*.54,r*.49,b*.364,landing?.186:.212,0,!landing&&s<0);
        for(let j=0;j<4;j++)box(s*(.39+j*.085),0,t*.229,.072,.082,.076,wood,6)
      }else if(edge){
        if(s*t<0)house(s*.478,0,t*.397,.32,.239,.144,0,x<0);
        else box(s*.486,0,t*.392,.361,.062,.218,0xb09262)
      }else house(s*r*.48,0,t*b*.49,r*.292,b*.25,.149)
    }
    return;
  }
  // Put the assembly hall opposite the main approach. Leave the gate axis open.
  const flip=gates.has("N")&&!gates.has("S")?-1:1;
  base(x,.275,z,flip<0?PI:0);
  box(0,0,-.59,1.37*scale,.089,.79*scale,0xbca881);
  house(0,.089,-.59,1.01*scale,.51*scale,.352*scale,2);
  for(let j=0;j<4;j++)box(0,.021*j,-.088-.04*j,.58*scale,.024,.091,0xbda88a);
  if(r>1.3)for(let a of [-1,1]){
    let q=r*.51*a;
    box(q,.004,0,r-.12,.013,.172,0x97836a);
    for(let k=0;k<6;k++)box(a*.104,.015,.12+(b-.22)*k/6,.021,.009,.12,0xc5ad8a);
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
        if(t<0&&abs(u)<1.25&&abs(v)<1.18)continue;
        u*=flip;v*=flip;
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
