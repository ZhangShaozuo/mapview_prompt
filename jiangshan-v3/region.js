'use strict';
// Local z + offset = three-map z. Copy the adjoining rows before filling
// independent relief. Overlap keeps terrain, not the old military layers.
const {offset}=edition;
keeps38.length=0;
// These records use local scene coordinates, just like the translated vertices.
for(const list of [circuits,buildings37]){
 for(let i=list.length-1;i>=0;i--){
  const t=list[i],z=(list===circuits?t.z:t[2])-offset;
  if(abs(z)>95||inheritedRow(z)<.5){list.splice(i,1);continue}
  if(list===buildings37){t[2]=z;continue}
  t.z=z;
  for(const g of t.ports)if(g)g.z-=offset;
  for(const edge of t.edges)for(const p of wallRecords[edge])p[1]-=offset
 }
}
function inheritedRow(z){return offset<0?ease(40,49,z):ease(-64,-72,z)}
const inherited=inheritedRow;
for(const [buf,stride,blank] of [[height,1,0],[water,1,80],[road,1,80],[pad,1,80],[maps,4,0],[hydro,4,0],[fields,4,0]]){
 const from=max(0,offset*S)*W*stride,to=max(0,-offset*S)*W*stride;
 const size=(H-abs(offset)*S)*W*stride;
 buf.copyWithin(to,from,from+size);buf.fill(blank,0,to);buf.fill(blank,to+size)
}
for(const [key,c] of [...chunks]){
 chunks.delete(key);
 if(c.layer!=='always'||inherited(c.z-offset+(offset<0?6:-6))<.01||abs(c.z-offset)>102)continue;
 const forest=c.trees;
 let used=0;
 for(let j=0;j<forest.length;j+=8){
   const z=forest[j+2]-offset;
   if(abs(z)>=95.6||inherited(z)<.5)continue;
   for(let a=0;a<8;a++)forest[used++]=forest[j+a]
 }
 forest.length=used;
 c.z-=offset;
 for(let v of [c.trees,c.v])for(let j=2;j<v.length;j+=8)v[j]-=offset;
 chunks.set('border:'+key,c)
}
head=edition.datum||(()=>0);
seed=edition.year*27013;
mount.fill(0);grade.fill(80);
sites.length=rivers.length=roads.length=crossings.length=0;
for(const key of Object.keys(places))delete places[key];
for(const key of Object.keys(ways))delete ways[key];
newPlots=offset;
// New river distance bands and road grading extend past their control
// points. Protect the entire inherited strip (including dry cells).
function protectOverlap(){
 const lo=offset<0?(Z+49)*S*W:0,hi=offset<0?height.length:((Z-72)*S+1)*W;
 const saved=[height,water,road,pad,maps,hydro,fields].map(buf=>{
   const stride=buf.length/height.length;
   return [buf,buf.slice(lo*stride,hi*stride),lo*stride]
 });
 return ()=>{for(const [buf,old,i] of saved)buf.set(old,i)}
}
let restoreOverlap=protectOverlap();
edition.layout();
for(let j=0;j<H;j++){
 const z=j/S-Z,keep=inherited(z);
 for(let k=0;k<W;k++){
   const x=k/S-X,i=j*W+k,m=i*4;
   if(keep===1){
     maps[m+1]=round(255*ease(.086,-.105,road[i]));continue
   }
   let d=water[i];
   d+=.096*fb(x*1.4,z*1.6)+.079*fb(x*.82,z*.67);
   water[i]=d;hydro[m]=round(255*sat(.5+d/12));
   let y=edition.relief(x,z,d,i);
   y=mix(-.135-.17*min(2,-d),y,ease(-.19,.39,d));
   height[i]=mix(y+head(x,z),height[i],keep);
   maps[m]=255;maps[m+1]=round(255*ease(.103,-.121,road[i]));
   maps[m+2]=round(mix(255*sat(edition.dry(x,z,d,y)),maps[m+2],keep));
   maps[m+3]=0
 }
}
envelope=height.slice();
for(const r of roads)benchRoad(r);
for(const patch of edition.plots)cultivate(...patch);
restoreOverlap();restoreOverlap=null;
layer='always';
function farmstead(x,z,a=0,r=.38,raised=false,id){
 if(edition.dwelling)return edition.dwelling(x,z,a,r,raised,id);
 const y=ground(x,z);
 base(x,y,z,a);
 if(raised){
   for(let s of [-1,1])for(let t of [-1,1])box(s*r*.36,-.32,t*r*.247,.041,.53,.043,wood,6);
   box(0,.184,0,r*1.11,.042,r*.85,ochre,6);
   for(let j=0;j<4;j++)box(.11,.045*j,.285-.031*j,.116,.043,.057,wood)
 }else box(0,-.184,0,r+.044,.205,r*.75,0x98704a,3);
 house(0,raised?.22:.018,0,r,r*.65,r*.47,0,true);
 shade(x,z,r, .39)
}
function hamlet(x,z,number,raised=false){
 let count=0;
 for(let i=0;i<70&&count<number;i++){
   const a=2.4*i+n(.9*x,.67*z)*.6,d=.59*sqrt(i);
   const u=x+d*sin(a),v=z+d*cos(a)*.76,k=at(u,v);
   if(water[k]<.54||road[k]<.24||abs(height[k+1]-height[k-1])+abs(height[k+W]-height[k-W])>.174)continue;
   const dir=atan2(road[k-W]-road[k+W],road[k-1]-road[k+1]);
   const r=range(.3,.49);
   if(ground(u,v)-min(ground(u+r*.48,v),ground(u-r*.48,v),ground(u,v+r*.48),ground(u,v-r*.48))>.14)continue;
   farmstead(u,v,dir-PI/2+range(-.18,.19),r,raised&&i%3!==0,'hamlet-'+x+'-'+z);
   area(u,v,.47,.43,k=>{pad[k]=0;fields[k*4+3]=0});
   if(count%4===0)figure(u+.285,v,hemp,.68,undefined,true);
   count++
 }
}
function convoy(name,start,count,foot=0){
 const path=roads.find(r=>r.name===name).path;
 for(let j=0;j<count;j++){
   const i=start+j*4;if(i+1>=path.length)break;
   const [x,z]=path[i],[u,v]=path[i+1],a=atan2(u-x,z-v);
   if(sample(water,x,z)<.26)continue;
   if(j%3===0||foot)figure(x,z,pick([hemp,ochre,iron,shu]),a,undefined,true);
   else animal(x,z,ground(x,z)-.024,a,pick([wood,0x523124,0x925037]))
 }
}
function treeAt(x,z,h,type=0){
 chunk(x,z).trees.push(x,ground(x,z)-.044,z,h,type,rand(),range(.15,.79),rand());
 shade(x,z,.43*h,.42)
}
function stoneAt(x,z,r,h,d,a,c){
 block(x,ground(x,z)-.16*h,z,r,h,d,a,c);
 shade(x,z,r,.33)
}
// The old mask controls draws only. Current footprints control placement.
// This keeps a new warehouse from moving every later tree in the valley.
const prior37=typeof standHistory==='undefined'?null:standHistory;
let blocked37=prior37?Uint8Array.from(pad,(v,i)=>v<.12||fields[4*i+3]>65?1:0):null;
if(prior37)for(const k of prior37.taken)blocked37[k]=1;
edition.life();
if(prior37)seed=prior37.seed;
for(let j=0;j<edition.scatter;j++){
 const x=range(-126,126),z=range(-95,95),i=at(x,z),y=height[i];
 if(inherited(z)>=.5||water[i]<.14||(blocked37?blocked37[i]:pad[i]<.12||fields[i*4+3]>65)||road[i]<.124||y>7.7)continue;
 const slope=abs(height[i+1]-height[i-1])+abs(height[i+W]-height[i-W]);
 if(slope>.57)continue;
 const density=edition.forest(x,z,y,i),stand=.21+n(.41*x,z*.44)+.55*n(x*.14,z*.13);
 if(rand()<density*ease(-.51,.52,stand)){
   const h=range(.32,.79)*mix(1,.66,ease(2,6,y));
   const place=(u,v,h,t=0)=>{
     const k=at(u,v);
     if(blocked37&&(pad[k]<.12||fields[4*k+3]>65)){rand();rand();rand();return}
     treeAt(u,v,h,t)
   };
   place(x,z,h,rand()<.12+.47*ease(1,5,y)?1:0);
   if(rand()<.34&&slope<.23)place(x+.22,z+.18,h*.62)
 }
}
blocked37=null;
for(let j=0;j<13200;j++){
 const x=range(-121,121),z=range(-93,93),i=at(x,z),d=water[i];
 if(d<-.07||pad[i]<.21||road[i]<.19||fields[4*i+3]>54||inherited(z)>.6)continue;
 if(d>.37&&rand()>edition.gravel(x,z,i))continue;
 let r=range(.05,.224);
 stoneAt(x,z,r,r*range(.51,1.35),r*.67,rand()*PI,pick([0x977450,0x918272,0x756052]))
}
const wildTuft=edition.tuft;
