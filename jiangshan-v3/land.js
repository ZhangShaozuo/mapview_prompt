'use strict';
// All horizontal coordinates are in the x,z plane. +z points south.
const {sin,cos,abs,min,max,floor,ceil,round,sqrt,hypot,PI,exp,pow,atan2}=Math;
const sat=x=>min(1,max(0,x)), mix=(a,b,t)=>a+(b-a)*t;
function ease(a,b,x){let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
let seed=193;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const range=(l,h)=>mix(l,h,rand()),pick=a=>a[floor(rand()*a.length)];
const table=Float32Array.from({length:65536},()=>rand()*2-1);
function n(x,z,mask=255){
  const i=floor(x),j=floor(z);
  let a=x-i,b=z-j;
  a*=a*(3-2*a);b*=b*(3-2*b);
  const l=i&mask,r=(i+1)&mask,t=(j&mask)<<8,d=((j+1)&mask)<<8;
  return mix(mix(table[t+l],table[t+r],a),mix(table[d+l],table[d+r],a),b);
}
function fb(x,z){
  return n(x,z)*.58+n(z*2.08+53,-x*2.08)*.26+n(x*4.4,z*4.4+11)*.11+n(z*9.2,x*9.2)*.05;
}
// Interpolate a route through surveyed points, retaining the local width.
function curve(points,step,emit){
  let prev=points[0];
  for(let i=0;i<points.length-1;i++){
    let a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)];
    let count=ceil(hypot(c[0]-b[0],c[1]-b[1])/step);
    for(let s=1;s<=count;s++){
      let f=s/count;
      let p=b.map((v,j)=>v+.5*f*(c[j]-a[j]+f*(2*a[j]-5*v+4*c[j]-d[j]+f*(3*(v-c[j])+d[j]-a[j]))));
      emit(prev,p);prev=p;
    }
  }
}
const X=128,Z=96,S=6,W=2*X*S+1,H=2*Z*S+1,N=W*H;
const grid=()=>new Float32Array(N),byteMap=()=>new Uint8Array(N*4);
const height=grid(),water=grid().fill(80),road=grid().fill(80),grade=grid().fill(80),
      pad=grid().fill(80),mount=grid(),maps=byteMap(),hydro=byteMap(),fields=byteMap();
