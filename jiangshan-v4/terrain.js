'use strict';
const gl=map.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
if(!gl){$('boot').textContent='浏览器没有开启 WebGL 2。请启用图形加速后再次打开。';throw Error('WebGL 2')}
const debug=gl.getExtension('WEBGL_debug_renderer_info'),device=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unknown';
const software=/swiftshader|llvmpipe|basic render|software raster/i.test(device);
const margin=software?1.4:1.22;
let quick=false,dem,frame=0,seed=51;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const texNames=['chart','elev','pattern','channels','canopy'];
function program(v,f){
 let pr=gl.createProgram();
 for(let [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   let sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+src);
   gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(pr,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
 gl.useProgram(pr);
 let r={pr};for(let t of ['camera','axis','view','area','clock','simple','pad','lod'])r[t]=gl.getUniformLocation(pr,t);
 texNames.forEach((t,i)=>gl.uniform1i(gl.getUniformLocation(pr,t),i));
 return r
}
function buffer(v,sizes,idx,usage=gl.STATIC_DRAW){
 let vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
 gl.bufferData(gl.ARRAY_BUFFER,v instanceof Float32Array?v:new Float32Array(v),usage);
 let stride=sizes.reduce((x,y)=>x+y,0),off=0;
 sizes.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,4*stride,off*4);off+=n});
 let ib;
 if(idx){ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),usage)}
 return {vao,b,ib,n:idx?idx.length:v.length/stride}
}
function draw(m,n=1){
 gl.bindVertexArray(m.vao);if(m.ib)gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0);else gl.drawArraysInstanced(gl.TRIANGLES,0,m.n,n)
}
function dispose(m){if(m){gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.b);if(m.ib)gl.deleteBuffer(m.ib)}}
function texture(unit,source,repeat=false,mips=true){
 let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
 for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(typeof source==='number')gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,source,source,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 else if(source.data)gl.texImage2D(gl.TEXTURE_2D,0,source.mono?gl.R8:gl.RGBA,source.w,source.h,0,source.mono?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,source.data);
 else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
 if(mips)gl.generateMipmap(gl.TEXTURE_2D);return t
}
const DW=3840,DH=3008;
function altitude(x,z){
 let a=clamp((x+2760)*DW/5880-.5,0,DW-1.001),b=clamp((z+2048)*DH/4608-.5,0,DH-1.001);
 let i=floor(a)+floor(b)*DW,t=a%1;
 let h=max(0,mix(mix(dem[i],dem[i+1],t),mix(dem[i+DW],dem[i+DW+1],t),b%1)-3)/2.87;
 return 1.78*Math.log1p(h*h*.00085)
}
const elevation=(x,z)=>altitude(x,z)*lift();
function textures4(photo,elev){
 texture(0,photo);
 let c=document.createElement('canvas');c.width=DW;c.height=DH;
 let g=c.getContext('2d');g.drawImage(elev,0,0);let data=g.getImageData(0,0,DW,DH).data;
 dem=new Uint8Array(DW*DH);for(let i=0;i<dem.length;i++)dem[i]=data[i*4];
 c.width=c.height=1;
 for(let t of towns){
  let a=round((t.x+2760)*DW/5880-.5),b=round((t.z+2048)*DH/4608-.5),v=dem[a+b*DW];
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   let k=a+i+(j+b)*DW;dem[k]=round(mix(dem[k],max(5,v),1-smooth(t.size*.68+1.26,t.size*.68+2.48,max(abs(i),abs(j)))));
  }
 }
 texture(1,{w:DW,h:DH,data:dem,mono:true});
 let n=new Uint8Array(256*256*4);
 for(let i=0;i<n.length;i++)n[i]=rand()*255;
 texture(2,{w:256,h:256,data:n},true);
}
let boxX=0,boxZ=0,boxSide=0,maskSpan=0;
function use(p){
 gl.useProgram(p.pr);
 gl.uniform4f(p.camera,cam.x,cam.z,cam.span,lift());
 gl.uniform4f(p.axis,cos(cam.yaw),sin(cam.yaw),sin(cam.tilt),cos(cam.tilt));
 gl.uniform4f(p.view,width/height,focus(),unit(),1/sin(cam.tilt));
 gl.uniform3f(p.area,boxX,boxZ,boxSide);
 gl.uniform1f(p.pad,margin);gl.uniform1f(p.clock,performance.now()*.001);gl.uniform1f(p.simple,quick?1:0);
}
const shared=`
uniform vec4 camera,axis,view;
uniform vec3 area;
uniform sampler2D chart,elev,pattern,channels,canopy;
uniform float clock,simple,pad;
vec2 address(vec2 x){return (x+vec2(2760.,2048.))/vec2(5880.,4608.);}
vec2 local(vec2 x){return (x-area.xy)/area.z+.5;}
float baseH(vec2 x){
 float k=max(0.,textureLod(elev,address(x),0.).r*255.-3.)/2.87;
 return 1.78*log(1.+k*k*.00085)*camera.w;
}
vec4 project(vec2 x,float y){
 vec2 v=x-camera.xy;
 float along=dot(v,axis.yx),u=dot(v,vec2(axis.x,-axis.y));
 float h=y-view.y;
 return vec4(u/view.x*2./camera.z/pad,(h*axis.w-along*axis.z)*2./camera.z/pad,-(h*axis.z+along*axis.w)/(camera.z*4.+12.),1.);
}
float oasis(vec2 p){
 vec2 g=vec2(1.,1.7);
 float l=min(length((p-vec2(-1412.2,-902.43))*g),length((p-vec2(-1056.16,-860.25))*g));
 l=min(l,min(length((p-vec2(-879.52,-770.34))*g),length((p-vec2(-678.96,-659.34))*g)));
 float n=textureLod(pattern,p*.0006,0.).r;
 return 1.-smoothstep(8.,25.,l+8.*n);
}
float rockBand(vec2 p){
 vec2 j=p-vec2(-407.56,-22.755);
 float a=j.y+.42*j.x+.22*sin(j.x*1.8);
 float slab=smoothstep(-1.22,.08,a)*(1.-smoothstep(.18,4.2,a))*(1.-smoothstep(6.,17.,abs(j.x)));
 float gap=smoothstep(.45,1.13,abs(j.x+.1*a));
 float gate=slab*gap*(1.63+.25*cos(j.x*.6)+.074*sin(j.x*6.));
 vec2 q=p-vec2(-277.84,-141.19);
 float cliff=(1.-smoothstep(1.8,4.5,abs(q.y)))*smoothstep(.25,.84,q.x+.155*q.y)*(1.-smoothstep(1.,4.,q.x));
 vec2 t=p-vec2(-356.96,-334.11);
 float mesa=1.-smoothstep(1.3,4.95,length(t*vec2(.78,1.)));
 vec2 dg=p-vec2(-307.28,-119.325);
 float ridge=.76*(1.-smoothstep(.55,4.6,length(dg*vec2(.38,1.))));
 vec2 wz=p-vec2(-218.04,-250.305);
 float table=.26*(1.-smoothstep(2.34,4.87,length(wz*vec2(.87,1.))));
 vec2 hc=p-vec2(656.4,4.66);
 float hill=.29*(1.-smoothstep(.93,4.1,length(hc*vec2(.72,1.))));
 vec2 cb=p-vec2(333.04,234.21);
 float bluff=.53*(1.-smoothstep(.65,3.6,length(cb*vec2(.6,1.))));
 vec2 xs=p-vec2(198.72,226.44-222.);
 float xiang=.37*(1.-smoothstep(.39,2.1,length(xs)));
 mesa+=(ridge+table+hill+bluff+xiang)/.62;
 return gate+cliff*1.57+mesa*.62;
}
float relief(vec2 p,vec4 m){
 float h=baseH(p);
 if(camera.z<310.){
  float mountain=smoothstep(.14,1.4,h/camera.w);
  float n=textureLod(pattern,p*.00138,0.).r+.47*textureLod(pattern,p*.00494,0.).r+.18*textureLod(pattern,p*.0137,0.).b;
  float mask=1.-smoothstep(.0,.46,max(m.r,max(m.b,m.a)));
  h+=(mountain*(n-.635)*.325*mask+rockBand(p))*(1.-smoothstep(119.,310.,camera.z));
  h-=min(.07,h*.52)*smoothstep(.19,.56,m.r);
 }
 return h;
}
`;
// Rasterize corridors in local coordinates. Retain the same FBO across short pans.
const maskRes=software?1152:2304;
const maskBuffer=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,maskBuffer);
const maskTex=texture(3,maskRes,false,false);
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,maskTex,0);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const lineProgram=program(shared+`
layout(location=0) in vec2 pos;
layout(location=1) in vec2 dir;
layout(location=2) in vec3 prop;
out vec3 line;
void main(){
 float radius=prop.x*.5;
 if(prop.y<.5)radius+=min(camera.z*.00082,3.5)*.86;
 else if(prop.y<2.5)radius+=camera.z*.00115*clamp(prop.x*.65,.34,1.58);
 vec2 p=pos+dir*radius;
 line=vec3(prop.z,prop.y,prop.x);
 gl_Position=vec4((p-area.xy)*2./area.z,0.,1.);
}`,shared+`
in vec3 line;
out vec4 outputColor;
void main(){
 float c=1.-abs(line.x);
 if(line.y>3.5)outputColor=vec4(0.,0.,0.,1.);
 else if(line.y<.5)outputColor=vec4(0.,0.,c,0.);
 else outputColor=vec4(c,(line.y>1.5&&line.y<2.5)?c:0.,0.,0.);
}`);
function ribbons(stride=1){
 const vertices=[],indices=[],parts=[];
 let bounds=null;
 function chunk(x,z,k){
   if(!bounds||indices.length-bounds.base>464){
    bounds={x,z,u:x,v:z,base:indices.length,n:0};parts.push(bounds);
   }
   bounds.x=min(bounds.x,x-k);bounds.z=min(bounds.z,z-k);
   bounds.u=max(bounds.u,x+k);bounds.v=max(bounds.v,z+k)
 }
 for(let {points,kind,w} of lines){
   const p=stride===1?points:points.filter((v,i)=>i%(kind?stride:3)===0||i===points.length-1);
   let start=vertices.length/7;
   for(let i=0;i<p.length;i++){
     let [x,z]=p[i],[u,v]=p[max(i-1,0)],[s,t]=p[min(p.length-1,i+1)],l=hypot(s-u,t-v)||1;
     let d=kind?1+.095*sin(x*.46+z*.3)+.075*cos(x*.71-z*.22):1;
     for(let j of [-1,1])vertices.push(x,z,(t-v)*j*1.85/l,(u-s)*j*1.85/l,w*d,kind,j);
     let k=start+i*2;if(i){chunk(x,z,18);indices.push(k-2,k-1,k,k,k-1,k+1);bounds.n+=6}
   }
 }
 for(let {x,z,rx,rz} of lakes){
   const edges=192,phase=x*.186+z*.221;
   chunk(x,z,67);bounds.n+=edges*3;let k=vertices.length/7;vertices.push(x,z,0,0,1,3,0);
   for(let i=0;i<=edges;i++){
    let a=i*2*PI/edges,r=min(1.149,.944+.113*sin(a*3+phase)+.103*cos(a*5-phase)+.057*sin(a*11+phase)+.036*cos(a*23-phase)+.023*sin(a*43+phase));
    vertices.push(x+rx*r*cos(a),z+rz*r*sin(a),0,0,1,3,.63);
    if(i)indices.push(k,k+i,k+i+1);
   }
 }
 for(let {x,z,size:r} of towns){
   chunk(x,z,6);bounds.n+=6;
   let k=vertices.length/7;
   for(let a of [-1,1])for(let b of [-1,1])vertices.push(x+a*r*1.18,z+b*r*.944,0,0,1,4,0);
   indices.push(k,k+1,k+2,k+1,k+2,k+3)
 }
 return {...buffer(vertices,[2,2,3],indices),parts}
}
const fullTracks=ribbons(),overviewTracks=ribbons(7);let maskFast=null;
function updateMask(){
 let radius=.5*margin*cam.span*hypot(width/height,1/sin(cam.tilt))+.4;
 if(maskFast===quick&&boxSide&&max(abs(cam.x-boxX),abs(cam.z-boxZ))+radius<boxSide*.5&&cam.span/maskSpan>.78&&cam.span/maskSpan<1.25&&boxSide<radius*4.0)return;
 boxX=cam.x;boxZ=cam.z;boxSide=radius*2.61;maskSpan=cam.span;
 maskFast=quick;
 gl.bindFramebuffer(gl.FRAMEBUFFER,maskBuffer);gl.viewport(0,0,maskRes,maskRes);
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
 gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);
 const tracks=quick&&cam.span>600?overviewTracks:fullTracks;
 use(lineProgram);gl.bindVertexArray(tracks.vao);let r=boxSide*.5;for(let b of tracks.parts)if(b.u>boxX-r&&b.x<boxX+r&&b.v>boxZ-r&&b.z<boxZ+r)gl.drawElements(gl.TRIANGLES,b.n,gl.UNSIGNED_INT,4*b.base);gl.disable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
}
function grid(cols,rows){
 let pts=[],idx=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   pts.push(i/cols-.5,j/rows-.5);
   if(i*j){let k=j*(cols+1)+i;idx.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)}
 }
 return buffer(pts,[2],idx)
}
const dense=grid(360,244),normalGrid=grid(188,128),sparse=grid(81,59);
const surfaceVertex=shared+`
layout(location=0) in vec2 pt;
out vec3 point;
void main(){
 vec2 s=pt*camera.z*pad*vec2(view.x*1.025,view.w*1.07);
 s.y+=pt.y*axis.w*view.w*min(11.,camera.z*1.7);
 vec2 p=camera.xy+s.x*vec2(axis.x,-axis.y)+s.y*axis.yx;
 float h=relief(p,textureLod(channels,local(p),0.));
 point=vec3(p.x,h,p.y);gl_Position=project(p,h);
}`;
const preview=program(surfaceVertex,shared+`
in vec3 point;
out vec4 pixel;
void main(){
 vec2 p=point.xz;
 vec4 m=texture(channels,local(p));
 vec3 c=texture(chart,address(p),-.3).rgb;
 vec3 N=normalize(cross(dFdx(point),dFdy(point)));
 float shadow=clamp(dot(N,vec3(-.57,.72,-.41)),0.,1.);
 float near=1.-smoothstep(119.,490.,camera.z);
 float stand=smoothstep(.33,.77,texture(pattern,p*.00175).r);
 float vegetation=step(.02,texture(elev,address(p)).r)*near*(1.-smoothstep(270.,900.,-p.x)*smoothstep(280.,920.,-p.y));
 c=mix(c,vec3(.278,.388,.193),vegetation*stand*.61);
 c=mix(c,vec3(.803,.665,.401),smoothstep(.18,.62,m.b)*.79);
 c*=1.+(shadow-.69)*near*.71;
 vec3 river=mix(vec3(.135,.397,.434),vec3(.692,.51,.242),step(.235,m.g));
 pixel=vec4(mix(c,river,smoothstep(.21,.54,m.r)),1.);
}`);
const groundPass=program(surfaceVertex,shared+`
in vec3 point;
out vec4 pixel;
void main(){
 vec2 p=point.xz;
 float span=camera.z;
 vec2 uv=address(p);
 vec3 c=texture(chart,uv,-.51).rgb;
 vec4 m=texture(channels,local(p));
 float coarse=smoothstep(100.,710.,span);
 float damp=1.-smoothstep(0.,7.,-p.y/111.);
 vec3 N=normalize(cross(dFdx(point),dFdy(point)));
 if(N.y<0.)N=-N;
 float sun=clamp(dot(N,normalize(vec3(-.74,.92,-.52))),0.,1.);
 float sea=1.-smoothstep(.0002,.0106,texture(elev,uv).r);
 float wet=smoothstep(.326,.467,m.r);
 if(simple<.5&&span<120.){
   float eddy=texture(pattern,p*.0137).g-.5;
   wet=smoothstep(.337,.431,m.r+.091*eddy);
 }
 float road=smoothstep(.23,.66,m.b);
 float n=.5;
 if(simple<.5&&span<700.){
   vec4 grit=texture(pattern,p*.18),fine=texture(pattern,p*.067);
   vec4 a=texture(pattern,p*.00175),b=texture(pattern,p*.0139);
   n=.55*a.r+.29*b.g+.16*fine.r;
   float o=oasis(p);
   float field=max(o,(1.-smoothstep(.54,1.33,point.y/camera.w)))*(1.-smoothstep(.0,.23,1.-N.y));
   float south=smoothstep(-330.,790.,p.y);
   float arid=smoothstep(280.,950.,-p.x)*smoothstep(218.,962.,-p.y);
   arid*=1.-o;
   float grove=smoothstep(.43,.63,n+.085*a.g);
   vec2 farm=mat2(.85,.44,-.44,.85)*p*vec2(2.4,4.6)+.11*(a.gb-.5);
   farm.x+=floor(farm.y)*.37;
   vec3 crop=texture(pattern,(floor(farm)+.5)/256.).rgb;
   vec2 edge=abs(fract(farm)-.5);
   float bund=smoothstep(.409,.492,max(edge.x,edge.y))*(1.-smoothstep(19.,96.,span));
   vec3 straw=mix(vec3(.751,.564,.288),vec3(.524,.547,.213),crop.r+.31*south);
   straw+=.15*(crop.g-.5)+.044*sin(farm.y*92.)*(1.-smoothstep(6.,21.,span));
   straw=mix(straw,vec3(.258,.354,.177),bund*.57);
   straw=mix(straw,vec3(.33,.56,.29)+crop.g*.078,o*.78);
   c=mix(c,straw,field*(1.-arid)*(1.-grove)*.86);
   vec3 woodland=mix(vec3(.485,.319,.127),vec3(.19,.371,.186),.69*south+.42*a.b);
   c=mix(c,woodland,grove*.53*(1.-arid));
   float rock=smoothstep(.19,.65,1.-N.y+.34*(n-.47));
   float seam=texture(pattern,vec2(.011*(p.x-p.y),.119*point.y+.016*p.x)).r;
   vec3 stone=mix(vec3(.29,.28,.265),vec3(.7,.627,.48),.48*seam+.41*b.g+.11*a.b);
   stone*=.81+.19*smoothstep(.01,.09,abs(seam-.51));
   c=mix(c,stone,rock);
   c*=.725+.19*b.g+.22*fine.g+.17*grit.r;
   float dark=smoothstep(.4,1.,1.-sun);
   c*=1.-dark*.235;
   if(span<63.){
    vec2 towards=vec2(-.76,-.61);
    float occlusion=0.;
    for(int k=1;k<=4;k++){
      float d=float(k*k)*.138;
      vec2 t=p+towards*d;
      float hd=baseH(t)+rockBand(t);
      occlusion=max(occlusion,smoothstep(.035,.32,hd-point.y-d*.69));
    }
    c*=1.-.38*occlusion*(1.-smoothstep(32.,63.,span));
   }
   c=mix(c,vec3(.65,.53,.342),m.a*.68);
   c=mix(c,vec3(.69,.602,.397)*(.81+.31*b.b),smoothstep(.04,.31,m.r)*.82);
 }
 c=mix(c,vec3(.865,.693,.436)*(.78+.36*n),road*(.79-.16*coarse)*(1.-sea));
 c*=mix(.402+.851*sun,.91+.12*sun,coarse);
 c+=vec3(.036,.063,.088)*(1.-sun)*(1.-coarse);
 if(m.r>.1||sea>.01){
   vec3 seaColor=texture(chart,uv,-.46).rgb;
   vec3 water=mix(vec3(.081,.306,.355),vec3(.24,.495,.478),smoothstep(.28,.6,1.-m.r));
   water=mix(water,vec3(.682,.48,.231),smoothstep(.12,.45,m.g));
   if(simple<.5){
    vec2 st=mat2(.84,-.54,.54,.84)*p;
    vec2 wave=texture(pattern,st*vec2(.032,.136)+clock*.003).rg-.5;
    float swell=texture(pattern,st*vec2(.009,.037)-clock*.0011).b;
    float shine=pow(max(0.,dot(normalize(vec3(wave.x*.47,1.,wave.y*.48)),normalize(vec3(axis.y*axis.w-.49,1.+axis.z,axis.x*axis.w-.46)))),84.);
    water+=vec3(.13,.14,.16)*swell+vec3(.86,.79,.59)*shine*.37+.074*wave.y;
    water+=vec3(.23,.242,.17)*(1.-smoothstep(.45,.52,m.r))*(.3+swell);
    seaColor+=.081*wave.y+.038*(swell-.5);
   }
   c=mix(c,seaColor,sea);
   c=mix(c,water,wet);
 }
 float haze=smoothstep(.55,1.12,gl_FragCoord.y/view.z/span)*(1.-smoothstep(.0,.94,axis.z))*.84;
 c=mix(c,vec3(.785,.833,.853),haze);
 pixel=vec4(c,1.);
}`);
function render(){
 updateMask();
 gl.viewport(0,0,map.width,map.height);gl.enable(gl.DEPTH_TEST);
 gl.clearColor(.17,.318,.36,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 use(quick?preview:groundPass);draw(quick&&software?sparse:software||quick?normalGrid:dense);
 detailPass();frame++;
}
