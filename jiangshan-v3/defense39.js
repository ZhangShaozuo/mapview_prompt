// Three Roads. The two granary forts use their own walk and gate level.
// A hall, a roofed gallery, and a sentry platform share the foot/leaf joints.
const shut39=typeof location!=='undefined'&&new URLSearchParams(location.search).has('shut');
const log39={portals:[],stairs:[],passes:[]};
function postern39(id,site,rise,styles,cuts=[.198,.213,.172,.22]){
 const {x,z,r,b,gates}=site,edges=[],ports=[],fort=['汉城','乐城','祁山堡'].includes(id);
 const timber=id==='成都'||id==='汉寿'||id==='涪',capital=id==='长安'||id==='成都';
 const H=capital?.483:id==='南郑'?.451:fort?.416:max(.416,rise);
 const clay=fort?0xa5916f:timber?0xb59b76:z<0?0xb5a176:0xb29d7b;
 const datum=id==='祁山堡'?ground(x,z):.275;
 const toe=fort?.146:capital?.158:.125,lip=toe*.52;
 const dirs='NESW',mid=[[0,-b],[r,0],[0,b],[-r,0]];
 const rec={id,x,z,r,b,rise:H,datum,ports,edges};
 circuits.push(rec);
 block37('wall',()=>{
  for(let i=0;i<4;i++){
   const side=dirs[i],[u,v]=mid[i],a=PI+i*PI/2,style=styles[i];
   if(!gates.has(side)){ports.push(null);continue}
   const code=fort?'汉城':style==='court'?(id==='长安'?'洛阳':'南郑'):
    style==='watch'?'江陵':style==='tile'?timber?'滇池县':'江陵':'县门';
   const spec=gateTypes39[code].slice();
   spec[0]=H;spec[4]=clay;
   if(id!=='长安'&&spec[3]==='imperial')spec[3]='hall';
   if(!capital&&!fort&&code==='江陵'&&id!=='南郑')spec[3]='low';
   if(capital&&code==='县门')spec[3]='gallery';
   const gate=gate39(code,x+u,z+v,a,datum,shut39,0,spec);
   log39.portals.push({...gate,id,side,a,x:x+u,z:z+v,datum});
   ports.push({side,x:x+u,z:z+v,half:gate.width-.003,style,to:site.routes?.[side]||'既有通路'})
  }
  // Adjacent quarters share a capped section. Cut corners stop at the
  // returns and never cut into a door or turn back on themselves.
  for(let i=0;i<4;i++){
   const j=(i+1)%4,[u,v]=mid[i],[p,q]=mid[j],g=ports[i]?.half||0,h=ports[j]?.half||0;
   const t=min(cuts[i],1-(g+.04)/hypot(p,q),1-(h+.04)/hypot(u,v));
   const knots=[[u+Math.sign(p)*g,v+Math.sign(q)*g],[u+p*(1-t),v+q*(1-t)],[p+u*(1-t*.81),q+v*(1-t*.81)],[p+Math.sign(u)*h,q+Math.sign(v)*h]];
   const path=[];
   for(let k=0;k<3;k++){
    const [a,b]=knots[k],[c,d]=knots[k+1],m=ceil(hypot(a-c,b-d)/.092);
    for(let s=0;s<m;s++)path.push([x+mix(a,c,s/m),z+mix(b,d,s/m),datum])
   }
   path.push([x+knots[3][0],z+knots[3][1],datum]);
   battered(path,toe,H,clay,fort);
   edges.push(wallRecords.length-1);
   for(let k=1;k<path.length;k++){
    const [a,b]=path[k-1],[c,d]=path[k],len=hypot(c-a,d-b);
    base((a+c)/2,datum+H,(b+d)/2,atan2(d-b,c-a));
    box(0,-.008,-lip+.013,len,.033,.023,clay,3.25);
    if(k%2===0&&k<path.length-1)box(0,.025,-lip+.013,len,.053,.023,clay,3.25);
    shade(a,b,.162,.14)
   }
  }
  // Choose a real straight inner face adjacent to a free yard. At a city
  // the walk is continuous, so it need not have a flight at every doorway.
  const candidates=[];
  for(let k=0;k<4;k++)for(const s of [-1,1]){
   const [u,v]=mid[k],a=k*PI/2,A=cos(a),B=sin(a),L=k%2?b:r;
   const n=ceil(H/.043),run=(L<1.13?.031:.038)*n,w=.12;
   const offset=toe+.069;
   for(let t=(ports[k]?.half??-.298)+.089;t+.079+run<L-.101;t+=.052){
    const along=t+.079+run*.5;
    const X=x+u+A*along*s-B*offset,Z=z+v+B*along*s+A*offset;
    let gap=1;
    for(const [owner,U,V,l,d] of buildings37){
     if(owner!==id)continue;
     gap=min(gap,max(abs(X-U)-l-(k%2?w/2:run/2+.119),abs(Z-V)-d-(k%2?run/2+.119:w/2)))
    }
    candidates.push({gap,k,s,t,a,u,v,offset,n,run,w})
   }
  }
  const stair=candidates.sort((a,b)=>b.gap-a.gap)[0];
  if(!stair)throw Error('no stair '+id);
  const {k,s,t,a,u,v,offset,n,run,w}=stair;
  base(x+u,datum,z+v,a);
  const seat=t+.079,top=datum+H;
  const low=ground(x+u+cos(a)*s*(seat+run)-sin(a)*offset,z+v+sin(a)*s*(seat+run)+cos(a)*offset)-datum;
  for(let j=0;j<n;j++){
   const level=H-(H-low)*j/n,m=s*(seat+(j+.5)*run/n);
   box(m,level-.026,offset,run/n+.001,.026,w,0xa58e69,6.12);
   for(const sign of [-1,1])box(m,level-.064,offset+sign*.049,run/n+.001,.053,.016,0x806044,6.21)
  }
  box(t*s,H-.029,(offset+lip)/2,.16,.029,offset-lip+.145,0xa38861,6.12);
  for(const m of [t-.049,t+.049,seat+run*.52]){
   const h=m>seat?H*.49:H-.025;
   box(m*s,-.108,offset+.041,.025,h+.107,.026,0x796046,6.21)
  }
  log39.stairs.push({id,top,low,...stair})
 });
 block37('street',()=>{
  const {lane}=district37(id,x,z);
  for(const g of ports)if(g)lane(0,0,g.x-x,g.z-z,g.style==='court'?.34:.255)
 });
}
function gorge39(name,x,z,prior){
 const route=roads.flatMap(({name,path})=>path.slice(1,-1).map(([u,v],j)=>({
  dist:hypot(u-x,v-z),name,path,j:j+1
 }))).sort((a,b)=>a.dist-b.dist)[0];
 const {path,j}=route,p=path[j-1],q=path[j+1];
 let a=atan2(q[1]-p[1],q[0]-p[0])-PI/2;
 if(cos(prior-a)<0)a+=PI;
 const y=ground(x,z),runList=[],reach=1.545,half=.224;
 const spec=gateTypes39['剑阁'].slice();
 if(name==='剑阁')spec[6]=true;
 if(name==='潼关'){spec[3]='guard';spec[4]=0xaa936e}
 if(name==='葭萌关'||name==='白水关')spec[4]=0x928c70;
 const gate=gate39('剑阁',x,z,a,y,shut39,0,spec);
 const step=ascent39(x,z,y,a,gate),ends=[];
 for(const side of [-1,1]){
  const path=[];
  let end=reach;
  for(let t=gate.width;t<=reach;t+=.023){
   const X=x+side*cos(a)*t,Z=z+side*sin(a)*t;
   if(ground(X,Z)<head(X,Z)-.069){end=t;break}
  }
  for(let i=0;i<=16;i++){
   const f=i/16,u=side*mix(gate.width-.004,end,f),X=x+cos(a)*u,Z=z+sin(a)*u;
   const top=y+gate.H+.043*round(max(-14,min(2,(ground(X,Z)-y)*18))*ease(.23,1,f));
   path.push([X,Z,top])
  }
  battered(path,half,0,spec[4],true);
  for(let i=1;i<16;i+=2){
   const [u,v,H]=path[i];
   if(ground(u,v)>H+.11)continue;
   base(u,H-.009,v,a);
   for(const sign of [-1,1]){
    box(0,0,sign*.098,.122,.039,.033,spec[4],3.25);
    box(0,.039,sign*.098,.069,.054,.033,spec[4],3.25)
   }
  }
  const [U,V,h]=path.at(-1);
  ends.push([U,V,ground(U,V)-h,sample(water,U,V),end]);runList.push(path)
 }
 const obj={name,x,z,a,y,reach,ends,step,route:route.name,delta:route.dist,points:path.slice(j-10,j+11),gate};
 log39.passes.push(obj);keeps38.push(obj);
 return runList
}
