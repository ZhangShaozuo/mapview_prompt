'use strict';
// All tree sources, including companions and planted specimens, share this pass.
// The trunk must reach the low side of its support disc on the FINAL grid.
const roots={checked:0,moved:0,shrub:0,rock:0};
for(const c of chunks.values()){
 const t=c.trees;
 let used=0;
 for(let i=0;i<t.length;i+=8){
   roots.checked++;
   const x=t[i],z=t[i+2],h=t[i+3],r=.027+.067*h;
   let found=false;
   for(let j=0;j<6;j++){
     const a=6.28*t[i+5]+j*2.4,l=j*.108;
     const u=x+cos(a)*l,v=z+sin(a)*l;
     if(sample(road,u,v)<.042||sample(water,u,v)<.047||j&&(sample(pad,u,v)<.2||fields[4*at(u,v)+3]))continue;
     const y=ground(u,v),low=min(y,ground(u+r,v),ground(u-r,v),ground(u,v+r),ground(u,v-r));
     if(y-low>.057&&j<5||y-low>.09||abs(ground(u+.12,v)-ground(u-.12,v))+abs(ground(u,v+.12)-ground(u,v-.12))>.42)continue;
     if(j)roots.moved++;
     if(y-low>.057){t[i+3]*=.61;t[i+4]=0;roots.shrub++}
     t[i]=u;const foot=.027+.067*t[i+3];
     t[i+1]=min(low-.015,y-.035,ground(u+foot,v)-.01,ground(u-foot,v)-.01,ground(u,v+foot)-.01,ground(u,v-foot)-.01);t[i+2]=v;
     if(used!==i)for(let a=0;a<8;a++)t[used+a]=t[i+a];
     used+=8;found=true;break
   }
   if(!found)roots.rock++
 }
 t.length=used
}
treeCount=roots.checked-roots.rock;

// World-space tiles. Each plant clump is two tapered fans anchored below the
// bilinear soil; rows, stubble and wet rice are derived from the far field map.
const detailCache=new Map(),detailStats={made:0,evicted:0,bytes:0,peak:0};
function detailTile(i,j){
 const old=seed;
 seed=(i*71693+j*842369+723217)>>>0;
 const b={v:[],index:[],far:[]};
 batch=b;cs=1;sn=ox=oy=oz=0;
 for(let v=0;v<24;v++)for(let u=0;u<24;u++){
   const x=i*4+u/S,z=j*4+v/S,k=at(x,z),m=k*4;
   if(road[k]<.07||water[k]<.11||pad[k]<.06)continue;
   const cropped=fields[m+3]>92,wet=fields[m+2]>194;
   let heightScale=1;
   if(!cropped){
     if(typeof wildTuft!=='function'||!(heightScale=wildTuft(k,x,z)))continue
   }else if(fields[m+1]<64)continue;
   const cut=cropped&&fields[m]<76,green=cropped&&fields[m]<136;
   const a=x+range(-.056,.056),d=z+range(-.053,.053),y=ground(a,d);
   const w=cut?.022:range(.017,.031),h=heightScale*range(.77,1.22)*(cut?.038:wet?.089:.112);
   const color=!cropped?0xa6994f:cut?0xb4873e:green?0x98933b:wet?0xb7af51:0xd5aa47;
   // A common tillering base, offset culms and heavy, turned grain heads.
   if(cropped){
     const tip=h*(cut?.7:.68),sw=.036+.008*n(3*a,d),c=cut?0xaa7941:green?0x819036:0xc79437;
     for(const s of [-1,1]){
      const l=ground(a-sw,d-sw*s),r=ground(a+sw,d+sw*s);
      quad([a-sw*.79,l-.02,d-sw*s],[a-sw*1.5,l+tip,d-sw*s],[a+.008,r+tip*.44,d+.01],[a+sw,r-.02,d+sw*s],c,7);
      if(!cut)quad([a-.01,y,d],[a+.05*s,y+h*.9,d+.033],[a+.063*s,y+h*.92,d+.036],[a+.011,y,d],s===1?0xf7cc77:c,7)
     }
   }
   const bend=.018*n(6*a,5*d),phase=rand()*PI;
   for(let k=0;k<3;k++){
     let dx=w*cos(phase+k*2.1),dz=w*sin(phase+k*2.1);
     const top=y+h*(1-k*.124),u=a+dx+bend,v=d+dz;
     quad([a+dx*.55-w*.26,y-.019,d+dz*.3],[u-w*.24,top,v],[u+w*.18,top,v+w*.2],[a+dx*.55+w*.28,y-.019,d+dz*.3],k===1&&!cut?0x918235:color,7);
     if(!cut&&cropped&&k!==2)
       quad([u-.007,top-.017,v],[u+.011,top+.024,v-.006],[u+.021,top+.021,v+.004],[u+.005,top-.013,v+.009],green?0xada344:0xf8ce76,7)
   }
 }
 seed=old;batch=null;
 const bytes=b.v.length*4+b.index.length*4;
 detailStats.made++;detailStats.bytes+=bytes;detailStats.peak=max(detailStats.peak,detailStats.bytes);
 return {x:i*4+2,z:j*4+2,bytes,m:bytes?mesh(b.v,b.index):null}
}
function prepareDetail(x,z,page=0){
 const near=[];
 if(span<18)for(let i=floor(x/4)-3;i<=floor(x/4)+3;i++)for(let j=floor(z/4)-3;j<=floor(z/4)+3;j++){
   if(i< -32||i>=32||j< -24||j>=24)continue;
   const r=hypot(i*4+2-x,j*4+2-z);
   if(r<11.2)near.push({i,j,r})
 }
 near.sort((a,b)=>a.r-b.r);
 const ready=[];
 let built=0;
 for(const {i,j} of near){
   const key=i+128*j+page*8192;
   let entry=detailCache.get(key);
   if(entry)detailCache.delete(key);
   else{
     if(movingView&&built>=4){invalid=true;continue}
     entry=detailTile(i,j);built++
   }
   detailCache.set(key,entry);
   if(entry.m)ready.push(entry)
 }
 while(detailCache.size>48){
   const key=detailCache.keys().next().value,{bytes,m}=detailCache.get(key);
   if(m){gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.vertex);gl.deleteBuffer(m.elements)}
   detailCache.delete(key);detailStats.evicted++;detailStats.bytes-=bytes
 }
 return ready
}
