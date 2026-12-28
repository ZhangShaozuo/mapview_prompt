'use strict';
const canvas=document.querySelector('canvas');
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});
if(!gl)throw Error('需要支持 WebGL 2 的浏览器。');
const gpuInfo=gl.getExtension('WEBGL_debug_renderer_info');
const software=gpuInfo&&/SwiftShader|llvmpipe|Basic Render/i.test(gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL));
let lastScene='',movingView=false,fast=false,invalid=true,wasMoving=false,settle=0;
const programs={},views=[
  [2,-1,30,.35,.57],[0,0,8.8,.36,.457],[0,-4,117,-.08,.882],
  [-66,6,52,-.72,.54],[-4,-41,50,.32,.63],[44,14,48,-.75,.684],
  [69,3,46,.79,.61],[-76,-49,61,-.14,.69],[1,49,51,-.37,.562],
  [4,-2,23,.43,.45],[0,-1,34,-.31,.638]
];
let season=2,dusk=0,current=0,cam=views[0].slice(),goal=cam.slice(),cameraY=.35;
function shader(type,code){
  let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s;
}
const textures=['noiseTex','landTex','fieldTex','riverTex','leaves','reflection','shadeTex'];
for(let mode of ['land','tree','model','water'])for(let depth of [false,true,'preview']){
  if(mode==='water'&&depth===true)continue;
  let preview=depth==='preview';
  let p=gl.createProgram();
  gl.attachShader(p,shader(gl.VERTEX_SHADER,preview?previewVertex(mode):vertex(mode,depth)));
  gl.attachShader(p,shader(gl.FRAGMENT_SHADER,preview?previewFragment(mode):fragment(mode,depth)));
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  let u={p};
  for(let key of ['eye','right','up','front','lens','mirror','season','clock','dusk','span','quick'])u[key]=gl.getUniformLocation(p,key);
  textures.forEach((t,i)=>gl.uniform1i(gl.getUniformLocation(p,t),i));
  programs[mode+(preview?'Preview':depth?'Shadow':'')]=u;
}
function texture(unit,data,w,h,repeat=false){
  let tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,unit<5?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(unit===6){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  }else{
    if(data&&data.getContext)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data);
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
    if(unit<5)gl.generateMipmap(gl.TEXTURE_2D);
  }
  return tex;
}
function noise(){
  let data=new Uint8Array(512*512*4);
  for(let i=0;i<512*512;i++){
    let x=(i%512)/512,z=floor(i/512)/512,v=0;
    for(let f=4,a=.47;f<=256;f*=2,a*=.56)v+=a*n(x*f,z*f,f-1);
    data[4*i]=round(sat(.5+.61*v)*255);
    data[4*i+1]=127+119*n(z*128,x*128,127);
    data[4*i+2]=127+125*n(z*64+25,x*64,63);
    data[4*i+3]=rand()*255;
  }
  return data;
}
// The crown atlas stores leaf illumination only. Each stand uses multiple 3D offsets.
function foliage(){
  let atlas=document.createElement('canvas');atlas.width=1024;atlas.height=256;
  let g=atlas.getContext('2d');
  const grey=t=>'rgb('+t+','+t+','+t+')';
  for(let k=0;k<3;k++){
    g.save();g.beginPath();g.rect(256*k+2,2,252,252);g.clip();
    let blobs=[];
    // Build a crown from overlapping sprays. Small openings let the darker
    // layers show through, especially along the rim and between pine boughs.
    for(let j=0;j<(k===2?174:112);j++){
      let a=rand()*2*PI,r=sqrt(rand()),y=r*sin(a),x=r*cos(a);
      if(k===2){
        let tier=j%8,side=rand()<.5?-1:1;
        x=side*rand()*(.17+tier*.106);
        y=-1+tier*.235+abs(x)*.237+range(-.071,.08);
      }else{
        let l=.93+.108*sin(5*a+k*2)+.063*cos(9*a+k);
        x*=l;y*=l;
      }
      let light=126-54*x-53*y+range(-47,47);
      blobs.push([x,y,light,k===2?range(7,16):range(12,27)]);
    }
    blobs.sort((a,b)=>a[2]-b[2]);
    for(let [x,y,lit,r] of blobs){
      let px=k*256+128+x*97,py=128+y*99;
      for(let j=0;j<13;j++){
        let a=rand()*2*PI,t=r*sqrt(rand()),u=t*cos(a),v=t*sin(a)*(k===2?.61:1);
        let l=lit-v*1.85-u*1.5+range(-39,35);
        for(let leaf=0;leaf<9;leaf++){
          let dx=range(-6,6),dy=range(-5,5);
          g.fillStyle=grey(round(l+range(-41,40)-dy*4));
          g.beginPath();
          g.ellipse(px+u+dx,py+v+dy,range(1.45,4.3),range(.92,2.6),k===2?x*.56:rand()*PI,0,PI*2);g.fill();
        }
      }
    }
    g.restore();
  }
  function branch(x,y,r,angle,d){
    let u=x+cos(angle)*r,v=y-sin(angle)*r;
    g.lineWidth=d*1.82;g.strokeStyle=grey(round(79+rand()*72));
    g.beginPath();g.moveTo(x+768,y);g.lineTo(u+768,v);g.stroke();
    if(d>1){
      branch(u,v,r*.78,angle+range(-.25,.27),d-1);
      branch(u,v,r*.69,angle+range(.26,.85),d-1);
      branch(u,v,r*.66,angle-range(.25,.84),d-1);
    }
  }
  branch(128,256,62,1.6,6);
  return atlas;
}
texture(0,noise(),512,512,true);texture(1,maps,W,H);texture(2,fields,W,H);texture(3,hydro,W,H);texture(4,foliage());
let shadowFbo=gl.createFramebuffer(),reflectFbo=gl.createFramebuffer();
const shadowSize=min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE));
gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFbo);
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,texture(6,null,shadowSize,shadowSize),0);
gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
let mirrorTexture=texture(5,null,1,1),depthBuffer=gl.createRenderbuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER,reflectFbo);
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirrorTexture,0);
gl.bindRenderbuffer(gl.RENDERBUFFER,depthBuffer);
gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depthBuffer);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);
function buffer(target,array){
  let id=gl.createBuffer();gl.bindBuffer(target,id);gl.bufferData(target,array,gl.STATIC_DRAW);return id;
}
function mesh(verts,indices,tree=false,terrain=false){
  let vao=gl.createVertexArray();gl.bindVertexArray(vao);
  buffer(gl.ARRAY_BUFFER,verts instanceof Float32Array?verts:new Float32Array(verts));
  for(let i=0;i<(terrain?2:3);i++){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,terrain?24:32,i*12);
    if(tree)gl.vertexAttribDivisor(i,1);
  }
  let elements=terrain&&indices===tileIndices?levels[1].buffer:indices?buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(indices)):null;
  if(terrain&&indices===tileIndices)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
  return {vao,elements,count:tree?verts.length/8:indices.length};
}
const objects=[...chunks.values()];
for(let c of objects){
  if(c.v.length){
    c.mesh=mesh(c.v,c.index);
    gl.bindVertexArray(null);
    c.proxy={vao:c.mesh.vao,elements:buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(c.far)),count:c.far.length};
  }
  if(c.trees.length)c.forest=mesh(c.trees,null,true);
  delete c.v;delete c.index;delete c.far;delete c.trees;
}
const land=[],side=48,levels={},tileIndices=[];
// Tiles share index buffers. Boundary fans retain every sample of the adjacent
// finer grid, so the silhouette stays closed when a tile changes resolution.
for(let step of [1,2,3,4,6,8]){
  let ids=step===1?tileIndices:[];
  let index=(x,y)=>y*(side+1)+x;
  for(let y=0;y<side;y+=step)for(let x=0;x<side;x+=step){
    let a=index(x,y),b=index(x,y+step);
    if(step===1||x*y!==0&&x+step<side&&y+step<side||step===8){
      ids.push(a,b,a+step,a+step,b,b+step);
    }else{
      let center=index(x+floor(step/2),y+floor(step/2));
      for(let [start,delta,bound] of [[a,49,x===0],[b,1,y+step===side],[b+step,-49,x+step===side],[a+step,-1,y===0]]){
        let stride=bound?1:step;
        for(let i=0;i<step;i+=stride)ids.push(start+i*delta,start+(i+stride)*delta,center);
      }
    }
  }
  gl.bindVertexArray(null);
  levels[step]={buffer:buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ids)),count:ids.length};
}
const waterMesh=mesh([-210,0,-180,0,1,0,210,0,-180,0,1,0,210,0,180,0,1,0,-210,0,180,0,1,0],[0,1,2,0,2,3],false,true);
for(let z=-Z;z<Z;z+=8)for(let x=-X;x<X;x+=8){
  const v=new Float32Array(6*(side+1)**2);
  let k=0,low=30,high=-10;
  for(let j=0;j<=side;j++)for(let i=0;i<=side;i++){
    let l=at(x,z)+i+j*W,h=height[l];
    let nx=((height[l-1]??h)-(height[l+1]??h))*S*.5,nz=((height[l-W]??h)-(height[l+W]??h))*S*.5;
    let len=1/sqrt(1+nx*nx+nz*nz);
    v[k++]=x+i/S;v[k++]=h;v[k++]=z+j/S;
    v[k++]=nx*len;v[k++]=len;v[k++]=nz*len;
    low=min(low,h);high=max(high,h);
  }
  if(high<-.1)continue;
  land.push({x:x+4,z:z+4,high,low,mesh:mesh(v,tileIndices,false,true)});
}
// Lower density ridgelines continue across the horizon outside the playable area.
for(let z=-144;z<144;z+=16)for(let x=-176;x<176;x+=16){
  if(x>=-X&&x<X&&z>=-Z&&z<Z)continue;
  let verts=[];
  for(let j=0;j<=side;j++)for(let i=0;i<=side;i++){
    let u=x+i/3,v=z+j/3,t=ease(0,10,max(abs(u)-X,abs(v)-Z));
    let h=mix(ground(u,v),u>84||v>88?-.3:3+5*fb(.23*u,v*.23),t);
    verts.push(u,h,v,0,1,0);
  }
  land.push({x:x+8,z:z+8,high:9,low:-1,ext:true,mesh:mesh(verts,tileIndices,false,true)});
}
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
let eye,right,up,front,lens,span,now=0,dirtyShadow=true;
let initialized=false;
function camera(){
  let [x,z,l,a,b]=cam;
  span=l;
  let dx=sin(a),dz=cos(a),t=cos(b),s=sin(b);
  let px=x+dx*t*l,pz=z+dz*t*l,py=cameraY+s*l;
  for(let k=1;k<=10;k++){
    let f=k/10;
    py=max(py,cameraY+(ground(mix(x,px,f),mix(z,pz,f))+.23-cameraY)/f);
  }
  eye=[px,py,pz];right=[dz,0,-dx];
  let angle=atan2(py-cameraY,t*l);t=cos(angle);s=sin(angle);
  up=[-dx*s,t,-dz*s];front=[-dx*t,-s,-dz*t];
  lens=[1.98*canvas.height/canvas.width,1.98];
}
function visible(c,mirror){
  let x=c.x-eye[0],z=c.z-eye[2],h=c.high??7,y=h*.5*mirror-eye[1],r=c.ext?13:c.high===undefined?11:6.3;
  let d=x*front[0]+y*front[1]+z*front[2];
  if(d< -r||d>span*2.6+36)return false;
  if(abs(x*right[0]+z*right[2])>r+(d+r)/lens[0])return false;
  return abs(x*up[0]+z*up[2]+y*up[1])<r+(d+r)/lens[1];
}
function bind(mode,mirror){
  let u=programs[mode+(mirror===0?'Shadow':fast?'Preview':'')];
  gl.useProgram(u.p);
  gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.right,right);gl.uniform3fv(u.up,up);gl.uniform3fv(u.front,front);
  gl.uniform2fv(u.lens,lens);gl.uniform1f(u.mirror,mirror);gl.uniform1f(u.season,season);
  gl.uniform1f(u.clock,now);gl.uniform1f(u.span,span);gl.uniform1f(u.dusk,dusk);gl.uniform1f(u.quick,mirror===-1||fast&&mirror!==0?1:0);
}
function draw(m){
  gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.elements);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);
}
function scene(mirror){
  const reflecting=mirror===-1,shadow=mirror===0;
  let range=span*(reflecting?1.85:2.4)+14;
  const distance=c=>hypot(eye[0]-c.x,eye[2]-c.z,eye[1]);
  const blocks=shadow?objects:objects.filter(c=>visible(c,mirror)&&distance(c)<range);
  bind('land',mirror);
  let tiles=shadow?land.filter(c=>!c.ext):land.filter(c=>visible(c,mirror)).sort((a,b)=>distance(a)-distance(b));
  for(let c of tiles){
    let d=distance(c);
    let step=shadow?2:reflecting||fast?d<38?4:6:c.ext?6:
      d<49?1:d<88?2:d<125?3:4;
    if(fast&&!shadow)step=span>16?8:4;
    else if(movingView&&!shadow&&!reflecting)step=max(step,d>44?4:2);
    let level=levels[step];
    gl.bindVertexArray(c.mesh.vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,level.buffer);
    gl.drawElements(gl.TRIANGLES,level.count,gl.UNSIGNED_INT,0);
  }
  bind('model',mirror);
  for(let c of blocks)if(c.mesh){
    let d=distance(c);
    if(fast&&d>span*1.48+7)continue;
    if(shadow||reflecting||fast||d>(movingView?24:54)){
      if(c.proxy.count)draw(c.proxy);
    }else draw(c.mesh);
  }
  bind('tree',mirror);
  let compact=reflecting||fast;
  for(let c of blocks)if(c.forest){
    let d=distance(c);
    let simple=shadow||reflecting||fast||d>(movingView?27:53);
    if(simple!==compact){
      compact=simple;gl.uniform1f(programs[shadow?'treeShadow':'tree'].quick,simple?1:0);
    }
    if(fast&&d>span*1.58+8)continue;
    gl.bindVertexArray(c.forest.vao);
    let count=c.forest.count;
    if(fast&&span>19)count=ceil(count*min(.74,10/span));
    gl.drawArraysInstanced(gl.TRIANGLES,simple?6:0,simple?6:30,count);
  }
}
function resize(){
  lastScene='';
  invalid=true;
  let factor=min(devicePixelRatio,1.75,(fast?536:software?1520:movingView?1410:2592)/innerWidth,(fast?324:software?960:movingView?864:1620)/innerHeight);
  let w=max(2,2*round(innerWidth*factor/2)),h=max(2,2*round(innerHeight*factor/2));
  if(canvas.width===w&&canvas.height===h&&initialized)return;
  initialized=true;canvas.width=w;canvas.height=h;
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,mirrorTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,canvas.width/2,canvas.height/2,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.bindRenderbuffer(gl.RENDERBUFFER,depthBuffer);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,canvas.width/2,canvas.height/2);
}
function render(){
  camera();
  let key=[...cam,cameraY,season,dusk,fast,movingView,canvas.width,canvas.height].join(',');
  // Preserve static depth and opaque color. Only the water needs redrawing
  // while the camera is locked. Depth writes stay off during that pass.
  if(lastScene===key&&!dirtyShadow){
    gl.depthMask(false);bind('water',1);draw(waterMesh);gl.depthMask(true);return;
  }
  lastScene=key;
  if(dirtyShadow){
    gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFbo);gl.viewport(0,0,shadowSize,shadowSize);
    gl.clear(gl.DEPTH_BUFFER_BIT);scene(0);dirtyShadow=false;
  }
  gl.clearColor(mix(.737,.96,dusk),mix(.799,.708,dusk),mix(.827,.51,dusk),1);
  gl.bindFramebuffer(gl.FRAMEBUFFER,reflectFbo);gl.viewport(0,0,canvas.width/2,canvas.height/2);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(!fast&&!movingView)scene(-1);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(1);
  gl.depthMask(false);bind('water',1);draw(waterMesh);gl.depthMask(true);
}
function move(dx,dy){
  let a=goal[3];
  goal[0]+=dx*cos(a)+dy*sin(a);
  goal[1]+=dy*cos(a)-dx*sin(a);
}
function pan(dx,dy){
  let s=goal[2]/innerHeight;
  move(-dx*s,-dy*s/max(.41,sin(goal[4])));
}
function jump(i,instant=false){
  current=i;goal=views[i].slice();
  if(instant){cam=goal.slice();cameraY=max(.14,ground(cam[0],cam[1]));}
}
function changeSeason(k){
  if(k===3||season===3)dirtyShadow=true;
  season=k;invalid=true;
}
const held=new Set(),pointers=new Map();
window.addEventListener('resize',resize);
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onwheel=e=>{e.preventDefault();goal[2]*=exp(max(-.48,min(.48,e.deltaY*.00129)))};
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
};
canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  let [x,y]=pointers.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y;
  if(pointers.size>1){
    let [u,v]=[...pointers].find(([id])=>id!==e.pointerId)[1];
    goal[2]*=hypot(x-u,y-v)/max(1,hypot(e.clientX-u,e.clientY-v));
    goal[3]+=atan2(y-v,x-u)-atan2(e.clientY-v,e.clientX-u);
  }else if(e.buttons>1||e.shiftKey){goal[3]-=dx*.005;goal[4]+=dy*.004}
  else pan(dx,dy);
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
};
canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
canvas.ondblclick=e=>{pan(innerWidth/2-e.clientX,innerHeight/2-e.clientY);goal[2]*=.56};
window.onkeydown=e=>{
  held.add(e.code);if(e.repeat)return;
  if(/^Digit[1-4]$/.test(e.code))changeSeason(Number(e.code.at(-1))-1);
  if(e.code==='KeyF'){dusk=1-dusk;invalid=true;}
  if(e.code==='Space'){e.preventDefault();jump((current+1)%views.length)}
  if(e.code==='Home'||e.code==='Digit0')jump(0);
};
window.onkeyup=e=>held.delete(e.code);
window.onblur=()=>{held.clear();pointers.clear()};
let last=0,paused=false;
function animate(ms){
  requestAnimationFrame(animate);
  if(paused||document.hidden)return;
  let dt=min(.12,(ms-last)*.001);
  if(dt<.011||!software&&!invalid&&!held.size&&!pointers.size&&!movingView&&dt<.032)return;
  last=ms;now=ms*.001;
  let key=k=>Number(held.has('Key'+k));
  let velocity=dt*goal[2]*.56;
  move((key('D')-key('A'))*velocity,(key('S')-key('W'))*velocity);
  goal[3]+=(key('E')-key('Q'))*dt;
  goal[2]=max(3.8,min(137,goal[2]));
  goal[4]=max(.28,min(1.48,goal[4]));
  goal[0]=max(-107,min(84,goal[0]));goal[1]=max(-75,min(73,goal[1]));
  let moving=cam.some((v,i)=>abs(v-goal[i])>.00013);
  if(software&&!moving&&!invalid&&(!wasMoving||ms<settle||pointers.size))return;
  if(moving)settle=ms+265;
  
  let nextFast=!!software&&moving;
  if(moving!==movingView||fast!==nextFast){movingView=moving;fast=nextFast;resize()}
  invalid=false;wasMoving=moving;
  let alpha=software||!moving?1:1-exp(-dt*12);
  for(let i=0;i<cam.length;i++)cam[i]=mix(cam[i],goal[i],alpha);
  cameraY=mix(cameraY,max(.14,ground(cam[0],cam[1])),alpha);
  render();
  const poster=document.getElementById('poster');
  if(poster)requestAnimationFrame(()=>poster.remove());
}
resize();jump(0,true);
requestAnimationFrame(animate);
