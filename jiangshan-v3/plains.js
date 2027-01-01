'use strict';
// V3.2. Keep scenery random numbers local to the irrigated fan and Wei terraces.
{
const saved=seed;
seed=263228;
function line(x,z,u,v,w,h,c,y=.27,kind=5){
  base((x+u)/2,y,(z+v)/2,atan2(v-z,u-x));
  box(0,0,0,hypot(x-u,z-v)+.009,h,w,c,kind)
}
function tree(x,z,h,bamboo=false){
  chunk(x,z).trees.push(x,ground(x,z)-.026,z,h,bamboo?2:0,rand(),range(.18,.68),rand());
  shade(x,z,h*.71,.54)
}
function hall(x,z,w,d,h,rank=0,a=0,y=ground(x,z)){
  base(x,y,z,a);house(0,0,0,w,d,h,rank);shade(x,z,.73*max(w,d),.55)
}
function stall(x,z,a,i){
  base(x,ground(x,z),z,a);
  box(0,0,0,.295,.091,.16,wood,5);
  for(let s of [-1,1])for(let t of [-1,1])box(s*.13,0,t*.083,.014,.216,.014,wood);
  box(0,.209,0,.338,.012,.256,[0xa64a2d,0xd7b976,0x526f69][i%3],5);
  for(let k=-1;k<=1;k++)jar(.078*k,.09,0);
  shade(x,z,.24,.6)
}
function walls(name){
 const [x,z]=places[name],old=name==='长安';
 const site=sites.find(s=>s.x===x&&s.z===z);
 if(old)circuit37(name,site,.414,['tile','court','store','watch'],[.081,.157,.08,.43]);
 else{
  circuit37(name,site,.354,['court','tile','store','tile'],[.157,.19,.22,.187]);
  // Lower divider of the western market. Leave its cart street open.
  for(const s of [-1,1])battered([.22,.47,.87,1.28,1.57].map(d=>[x-.823,z+s*d]),.075,.213,0xb5986c)
 }
}
// Northwest bend of the old circuit, broad traffic axes on the Wei terrace.
// Leave the old southwestern palace platforms open to the sky.
walls('长安');
drawing37='长安';
const weiCourt=district37('长安',80,-30);
line(77.5,-30,82.5,-30,.43,.018,0xd0b283);
line(80,-31.95,80,-28.15,.36,.016,0xc9aa78);
for(let s of [-1,1]){
  line(77.52,-30+s*.13,82.48,-30+s*.13,.022,.021,0x98744c);
  line(80+s*.133,-31.92,80+s*.133,-28.12,.022,.019,0x93714c)
}
base(78.83,.275,-29.07);
for(let j=0;j<3;j++)box(0,j*.058,0,1.49-j*.19,.06,1.05-j*.126,0xb59567,5);
for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const u=(i-2)*.237,v=(j-1)*.287;
  box(u,.176,v,.079,.045,.079,stone,5);
  if((i+2*j)%4===1)box(u,.21,v,.046,.061+i*.029,.046,wood)
}
for(let j=0;j<4;j++)box(.664-.051*j,j*.044,0,.109,.045,.34,0xab8b63,5);
for(let [x,z,u,v] of [[77.96,-29.68,79.61,-29.68],[79.65,-29.62,79.65,-29.28],[79.65,-28.85,79.65,-28.54],[77.94,-29.61,77.94,-28.56]]){
  line(x,z,u,v,.099,.132,0xa4865e)
}
tree(78.04,-29.43,.49);tree(79.45,-28.72,.32);
// Working courtyards and stores cluster to the north and east.
for(let j=0;j<2;j++){
  line(78.48,-30.88+j*.56,81.98,-30.88+j*.56,.112,.013,0xc7a474);
  for(let i=0;i<3;i++){
   weiCourt.room(.53+.566*i,-1.27+j*.666,.397,.256,.209,j===0?'barn':i===1?'porch':'home');
   rand();rand()
  }
  for(let i=0;i<2;i++){
   weiCourt.room(-1.21+.57*i,-1.31+j*.626,.382,.213,.202,j?'stall':'home');
   rand();rand()
  }
}
for(let i=0;i<4;i++)stall(78.24+.395*i,-30.342,0,i);
line(80.29,-29.71,82,-29.71,.058,.118,0xb29972);
hall(81.1,-28.93,.89,.45,.267,1);
for(let s of [-1,1])hall(81.14+s*.717,-29.039,.625,.216,.181,0,PI/2);
weiCourt.fence(.261,-1.572,1.814,-1.572);
weiCourt.fence(.239,-1.558,.239,-1.056);
weiCourt.fence(.239,-.762,.239,-.325);
weiCourt.stack(.731,-.934,4);
weiCourt.stack(1.568,-.934,4);
weiCourt.room(-1.717,-.933,.571,.198,.183,'shed',-1);
weiCourt.well(-.314,-1.125);
weiCourt.fence(.248,.424,.248,1.353);
weiCourt.fence(.248,1.378,1.928,1.378);
weiCourt.room(1.137,.492,.653,.141,.19,'porch',2);
drawing37='';
for(let i=0;i<4;i++){
  // Eroded outer wall, stepped footprint rather than a second gate line.
  let u=77.14-i*.86,v=-31.92+i*.085;
  line(u,v,u-.78,v+.074,.32,.28-.052*i,0xab8b60,ground(u,v)-.082);
  tree(u-.28,v+.37,.4+i*.052)
}
for(let j=0;j<3;j++){
  const x=76.32-j*.858;
  wagon(x,-30.06,PI/2);animal(x+.47,-30.06,ground(x+.47,-30.06),PI/2,0x72422b);
  figure(x,-29.77,hemp,-PI/2,undefined,true)
}
for(let j=0;j<5;j++)tree(82.92+j*.324,-30.54,.37+rand()*.39);
// The lower western market enclosure shares a through street with the taller
// administrative courtyards. Silk and wet work are south of the bridge.
// Load carriers stay on the verges, clear of the axial cart tracks.
block37('traffic',()=>{
 // Keep the scatter stream unchanged. Clear only the footprint of the ramp.
 for(const c of chunks.values())if(abs(c.x-26)<7&&abs(c.z-3)<7){
  const a=c.trees;
  for(let i=a.length-8;i>=0;i-=8)if(abs(a[i]-26)<.54&&a[i+2]>2.39&&a[i+2]<3.31){
    a.splice(i,8);treeCount--
  }
 }
 line(26,1.814,26,2.544,.265,.027,0xc5a06a,.264);
 for(let i=0;i<=10;i++){
  const z=2.54+.094*i,y=.284-.014*min(i,7);
  base(26,y,z);box(0,-.033,0,i>6?.676:.368,.04,.096,0xac7546,6);
  if(i%3===1)for(const s of [-1,1])box(s*(i>6?.301:.173),-.536,0,.031,.65,.033,wood,6)
 }
 boat(26.493,3.358,.041,.64);
 figure(26.316,2.488,hemp,1.36,undefined,true);
 district37('沔阳',26,1).stack(-.308,1.439,3);
 for(const [x,z,a] of [[35.92,2.675,1.48],[36.66,2.7,.21],[38.14,2.268,-1.56],[37.967,1.27,.03],[26.72,1.226,.095],[-33.58,75.787,-.34]]){
  figure(x,z,hemp,a,undefined,true)
 }
 figure(43.907,.424,iron,.37);
 for(const [x,z,h] of [[35.95,1.716,.428],[38.69,2.924,.392],[36.08,3.22,.39],[37.998,1.628,.488],[25.25,1.629,.331]])tree(x,z,h)
});
walls('成都');
drawing37='成都';
line(-36.42,75,-31.94,75,.335,.019,0xccaa71);
line(-34,73,-34,77.01,.336,.021,0xd0ae7f);
for(let s of [-1,1]){

  for(let j=0;j<3;j++){
    stall(-36+j*.38,75+s*.32,s<0?0:PI,j+(s+1));
    district37('成都',-34,75).room(-1.95+j*.38,s*1.083,.282,.334,.228,j===1?'loom':'home',s<0?0:2);rand();rand();
    figure(-35.925+j*.391,75+s*.18,hemp,s<0?0:PI)
  }
  for(let j=0;j<3;j++){
    const v=75+s*(.48+j*.46);
    district37('成都',-34,75).room(-.48,v-75,.306,.181,.204,j===0?'porch':'home',1);rand();rand();
    district37('成都',-34,75).room(1.948,v-75,.304,.164,.198,j===0?'shed':'barn',1);rand();rand()
  }
}
hall(-32.95,73.74,.927,.4,.321,2);
for(let s of [-1,1])hall(-32.95+s*.487,74.432,.485,.197,.164,1,PI/2);
const cd=district37('成都',-34,75);
cd.lane(.14,.816,1.82,.816,.124);
for(let j=0;j<3;j++)for(let k=0;k<2;k++){
 cd.room(.55+.519*j,.47+k*.792,.392,.232,k?.213:.176,k?'home':'loom',k?2:0);rand();rand()
}
cd.fence(.273,1.7,1.734,1.7);
cd.well(.817,1.545);
cd.fence(.265,-1.616,1.647,-1.616);
cd.fence(.265,-1.616,.265,-.317);
cd.fence(1.694,-1.616,1.694,-.317);
for(let s of [-1,1]){
 cd.lane(-2.084,.663*s,-.91,.663*s,.137);
 cd.fence(-2.088,1.45*s,-1.025,1.45*s);
 cd.stack(-1.103,.748*s,2)
}
drawing37='';
for(let [x,z] of [[-33.72,73.52],[-32.32,74.19],[-32.23,75.97],[-33.736,76.456],[-36.08,74.388],[-35.526,75.692]]){
  tree(x,z,.51,true);tree(x+.128,z+.047,.41,true)
}
for(let s of [-1,1])for(let i=0;i<4;i++){
  const x=-34+s*(.51+i*.419);
  stall(x,72.81+.036*sin(i*1.7),PI,i+(s+1));
  figure(x,72.57,hemp,PI,undefined,i%2===0);
  hall(x,72.217,.305,.212,.14)
}
for(let i=0;i<7;i++)tree(-36.4+i*.684,71.63+.18*sin(i),range(.47,.78),i%3>0);
boat(-34.89,77.68,.21,.637);
boat(-32.91,78.01,.076,.774);
for(let j=0;j<3;j++){
  const x=-34.56-j*.677,z=79.27-.1*j;
  hall(x,z,.482,.38,.214,1);
  // Timber frame with taut warp, contrasting weft bands and hanging brocade.
  const v=z-.427;
  base(x,ground(x,v),v);
  const silk=[0x9e3125,0x236666,0xc38630][j];
  for(let s of [-1,1]){
    box(.2*s,-.095,0,.023,.449,.037,wood);
    box(.2*s,.079,0,.028,.03,.296,wood);
    box(0,.075,s*.136,.435,.026,.027,wood);
  }
  box(0,.323,0,.474,.037,.035,wood);
  for(let k=-6;k<=6;k++){
    let u=k*.026;
    box(u,.082,-.071,.024,.009,.165,k%3?silk:hemp);
    box(u,.122,0,.026,.201,.009,abs(k)===6?hemp:silk);
    for(let t of [-1,1])box(u,.217+t*(abs(k%4-2)-1)*.019,-.006,.026,.017,.006,0xffd69b)
  }
  figure(x+.21,v-.224,hemp,PI,undefined,true);
  tree(x+.19,z+.31,.598,true)
}
// The low upstream nose is built from laced stone-filled baskets. Individual
// cobbles and hoops are shown close up. Leave the side spill below the tip open.
function basket(x,z,y,a){
  base(x,y,z,a);
  limb([-.191,0,0],[.191,0,0],.092,.093,0x857551,9);
  for(let i=0;i<7;i++){
    const u=i*.06-.18;
    limb([u-.005,0,0],[u+.005,0,0],.098,.098,0xe2b975,10);
    for(let j=0;j<4;j++){
      const t=j*1.57;
      box(u,.091*cos(t)-.005,.091*sin(t),.042,.031,.034,pick(granite))
    }
  }
  for(let j=0;j<8;j++){
    let a=j*PI/4;
    box(0,.094*cos(a),.094*sin(a),.396,.008,.008,0xac813f)
  }
}
const nose=[[-47.12,53.96],[-46.63,54.48],[-45.53,55.05],[-44.96,55.67],[-44.72,56.32]];
const levee=[];
curve(nose,.089,(a,b)=>{
  if(!levee.length)levee.push([...a,.085]);
  levee.push([...b,.121+.022*n(b[0]*4,b[1])])
});
revet(levee,.191,.066,0x8e846a);
revet(levee,.081,.078,0xc4ab7b);
for(let j=0;j<3;j++){
  const [x,z]=levee[12+j*4];
  basket(x-.106,z+.132,.129,.55)
}
for(let i=0;i<2;i++){
  const [x,z,y]=levee[13+7*i];
  figure(x,z,hemp,2.35,y+.078,i===0)
}
// Salix edge on the depositional side of the bar, clear of the spill.
for(let j=0;j<84;j++){
  let x=range(-46.33,-44.9),z=range(55.36,56.5);
  if(sample(water,x,z)<.12||ground(x,z)>.24||x-z*1.07> -104.24)continue;
  if(j%9===0)tree(x,z,range(.19,.39),true);
  else{
    base(x,ground(x,z),z,rand()*PI);
    for(let s of [-1,1])limb([0,-.028,0],[s*.034,range(.073,.155),.02],.014,.003,0x868142,4)
  }
}
for(let i=0;i<428;i++){
  const x=range(-47.8,-42),z=range(53.9,58.96),d=sample(water,x,z);
  if(d<-.21||d>.29)continue;
  if(ground(x,z)>.48||x< -45.4&&z>54.8&&z<56)continue;
  const r=range(.013,.067);
  block(x,ground(x,z)-r*.15,z,r,r*.76,r*.87,rand()*PI,pick(granite))
}
// Buried old bank above the spill, gravel grades down into the overflow.
for(let j=0;j<5;j++){
 const path=[];
 for(let k=0;k<=12;k++){
  const x=-46.73+j*.164+k*.092,z=55.49+j*.18+k*.081+.028*sin(k);
  if(sample(water,x,z)>.052)path.push([x,z])
 }
 if(path.length>2)battered(path,.049,.038+.011*j,0x988365,true)
}
for(let i=0;i<72;i++){
  const x=range(-49,-42.4),z=range(52.3,59.3),y=ground(x,z);
  if(y<.24||sample(water,x,z)<.32||y>2.8||x< -44.25&&z>53.54&&z<57.7)continue;
  tree(x,z,range(.29,.7),i%3===0)
}
// Small encounters away from the carriageway. Carrying yokes turn parallel
// to the street where room is scarce. This stream stops at the district edge.
block37('traffic',()=>{
 for(const [name,u,v,a,carry] of [
  ['成固',-.441,.302,.04,true],['汉城',.331,-.219,1.37,false],
  ['陈仓',.21,.228,0,true],['上邽',.663,.262,.16,true],['街亭',.322,-.34,.13,false],
  ['汉寿',-.422,.307,.04,true],['梓潼',-.493,.291,.13,true],['江由',.309,.115,1.42,true],
  ['涪',-.608,.241,.121,true],['武功',.176,.236,.05,true],
  ['长安',-.882,.216,.08,true],['长安',.856,-.316,1.043,false],['成都',-1.86,.659,.08,true]
 ]){
  const [x,z]=places[name];figure(x+u,z+v,carry?hemp:iron,a,undefined,carry)
 }
 for(const [name,u,v,a] of [['街亭',.547,.266,1.571],['冀城',-.531,.239,-1.55],['陈仓',.91,.034,.08]]){
  const [x,z]=places[name];animal(x+u,z+v,.275,a,0x794327)
 }
});
for(const [name,u,v,h] of [
 ['梓潼',.913,-.573,.384],['汉寿',.258,.679,.41],['涪',.879,-.279,.446],
 ['绵竹',.309,.659,.336],['江由',-.341,.551,.346],['梓潼',-.793,-.259,.484],
 ['成固',-.918,.25,.306],['郿',.146,-.412,.345],
 ['槐里',-.796,.576,.32],['冀城',.832,-.225,.306],['武功',-.922,-.285,.347],
 ['上邽',-.251,.753,.321],['长安',1.954,-.718,.445],['长安',-.288,.672,.478]
]){
 const [x,z]=places[name];tree(x+u,z+v,h,z>5)
}
seed=saved
}
