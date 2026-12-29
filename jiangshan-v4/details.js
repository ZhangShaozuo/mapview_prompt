'use strict';
const solid=program(shared+`
layout(location=0)in vec3 xyz;
layout(location=1)in vec2 origin;
layout(location=2)in vec3 props;
out vec3 albedo;
out vec3 place;
flat out float mode;
void main(){
 float base=baseH(origin);
 float c=props.x;
 albedo=mod(floor(c/vec3(65536.,256.,1.)),256.)/255.*props.y;
 mode=props.z;place=xyz;
 gl_Position=project(xyz.xz,base+xyz.y);
}`,shared+`
in vec3 albedo;
in vec3 place;
flat in float mode;
out vec4 pixel;
void main(){
 vec3 c=albedo;
 if(simple<.5&&camera.z<45.){
   vec3 textureFine=texture(pattern,place.xz*.475+place.y*.15).rgb;
   if(mode==4.){
     float seam=texture(pattern,vec2(.028*(place.x+place.z),place.y*.195+.012*place.x)).r;
     c*=.61+.35*seam+.32*textureFine.r-.143*(1.-smoothstep(.02,.095,abs(seam-.5)));
   }else if(mode==1.){
     float tile=sin((place.x+place.z)*372.)*(1.-smoothstep(8.,23.,camera.z));
     c*=.94+.12*tile+.18*textureFine.r;
   }else if(mode==2.){
     float y=place.y*42.,x=(place.x+place.z)*21.+.5*mod(floor(y),2.);
     c*=.79+.16*smoothstep(.0,.15,min(fract(y),fract(x)))+.14*textureFine.g;
   }else c*=.927+.16*textureFine.r;
 }
 pixel=vec4(c,1.);
}`);
function crowns(){
 let cv=document.createElement('canvas');cv.width=512;cv.height=128;let g=cv.getContext('2d');
 seed=829;
 for(let t=0;t<4;t++){
  g.save();g.translate(t*128,0);
  if(t===3){
   let gr=g.createRadialGradient(64,64,0,64,64,62);gr.addColorStop(0,'#111812e3');gr.addColorStop(.6,'#161f19a6');gr.addColorStop(1,'#11181200');g.fillStyle=gr;g.fillRect(0,0,128,128);g.restore();continue
  }
  g.fillStyle='#413629';g.fillRect(61,53,6,71);
  let clusters=[];
  for(let j=0;j<127;j++){
   let a=rand()*6.283,r=sqrt(rand()),x=cos(a)*r*47,y=sin(a)*r*45;
   if(t===2){y=(j%7)*13-48+rand()*6;x=(rand()-.5)*(23+(j%7)*11);y+=abs(x)*.21}
   if(t===1){x*=.76;y*=1.08}
   clusters.push([x,y,135-.83*x-1.04*y+(rand()-.5)*91])
  }
  clusters.sort((a,b)=>a[2]-b[2]);
  for(let [x,y,u] of clusters)for(let j=0;j<45;j++){
    let r=sqrt(rand())*10,a=rand()*6.28,b=sin(a)*r,v=round(u+rand()*85-46-b*2.1);
    g.fillStyle='rgb('+v+','+v+','+v+')';g.beginPath();
    g.ellipse(64+x+cos(a)*r,57+y+b,1.2+rand()*2.5,.8+rand()*1.9,rand()*PI,0,PI*2);g.fill()
  }
  g.restore()
 }
 return cv;
}
const treeProgram=program(shared+`
layout(location=0)in vec2 corner;
uniform vec3 lod;
out vec2 coord;
out vec3 tint;
flat out float shadow;
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 int id=gl_InstanceID/2;shadow=1.-float(gl_InstanceID%2);
 float d=lod.x;
 vec2 v=vec2(mod(float(id),lod.y),float(id/int(lod.y)))+floor(camera.xy/d-vec2(lod.y,lod.z)*.5);
 float k=hash(v),s=hash(v.yx+231.11),r=hash(v+10.);
 vec2 p=(v+vec2(k,s))*d;
 vec4 m=textureLod(channels,local(p),0.);
 vec2 uv=address(p);
 float h=relief(p,m);
 vec3 spot=textureLod(pattern,p*.00175,0.).rgb;
 vec3 region=textureLod(chart,uv,0.).rgb;
 float south=smoothstep(-450.,1030.,p.y);
 float arid=smoothstep(180.,960.,-p.x)*smoothstep(195.,795.,-p.y);
 float grove=.59*spot.r+.27*textureLod(pattern,p*.0139,0.).g+.14*textureLod(pattern,p*.067,0.).r;
 float alpine=smoothstep(.2,1.8,h/camera.w);
 float o=oasis(p);arid*=1.-o;
 float keep=smoothstep(.43,.684,grove+.086*alpine+.034*south)*(.55+.27*alpine+.085*south)*(1.-.998*arid);
 if(rockBand(p)>.095||r>keep||m.r>.22||m.b>.17||m.a>.1||textureLod(elev,uv,0.).r<.012||h/camera.w>2.83){
   gl_Position=vec4(2.,2.,2.,1.);return;
 }
 float kind=k<.19+alpine*.38?2.:s>.68?1.:0.;
 float size=(.138+.144*k+.068*s)*clamp(d/.173,1.,4.5);
 vec3 warm=mix(vec3(.526,.151,.062),vec3(.81,.514,.107),smoothstep(.15,.84,spot.g*.61+k*.39));
 vec3 green=mix(vec3(.135,.25,.116),vec3(.397,.476,.135),spot.r*.68+k*.32);
 tint=mix(warm,green,smoothstep(.31,.68,spot.b*.44+s*.29+.58*south));
 if(kind>1.5)tint=mix(vec3(.083,.199,.159),vec3(.354,.482,.166),s);
 tint*=vec3(.835,.831,.846)+region*.25;
 vec2 side=vec2(axis.x,-axis.y);
 vec2 q=corner-vec2(.5,0.);
 vec2 px=p+side*q.x*size-axis.yx*q.y*size*.54*axis.z;
 float py=h+size*(q.y*.86-.144);
 if(shadow>.5){
   kind=3.;px=p+(corner-.5+vec2(.31,.2))*size*1.46;
   py=relief(px,textureLod(channels,local(px),0.))+.014;
 }
 coord=vec2((kind+corner.x)*.25,1.-corner.y);gl_Position=project(px,py);
}`,shared+`
in vec2 coord;in vec3 tint;flat in float shadow;
out vec4 pixel;
void main(){
 vec4 leaf=texture(canopy,coord,-.68);
 if(shadow>.5){if(leaf.a<.035)discard;pixel=vec4(leaf.rgb,leaf.a*.52);}
 else{
   if(leaf.a<.39)discard;
   vec3 c=tint*(.21+1.31*leaf.r);
   if(coord.y>.866)c=vec3(.196,.129,.076);
   pixel=vec4(c,1.);
 }
}`);
const billboard=buffer([0,0,1,0,0,1,0,1,1,0,1,1],[2]);
const memory=new Map(),clusters=[];
function prepareDetails(){
 texture(4,crowns());
 let collect=new Map();
 function add(x,z,item){
   let id=floor(x/28)+floor(z/28)*1024;
   if(!collect.has(id))collect.set(id,{x:floor(x/28)*28+14,z:floor(z/28)*28+14,make:[]});
   collect.get(id).make.push(item)
 }
 for(let road of lines){
  let {points,kind,w}=road;
  for(let k=3;k<points.length-2;k+=kind?12:6){
   let [x,z]=points[k],[a,b]=points[k+1],l=hypot(x-a,z-b);
   if(l<.79||!altitude(x,z))continue;
   if(kind){
    if(w>.72)add(x,z,()=>vessel(x,z,Math.atan2(x-a,b-z),min(1,w*.78)))
   }else{
    let v=x+(z-b)/l*.65,u=z-(x-a)/l*.65;
    if(!towns.some(s=>hypot(s.x-v,s.z-u)<s.size*1.87))add(v,u,()=>village(v,u,Math.atan2(b-z,a-x)))
   }
  }
 }
 for(let [name,x,z,a,len] of [
 ['襄阳',112.14,32.014,PI,.56],['樊城',112.15,32.032,0,.54],['江陵',112.19,30.327,.2,.8],['成都',104.058,30.639,.1,.42],['建业',118.727,32.081,2.71,1.1],['夏口',114.29,30.55,2.1,.8],['番禺',113.26,23.102,0,.68],['江州',106.56,29.546,.1,.67],['广陵',119.48,32.299,0,1.02],['南郑',106.988,33.046,0,.63],['吴',120.644,31.315,-PI/2,.59],['洛阳',112.64,34.697,.1,.57]
 ]){
   let [u,v]=geo(x,z);add(u,v,()=>pier(u,v,a,len))
 }
 for(let [u,v] of [[112.135,32.024],[112.157,32.023],[112.172,32.022],[112.149,32.025],[112.18,30.31],[112.191,30.309],[104.056,30.634],[118.73,32.099],[113.258,23.093]]){
  let [x,z]=geo(u,v);add(x,z,()=>vessel(x,z,1.33,.91))
 }
 waterways(add);monuments(add);
 clusters.push(...collect.values())
}
function cached(key,make){
 let hit=memory.get(key);
 if(!hit){
   meshData=[];make();hit=buffer(meshData,[3,2,3]);meshData=[];
   memory.set(key,hit)
 }
 hit.last=frame;draw(hit);
}
function detailPass(){
 const span=cam.span;
 if(span>500){if(memory.size){for(let m of memory.values())dispose(m);memory.clear()}return;}
 use(solid);
 for(let s of towns){
  let [x,y]=project(s.x,s.z,elevation(s.x,s.z)),pad=(s.size+1.15)*unit()*1.5;
  if(abs(x-width/2)>width*margin*.5+pad||abs(y-height/2)>height*margin*.5+pad)continue;
  let level=span>104||quick&&span>23?0:span>32||quick?1:2;
  cached(s.name+level,()=>makeTown(s,level))
 }
 if(span<110&&!quick)for(let c of clusters){
  if(hypot(c.x-cam.x,c.z-cam.z)<23+margin*span*.52*hypot(width/height,1/sin(cam.tilt)))cached(c,()=>c.make.forEach(fn=>fn()))
 }
 for(let [key,m] of memory)if(frame-m.last>60||memory.size>100&&frame>m.last){dispose(m);memory.delete(key)}
 if(span>152||quick&&software)return;
 let d=span<17?.152:span<39?.32:span<84?.65:1.23;
 if(quick)d*=1.62;
 let radius=margin*span*hypot(width/height,1/sin(cam.tilt));while(d<(radius+3)/(software?184:373))d*=1.37;let n=ceil((radius+2)/d);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 use(treeProgram);gl.uniform3f(treeProgram.lod,d,n,n);
 draw(billboard,n*n*2);
 gl.disable(gl.BLEND);
}
