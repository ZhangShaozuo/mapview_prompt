'use strict';
// The loop bends east after the western irrigation channels. Local z -136 is
// the shared coordinate. Neither the ferry nor the caravan is a named event.
function ruin(x,z,r=.78){
 // Broken earth banks taper into their own talus. Gaps follow washouts.
 for(let s of [-1,1])for(let axis=0;axis<2;axis++){
   let path=[];
   const flush=()=>{if(path.length>1)revet(path,.107,.034,0xa2825c);path=[]};
   for(let i=-r;i<=r+.01;i+=.089){
     let t=r*s+.042*n(i*3,x),u=x+(axis?t:i),v=z+(axis?i:t);
     const wear=n(u*2.21,v*1.96)+.45*n(u*5,v*5);
     if(wear<-.32||sample(road,u,v)<.119||sample(water,u,v)<.28){flush();continue}
     const h=.29*ease(-.38,.32,wear);
     path.push([u,v,ground(u,v)+h]);
     if(weakened(h,i))stoneAt(u+.14,v+.106,.067,.073,.047,i,0x937957)
   }
   flush()
 }
 function weakened(h,i){return h<.09&&sin(i*32)>.48}
}
function station(x,z,a,store){
 if(sample(water,x,z)<.51||sample(road,x,z)<.265)return;
 const toe=min(...[-1,1].flatMap(s=>[-1,1].map(t=>ground(x+s*.36,z+t*.22))));
 const y=ground(x,z);
 if(y-toe>.18)return;
 const id='station-'+x+'-'+z;
 drawing37=id;
 buildings37.push([id,x,z,.36,.22,store?'仓':'驿棚',y]);
 base(x,y,z,a);
 box(0,toe-y-.078,0,.72,y-toe+.137,.437,0x927152,3);
 if(store){
   district37(id,x,z).room(0,0,.624,.311,.247,'barn',2*a/PI);
   rand();base(x,y,z,a);
   for(const s of [-1,1]){
    box(.285*s,.04,.211,.029,.259,.03,wood,6);
    box(.285*s,.241,.192,.039,.031,.185,wood,6)
   }
   box(0,.268,.226,.69,.022,.123,0x876447,6);
   for(let j=-2;j<=2;j++)box(j*.115,.064,.189,.092,.12,.08,0xb88b4c,6)
 }else{
   for(const s of [-1,1])for(const t of [-1,1])box(.27*s,.052,.17*t,.042,.268,.05,wood);
   roof(0,.312,0,.824,.5,.135,0x79523b,true);
   for(let j=0;j<4;j++)box(-.212+j*.132,.056,.036,.106,.092,.192,j%2?0xb98743:wood,6)
 }
 area(x,z,.52,.52,i=>{pad[i]=0;fields[4*i+3]=0});shade(x,z,.67,.41);drawing37=""
}
// The path bends east beyond the throat. One transverse barrier, no
// independent square ruin at the same site. Broken cheek walls face north.
// Main road passes a ruined stone threshold. The ends disappear into the
// hillside on a single bedding plane. Only the broken returns lose courses.
function oldThroat(){
 const x=-54.9,z=-30,datum=ground(x,z);
 block37('鸡鹿塞',()=>{
  for(const s of [-1,1]){
   const top=datum+(s<0?.408:.492),wall=[],back=[];
   for(let i=0;i<39;i++){
    const l=.252+i*.047,u=x+s*l,w=z+s*l*.12;
    wall.push([u,w,top-.054*ease(.51,1.13,l)]);
    if(ground(u,w)>top-.025)break
   }
   for(let i=0;i<14;i++){
    const t=i/13,u=x+s*(.325+.146*t),v=z+.038*s-.806*t;
    back.push([u,v,top-.031-.115*ease(.15,.47,t)-.16*ease(.62,1,t)])
   }
   battered(wall,.148,0,0x90816c,true);
   battered(back,.109,0,0x93816c,true);
   const [u,v]=wall[0];
   base(u+s*.071,datum,v,.119);
   for(let j=0;j<(s===1?5:4);j++){
    const w=.217-.011*j;
    box(0,j*.103-.017,0,w,.107,.382-j*.019,j%2?0x89755b:0xa38f73,3);
    if(j%2===0)box(.002,.103*j+.086,.011,w-.022,.013,.343-j*.019,0x776552,3)
   }
   for(let j=0;j<5;j++){
    const a=u+s*(.28+j*.132),b=v-.92-.077*cos(j*2);
    if(sample(road,a,b)>.13&&ground(a,b)<top-.112)stoneAt(a,b,.079,.052+j*.006,.066,j*.48,0x877963)
   }
   shade(u,v,.308,.43)
  }
 })
}
function frontierHome(x,z,a,w,raised,id){
 block37(id,()=>{
  const d=w*.715,room=district37(id,x,z);
  room.room(0,0,w,d,.211,n(x,z)>.17?'home':'shed',a*2/PI);
  base(x,ground(x,z),z,a);
  for(const s of [-1,1]){
   const u=s*w*.47;
   box(u,-.098,0,.052,.337,d+.039,0xaa8057,3);
   box(u,-.082,d*.74,.04,.162,d*.46,0xa2754a,3)
  }
  if(w>.41){
   box(0,-.028,d*.64,w*.663,.057,.076,0xc09660,3);
   for(let j=0;j<3;j++)box(-.12+.065*j,.029,d*.64,.061,.044,.075,ochre)
  }
 });
 rand()
}
function depot37(){
 // Set the barn back from the road, with the threshing floor towards the ferry.
 const x=-22.397,z=-19.27;
 area(x,z,.82,.774,i=>{pad[i]=0;fields[4*i+3]=0});
 block37('渡仓',()=>{
  const d=district37('渡仓',x,z);
  d.room(.022,-.405,1.034,.351,.274,'barn');
  d.room(-.463,.171,.584,.281,.246,'shed',-1);
  d.room(.504,.218,.645,.259,.248,'porch',1);
  d.stack(.463,.164,4,PI/2);d.stack(-.19,-.092,2);
  figure(x-.123,z+.384,ochre,-.86);
  for(const s of [-1,1]){
   const u=x+.688*s;
   revet([[u,z+.506],[u,z-.636],[x+s*.31,z-.636],[x,z-.636]],.05,.151,0xb99160);
   base(x+.39*s,ground(x+.39*s,z+.644),z+.644);
   for(const t of [-1,1])box(t*.144,-.059,0,.022,.201,.023,wood,6);
   box(0,.111,0,.322,.018,.024,wood,6)
  }
 })
}
function frontier(){
 oldThroat();depot37();
 // An occupied inner yard inside the much larger abandoned circuit. The
 // animals approach the open east side, stores back onto the north bank.
 for(const p of [[59.57,-13.94,-.07,true],[60.22,-12.94,1.53,false],[59.4,-12.43,.21,true],
    [-19.27,-17.61,.27,false],[-20.12,-17.87,-.32,true],
    [77.34,32.79,.6,false],[-52.66,28.59,.25,true],[83.53,10.71,.32,false]])station(...p);
 for(const [x,z,dx,dz] of [[58.71,-13.48,.15,1.1],[58.86,-12.38,.8,.21],[59,-14.45,1.35,.03],[-22.51,-16.29,1.19,.32]]){
   let wall=[];
   for(let i=0;i<=14;i++){
     const u=x+i*dx/14,v=z+i*dz/14;
     if(sample(water,u,v)>.16&&sample(road,u,v)>.12)wall.push([u,v])
   }
   if(wall.length>1)revet(wall,.079,.215,0xb69365)
 }
 // Approaches of the old passes. Low masonry and one missing lintel suggest
 // past use without showing a permanent Han garrison in 188.
 for(const [name,v] of [['塞道',-29],['稒阳',-30]]){
   const [x,z]=roads.find(r=>r.name===name).path.reduce((a,b)=>abs(a[1]-v)<abs(b[1]-v)?a:b);
   for(const side of [-1,1]){
     let run=[];
     for(let i=0;i<=34;i++){
       const u=x+side*(.26+i*.068),w=z+side*i*.009+.047*sin(i*.21),h=ground(u,w);
       if(h-ground(x,z)>.63||sample(water,u,w)<.13)break;
       run.push([u,w,h+.13*ease(19,2,i)+.049*n(5*u,4*w)])
     }
     if(run.length>1)battered(run,.134,.197,0x95795e,true);
     base(x+side*.275,ground(x+side*.275,z),z);
     box(0,-.132,0,.179,side>0?.62:.546,.345,0x88735e,3)
   }
 }
}
function beacon(x,z,h){
 // Survey a full footprint, including corners. Avoid building on an escarpment.
 let site,score=1e9;
 for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
   const u=x+i*.155,w=z+j*.155;
   if(sample(road,u,w)<.62||sample(water,u,w)<.54||hypot(u+54.9,w+30)<1.67)continue;
   const ys=[-1,0,1].flatMap(a=>[-1,0,1].map(b=>ground(u+.375*a,w+.375*b)));
   const span=max(...ys)-min(...ys);
   if(span>.36)continue;
   const cost=span*4+.012*(i*i+j*j)-.16*min(...ys);
   if(cost<score){score=cost;site=[u,w,min(...ys),max(...ys)]}
 }
 if(!site)return;
 const [u,w,lo,hi]=site;
 base(u,hi,w);
 box(0,lo-hi-.069,0,.75,hi-lo+.147,.75,0x947254,3);
 shade(u,w,.59,.61);
 base(u,hi,w);
 for(let j=0;j<6;j++)box(0,(j-2)*h*.161,0,.7-j*.067,h*.365,.7-j*.067,0xa3794a,3);
 for(let s of [-1,1])box(s*.131,h*.81,0,.069,.18,.34,0x977141,3)
}
function felt(x,z,a){
 base(x,ground(x,z),z,a);
 buildings37.push([drawing37,x,z,.37,.37,'毡庐',ground(x,z)]);
 const ring=(j,y,r)=>[r*cos(j*PI/6),y,r*sin(j*PI/6)];
 for(let j=0;j<12;j++){
   if(j!==2&&j!==3)quad(ring(j,-.128,.37),ring(j,.308,.37),ring(j+1,.308,.37),ring(j+1,-.128,.37),0xc9ac7d,6);
   quad(ring(j,.301,.395),ring(j,.505,.086),ring(j+1,.505,.086),ring(j+1,.301,.395),0xdbcca5,6);
   for(let y of [.09,.252])quad(ring(j,y,.376),ring(j,y+.017,.376),ring(j+1,y+.017,.376),ring(j+1,y,.376),wood)
 }
 for(let j=0;j<12;j++){
   const p=ring(j,.31,.399),q=ring(j,.507,.086);
   limb(p,q,.006,.008,0x917353);
   limb(q,ring(j+1,.507,.086),.011,.011,wood);
   if(j%3===1){
    const [u,,v]=ring(j,0,.517);
    const h=ground(x+u*cos(a)-v*sin(a),z+v*cos(a)+u*sin(a))-oy;
    box(u,h-.061,v,.016,.103,.016,wood);
    limb(p,[u,h+.029,v],.005,.005,0x81633d)
   }
 }
 for(let s of [-1,1]){
   box(.17*s,-.1,.334,.031,.427,.036,wood,6);
   quad([s*.183,.268,.349],[s*.043,.261,.353],[s*.127,.014,.381],[s*.178,.034,.369],0xad7040,6)
 }
 box(0,.005,.199,.313,.012,.42,0x8e4934,6);
 box(0,.279,.341,.42,.037,.069,wood,6);
 shade(x,z,.52,.6)
}
function herd(x,z,n){
 for(let j=0;j<n;j++){
   let a=range(0,2*PI),d=range(1,4),u=x+d*cos(a),v=z+d*.7*sin(a),k=at(u,v);
   if(water[k]<.21||road[k]<.1||abs(height[k+1]-height[k-1])+abs(height[k+W]-height[k-W])>.164)continue;
   if(j%6===0)animal(u,v,ground(u,v)-.014,a,pick([wood,coal,0xae764b]));
   else{
     base(u,ground(u,v)-.016,v,a);
     const color=pick([0xe8d9aa,0xd1c2a1,0xb2976e,0xf4e7bf]);
     for(const s of [-1,1])for(const t of [-1,1])box(.029*s,-.018,.052*t,.016,.105,.017,wood);
     limb([0,.102,-.056],[0,.105,.062],.054,.056,color,7);
     limb([0,.13,-.05],[0,.082,-.117],.032,.027,j%3?wood:coal)
   }
 }
}
function encamp(x,z){
 if(sample(water,x,z)<.23)return;
 drawing37="encamp-"+x+"-"+z;
 for(let j=0;j<4;j++){
   let u=x+1.13*cos(j*1.65),v=z+1.01*sin(j*1.65);
   if(sample(water,u,v)<.56||abs(ground(u+.36,v)-ground(u-.36,v))+abs(ground(u,v+.36)-ground(u,v-.36))>.26||sample(road,u,v)<.35)continue;
   felt(u,v,j*1.65+PI*.5);
   area(u,v,.42,.42,i=>pad[i]=0)
 }
 for(const [u,v,a] of [[-.31,.267,1.2],[.302,-.266,-.83],[.671,.552,1.31],[-.31,-.474,-2.4]])figure(x+u,z+v,hemp,a,undefined,a>0);
 base(x,ground(x,z),z);
 for(let j=0;j<8;j++)box(.109*cos(j*PI/4),-.016,.109*sin(j*PI/4),.075,.065,.073,0x786354,3);
 for(let s of [-1,1])limb([s*.117,.023,0],[0,.256,0],.011,.009,wood);
 jar(0,.045,0);
 drawing37='';
 herd(x+2.8,z-1.2,29);
 if(sample(water,x,z+1.72)>.38){
   let last;
   for(let j=0;j<=5;j++){
     let u=x-.65+.308*j,v=z+1.74+.056*sin(j),h=ground(u,v);
     base(u,h,v);box(0,-.061,0,.029,.261,.031,wood,6);
     if(last)limb([last[0]-u,last[1]-h+.159,last[2]-v],[0,.159,0],.01,.012,wood);
     last=[u,h,v]
   }
   watering(x+.1,z+1.962,.041)
 }
 if(sample(road,x-1.64,z)>.3)wagon(x-1.64,z,.34)
}
// Timber liners in the river meadows. Cut out the field underneath,
// and set the trough sill from the lowest corner of the site.
function watering(x,z,a){
 const y=ground(x,z);
 base(x,y,z,a);
 for(const s of [-1,1]){
  box(0,-.045,.074*s,.53,.171,.028,0x764735);
  box(.253*s,-.045,0,.03,.18,.167,wood);
  box(.171*s,-.068,0,.052,.12,.224,wood)
 }
 box(0,.085,0,.478,.019,.124,0x688788);
 area(x,z,.36,.25,i=>{fields[4*i+3]=0;pad[i]=0});
 shade(x,z,.4,.29)
}
function trade(){
 watering(-21.56,-17.58,-.34);
 figure(-21.82,-17.39,hemp,.67,undefined,true);
 animal(-21.44,-17.94,ground(-21.44,-17.94)-.011,2.93,0x78412c);
 wagon(-19.74,-16.93,.14);
 watering(59.91,-13.6,.21);
 wagon(58.34,-12.86,-.41);
 for(const [x,z,a] of [[60.4,-13.69,1.23],[60.86,-13.77,1.56],[58.11,-13.37,-1.4],[-14.7,-50.35,-.34],[-15.1,-50.16,.14]]){
   animal(x,z,ground(x,z)-.011,a,0x92593c)
 }
 for(const [x,z,a] of [[59.13,-12.85,.15],[59.09,-13.16,2.93],[60.16,-13.89,-1.1],[-14.33,-50.39,1.69]]){
   figure(x,z,a>1?hemp:ochre,a,undefined,true)
 }
 // Wool, grain and a length of fabric beside the remnant court.
 base(59.41,ground(59.41,-13.1),-13.1,.2);
 box(0,-.036,0,.357,.057,.608,0x863e28,6);
 for(let j=-1;j<=1;j++)limb([-.117,.061,.136*j],[.13,.061,.136*j],.059,.052,j===0?0xb98753:hemp,8)
}
function northSand(x,z){
 const belt=ease(14,3,abs(z-9-4*n(.09*x,.04*z)))*ease(-57,-32,x)*ease(97,78,x);
 const dunes=ease(22,4,hypot((x-53)*.61,z+65))*ease(-42,-54,z);
 return max(belt,dunes)*ease(-.61,.31,n(x*.096,z*.108)+.21)
}
function gobi(x,z){return ease(-45,-74,z)*ease(33,-7,x)*(.69+.31*n(.034*x,.05*z))}
function northLoess(x,z){
 const u=x*.141+.87*n(.139*x,.16*z),v=z*.15+.113*n(.35*x,.21*z);
 const scar=abs(n(u,v));
 const feeder=abs(n(1.96*u+.48*v,2.26*v));
 const ravine=ease(.22,.028,feeder)*ease(.61,.22,scar);
 return ease(14,34,z)*ease(57,41,z)*ease(96,71,x)*ease(-58,-25,x)*(.5+1.68*ease(.014,.337,scar)*(1-.46*ravine)+.69*n(x*.1,z*.1))
}
function notch(x,z){
 const west=ease(1.54,4.06,abs(x+20.8-.49*sin(z*.93)));
 const bend=-54.92+.34*sin((z+30)*-.72)+.26*ease(-29,-26,z);
 const westBank=x<bend,dist=abs(x-bend),throat=ease(6,.1,abs(z+30));
 const apron=.52*(1-throat)+.15*n(.74*x,.69*z);
 const foot=.84+apron;
 const shoulder=ease(foot,(westBank?4.14:4.83)+.42*sin(z*.92),dist);
 const talus=ease(foot-.13,foot+.69,dist);
 return min(west,.09*talus+.91*shoulder,ease(1.44,4.12,abs(x-61+sin(z*.53))))
}
const edition={
 dwelling:frontierHome,
 name:'北疆',title:'塞上长风',year:188,offset:-136,keys:['水岸','塬梁','出塞'],query:'高阙、九原',seasons:[2,2,2],
 names:[['河套','渡口','灌田','入阴山','回看河套'],['南部塬梁','陇东','下沟','过水','沙地水泽','牧场'],['阴山内外','草场','鸡鹿塞','五原旧地','砾漠','风纹']],
 trips:[
 [[-16,-21,40,.08,.97,1],[-21,-17.38,8,.17,.39,.52],[-22,-20,4.8,.42,.37,.5],[-20.7,-29,6.2,.12,.46,.81],[-21,-30,10,3.06,.33,1.66]],
 [[42,31,30,.3,.94,1],[-10,22,9,.5,.65,2],[40,32,12,.2,.71,2],[44,27,7.6,1.1,.57,.71],[53,5,5,-.19,.55,.86],[53,9,7,2.51,.59,1.5]],
 [[0,-59,48,.3,.7,1],[-14,-48.7,6,.02,.36,1.41],[-54.9,-30,4.46,.082,.54,.82],[59,-13,7,.24,.52,.56],[-42,-70,16,.5,.49,2.1],[55,-64,10,.41,.58,2.2]]],
 menu:['河套','高阙','九原','阴山','北河渡','朔方故地','肤施','鸡鹿塞','牧地','石漠','美稷'],
 points:[
 ['渡仓',[-22.397,-19.27],'way',2,'在北河渡旁晒粮装袋，驮队由塞道出山。为导览用语，未定汉名。','换载场'],
 ['河套',[-23,-20],'ridge',0,'黄河西来，分流环抱河滩。田地只占近水的一带。','后套、巴彦淖尔',[0,0]],
 ['北河渡',[-21,-15.8],'pass',0,'以分汊与平滩推定的换载处，木舟、畜力交接。渡名为导览用语。','渡口、黄河渡口',[0,1]],
 ['阴山',[-6,-32],'ridge',0,'南坡峻急，越过山口可入高原牧地。','狼山'],
 ['高阙',[-21,-30],'pass',0,'取狼山一带南北沟口的双峰形势。旧塞位置有争议，守望设施仅作遗存复原。','高阙塞、高闕',[0,3]],
 ['黄河',[2,-17],'river',0,'河曲与故道多变，北、南汊为表现农牧条件的示意。','河水'],
 ['鸡鹿塞',[-54.9,-30],'pass',1,'朔方西部出塞口，取今磴口西北山口一带。按哈隆格乃沟口石障遗存推演。汉末实守未明，画出残墙及缺失的门楣。','鸡鹿、磴口',[2,2]],
 ['朔方故地',[-51,-21],'city',1,'永和五年朔方徙治五原。套西留旧垣和用水点，不能当作中平五年的郡治。','朔方郡、临戎、三封方向'],
 ['北地故地',[-54,29],'city',1,'北地郡旧境西北部，永和六年内徙冯翊，后续迁返与辖境多变。','北地郡、富平一带、宁夏'],
 ['陇东',[-10,22],'ridge',1,'泾水上游方向的黄土塬。地方聚落分布按梁峁和取水距离推演。','凉州、安定、泥阳',[1,1]],
 ['肤施',[78,33],'city',1,'上郡旧治，取今陕北无定河流域方向。永和五年上郡徙治夏阳，旧址有争议。','上郡、榆林、陕北'],
 ['美稷',[84,10],'city',1,'西河属县、南庭旧地，取鄂尔多斯东部方向。西河徙治离石。中平五年单于被杀，未定画王庭。','西河郡、南匈奴、鄂尔多斯、准格尔'],
 ['稒阳道',[61,-28],'way',2,'从五原一带北出阴山的通道方向，塞墙遗存和道迹按地势推拟。','固阳、五原塞'],
 ['圜水',[55,32],'river',1,'取今无定河水系，东汇黄河。沟口舟渡为推定。','无定河、沟谷',[1,3]],
 ['沙泽',[55,5],'river',1,'沙地中的季节性水源。营地跟随水草迁徙，未把全年活动画成常住县邑。','沙地、毛乌素',[1,4]],
 ['牧地',[-14,-50],'way',0,'阴山以北的牧地。毡庐、羊马与货车提示季节性驻留。鲜卑等群体的活动并无固定边线。','鲜卑、草原、毡帐',[2,1]],
 ['石漠',[-42,-70],'ridge',1,'草原向西北渐见裸砾。低处有季节水洼，通行循浅谷。','戈壁',[2,4]],
 ['沙丘',[55,-64],'ridge',1,'北方草原中的局部堆沙，风成起伏为地貌推演。','风沙',[2,5]],
 ['陇山北麓',[11,84],'ridge',2,'沿旧图谷水向北越过山地。此为中平五年，街亭战事尚未发生。','街亭、陇城'],
 ['九原',[59.4,-13],'city',0,'五原郡属县，包头西南一带。旧垣内缩成小院，南侧近河，东接稒阳道。院内居住和换载属推演，汉末实守与户口未定。','五原郡、包头',[2,3]]],
 layout(){
   river(199,[-129,22,1.16],[-104,28,1.41],[-78,31,1.4],[-59,30,1.39],[-56,17,1.39],[-63,1,1.45],[-58,-11,1.53],[-46,-17,1.23],[-39,-16,1.38],[-29,-17,1.14],[-21,-14.5,1.26],[-10,-14,1.39],[3,-17,1.35],[19,-15,1.53],[37,-12,1.37],[51,-13,1.12],[62,-10,1.52],[78,-8,1.46],[93,-4,1.49],[100,5,1.4],[96,13,1.38],[102,27,1.36],[101.9,40,1.1],[101.6,51,1.05]);
   river(152,[-58,-11,.61],[-46,-21,.75],[-36,-20,.51],[-23,-23,.43],[-16,-21,.49],[-3,-22,.55],[16,-18,.74],[19,-15,.64]);
   river(195,[-29,-17,.42],[-25,-14,.37],[-22,-13,.47],[-16,-13,.49],[-10,-14,.42]);
   river(102,[-26,-22.5,.172],[-25,-20,.18],[-23,-18.4,.155],[-21,-14.5,.166]);
   river(109,[-19,-21.8,.18],[-17.3,-18,.19],[-14,-17,.18],[-10,-14,.18]);
   river(139,[32,17,.148],[36,21,.253],[41,22,.32],[44,28,.29],[55,32,.42],[66,30,.54],[76,34,.66],[92,35,.6],[102,36,.71]);
   river(117,[86,8,.13],[87,12,.21],[91,17,.19],[97,19,.29]);
   river(171,[-6,13,.15],[2,17,.31],[13,26,.29],[23,35,.48],[35,43,.47]);
   river(88,[29,-47,.13],[32,-49,.21],[36,-53,.61],[37,-55,.86],[40,-57,.124]);
   river(96,[-10,-55,.07],[-14,-52,.26],[-16,-51,.18],[-18,-49,.044]);
   river(129,[-54,-64,.07],[-51,-66,.6],[-50,-66,.25]);
   river(85,[53,6.1,.032],[55,5,.61],[56,4,.57],[57,5,.19]);
   river(97,[-13,3,.152],[-16,2,.33],[-17,2,.49],[-19,1,.07]);
   way('塬梁',.114,[[34,41],[36.46,39.6],[39,36],[40,34],[38,32.48],[40,31.35],[42,28.5],[43.62,27.11],[46.65,26.13],[47.3,24.61],[46.4,23.6],[48.11,22.88],[50.48,19],[51.87,16],[50.1,13],[52.15,9],[52,7.91]]);
   way('西出',.094,[[39,36],[28,31],[22.6,30.56],[21,32],[11,30],[5,31],[-1,26],[-6,26],[-10,22],[-15,22],[-29,29.55],[-41,31],[-55,29]]);
   way('旧塞',.078,[[-48,-19],[-51,-24],[-54,-26],[-55,-29],[-54.6,-33],[-55,-35],[-55,-38],[-54.68,-40.84],[-56,-42],[-59,-42.34],[-61,-41]]);
   way('阴南',.115,[[58,-13],[55,-15],[48,-15],[44,-16],[37,-15],[28,-18],[19,-19],[14,-17],[5,-20],[-4,-18],[-16,-18],[-20.44,-18.15],[-32,-19],[-39,-18],[-48,-19]]);
   way('牧径',.064,[[-13,-48],[-16.7,-50],[-17,-54],[-19,-59],[-28,-64],[-39,-63],[-48,-66]]);
   way('稒阳',.088,[[58,-13],[59,-19],[61,-22],[60,-25],[62,-30],[61,-34],[61,-38],[60.51,-41],[58,-44.26],[55,-43],[45,-49],[38,-52]]);
   way('沙泽',.058,[[52,7.91],[44,5],[38,1],[33,1],[22,3],[13.4,3.78],[10,5.85],[3,4],[-7,2],[-15,4]]);
   way('塞道',.139,[[-21,-15.81],[-21.28,-16.8],[-20.44,-18.15],[-21.8,-20.7],[-21.51,-22.67],[-19.92,-25.5],[-20.4,-27.33],[-21,-29],[-21.42,-31],[-20.51,-33],[-21,-36],[-20.49,-38.9],[-21.49,-40.58],[-20,-42.6],[-18,-44],[-17,-45.6],[-16,-44],[-13,-48]]);
 },
 relief(x,z,d,i){
   let v=fb(x*.44,z*.44),a=n(x*.15,z*.13),p=n(x*.08,z*.11);
   const line=-31+3*sin(.081*x)+.12*x*.28+1.1*n(x*.19,8);
   const gap=notch(x,z);
   let peaks=ease(8,.26,abs(z-line))*(5.37+2.2*a+1.41*v+1.6*p);
   peaks+=ease(6,.6,abs(z-line+6))*max(0,3+1.9*p+1.26*v);
   const upland=ease(-31,-43,z)*(.84+1.17*a+.76*p+.29*v);
   let sand=northSand(x,z),g=gobi(x,z);
   const wind=x*.169+z*.525+1.8*p+.17*v+1.38*n(.12*x,.04*z);
   const crest=.5+.5*sin(2*wind+.64*sin(2*wind+.42));
   const dune=sand*(.33+(1.21+.86*p)*pow(crest,1.53)+.17*a+.175*n(.81*x,.62*z));
   const shelf=northLoess(x,z)*ease(.08,2.7,d);
   let rolling=ease(-6,4,z)*ease(32,23,z)*(.49+.33*a+.28*v)+g*(.5+1.2*abs(p));
   if(z< -58)rolling+=ease(-60,-79,z)*max(0,.4+1.86*n(x*.061,z*.092)+.54*a);
   const relief=max(.119,dune+shelf+rolling+.18+.078*v+.054*a+max(.074,upland)+max(0,peaks)*gap*(1-.51*ease(5.4,1.31,hypot(x+55,z+30)))+.26*ease(8,1,abs(z-line))+.28*ease(1,8,d)*a);
   {
     const grass=mix(.24,1.18+.092*v,ease(.03,1.8,d));
     return mix(mix(relief,mix(.21,relief,ease(.01,2.54,d)),max(ease(-39,-44,z),ease(-8,-4,z))),grass,ease(6.41,3.12,hypot(x+14,z+49))*ease(-42,-46,z))
   }
 },
 dry(x,z,d){return max(1.18*northSand(x,z)*ease(.35,1.51,d),.132+.32*ease(.4,5,d)+.19*n(x*.18,z*.15)+.51*northSand(x,z)+.3*gobi(x,z)-.26*ease(-38,-51,z))},
 plots:[[40,34,2.7,1.6,-.19],[49,26,1.71,.98,.21],[-10,22,1.5,1,.26],[-52,29,1.6,2,.36],[60,-13,2.45,2,.27],[53,-15,3,2,.17],[36,-15,3,1.62,.21],[-46,-18,2,1.42,.09],[-24,-18.69,3.85,2,.19],[-20,-19.76,4.31,2.78,-.25],[-14,-18,3,2.11,.32],[-26,-20,4,1,.13],[-22,-24,2.6,1,.15]],
 scatter:470000,
 forest(x,z,y,k){return (.004+.38*ease(2.38,.21,water[k])+.18*ease(.4,3,y)*ease(-45,-33,z)+.12*ease(16,29,z))*ease(6.2,2.5,y)*(1-northSand(x,z))},
 gravel(x,z,k){return .062+gobi(x,z)*.93},
 tuft(k,x,z){return n(x*.62,z*.42)>-.19&&rand()<.39*(1-northSand(x,z))*(1-gobi(x,z))?range(.37,1.05):0},
 shader:`float wind=.52*sin(P.x*5.7+P.z*15.+3.*a.g+1.58*sin(P.x*1.61+P.z*.63))+.48*(b.r-.5);
  float sands=smoothstep(.61,.96,dry);
  float slabs=smoothstep(.43,.73,b.g+.25*(a.r-.48));
  grass=mix(grass,vec3(.804,.668,.425)+.054*wind*(1.-smoothstep(6.,21.,distance(eye,P))),smoothstep(.54,.99,dry));
  float gravel=(1.-smoothstep(-75.,-47.,P.z))*(1.-smoothstep(-7.,33.,P.x));
  grass=mix(grass,vec3(.452,.388,.344)+.22*(a.r-.38)+.185*(b.g-.5),gravel*(.67+.24*slabs));
  if(season<2.5)grass=mix(grass,vec3(.57,.561,.282)+.17*(a.r-.4),.39*(1.-smoothstep(-55.,-38.,P.z))*(1.-gravel)*(1.-dry));
  grass=mix(grass,vec3(.847,.701,.467)+.113*(a.r-.54)+.03*wind,sands*(1.-gravel));`,
 life(){
   buildCrossings(roads.filter(r=>r.name!=='塬梁'));
   buildCrossings(roads.filter(r=>r.name==='塬梁'));
   frontier();trade();
   for(const p of [[-14,-48.7],[-48,-65],[38,-54],[52.6,4.3],[-15,3],[74,7],[12,-8],[-46,-16]])encamp(...p);
   for(const p of [[-16,-54,24],[79,-23,30],[37,-51,24],[52,9,31],[-12,4,36],[56,-14,15]])herd(...p);
   drawing37='故垣';
   for(const p of [[59,-13,1.6],[-51,-21,1.04],[84,10,1.22],[-54,29,.9],[78,33,.78]])ruin(...p);
   for(const p of [[-55.82,-33.46],[61,-29.5],[58,-25],[-53.8,-26.42]])beacon(...p,.84);
   drawing37='';
   for(const p of [[57.24,-14.29,4],[40,33,8],[46.81,26.65,5],[-45,-18,4],[-52,28,5],[-10,22,4],[76,32,4],[35,-16,4]])hamlet(...p);
   convoy('塬梁',4,5);convoy('塬梁',139,6);convoy('沙泽',35,7);convoy('阴南',32,6);convoy('稒阳',39,6);
   for(let j=0;j<360;j++){
     let x=range(-82,81),z=range(-83,-68);
     if(gobi(x,z)>.43){let r=range(.087,.36);stoneAt(x,z,r,r*range(.31,.84),r*range(.53,1),range(-.22,1.31),pick([0x776252,0x584f46,0x857665]))}
   }
   beacon(-19.38,-28.45,1.02);beacon(-22.52,-31.22,.88);ruin(-19.45,-26.8,.6);
   for(let i=0;i<13;i++)stoneAt(-22.44+sin(i*.48)*.31+range(-.17,.18),-27.34-i*.35,.32,.31+rand()*.79,.336,.18,0x8a6850);
   for(let j=0;j<4;j++)figure(-22.9+j*.462,-18.79+.47*sin(j*2),j%2?hemp:ochre,2,undefined,true);
   port(-21,-16.3,PI*.5,1.22);boat(-20.24,-14.97,.44,1.03);boat(-22.4,-14.39,.06,.82);
   hamlet(-22.48,-17.48,5);hamlet(-17.8,-19.36,6);
   convoy('塞道',5,8);convoy('塞道',80,9);
   for(let j=0;j<5;j++){
     base(-20.55+j*.135,ground(-20.55+j*.135,-16.34),-16.34);
     box(0,-.04,0,.124,.162,.147,j%2?wood:ochre,6);
     if(j%2===0)figure(-20.44+j*.21,-16.69,hemp,2,undefined,true)
   }
   for(let j=0;j<24;j++)treeAt(-23+range(-2.6,.68),-16.7+range(-.9,.1),range(.23,.58));
 }
};
