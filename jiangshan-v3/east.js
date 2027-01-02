// Inherited region x <= -94 (parent 118), then eight units of blending.
const eastKeep=x=>ease(-86,-94,x);
const dxEast=edition.offset,deltaEast=dxEast*S;
const colsEast=(X-94)*S+1;
function eastCopy(){
 const stores=[];
 for(const [buf,size,empty] of [[height,1,0],[water,1,80],[road,1,80],[pad,1,80],[maps,4,0],[hydro,4,0],[fields,4,0]]){
   const old=new buf.constructor(colsEast*H*size);
   for(let j=0;j<H;j++){
     const i=j*W*size;
     buf.copyWithin(i,i+deltaEast*size,i+W*size);
     buf.fill(empty,i+(W-deltaEast)*size,i+W*size);
     old.set(buf.subarray(i,i+colsEast*size),j*colsEast*size)
   }
   stores.push([buf,size,old])
 }
 return ()=>{
  for(const [buf,size,old] of stores)for(let j=0;j<H;j++)
    buf.set(old.subarray(j*colsEast*size,(j+1)*colsEast*size),j*W*size)
 }
}
let eastRestore=eastCopy();
for(const [key,c] of [...chunks]){
 chunks.delete(key);
 if(!['pass','always'].includes(c.layer)||c.x<90||c.x>126)continue;
 c.x-=dxEast;
 const t=c.trees;
 let m=0;
 for(let j=0;j<t.length;j+=8)if(eastKeep(t[j]-dxEast)>=.5){
   for(let k=0;k<8;k++)t[m++]=t[j+k]
 }
 t.length=m;
 for(const list of [t,c.v])for(let j=0;j<list.length;j+=8)list[j]-=dxEast;
 chunks.set('west:'+key,c)
}
wallRecords.length=circuits.length=buildings37.length=0;
passChecks.length=0;
keeps38.splice(0,keeps38.length,...keeps38.filter(t=>t.name==='潼关').map(t=>({...t,x:t.x-dxEast})));
mount.fill(0);grade.fill(80);
sites.length=rivers.length=roads.length=crossings.length=0;
for(const obj of [places,ways])for(const k of Object.keys(obj))delete obj[k];
seed=2110721;layer='always';eastern=true;head=()=>0;
edition.layout();
for(let k=colsEast;k<W;k++){
 const x=k/S-X,keep=eastKeep(x);
 for(let j=0;j<H;j++){
   const i=j*W+k,z=j/S-Z,m=i*4;
   const d=water[i]+(1-keep)*(.084*fb(x*1.4,z*1.6)+.064*fb(x*.82,z*.67));
   water[i]=d;hydro[m]=round(255*sat(.5+d/12));
   const y=mix(-.148-.15*min(2,-d),edition.relief(x,z,d),ease(-.2,.43,d));
   height[i]=mix(y,height[i],keep);
   maps[m]=255;maps[m+1]=round(255*ease(.105,-.124,road[i]));
   maps[m+2]=round(mix(255*sat(edition.dry(x,z,d,y)),maps[m+2],keep));
   maps[m+3]=0
 }
}
const eastTerrain=height.slice();
edition.terraces();
envelope=height.slice();
for(const r of roads)benchRoad(r);
for(const p of edition.plots)cultivate(...p);
eastRestore();eastRestore=null;
layer='always';
