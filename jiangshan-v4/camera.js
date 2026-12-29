'use strict';
const $=id=>document.getElementById(id),map=$('map'),paper=$('type'),ctx=paper.getContext('2d'),guide=$('guide'),info=$('info');
const {min,max,PI,sin,cos,exp,log,round,ceil,floor,sqrt,abs,pow,hypot}=Math;
const clamp=(v,a,b)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,x){let k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)}
let width=innerWidth,height=innerHeight,dpr=1,cam={x:0,z:0,span:0,yaw:0,tilt:0};
let dirty=true,ready=false,names=true,picked=null,boxes=[],was=new Set(),motion=0,zoomGoal=0,anchor=null;
const focus=()=>min(1.05,cam.span*.043);
const unit=()=>height/cam.span;
const lift=()=>1.25+min(9,cam.span*.013);
function home(){
 Object.assign(cam,{x:57,z:218,span:max(2690,3380*height/width),yaw:0,tilt:.957});
 zoomGoal=cam.span;anchor=null;was.clear();closeInfo();invalidate();
}
function invalidate(){dirty=true}
function project(x,z,y=0){
 let {yaw:a,tilt:b}=cam,dx=x-cam.x,dz=z-cam.z,s=unit();
 return [width*.5+(cos(a)*dx-sin(a)*dz)*s,height*.5+((sin(a)*dx+cos(a)*dz)*sin(b)-(y-focus())*cos(b))*s]
}
// Exact inverse on a fixed horizontal plane. No terrain height is involved in panning.
function offset(px,py,y=0){
 let {yaw:a,tilt:b}=cam;
 let r=(px-width*.5)/unit(),u=((py-height*.5)/unit()+(y-focus())*cos(b))/sin(b);
 return [cos(a)*r+sin(a)*u,cos(a)*u-sin(a)*r];
}
function plane(px,py,y=0){let [x,z]=offset(px,py,y);return [cam.x+x,cam.z+z]}
function grab(p,px,py,y=0){
 let [x,z]=offset(px,py,y);cam.x=p[0]-x;cam.z=p[1]-z;bound();invalidate();
}
function bound(){cam.x=clamp(cam.x,-2350,2580);cam.z=clamp(cam.z,-1710,2150)}
function pan(dx,dy){let [a,b]=offset(width/2+dx,height/2+dy,focus());cam.x-=a;cam.z-=b;bound();invalidate()}
function changeZoom(next,x,y){
 let p=plane(x,y);
 cam.span=clamp(next,4.5,max(3190,3500*height/width));
 grab(p,x,y)
}
function goTo(s,span){
 zoomGoal=cam.span=span??(s.size?max(10,s.size*6.6):s.type==='域'||s.type==='水'?170:25);
 cam.x=s.x;cam.z=s.z;cam.yaw=0;cam.tilt=span?1.02:.84;
 if(ready)cam.z-=(elevation(s.x,s.z)-focus())/Math.tan(cam.tilt);
 was.clear();closeInfo();invalidate()
}
const notes={
 '洛阳':'曹魏都城，城南有洛水，北越邙山到孟津。','成都':'蜀汉都城。西北来水分入平原灌区，北路通雒、绵竹。','建业':'孙吴都城。西侧石头临江，秦淮从南侧入江。',
 '襄阳':'汉水南岸，南下当阳和江陵的门户。','樊城':'汉水北岸，陆路沿淯水北上至新野、宛。','合肥':'旧城近水，东南经施水到巢湖。','合肥新城':'满宠议移守西侧险地。与旧城隔开，远离可泊舟处。','街亭':'取陇城一带南山与宽谷。营位、汲道及交战地点均待考。','剑阁':'金牛道在大剑山一带收窄。此年没有钟会攻关军阵。','五丈原':'渭南台地，向南可追入斜谷，原下有耕地。','赤壁':'南岸临江，与北岸乌林对读。战址有多说。','武昌':'孙吴武昌取古鄂地，位于夏口下游。','江州':'两江汇合，峡江行船在此衔接蜀中道路。','石门':'褒谷逼岸的栈路。木栈构造为推定。','黄河':'下游取东汉大河流经濮阳、千乘方向入海的格局。','龙编':'交阯郡治取红河平原北部约域。','定军山':'沔水以南的山前地带，不布置后建祠庙。',
 '敦煌':'沙地与山麓之间的绿洲。向东沿河西廊道经酒泉、张掖至武威。','襄平':'辽水以东的平原聚落，西行经辽西回到幽州。','下邳':'沿泗水上溯至彭城，南下可接淮水。','三峡':'江流穿山，两岸可走的平地收窄，东出夷陵后渐宽。','江陵':'城南临江，北路通当阳。向东进入江汉水网。','滇池':'湖盆四周山地起伏，滇池县在东南岸，西行需绕过湖面。','南郑':'沔水北侧的汉中盆地。向北进入褒谷，向西可往阳平关。','番禺':'岭南水系在此通海，向西循江可抵广信。','濡须口':'沿濡须水上溯至巢湖。入淮还须另寻陆路，不在此直通淮水。','日南':'仅标南行方向与约域，郡治及边界未定。'
};
function closeInfo(){picked=null;info.hidden=true;invalidate()}
function describe(s){
 picked=s;info.hidden=false;
 info.querySelector('h2').textContent=s.name+(s.type==='候选'?' · 候选':'');
 info.querySelector('p').textContent=(s.alias?s.alias+'。':'')+(notes[s.name]||({城:'城郭代表聚落中心，城界与门址为推定。',津:'沿线节点仅作方位参照，具体位置与构造待核。',候选:'取一处候选范围。尚不能确定遗址位置。',山:'沿山脊与河谷辨认通路。',水:'水系示意，宽度有放大，古岸位置待考。',域:'文字提示地理范围，不划政区边界。',隘:'沿通道观察周边地势。'})[s.type]);
 info.querySelector('small').textContent='234 年秋 · 《中国历史地图集》三国图组'+(s.vol?' · 参读《三国志》卷'+s.vol:'');
 invalidate()
}
function toggle(){names=!names;$('names').setAttribute('aria-pressed',String(names));if(!names)closeInfo();invalidate()}
function search(){
 let q=$('query').value.trim(),result=$('matches');result.replaceChildren();
 let list=q?sites.filter(p=>p.name.includes(q)||p.alias.includes(q)).sort((a,b)=>(b.name===q)-(a.name===q)):['襄阳','合肥新城','石门','剑阁','敦煌','襄平','江陵','建业','成都','龙编','五丈原','街亭'].map(t=>byName.get(t));
 for(let s of list.slice(0,42)){
  const b=document.createElement('button');b.textContent=s.name;b.onclick=()=>{guide.close();goTo(s);if(!names)toggle();describe(s)};result.appendChild(b)
 }
 if(!list.length)result.textContent='尚无该名称'
}
function help(){$('query').value='';search();guide.showModal();$('query').focus()}
$('query').oninput=search;$('query').onkeydown=e=>{if(e.key==='Enter')$('matches').firstElementChild?.click()};
$('help').onclick=help;$('home').onclick=home;$('north').onclick=()=>{cam.yaw=0;invalidate()};$('names').onclick=toggle;
guide.querySelector('button').onclick=()=>guide.close();info.querySelector('button').onclick=closeInfo;
let pointers=new Map(),drag=null,held=new Set();
function atLabel(x,y){return boxes.find(r=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3])?.[4]}
map.oncontextmenu=e=>e.preventDefault();
map.onpointerdown=e=>{
 e.preventDefault();map.setPointerCapture(e.pointerId);zoomGoal=cam.span;anchor=null;
 let x=e.clientX,y=e.clientY;pointers.set(e.pointerId,[x,y]);
 drag={x,y,p:plane(x,y),yaw:cam.yaw,tilt:cam.tilt,right:e.button===2||e.shiftKey,moved:pointers.size>1}
};
map.onpointermove=e=>{
 let x=e.clientX,y=e.clientY,prev=pointers.get(e.pointerId);
 if(!prev||!drag){map.style.cursor=names&&atLabel(x,y)?'pointer':'grab';return}
 const dx=x-drag.x,dy=y-drag.y;drag.moved||=hypot(dx,dy)>3;
 if(pointers.size===2){
   const [u,v]=[...pointers].find(([k])=>k!==e.pointerId)[1];
   let p=plane((prev[0]+u)/2,(prev[1]+v)/2);
   cam.yaw+=Math.atan2(y-v,x-u)-Math.atan2(prev[1]-v,prev[0]-u);
   cam.span=zoomGoal=clamp(cam.span*hypot(prev[0]-u,prev[1]-v)/max(2,hypot(x-u,y-v)),4.5,3400);
   grab(p,(x+u)/2,(y+v)/2);
 }else if(drag.right){cam.yaw=drag.yaw+dx*.005;cam.tilt=clamp(drag.tilt+dy*.004,.46,1.553);invalidate()}
 else grab(drag.p,x,y);
 pointers.set(e.pointerId,[x,y]);motion=performance.now();
};
map.onpointerup=map.onpointercancel=e=>{
 pointers.delete(e.pointerId);
 if(drag&&!drag.moved&&!drag.right&&e.type==='pointerup'){
   let s=names&&atLabel(e.clientX,e.clientY);if(s)describe(s);else closeInfo();
 }
 drag=null;
 if(pointers.size===1){let [[x,y]]=pointers.values();drag={x,y,p:plane(x,y),yaw:cam.yaw,tilt:cam.tilt,moved:true}}
};
map.onwheel=e=>{
 e.preventDefault();if(drag)return;
 anchor=[e.clientX,e.clientY];zoomGoal=clamp(zoomGoal*exp(clamp(e.deltaY*(e.deltaMode?.042:.0019),-.57,.57)),4.5,max(3190,3500*height/width));invalidate()
};
map.ondblclick=e=>{anchor=[e.clientX,e.clientY];zoomGoal=max(4.5,cam.span*.42);invalidate()};
onkeydown=e=>{
 if(guide.open)return;
 if(e.code==='Slash'){e.preventDefault();help();return}
 if(!e.repeat){
 if(e.code==='Home'||e.code==='Digit0')home();
 if(e.code==='KeyN')toggle();if(e.code==='Escape')closeInfo()
 }
 held.add(e.code)
};
onkeyup=e=>held.delete(e.code);onblur=()=>{held.clear();pointers.clear();drag=null};
const font='"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif';
const glyphs=new Map();
function sprite(text,size,color,capital){
 const key=text+size+color;
 if(glyphs.has(key))return glyphs.get(key);
 let w=size*text.length+16,h=size+16,cv=document.createElement('canvas');cv.width=w*dpr;cv.height=h*dpr;
 let g=cv.getContext('2d');g.scale(dpr,dpr);g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px '+font;
 g.lineJoin='round';g.shadowBlur=capital?7:3;g.shadowColor='#081419';g.shadowOffsetY=1;g.strokeStyle='#172425ed';g.lineWidth=capital?4:2.7;
 g.strokeText(text,w/2,h/2+1);g.shadowBlur=0;g.shadowColor='transparent';g.fillStyle=color;g.fillText(text,w/2,h/2+1);
 if(glyphs.size>600)glyphs.delete(glyphs.keys().next().value);
 let v=[cv,w,h];glyphs.set(key,v);return v
}
function labels(){
 const {span,yaw:a}=cam;
 ctx.clearRect(0,0,width,height);boxes=[];
 $('needle').setAttribute('transform','rotate('+(a*180/PI)+' 35 35)');
 const km=75/unit(),d=10**floor(Math.log10(km)),l=d*(km/d<1.6?1:km/d<3.5?2:km/d<7?5:10);
 $('scale').textContent=l<1?round(l*1000)+' 米':round(l)+' 公里';$('scale').style.width=l*unit()+'px';
 if(!names)return;
 const keep=new Set(),options=[];
 const near=span<80,large=span>1100;
 for(let s of sites){
  const hot=s===picked,cap=s.level===0,form=s.type==='水'||s.type==='山',region=s.type==='域';
  let limit=[Infinity,5000,793,205][s.level];
  if(region&&s.level===1)limit=1770;
  if(region&&span<54&&!hot)continue;
  if(!hot&&span>limit*(was.has(s)?.999:.94))continue;
  if(abs(s.x-cam.x)+abs(s.z-cam.z)>span*(width/height+3))continue;
  let [x,y]=project(s.x,s.z,elevation(s.x,s.z));if(x<-60||x>width+60||y<-40||y>height+40)continue;
  let priority=(hot?900:0)+(["秦岭","长江","黄河","汉水","襄阳","樊城","合肥新城","合肥"].includes(s.name)?26:0)+(cap?120:s.size?91:form?85:region?59:84)-s.level*16+(was.has(s)?5:0);
  options.push({s,x,y,hot,cap,form,region,priority})
 }
 options.sort((a,b)=>b.priority-a.priority);
 const avoid=[[0,0,166,83],[width-266,0,width,83],[0,height-100,98,height],[width-149,height-69,width,height]];
 if(!info.hidden)avoid.push([12,height-335,min(width*.81,393),height-90]);
 for(let {s,x,y,hot,cap,form,region} of options){
  let size=cap?(near?21:width>1100?27:22):hot?20:form&&large?17:s.level===1?17:near?16:15;
  if(width<800)size-=2;
  let t=s.name+(s.type==='候选'?'·约':region&&s.alias.includes('约域')?'·约':'');
  if(form&&large&&t.length<=3)t=t.split('').join(' ');
  let color=cap?'#ffe4a1':s.type==='水'?'#b8f5ff':form?'#eee6bb':region?'#e5d3ad':s.type==='候选'?'#ffdaa1':'#fff6d9';
  let w=t.length*size+6,h=size+6,gap=clamp(s.size*unit()*.79+6,7,height*.24);
  let angle=form?((a+s.angle*PI/180+PI*10.5)%PI-PI*.5):0;
  if(abs(angle)>.9)angle=Math.sign(angle)*.9;
  let rw=abs(cos(angle))*w+abs(sin(angle))*h,rh=abs(sin(angle))*w+abs(cos(angle))*h;
  let side=s.name==='襄阳'||s.name==='合肥'||s.name==='赤壁'?1:-1;
  if(cos(a)<0)side*=-1;
  let offsets=form||region?[[0,0],[-17,8],[16,-9]]:[[0,side*(h*.5+gap)],[w*.5+gap,0],[-w*.5-gap,0],[0,-side*(h*.5+gap)]];
  for(let [u,v] of offsets){
    let px=round(x+u),py=round(y+v),L=px-rw/2,R=px+rw/2,T=py-rh/2,B=py+rh/2;
    if(L<1||R>width-1||T<2||B>height-2||avoid.some(([l,t,r,b])=>L<r&&R>l&&T<b&&B>t))continue;
    if(boxes.some(([l,t,r,b])=>L<r+5&&R>l-5&&T<b+3&&B>t-3))continue;
    keep.add(s);boxes.push([L,T,R,B,s]);
    if(s.type==='候选'&&span>16){
     ctx.beginPath();ctx.ellipse(x,y,min(94,unit()*8),min(67,unit()*5),0,0,PI*2);
     ctx.strokeStyle='#ffe4aa99';ctx.setLineDash([4,5]);ctx.stroke();ctx.setLineDash([])
    }
    if(cap&&!near){ctx.save();ctx.translate(x,y);ctx.rotate(PI/4);ctx.fillStyle='#952f20';ctx.strokeStyle='#ffe5a2';ctx.lineWidth=1.5;ctx.fillRect(-5,-5,10,10);ctx.strokeRect(-5,-5,10,10);ctx.restore()}
    const [cv,cw,ch]=sprite(t,size,color,cap);ctx.save();ctx.translate(px,py);ctx.rotate(angle);ctx.drawImage(cv,-cw/2,-ch/2,cw,ch);ctx.restore();break
  }
 }
 was=keep
}