const ix=x=>round((x+X)*S), iz=z=>round((z+Z)*S), at=(x,z)=>ix(x)+iz(z)*W;
function sample(data,x,z){
  const u=min(W-1.001,max(0,(x+X)*S)),v=min(H-1.001,max(0,(z+Z)*S));
  let a=floor(u),b=floor(v),i=a+b*W;
  return mix(mix(data[i],data[i+1],u-a),mix(data[i+W],data[i+W+1],u-a),v-b);
}
const ground=(x,z)=>sample(height,x,z);
function area(x,z,rx,rz,fn){
  let x0=max(0,ix(x-rx)),x1=min(W-1,ix(x+rx)),z0=max(0,iz(z-rz)),z1=min(H-1,iz(z+rz));
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)fn(j*W+i,i/S-X-x,j/S-Z-z);
}
function strip(a,b,width,margin,fn){
  let [x,z]=a,dx=b[0]-x,dz=b[1]-z,len=hypot(dx,dz),m=margin+width;
  area(x+dx*.5,z+dz*.5,abs(dx)*.5+m,abs(dz)*.5+m,(i,u,v)=>{
    let t=sat((dx*u+dz*v)/(len*len)),p=u-t*dx,q=v-t*dz;
    let dist=sqrt(p*p+q*q);
    if(dist<=m)fn(i,dist,t,dx/len,dz/len);
  });
}
const rivers=[];
function river(silt,...pts){
  rivers.push(pts);
  curve(pts,.45,(a,b)=>strip(a,b,max(a[2],b[2]),5,(i,d,t,u,v)=>{
    let sd=d-mix(a[2],b[2],t);
    if(sd<water[i]){
      water[i]=sd;hydro[i*4+1]=127+u*127;hydro[i*4+2]=127+v*127;hydro[i*4+3]=silt;
    }
  }));
}
function belt(radius,h,...pts){
  curve(pts,3,(a,b)=>strip(a,b,radius,0,(i,d,t)=>{
    let w=ease(radius,0,d)*h;
    mount[i]=max(mount[i],w);
  }));
}
const sites=[], roads=[];
function town(x,z,r=0,kind='village'){
  let b=r*.8,limit=r||.93;
  sites.push({x,z,r,b,kind});
  area(x,z,limit+5,limit+5,(i,u,v)=>{
    let d=r?max(abs(u)-r,abs(v)-b):hypot(u,v)-limit;
    pad[i]=min(pad[i],d);
  });
}
function route(w,...pts){
  let path=[pts[0]];
  curve(pts,.13,(a,b)=>path.push(b));
  // Ease the spline onto the axis of a real gate, including intermediate towns.
  for(let site of sites){
    let {x,z,r,b}=site;if(!r)continue;
    site.gates??=new Set();
    for(let v of path){
      let u=v[0]-x,t=v[1]-z,a=abs(u)-r,c=abs(t)-b;
      // Do not snap a bend outside a corner to two different gates.
      if(max(a,c)>.92||min(a,c)>.04)continue;
      if(max(a,c)>-.13&&max(a,c)<.13)site.gates.add(a>c?(u>0?'E':'W'):(t>0?'S':'N'));
      if(a>c)v[1]=z+t*ease(.17,.92,a);else v[0]=x+u*ease(.17,.92,c);
    }
  }
  roads.push({path,w,pts});
  for(let k=0;k<path.length-1;k+=3){
    let p=path[k],q=path[min(k+3,path.length-1)];
    strip(p,q,w,2.7,(i,d)=>{
      road[i]=min(road[i],d-w);grade[i]=min(grade[i],d);
    });
  }
}
// x east, z south. The same control points drive the terrain, atlas and inspection tour.
// The river arrays run downstream. Width is a local half width, not an ancient measurement.
function bend(z){return 31.55+.45*sin((z+8)*1.08)}
const gorge=Array.from({length:17},(_,k)=>[bend(k*.5-13),k*.5-13,.756+.048*cos(k*.76)]);
const pack=z=>bend(z)+.566;
const deckX=z=>mix(mix(32.86,32.82,(-5-z)/8),pack(z),ease(-5,-6,z)*ease(-13,-11.7,z));
river(202,[-64,-58,.33],[-46,-52,.48],[-36,-44,.65],[-23,-42,.74],[-13,-43,.81],[-9,-42.5,.78],[-5,-40,.77],[4,-39,.85],[14,-36,.8],[24,-33,.82],[36,-33,1.02],[46,-32,1.04],[58,-35,1],[67,-36,1.05],[78,-36,1.13],[85,-35,1.12],[99,-34,1.04],[103,-33,1.22]);
river(79,[24,-57,.21],[18,-54,.3],[12,-52.42,.52],[7,-52.58,.59],[1,-51,.45],[-3,-48,.44],[-4,-44,.45],[-5,-40,.57]);
river(11,[13,-5,.23],[19,0,.44],[23,3,.58],[28,4,.75],[32,5,.85],[38,5.6,.95],[44,4,.91],[54,3,.94],[62,5,1.14],[70,8,.9],[73,13,1],[85,15,1.06],[95,20,1.18],[104,18,1.12],[131,24,1.27]);
river(0,[33,-18,.24],[31,-16,.4],...gorge,[31,-2,.88],[31.9,.7,.88],[31.15,3,.76],[32,5,.92]);
river(0,[37,-20.7,.21],[39,-23,.43],[40,-26,.46],[42,-28,.54],[42,-32.4,.54]);
river(0,[36,-14,.2],[34.2,-13.7,.235],[32,-12.76,.284]);
river(0,[25,-25,.24],[23,-20,.31],[20,-16,.47],[14,-9,.45],[12,-1,.61],[10,5,.56],[12,11,.59],[9,18,.85],[6.94,21.6,.88],[11,30,1.01],[10,39,1.04],[15,47,.97],[13,59,1.1],[18,70,1.2],[19,88,1.15],[22,99,1.1]);
river(32,[-37,-17,.31],[-30,-5,.43],[-24,7,.51],[-18,10,.62],[-10,13,.71],[-4,18,.63],[1,20,.78],[6.94,21.6,.82]);
river(29,[-10,-26,.26],[-16,-25,.4],[-21,-22,.38],[-23,-14,.56],[-15,-9,.51],[-6,-1,.56],[5,1,.54],[10,5,.61]);
river(0,[-43,17,.26],[-33,22,.38],[-28,28,.54],[-23.6,32,.66],[-21.7,37,.62],[-20,44,.59],[-15,48,.62],[-13.36,53,.74],[-7,61,.81],[-7,70,.72],[3,86,.88],[22,96,.94]);
river(0,[-15,14,.2],[-16.4,17,.32],[-18,18.6,.38],[-22,21,.364],[-24.2,26,.41],[-23.6,32,.45]);
river(0,[-58,42,.37],[-49,52,.48],[-40,62,.66],[-39,69,.76],[-38,73,.77],[-37.9,79,.96],[-38,99,1.12]);
river(0,[-33,41,.33],[-30,50,.39],[-24,54,.45],[-21,62,.5],[-20,74,.59],[-18,86,.62],[-20,98,.73]);
// The Wei enters the great bend. The bypass approaches from the north bank.
river(224,[102,-97,1.01],[101,-64,1.12],[99,-47,1.36],[102,-39,1.51],[103,-33,1.77],[108,-32.21,1.52],[115,-33.5,1.32],[130,-30,1.56]);
// Relief envelopes. Separate the Wei trough, Hanzhong and Chengdu.
belt(20,7,[-108,-51],[-64,-60],[-20,-64],[6,-64],[24,-70],[54,-56],[97,-53],[120,-65]);
belt(11,6,[17,-72],[20,-61],[19,-52],[23,-46],[20,-39],[23,-33]);
belt(15,9,[-74,-21],[-35,-32],[-10,-31],[8,-24],[24,-16],[33,-19],[49,-20],[66,-19],[86,-18],[120,-12]);
belt(11,6,[8,-17],[19,-14],[27,-9],[36,-11],[45,-8],[63,-11],[77,-12]);
belt(9,5,[36,-22],[45,-24],[53,-21],[65,-24],[77,-22],[92,-24]);
belt(10,4,[-25,-51],[-6,-56],[6,-59],[12,-57]);
belt(16,8,[-92,4],[-50,-1],[-20,-9],[-1,-3],[14,6],[22,13],[34,16],[52,14],[72,20],[108,28]);
belt(18,8,[-79,40],[-45,28],[-24,17],[-15,19],[-5,11],[8,14]);
belt(9,4,[-26,36],[-17,31],[-9,24],[1,18],[15,17]);
belt(9,4,[-22,47],[-10,40],[0,32],[17,27],[43,24],[74,34]);
belt(19,8,[-82,90],[-61,70],[-49,49],[-36,39],[-33,29],[-28,16]);
belt(14,2.8,[-17,74],[-10,62],[5,54],[19,49],[36,48],[53,55],[78,52]);
belt(15,4,[8,94],[26,76],[49,71],[74,81],[101,72]);
const places={
  '郿':[45,-28,.85],'槐里':[67,-31,1.035],'汉城':[29.2,.7,.74],'乐城':[44,.2,.72],'祁山堡':[-12,-28,.75],
  '长安':[80,-30,2.31],'武功':[51,-29,1.12],'陈仓':[37,-36,1.2],
  '南郑':[37,2,1.93],'沔阳':[26,1,1.02],'成固':[48,0,1.05],
  '上邽':[5,-36,1.24],'冀城':[-10,-40,1.1],'街亭':[6,-49.5,1.06],
  '汉寿':[4,24,1.1],'梓潼':[-8,47,1.23],'成都':[-34,75,2.32],
  '涪':[-17,52,1.12],'绵竹':[-27,58,1.05],'江由':[-20.8,32,.97]
};
for(let [x,z,r] of Object.values(places))town(x,z,r);
for(let p of [[33.94,-.61],[37.7,-29.1],[15.4,-49],[.04,-46.8],[-12,40],[-14,10],[12,5.2],[-33,68]])town(...p);
const ways={};
function way(name,w,pts){route(w,...pts);ways[name]=roads.at(-1).pts;roads.at(-1).name=name}
// All city approaches retain a straight stub through the gate.
way('陈仓东',.09,[[37,-36],[38.2,-36],[38.72,-36]]);
way('冀西',.09,[[-10,-40],[-11.1,-40],[-11.57,-40]]);
way('褒谷',.173,[[37,2],[34,2],[33.53,1.3],[33.04,-.64],[32.75,-2.2],[33.19,-3.6],[32.96,-4.4],[32.86,-5]]);
way('栈',.123,gorge.slice().reverse().map(([x,z])=>[deckX(z),z]));
way('斜谷',.112,[[32.82,-13],[33.13,-14.5],[32.5,-16],[33.53,-17.08],[34.49,-17.69],[33.93,-18.44],[35.05,-19.35],[36,-19.53],[36.2,-20.8],[38,-22.84],[37.82,-25],[38.65,-27],[40.31,-29.14],[39,-30.48]]);
way('陈仓',.097,[[26,1],[26,-1],[22,-3],[20.8,-3.67],[21.6,-4.45],[19.4,-5.44],[18,-7],[17,-10],[20,-13],[22.7,-17],[24.7,-19],[25.4,-22],[26,-24],[26,-27],[25.23,-28.4],[26.14,-28.66],[27.57,-28.28],[28.44,-29.03],[29,-30],[34,-32],[34,-36],[37,-36]]);
way('傥骆',.105,[[48,0],[48,-2],[49,-3],[51,-3.6],[50.45,-4.27],[48.7,-4.96],[49.3,-5.55],[51.35,-6.15],[50.47,-7.51],[49.31,-8.28],[50.25,-9.3],[51.85,-10.7],[50.57,-11.58],[51.74,-12.7],[53.95,-13.67],[55.18,-14.26],[54.18,-14.94],[52.55,-15.14],[52.77,-15.95],[54.8,-16.51],[54.35,-17.35],[52.52,-18.2],[53.12,-19.15],[55.24,-20.34],[54,-21.28],[55.64,-22.25],[57,-22.91],[55.91,-23.55],[55.3,-24.48],[56.75,-25.37],[56.25,-27.2],[57.9,-29.21],[60,-30]]);
way('子午',.091,[[48,0],[51,0],[58,-1],[64,-5],[65,-11],[66.2,-12.93],[65.48,-13.67],[67.44,-14.32],[68.07,-15.6],[66.98,-16.54],[68.42,-17.19],[69.66,-18.28],[68.23,-19.32],[67.93,-20.45],[69.26,-21.61],[68.96,-23.29],[70.17,-24.49],[72,-26],[71.7,-26.97],[72.71,-27.48],[72.18,-28.32],[73.33,-28.94],[75,-29.16],[77,-30],[80,-30]]);
way('渭南',.132,[[39,-30.48],[41,-29],[45,-28],[49,-29],[51,-29],[54,-29],[60,-30],[67,-31],[74,-30],[77,-30],[80,-30]]);
way('汉中',.137,[[26,1],[28,1],[30,.7],[33,.7],[34,2],[37,2],[40,2],[44,.2],[46,0],[48,0]]);
way('祁山',.122,[[26,1],[23,1],[20,-1],[14,-5],[11,-9],[8,-12],[4,-14],[-2,-18],[-8,-21],[-11,-24],[-12,-28]]);
way('陇右',.113,[[-12,-28],[-11.83,-29.31],[-10.61,-30.04],[-9,-30.9],[-10,-31.7],[-8.66,-32.6],[-8.94,-33.6],[-8,-35.22],[-9,-37],[-8,-40],[-3,-38],[3,-36],[5,-36],[5,-38.2],[6,-41],[8,-44],[7,-46],[6,-47.8],[6,-49.5]]);
way('冀城',.105,[[-10,-40],[-8,-40],[-3,-38],[3,-36]]);
way('来援',.145,[[80,-30],[80,-33],[79,-38],[68,-40],[55,-38],[46,-39],[39,-43],[31,-44],[31,-47.33],[28.33,-50.33],[23.67,-53.67],[19.67,-53.33],[19,-52.67],[16,-49.8],[11,-49.5],[8,-49.5],[6,-49.5],[4,-49.5],[.04,-46.8]]);
way('汲道',.108,[[12,-44],[12,-45.27],[11.2,-46],[11.13,-46.8],[12.6,-47.68],[13,-48.24],[12.5,-49.6],[12.17,-50.31],[12.38,-51.75]]);
way('金牛',.153,[[26,1],[23,1],[19,2],[16,5],[14,7],[13.7,10.6],[10.2,11],[9.13,14],[9,15.33],[8.33,16],[7.67,17.33],[5.39,18.98],[4.36,19.67],[4.23,21.18],[4,22],[4,24],[4,25.62],[2,26.25],[.6,26.6],[-.55,27.6],[.5,28.8],[0,29.48],[0,30],[0,30.6],[-.35,31.78],[-.41,33.2],[-2,35],[-3.15,35.86],[-2.43,36.55],[-3.9,37.65],[-3.5,39],[-4.04,40],[-5.83,40.45],[-7,42],[-8,45],[-8,47]]);
way('成都',.15,[[-8,47],[-10,47],[-12.1,49],[-13.1,50],[-15.56,50.45],[-15,52],[-17,52],[-19,52],[-23,55],[-25,58],[-27,58],[-27,60],[-29,64],[-32,68],[-34,71],[-34,75]]);
way('阴平',.069,[[-19,8],[-20,11],[-19.7,12.8],[-18.56,14],[-19.4,15.5],[-18.6,17],[-18,18.6],[-17.36,20.3],[-18,21.76],[-16.3,22.7],[-17,23.8],[-19.1,24.3],[-18.43,25.53],[-20.65,26.66],[-19.6,28],[-20.8,30],[-20.8,32]]);
way('涪水',.109,[[-20.8,32],[-20.8,34],[-19.8,37],[-20.1,39],[-18.91,43],[-19,47],[-17,50],[-17,52]]);
way('白水',.098,[[-19,8],[-14,10],[-10,11.23],[-7,12],[-8.32,16.82],[-6.4,19.35],[-3.6,21.1],[0,21.85],[2,22],[4,22]]);
way('冶场',.074,[[12,5.2],[14,7]]);
way('岔道',.076,[[-12,40],[-10.67,40],[-10,39.33],[-8,40.33],[-7,42]]);
way('郊舍',.071,[[-33,68],[-32,68]]);
way('仓场',.12,[[33.94,-.61],[33.04,-.64],[32.59,-.61]]);
way('营田',.09,[[37.7,-29.1],[39,-30.48]]);
way('乡路',.074,[[15.4,-49],[16,-49.8]]);
way('潼关',.137,[[96,-30.4],[96.72,-29.33],[97.33,-28.67],[98,-28.33],[101.1,-27.8],[103,-27.75],[105,-27.9],[107,-27.7],[109.55,-28.06],[111,-29],[112,-29.93],[114,-30.28],[119,-29.32]]);
way('蒲坂津',.109,[[94,-31],[94.62,-34.7],[95,-37],[96,-41.73],[96,-46],[97,-47],[100.33,-47.33],[102.33,-45.33],[104,-43.67],[107,-42],[111,-37.78],[115,-36]]);
way('葭萌埠',.122,[[4,24],[5.55,24],[6.29,23.67],[6.71,23.42]]);
function terrain(x,z,m,d,r,p){
  if(d<-.24)return -.13-.12*min(2,-d);
  let f=fb(x*.2,z*.2),v=fb(x*.68,z*.68);
  let desert=ease(-47,-100,x)*ease(-15,-59,z);
  let h=0;
  if(m>.01){
    // Folded bedrock at two scales. Parallel joints follow the fold, including
    // through the shoulders of a mountain where it meets a side valley.
    let u=x+1.52*f+.23*v,w=z+1.32*fb(z*.2,x*.2)+.19*n(x*1.1,z*1.2);
    let spine=1-abs(n(u*.116,w*.132)+.29*n(w*.345,u*.274));
    let buttress=1-abs(n(u*.4+w*.18,w*.42)-.14*n(u,w));
    let karst=.16+.48*ease(9,33,z);
    let mass=ease(.12,1.05,spine*.61+buttress*.21+.264*n(w*.179,u*.207)+.196);
    let joint=1-abs(n(1.41*u,.82*w)+.34*n(u*2.85,w*1.98));
    let stratum=mix(mass,ease(.41,.88,mass),karst);
    h=m*max(.01,.051+.89*stratum+.18*f+.048*v+.123*(joint-.5)+.023*n(u*3.5,w*3.1));
    h+=.048*sin(7.6*h+.42*u+v)*ease(.72,2.5,h);
  }
  h=max(0,h)+desert*(1+f)*1.3;
  h*=ease(0,3.6+max(m*.35,0),d)*ease(.1,3.9,p);
  let humps=.26+.4*f+.17*v+.21*n(x*.112,z*.112);
  let groundLevel=.17+max(-.07,humps)*ease(.05,4,d);
  return mix(-.13-.12*min(2,-d),mix(groundLevel,.275,ease(1.45,.06,p))+h,ease(-.23,.38,d));
}

