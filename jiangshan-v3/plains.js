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
function walls(name,corners){
  const [x,z,r]=places[name],b=r*.8;
  const {gates}=sites.find(s=>s.x===x&&s.z===z);
  const p=corners.map(([u,v])=>[x+u*r,z+v*b]);
  for(let i=0;i<p.length;i++){
    const [u,v]=p[i],[a,t]=p[(i+1)%p.length];
    const dx=a-u,dz=t-v,l=hypot(dx,dz);
    const angle=atan2(dz,dx)+PI;
    if((u-x)*(a-x)<0&&(v===t&&gates.has(v<z?'N':'S'))||
       (v-z)*(t-z)<0&&u===a&&gates.has(u<x?'W':'E')){
      const cx=dx?x:u,cz=dz?z:v;
      rampart(cx,cz,1.72,angle,1);
      for(const [m,n] of [[a,t],[u,v]]){
        const len=hypot(m-cx,n-cz)-.845;
        if(len>0)parapet(m-(m-cx)*len/(2*(len+.845)),n-(n-cz)*len/(2*(len+.845)),len,angle,1)
      }
    }else parapet((u+a)/2,(v+t)/2,l+.06,angle,1);
    if(l>1.2){
      base(u,.275,v);
      box(0,-.092,0,.332,.565,.332,0x987451,3);
      house(0,.47,0,.287,.245,.169,1)
    }
    for(let j=0;j<l;j+=.26)shade(u+dx*j/l,v+dz*j/l,.31,.42)
  }
}
// Northwest bend of the old circuit, broad traffic axes on the Wei terrace.
// Leave the old southwestern palace platforms open to the sky.
walls('长安',[[-1,-.54],[-.69,-1],[1,-1],[1,1],[-1,1]]);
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
  for(let i=0;i<3;i++)hall(80.53+.566*i,-31.27+j*.666,.396,.266,.192,j===0?1:0);
  for(let i=0;i<2;i++)hall(78.79+.57*i,-31.31+j*.671,.37,.229,.169)
}
for(let i=0;i<4;i++)stall(78.24+.395*i,-30.342,0,i);
line(80.29,-29.71,82,-29.71,.058,.118,0xb29972);
hall(81.1,-28.93,.89,.45,.267,1);
for(let s of [-1,1])hall(81.14+s*.717,-29.039,.625,.216,.181,0,PI/2);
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
walls('成都',[[-1,-.77],[-.35,-.77],[-.35,-1],[1,-1],[1,1],[-.35,1],[-.35,.76],[-1,.76]]);
line(-36.42,75,-31.94,75,.335,.019,0xccaa71);
line(-34,73,-34,77.01,.336,.021,0xd0ae7f);
for(let s of [-1,1]){
  line(-34.81,75+s*.269,-34.81,75+s*1.39,.074,.241,0xb69867);
  line(-34.81,75+s*.269,-34.81,75+s*1.39,.112,.027,slate,.51);
  for(let j=0;j<3;j++){
    stall(-36+j*.38,75+s*.32,s<0?0:PI,j+(s+1));
    hall(-35.95+j*.38,75+s*.927,.25,.32,.15);
    figure(-35.925+j*.391,75+s*.18,hemp,s<0?0:PI)
  }
  for(let j=0;j<3;j++){
    const v=75+s*(.48+j*.46);
    hall(-34.48,v,.31,.181,.159,0,PI/2);
    hall(-32.1,v,.29,.224,.171,0,PI/2)
  }
}
hall(-32.95,73.74,.927,.4,.321,2);
for(let s of [-1,1])hall(-32.95+s*.487,74.432,.485,.197,.164,1,PI/2);
for(let j=0;j<3;j++)for(let k=0;k<2;k++)hall(-33.44+.506*j,75.53+k*.639,.33,.273,.174,k);
for(let [x,z] of [[-33.72,73.52],[-32.32,74.19],[-33.1,75.81],[-33.68,76.382],[-35.77,73.88],[-35.39,76.14]]){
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
  const r=range(.019,.108);
  block(x,ground(x,z)-r*.15,z,r,r*.76,r*.87,rand()*PI,pick(granite))
}
for(let i=0;i<9;i++){
  const x=-42.9+i*.192,z=56.82+i*.171;
  block(x,ground(x,z)-.19,z,.271,range(.42,.985),.36,.45,pick(granite))
}
for(let i=0;i<72;i++){
  const x=range(-49,-42.4),z=range(52.3,59.3),y=ground(x,z);
  if(y<.24||sample(water,x,z)<.32||y>2.8||x< -44.25&&z>53.54&&z<57.7)continue;
  tree(x,z,range(.29,.7),i%3===0)
}
seed=saved
}
