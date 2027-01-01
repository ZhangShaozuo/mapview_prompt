'use strict';
const [leftBank,upperBank,rightBank,lowerBank]=inheritedBank.box;
const tie=(x,z)=>min(x-leftBank,rightBank-x,z-upperBank,lowerBank-z);
function attachBank(){
 const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer;
 const old=new DataView(bytes(inheritedBank.data)),t=new Float64Array(bytes(inheritedBank.trees));
 const {w,h}=inheritedBank;
 for(let j=0;j<h;j++)for(let k=0;k<w;k++){
  const x=leftBank+k/S,z=upperBank+j/S,i=at(x,z),f=ease(0,2,tie(x,z));
  let p=(j*w+k)*24;
  for(const arr of [height,water,road]){
   const val=old.getFloat32(p,true);p+=4;
   arr[i]=f===1?val:mix(arr[i],val,f)
  }
  for(const arr of [maps,hydro,fields])for(let c=0;c<4;c++){
   const a=i*4+c;arr[a]=round(mix(arr[a],old.getUint8(p++),f))
  }
 }
 return t
}
// Reuse accepted trunk positions after local contact correction. The rim
// still needs replanting on blended ground. Do not adjust a shrub twice.
function transplant(t,core){
 for(let i=0;i<t.length;i+=8){
   const d=tie(t[i],t[i+2]);
   if(d<1||(d>=2)!==core)continue;
   chunk(t[i],t[i+2]).trees.push(...t.subarray(i,i+8));
   if(core){treeCount++;roots.checked++}
 }
}
seed=edition.seed;edition.layout();
const bareLand=grid();
for(let j=0;j<H;j++)for(let k=0;k<W;k++){
 const i=j*W+k,x=k/S-X,z=j/S-Z,m=i*4;
 const d=water[i]+.078*fb(x*1.4,z*1.6)+.071*fb(x*.82,z*.67);
 water[i]=d;hydro[m]=round(255*sat(.5+d/12));
 const y=mix(-.134-.16*min(2,-d),edition.relief(x,z,d),ease(-.2,.43,d));
 bareLand[i]=height[i]=y;
 maps[m]=255;maps[m+1]=round(255*ease(.103,-.121,road[i]));
 maps[m+2]=round(255*sat(edition.dry(x,z,d,y)));
}
edition.terraces();
envelope=height.slice();
for(const r of roads)benchRoad(r);
for(const patch of edition.plots)cultivate(...patch);
const bankTrees=attachBank();
transplant(bankTrees,false);
layer='always';
let priorLots=Uint8Array.from(pad,(v,i)=>v<.16||fields[i*4+3]>62?1:0);
for(const k of standHistory.taken)priorLots[k]=1;
edition.life();
let scatterRoad=edition.oldRoad||road;
seed=edition.seed+73478;
for(let j=0;j<edition.scatter;j++){
 const x=range(-126,126),z=range(-95,95),i=at(x,z),y=height[i];
 if(tie(x,z)>=1||water[i]<.17||priorLots[i]||scatterRoad[i]<.142||y>8.4)continue;
 const slope=abs(height[i+1]-height[i-1])+abs(height[i+W]-height[i-W]);
 if(slope>.43)continue;
 const density=edition.forest(x,z,y,i),stand=.26+n(.41*x,z*.44)+.49*n(x*.14,z*.13);
 if(rand()<density*ease(-.47,.57,stand)){
   const h=range(.34,.83)*mix(1,.64,ease(2,6,y));
   const plant=(u,v,h,t=0)=>{
    const k=at(u,v);
    if(pad[k]<.16||fields[4*k+3]>62){rand();rand();rand();return}
    treeAt(u,v,h,t)
   };
   plant(x,z,h,rand()<.1+.45*ease(1,5,y)?1:0);
   if(rand()<.28&&slope<.19&&scatterRoad[i]>.35&&water[i]>.4)plant(x+.21,z+.17,h*.65)
 }
}
priorLots=null;scatterRoad=null;edition.oldRoad=null;
for(let j=0;j<12200;j++){
 const x=range(-123,123),z=range(-93,93),i=at(x,z),d=water[i];
 if(tie(x,z)>=1||d<-.18||pad[i]<.21||road[i]<.2||fields[4*i+3]>54)continue;
 if(d>.32&&rand()>.12+.26*ease(1.2,4.6,height[i]))continue;
 const r=range(.04,.219);
 stoneAt(x,z,r,r*range(.38,1.31),r*.68,rand()*PI,pick([0x997e61,0x846d55,0x746558]))
}
const wildTuft=edition.tuft;