function head(x,z){
  return 1.48*ease(26,31,x)*ease(48,42.4,x)*ease(-1,-19,z)*ease(-31,-19,z);
}
function plateau(x,z){
  const distance=hypot((x-12.02)*.77,z+44.1);
  return 2.31*ease(4.52,1.51,distance+.17*n(x,z))+.19*ease(4.58,4.22,distance);
}
// Raw DEM is sampled without any building pads, saddle edits or road cuts.
const natural=new Float32Array(N);
const checkpoint=typeof heightAudit==='function'?heightAudit:()=>{};
function localRelief(i,x,z,initial=false){
  let d=water[i],r=grade[i],p=pad[i],w=mount[i];
  let m=w>.01?sample(mount,x+1.6*fb(.21*x,z*.21),z+1.6*fb(.22*z,.22*x)):0;
  const raw=terrain(x,z,m,d,r,80);
  if(initial)natural[i]=raw+head(x,z);
  let h=p<3.9?terrain(x,z,m,d,r,p):raw;
  // Broad saddles in the successive Qinling folds, independent of road width.
  const saddle=ease(5.4,1.8,abs(x-49.4+.231*z))*ease(0,-4,z)*ease(-31,-27,z);
  if(saddle>0){
    const crest=.45+2.41*ease(6,0,abs(z+8))+3.84*ease(8,0,abs(z+18.37))+1.94*ease(5,0,abs(z+24.55));
    h=mix(h,crest+.63*fb(x*.63,z*.57),.88*saddle*ease(0,1,d)*ease(0,.96,p))
  }
  // Smooth shoulders below natural erosion gullies, retaining neighbouring peaks.
  function basin(cx,cz,rx,rz,bed){
    const blend=ease(1,.35,hypot((x-cx)/rx,(z-cz)/rz))*ease(-.03,.6,d)*ease(.04,.9,p);
    h=mix(h,bed+.11*fb(.71*x,.62*z),blend)
  }
  if(z< -1&&z> -31){
    basin(66.3-.286*(z+14),-17,4.55,16,.44+2.73*ease(10,0,abs(z+18.9)));
    basin(35,-18.8,4.4,6,.35+.56*ease(3.35,0,abs(z+19)));
    basin(27,-28.7,3.14,3,.38+.63*ease(2.44,0,abs(z+28.6)));
    basin(21,-4.5,4,4,1.2)
  }
  // Watershed between the upper West Han and Wei basins. The broad
  // interfluve is defined before any path or construction width is sampled.
  if(x<0&&z< -21&&z> -43)basin(-9.6-.21*(z+31),-32,6.42,10.5,.37+1.92*ease(5.8,0,abs(z+32.8)));
  if(z>6&&z<34)basin(-18.98,21,4.65,13,1.31+.68*n(z*.37,1));
  if(z>32&&z<45)basin(-2.85,37,4.7,6,.7+1.17*ease(5,0,abs(z-37)));
  if(x>93&&z< -23&&z> -41){
    const wall=ease(95,101,x)*ease(115,104,x);
    h+=wall*ease(.21,2.41,d)*ease(-30.47,-28.44,z)*ease(-24,-27,z)*(2.88+.93*fb(x,z));
  }
  if(x>95&&x<111&&z> -31&&z< -22){
      const tab=ease(95.5,101,x)*ease(110,104,x)*ease(-30,-27.97,z)*ease(-22,-25,z);
      h=mix(h,2.81+.14*fb(x,z),tab);
      const shoulder=abs(x-103.27+.27*(z+25));
      h+=3.02*ease(2.47,.24,shoulder)*ease(-26.55,-25.39,z)*ease(-22,-24.7,z);
      // A bank scarp and side ravines pinch the road on the terrace.
      const neck=ease(2.42,.54,abs(x-103));
      const bank=ease(.01,.29,d)*ease(-28.02,-28.58,z);
      h=mix(h,2.81*ease(-30.81,-28.45,z)+.12*fb(x,z),bank*neck);
      h+=neck*ease(-27.06,-26.51,z)*ease(-24,-25.75,z)*1.53;
    }
    if(x>19&&x<25&&z> -4&&z<3){
    h+=ease(3,0,abs(x-22.24))*ease(.63,-.62,z)*ease(-4,-1.28,z)*ease(0,.83,d)*1.56
  }
  if(d<-.19)return h+head(x,z);
  const f=fb(x*.7,z*.7);
  // Loess shelves south of the western-flowing channel. The water trail follows the slope.
  if(x>-5&&x<23&&z< -38&&z> -62){
    let fade=ease(10,6,abs(x-11))*ease(8,4,abs(z+47));
    let plain=.236+.044*f+plateau(x,z)+.26*ease(-44,-40,z)*n(x*.39,z*.44);
    h=mix(h,plain,fade*ease(0,.64,d)*ease(.08,.74,p));
  }
  // The gorge narrows to an undercut rock face. No dry shelf under the plank span.
  if(z< -3&&z> -15&&x>25&&x<39){
    let u=x-bend(z),v=abs(u);
    let pinch=ease(-4.61,-6.34,z)*ease(-12.71,-11.23,z);
    let wall=(u>0?4.88:2.82)+1.14*n(z*.32,4)+.52*f+.39*n(x*3,z*.88);
    let steep=u>0?ease(.89,1.35+.08*f,v):ease(.78,2.17,v);
    let rock=steep*wall+.48*ease(1,2.9,v);
    h=mix(h,rock,pinch*ease(4.77,1.96,v)*ease(-.18,.2,d+.17));
    if(u>0&&u<1.25&&z>=-12.49&&z<=-4.8){
      let t=ease(-4.85,-5.71,z)*ease(-12.42,-11.59,z);
      h=mix(h,mix(-.215,.177,ease(.708,.91,u))+steep*wall,t);
    }
  }
  // A high saddle separates the catchments. The road climbs it too.
  if(z< -16&&z> -23)h+=.69*ease(4,0,abs(x-35))*ease(2.05,.14,abs(z+19.41))*ease(0,1.13,d);
  if(z< -26&&z> -33&&x>33&&x<42){
    h+=.73*ease(3.7,2.17,abs(x-37.8))*ease(2.75,1.27,abs(z+29.18))*ease(.13,1.05,d);
  }
  // An oblique, asymmetric cuesta across the Jinniu corridor with one breach.
  if(abs(x)<18&&abs(z-30)<13){
    let axis=z-30+.395*x+.32*sin(x*.88),v=abs(axis);
    let flank=ease(-.93,.06,axis+.16*f)*ease(5.95,.45,axis);
    let cliff=(4.54+1.1*n(x*.32,1.93)+.57*f+.33*n(x*2.48,z*.47))*flank;
    const fault=x+.248*(z-30)+.108*sin(3.2*(z-30));
    const rim=abs(fault)+.047*f+.018*sin(z*7);
    let opening=ease(.358+.036*sin(2*z),.96+.18*f+(fault>0?.24:0),rim);
    const pinch=ease(3.8,1.75,abs(z-30));
    opening=mix(ease(.355,.78+.12*f,abs(x+.14*axis)),opening,pinch);
    cliff*=mix(1,.84+.14*sin(x*2.1+z*.71)+.15*n(x*2.4,z*1.65),pinch);
    // Keep the breach short. Climb via a saddle on a continuous oblique ridge.
    let field=.36+.064*f+.085*sin(z*.71)+ease(.44,2.52,abs(x))*(.37+.52*f);
    field+=1.39*ease(5.7,.32,v)*ease(8,1,abs(x));
    // Offset spurs run obliquely into the approach instead of two parallel walls.
    field+=ease(.92,2.31,abs(x+.16*axis))*ease(2.55,1.21,v)*
      (.68+.47*sin(1.4*x-.65*z)+.24*f);
    field+=ease(.45,1.86,rim)*ease(5.6,1.5,v)*(.84+.41*f+.43*sin(1.52*x+z));
    let g=field+cliff*opening+mix(.94*ease(.5,3,abs(x+.14*axis)),.81*ease(.53,2.35,rim),pinch)*ease(3.3,1,v);
    h=mix(h,g,ease(12,5,abs(x))*ease(7.3,3.61,v)*ease(.01,.71,d)*ease(.2,1.71,p));
  }
  if(z>30.8&&z<36&&abs(x)<3.4){
    // Two terraces on the protected side, beyond the pinch itself.
    let terrace=ease(31,32.2,z)*ease(35.8,33.84,z)*ease(2.69,1.24,abs(x+.5));
    h=mix(h,.436+.028*f+.064*(z-32),terrace);
  }

  if(x>37&&x<40&&z< -29&&z> -31.8){
    h=mix(h,.87,ease(1.14,.4,abs(x-38.6))*ease(1.29,.44,abs(z+30.04)));
  }
  if(z< -4.3&&z> -14.22&&abs(x-deckX(z))<.94){
    const level=ease(.82,.21,abs(x-deckX(z)))*max(ease(.88,.32,abs(z+5)),ease(.88,.31,abs(z+13)));
    h=mix(h,.336,level*ease(-.15,.24,d));
  }
  return mix(h+head(x,z),.275,(z>61?ease(.52,0,p):ease(1.08,.49,p))*ease(.05,.31,d));
}
for(let j=0;j<H;j++)for(let k=0;k<W;k++){
  let i=j*W+k,x=k/S-X,z=j/S-Z;
  water[i]+=.124*fb(x*1.6,z*1.6)+.081*fb(x*.72,z*.72);
  hydro[4*i]=round(255*sat(.5+water[i]/12));
  height[i]=localRelief(i,x,z,true);
  let arid=.58*ease(-28,-56,z)*ease(28,13,x)+.14*ease(-28,-73,z);
  maps[4*i]=255;
  let mask=ease(.086,-.105,road[i]);
  if(z< -5.17&&z> -12.75&&abs(x-pack(z))<.5)mask=0;
  maps[4*i+1]=round(mask*255);
  maps[4*i+2]=round(sat(arid+.15*fb(x*.18,z*.18))*255);
  maps[4*i+3]=round(ease(.26,-.02,pad[i])*255);
}
// Crossfall and grade are fitted on the sampled relief. Only a narrow bench
// receives cut/fill. The unconstrained profile remains visible at the shoulders.
// Absolute budget against the unbenched DEM, including repeated passes at junctions.
checkpoint('raw',natural);checkpoint('reliefAndPads',height);
// Only the approved platform and drainage works may move the envelope.
// Later road passes share a cumulative cut/fill allowance.
let envelope=height.slice();
function benchRoad({path,w,name}){
  const raw=path.map(v=>ground(...v)),profile=raw.slice(),touched=new Map();
  const length=path.map(([x,z],i)=>i?hypot(x-path[i-1][0],z-path[i-1][1]):0);
  for(let j=0;j<18;j++){
    const a=profile.slice();
    for(let i=1;i<a.length-1;i++)profile[i]=(a[i-1]+a[i]*2+a[i+1])/4
  }
  for(let j=0;j<2;j++)for(let dir of [1,-1]){
    for(let k=1;k<path.length;k++){
      let i=dir===1?k:path.length-1-k;
      const m=profile[i-dir],rise=.46*length[max(i,i-dir)];
      const [x,z]=path[i],padD=sample(pad,x,z),wet=sample(water,x,z);
      const cap=padD<2?.275+max(0,padD-.5)*.44:Infinity;
      profile[i]=min(cap,wet<.6?head(x,z)+.18+max(0,wet-.25)*.45:Infinity,profile[i],m+rise)
    }
  }
  for(let j=1;j<path.length;j++)strip(path[j-1],path[j],w,.65,(i,d,t)=>{
    if(water[i]<.17||pad[i]<.4||touched.get(i)?.d<=d)return;
    touched.set(i,{d,y:mix(profile[j-1],profile[j],t)})
  });
  for(const [i,{d,y}] of touched){
    let f=ease(w+.59,w+.089,d)*ease(.17,.51,water[i])*ease(.39,.46,pad[i]);
    if(name==='金牛')f*=ease(.14,1.12,abs(floor(i/W)/S-Z-30));
    const target=mix(.275,y,ease(.475,.83,pad[i]));
    const cut=name==='金牛'||name==='子午'?.55:.78;
    height[i]=max(envelope[i]-cut,min(envelope[i]+.36,mix(height[i],target,f)))
  }
}
for(const r of roads)if(!['栈','仓场','郊舍'].includes(r.name))benchRoad(r);
checkpoint('roads',height);
for(const r of roads)if(['祁山','冀城','陇右','来援','斜谷','金牛','阴平','子午','祁山'].includes(r.name))benchRoad(r);
checkpoint('junctions',height);
// Independently track the temporary western path and bare ground for the date layers.
// The garrison occupies the summit, with an intact saddle on both approaches.
area(-12,-28,3.7,3.7,(i,u,v)=>{
 const radius=hypot(u*1.04,v*.94);
 const crown=1.04+.145*n(u,v)*ease(1.12,2,radius);
 const shoulder=ease(3.23,1.09,radius)*ease(.01,.22,water[i]);
 const ramp=1.04-.89*max(0,v-.983);
 height[i]=mix(height[i],mix(crown,ramp,ease(.84,.3,abs(u))),shoulder)
});
const westTrace=new Uint8Array(N);
for(let [x,z] of roads.find(q=>q.pts===ways['阴平']).path)
  area(x,z,.24,.24,(i,u,v)=>{if(u*u+v*v<.056)westTrace[i]=maps[i*4+1]});
// Generate these connections separately so the inherited, sequential stand
// sampler sees the same inputs in the other valleys.
const originalRoadCount=roads.length;
function connectPlains(){
  checkpoint('cultivation',height);
  way('渭东',.158,[[80,-30],[83,-30],[85,-30.4],[88,-31.6],[92,-31],[96,-30.4]]);
  way('子午北口',.131,[[80,-30],[80,-27.5],[79.7,-26.7],[78,-26],[77,-27.55],[75,-29.16]]);
  way('郫江',.146,[[-34,75],[-37,75],[-39.3,75],[-40,74],[-41.2,71],[-42.6,67],[-43.6,64],[-45.3,61]]);
  way('锦里',.151,[[-34,75],[-34,77.4],[-34,79.2],[-33.4,81],[-32,82]]);
  // Keep the old upper Min reach. Its western branch skirts a long gravel bar.
  // Left bank of the downstream-facing river is east. The low spill connects
  // to the outer channel upstream of the intake.
  area(-45.5,55.5,3.7,4.3,i=>{water[i]=80});
  river(0,[-58,42,.37],[-49,52,.48],[-47.8,53.1,.64],[-47.27,54.58,.53],[-46.39,56.73,.63],
    [-44.95,57.86,.68],[-40,62,.66],[-39,69,.76],[-38,73,.77],[-37.9,79,.96],[-38,99,1.12]);
  rivers[11]=rivers.pop();
  river(6,[-47.8,53.1,.51],[-46.55,53.85,.55],[-45.31,54.4,.54],[-44.43,55.26,.53],
    [-44.12,56.57,.45],[-43.41,57.45,.31],[-42.3,58.44,.39],[-41.1,61.55,.37],
    [-39,64.4,.345],[-37.6,67.8,.35],[-37.12,71,.36],[-37.46,75,.324],
    [-36.55,77.16,.37],[-34,77.86,.41],[-31,78.13,.49],[-26,79.2,.5],[-18.48,82,.51]);
  river(4,[-44.2,56.32,.29],[-44.76,56.89,.235],[-44.95,57.86,.29]);
  river(25,[-41.1,61.55,.21],[-38,62.5,.215],[-34.8,64.5,.195],[-32.6,66,.18],[-29.35,70,.21],[-28.6,76,.22],[-26,79.2,.22]);
  river(16,[-37.6,67.8,.2],[-35,68.9,.19],[-32.25,70,.21],[-29.35,70,.21]);
  river(12,[-39,64.4,.19],[-36.6,65.2,.167],[-35,67.1,.16],[-35,68.9,.19]);
  river(8,[-32.25,70,.18],[-30.4,72.5,.17],[-30.1,75.6,.18],[-31,78.13,.19]);
  // Update only the new fan and approaches. Preserve water and field texture
  // elsewhere, including the old channel's natural variation.
  area(-34,67,16,17,(i,u,v)=>{
    const x=u-34,z=v+67,d=water[i];
    if(d<1.1||abs(x+45.5)<3.8&&abs(z-55.5)<4.4){
      hydro[4*i]=round(255*sat(.5+d/12));
      if(d<.34)fields[4*i+3]=0;
      height[i]=abs(x+45.5)<3.8&&abs(z-55.5)<4.4?localRelief(i,x,z):mix(localRelief(i,x,z),height[i],ease(.44,1.1,d))
    }
    const lip=hypot((x+43.8)*1.38,z-57.91);
    const ridge=hypot((x+42.51)*1.14,z-56.48);
    const spur=1.78*ease(1.39,.16,lip)+2.3*ease(2.55,.38,ridge)
      +.46*ease(1.76,.13,hypot(x+43.1,z-57.09))*(1+.39*n(x*2,z));
    const bar=hypot((x+45.66-.54*(z-55.82))*1.8,(z-55.82)*.75);
    height[i]+=spur*(1+.26*fb(x*1.4,z*1.4))*ease(-.02,.45,d);
    if(x< -44&&z<57.8&&z>53&&d<1.24)
      height[i]=mix(height[i],.065+.086*ease(1.44,.12,bar)+.027*fb(x,z),ease(-.012,.19,d)*ease(1.24,1,d));
  });
  checkpoint('fan',height);
  area(80,-30,9,6,(i,u,v)=>{
    const south=ease(1.93,4.51,v)*ease(6,4.65,v),north=ease(-1.96,-4.12,v);
    height[i]=mix(height[i],.275+.21*south-.152*north,ease(9,4,abs(u))*ease(.19,1,water[i])*ease(6,4.8,abs(v)))
  });
  checkpoint('terrace',height);
  for(const [x,z,w,d] of [[-34,67,16,17],[80,-30,9,6]])
    area(x,z,w,d,i=>envelope[i]=height[i]);
  for(const route of roads)if(['子午','子午北口','郫江','渭东','蒲坂津','冶场'].includes(route.name))benchRoad(route);
  checkpoint('approaches',height);
  for(const {path} of roads.slice(originalRoadCount))for(const [x,z] of path)
    area(x,z,.56,.56,i=>{
      maps[i*4+1]=round(255*ease(.086,-.105,road[i]));
      if(road[i]<.11)fields[i*4+3]=0
    });
}
