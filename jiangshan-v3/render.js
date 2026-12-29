'use strict';
const canvas=document.querySelector('canvas');
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});
if(!gl)throw Error('需要支持 WebGL 2 的浏览器。');
const gpuInfo=gl.getExtension('WEBGL_debug_renderer_info');
const software=gpuInfo&&/SwiftShader|llvmpipe|Basic Render/i.test(gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL));
let lastScene='',movingView=false,fast=false,invalid=true,settle=0;
const programs={};
// x, z, range, azimuth (0 north), depression, optional focus elevation, phase.
const sequences=[
 [[35,-15,59,0,1.23,1],[33,-1.8,9.5,.29,.46,.55],[32.26,-7.37,2.15,-.51,.23,1.09],
 [32.05,-8.27,2.61,-2.39,.32,1.14],[32.05,-8.27,2.61,-2.39,.32,1.14,1],
 [32.75,-12.99,4,-2.63,.49,1.56],[35,-19,12,.4,.74,1.9],[38,-29.6,10,3.08,.49,1]],
 [[17,-43,61,1.32,.94,1],[9,-47.5,16,2.38,.61,1.32],[12,-46.2,5.4,-.18,.49,2.23],
 [12,-48.61,8.56,3.05,.434,.9],[12,-48.61,8.56,3.05,.434,.9,1],[9.4,-47.3,4.1,2.84,.47,.48,2],
 [11.24,-46.78,1.8,.21,.7,2.21],[12.59,-49.58,2.79,.08,.53,.45],[12.59,-49.58,2.79,.08,.53,.45,1]],
 [[4,29,64,3.07,.94,1],[.24,28.73,8.4,2.77,.35,.88],[0,30,3.65,3.1,.23,.76],
 [-.26,31.71,5.89,-.08,.64,1.04],[2.13,25.24,9.18,-.26,.99,.6],
 [-6,32,88,0,1.33,1,1],[-19,14.95,3.07,2.32,.63,2.95,1],[-18,18.6,3.26,2.26,.6,.42,1],
 [-19,25.62,7,2.71,.69,2.2,1],[-20.8,32,6.85,2.96,.56,.47,1],[-27,58,8.2,2.67,.46,.5,1],[0,30,3.65,3.1,.23,.76,1],[-34,74,8.3,2.77,.56,.49,1]]
];
let season=2,dusk=0,current=0,cam=[],goal=[],cameraY=.35;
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
  for(let key of ['eye','right','up','front','lens','mirror','season','clock','dusk','span','quick','section'])u[key]=gl.getUniformLocation(p,key);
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
texture(0,noise(),512,512,true);const terrainTexture=texture(1,maps,W,H);texture(2,fields,W,H);texture(3,hydro,W,H);texture(4,foliage());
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
    // Group moving-view faces by small spatial cells. Retain roofs, walls,
    // cliffs and the larger parts of vehicles even on the software path.
    if(software){
      const grouped=new Map(),src=c.layer==='always'?c.far:c.index;
      const v=c.v;
      for(let i=0;i<src.length;i+=6){
        const k=src[i]*8;
        if(c.layer!=='always'&&max(abs(v[k]-v[k+16]),abs(v[k+1]-v[k+17]),abs(v[k+2]-v[k+18]))<.048)continue;
        const x=floor(v[k]/3),z=floor(v[k+2]/3),key=x+z*200;
        if(!grouped.has(key))grouped.set(key,{x:x*3+1.5,z:z*3+1.5,ids:[],lo:99,hi:-99,r:2.2});
        const b=grouped.get(key);
        for(let j=0;j<6;j++)b.ids.push(src[i+j]);
        for(let j=k;j<k+32;j+=8){
          b.lo=min(b.lo,v[j+1]);b.hi=max(b.hi,v[j+1]);b.r=max(b.r,abs(v[j]-b.x),abs(v[j+2]-b.z));
        }
      }
      const ids=[];c.parts=[];
      for(let {ids:list,x,z,r,lo,hi} of grouped.values()){
        c.parts.push({x,z,y:(lo+hi)/2,r:hypot(r,r,(hi-lo)/2),start:ids.length,count:list.length});
        for(let k of list)ids.push(k)
      }
      gl.bindVertexArray(null);c.moving=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ids))
    }
    gl.bindVertexArray(null);
    c.proxy={vao:c.mesh.vao,elements:buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(c.far)),count:c.far.length};
  }
  if(c.trees.length){
    c.forest=mesh(c.trees,null,true);
    if(software)c.samples=Float32Array.from(c.trees);
  }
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
// Partition the same water samples by 8-unit cells. A static view reuses the
// visible index ranges even while ripples continue to animate.
// The two preview grids meet at a common four-sample edge stride.
for(const step of [4,8]){
  let ids=[];
  for(let y=0;y<side;y+=step)for(let x=0;x<side;x+=step){
    const a=y*49+x,b=a+step*49;
    if(step===4||x&&y&&x<40&&y<40)ids.push(a,b,a+step,a+step,b,b+step);
    else{
      for(let [s,t,border] of [[a,49,x===0],[b,1,y===40],[b+8,-49,x===40],[a+8,-1,y===0]]){
        const stride=border?4:8;
        for(let j=0;j<8;j+=stride)ids.push(s+j*t,s+(j+stride)*t,a+200);
      }
    }
  }
  gl.bindVertexArray(null);
  levels['move'+step]={buffer:buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ids)),count:ids.length};
}
const wetTiles=[],waterMesh=(()=>{
  let v=[],idx=[];
  for(let j=-Z;j<Z;j+=8)for(let i=-X;i<X;i+=8){
    const start=idx.length;
    for(let z=j;z<j+8;z+=.5)for(let x=i;x<i+8;x+=.5){
      if(water[at(x,z)]>1.15)continue;
      const k=v.length/6;
      for(let [u,w] of [[x,z],[x,z+.5],[x+.5,z],[x+.5,z+.5]])v.push(u,head(u,w),w,0,1,0);
      idx.push(k,k+1,k+2,k+2,k+1,k+3)
    }
    if(idx.length>start)wetTiles.push({x:i+4,z:j+4,start,count:idx.length-start});
  }
  return mesh(v,idx,false,true);
})();
let wetRanges=[];
function waterVisibility(){
  wetRanges=[];
  for(const tile of wetTiles){
    let x=tile.x-eye[0],y=.78-eye[1],z=tile.z-eye[2];
    const dot=v=>x*v[0]+y*v[1]+z*v[2],d=dot(front),r=6.2;
    if(d< -r||abs(dot(right))*lens[0]>d+r*hypot(1,lens[0])||abs(dot(up))*lens[1]>d+r*hypot(1,lens[1]))continue;
    const tail=wetRanges.at(-1);
    if(tail&&tail.start+tail.count===tile.start)tail.count+=tile.count;
    else wetRanges.push({...tile})
  }
}
function drawWater(){
  if(!wetRanges.length)return;
  gl.depthMask(false);bind('water',1);gl.bindVertexArray(waterMesh.vao);
  for(let r of wetRanges)gl.drawElements(gl.TRIANGLES,r.count,gl.UNSIGNED_INT,r.start*4);
  gl.depthMask(true)
}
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
// CPU rasterizers have high per-instance dispatch overhead. Cull individual
// crowns, batch the visible quads and submit them in one draw during motion.
const stream=software?(()=>{
  const vao=gl.createVertexArray(),vbo=gl.createBuffer();
  const data=new Float32Array(6*8*8192);
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.STREAM_DRAW);
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12)
  }
  return {vao,vbo,data}
})():null;
// Preserve instance order and all five crown layers in the settled view.
// The test sphere contains even the outermost branch vertices.
const crownsBatch=software?(()=>{
  const vao=gl.createVertexArray(),vbo=gl.createBuffer();
  const data=new Float32Array(8192*8);
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.STREAM_DRAW);
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12);
    gl.vertexAttribDivisor(i,1)
  }
  return {vao,vbo,data}
})():null;
function fullTrees(blocks,mirror,range){
  const {vao,vbo,data}=crownsBatch;
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  let k=0,compact=mirror===-1;
  function flush(){
    if(!k)return;
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,k);
    gl.drawArraysInstanced(gl.TRIANGLES,compact?6:0,compact?6:30,k/8);k=0
  }
  let fx=hypot(1,lens[0]),fy=hypot(1,lens[1]);
  for(const c of blocks){
    const a=c.samples;if(!a)continue;
    let simple=mirror===-1||range(c)>53;
    if(simple!==compact){
      flush();compact=simple;gl.uniform1f(programs.tree.quick,simple?1:0)
    }
    for(let i=0;i<a.length;i+=8){
      const x=a[i]-eye[0],z=a[i+2]-eye[2],r=a[i+3]*1.67+.03;
      let y=(a[i+1]+a[i+3]*.5)*mirror-eye[1];
      if(mirror===-1)y+=2*head(a[i],a[i+2]);
      const d=x*front[0]+y*front[1]+z*front[2],radius=mirror===-1?r+2.97:r;
      if(d< -radius||abs(x*right[0]+z*right[2])*lens[0]>d+radius*fx||abs(x*up[0]+y*up[1]+z*up[2])*lens[1]>d+radius*fy)continue;
      for(let j=0;j<8;j++)data[k++]=a[i+j];
      if(k===data.length)flush()
    }
  }
  flush()
}
function previewTrees(blocks){
  const {vao,vbo,data}=stream;
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  let k=0;
  function flush(){
    if(!k)return;
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,k);
    gl.drawArrays(gl.TRIANGLES,0,k/8);k=0
  }
  for(const c of blocks){
    const a=c.samples;if(!a)continue;
    if(hypot(c.x-eye[0],c.z-eye[2],eye[1])>span*1.58+8)continue;
    for(let i=0;i<a.length;i+=8){
      const x=a[i]-eye[0],y=a[i+1]-eye[1]+.49*a[i+3],z=a[i+2]-eye[2],r=a[i+3]*1.5;
      const d=x*front[0]+y*front[1]+z*front[2];
      if(d< -r||abs(x*right[0]+z*right[2])*lens[0]>d+r||abs(x*up[0]+y*up[1]+z*up[2])*lens[1]>d+r)continue;
      // Thin only distant canopies on the software motion path.
      if(d>max(6,span*.85)&&a[i+7]>min(1,6/d))continue;
      for(let j=0;j<6;j++)for(let m=0;m<8;m++)data[k++]=a[i+m];
      if(k===data.length)flush()
    }
  }
  flush()
}
let section=0,eye,right,up,front,lens,span,now=0,dirtyShadow=true;
let initialized=false;
function camera(){
  let [x,z,l,a,b]=cam;
  span=l;
  let dx=sin(a),dz=cos(a),t=cos(b),s=sin(b);
  let px=x+dx*t*l,pz=z+dz*t*l,py=cameraY+s*l;
  // Only a near-eye cutaway can change here, never the camera transform.
  let top=ground(px,pz);
  for(let u of [-.23,0,.23])for(let v of [-.23,0,.23])
    top=max(top,ground(px+u,pz+v));
  if(sample(water,px,pz)<0)top=max(top,head(px,pz)+.05);
  section=ease(.56,.12,py-top);
  eye=[px,py,pz];right=[dz,0,-dx];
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
  gl.uniform1f(u.section,mirror===1?section:0);
  gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.right,right);gl.uniform3fv(u.up,up);gl.uniform3fv(u.front,front);
  gl.uniform2fv(u.lens,lens);gl.uniform1f(u.mirror,mirror);gl.uniform1f(u.season,season);
  gl.uniform1f(u.clock,now);gl.uniform1f(u.span,span);gl.uniform1f(u.dusk,dusk);gl.uniform1f(u.quick,mirror===-1||(fast||movingView&&mode==='water')&&mirror!==0?1:0);
}
function drawVisibleParts(c){
  gl.bindVertexArray(c.mesh.vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,c.moving);
  for(let b of c.parts){
    const x=b.x-eye[0],y=b.y-eye[1],z=b.z-eye[2],r=b.r;
    const d=x*front[0]+y*front[1]+z*front[2];
    if(d< -r||abs(x*right[0]+z*right[2])*lens[0]>d+r*hypot(1,lens[0]))continue;
    if(abs(x*up[0]+y*up[1]+z*up[2])*lens[1]>d+r*hypot(1,lens[1]))continue;
    gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_INT,b.start*4)
  }
}
function draw(m){
  gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.elements);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);
}
function scene(mirror){
  const reflecting=mirror===-1,shadow=mirror===0;
  let range=span*(reflecting?1.85:2.4)+14;
  const distance=c=>hypot(eye[0]-c.x,eye[2]-c.z,eye[1]);
  const blocks=objects.filter(c=>active(c.layer)&&(shadow||visible(c,mirror)&&distance(c)<range));
  bind('land',mirror);
  let tiles=shadow?land.filter(c=>!c.ext):land.filter(c=>visible(c,mirror)).sort((a,b)=>distance(a)-distance(b));
  if(fast&&!shadow)gl.enable(gl.CULL_FACE);
  for(let c of tiles){
    let d=distance(c);
    let step=shadow?2:reflecting||fast?d<38?4:6:c.ext?6:
      d<49?1:d<88?2:d<125?3:4;
    if(fast&&!shadow){
      if(d>span*2.65+21&&!c.ext)continue;
      step=d<12?'move4':'move8'
    }
    else if(movingView&&!shadow&&!reflecting)step=max(step,d>44?4:2);
    let level=levels[step];
    gl.bindVertexArray(c.mesh.vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,level.buffer);
    gl.drawElements(gl.TRIANGLES,level.count,gl.UNSIGNED_INT,0);
  }
  if(fast&&!shadow)gl.disable(gl.CULL_FACE);
  bind('model',mirror);
  for(let c of blocks)if(c.mesh){
    let d=distance(c);
    if(fast&&!shadow&&d>span*1.48+7)continue;
    if(fast&&!shadow&&c.parts){drawVisibleParts(c);continue}
    if((shadow||reflecting||fast||d>(movingView?24:54))&&(c.layer==="always"||d>30&&!shadow)){
      if(c.proxy.count)draw(c.proxy);
    }else draw(c.mesh);
  }
  bind('tree',mirror);
  if(fast&&!shadow)return previewTrees(blocks);
  if(software&&!shadow)return fullTrees(blocks,mirror,distance);
  let compact=reflecting||fast;
  for(let c of blocks)if(c.forest){
    let d=distance(c);
    let simple=shadow||reflecting||fast||d>(movingView?27:53);
    if(simple!==compact){
      compact=simple;gl.uniform1f(programs[shadow?'treeShadow':'tree'].quick,simple?1:0);
    }
    gl.bindVertexArray(c.forest.vao);
    let count=c.forest.count;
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
// SwiftShader already pauses water animation at rest. Cache only completed,
// exact matches. Hardware keeps live reflections and never takes this path.
const sceneCache=new Map();
function frameCache(key,save){
  if(!software||movingView||fast||paused)return false;
  const w=canvas.width,h=canvas.height;
  let f=sceneCache.get(key);
  if(!save&&!f)return false;
  if(f)sceneCache.delete(key);
  if(!f){
    if(sceneCache.size>=3){
      const oldest=sceneCache.keys().next().value;
      f=sceneCache.get(oldest);sceneCache.delete(oldest)
    }else f={fbo:gl.createFramebuffer(),rb:gl.createRenderbuffer()}
  }
  sceneCache.set(key,f);
  if(f.w!==w||f.h!==h){
    gl.bindRenderbuffer(gl.RENDERBUFFER,f.rb);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,f.fbo);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,f.rb);
    f.w=w;f.h=h
  }
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,save?null:f.fbo);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,save?f.fbo:null);
  gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  return true
}
let previous='',cut=true;
function render(){
  let state=[chapter,phase,hideFort,season===3].join(',');
  if(state!==previous){dirtyShadow=true;previous=state}
  if(cut!==(chapter===2&&phase===1)){
    cut=!cut;
    for(let i=0;i<N;i++)if(westTrace[i])maps[i*4+1]=cut?westTrace[i]:0;
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,terrainTexture);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,maps);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  camera();
  let key=[state,...cam,cameraY,season,dusk,fast,movingView,canvas.width,canvas.height].join(',');
  // A cache hit only restores color. Invalidate depth-dependent reuse.
  if(frameCache(key,false)){lastScene='';return}
  // Preserve static depth and opaque color. Only the water needs redrawing
  // while the camera is locked. Depth writes stay off during that pass.
  if(lastScene===key&&!dirtyShadow){
    drawWater();return;
  }
  lastScene=key;waterVisibility();
  if(dirtyShadow){
    gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFbo);gl.viewport(0,0,shadowSize,shadowSize);
    gl.clear(gl.DEPTH_BUFFER_BIT);scene(0);dirtyShadow=false;
  }
  gl.clearColor(mix(.758,.745,dusk),mix(.793,.738,dusk),mix(.808,.731,dusk),1);
  if(!movingView){
    gl.bindFramebuffer(gl.FRAMEBUFFER,reflectFbo);gl.viewport(0,0,canvas.width/2,canvas.height/2);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(-1);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(1);
  drawWater();frameCache(key,true);
}
// Intersect the viewing ray with a horizontal plane. Around the horizon extend
// the upper part continuously instead of reversing the pan direction.
function planeOffset(px,py,v=cam){
  let a=v[3],b=v[4],dx=(px-innerWidth*.5)*2/(1.98*innerHeight);
  let dy=(innerHeight*.5-py)*2/(1.98*innerHeight);
  let s=sin(b),d=s-dy*cos(b),edge=min(.28,s*.72);
  if(d<edge)d=edge/(2-d/edge);
  let u=dx*v[2]*s/d,w=-dy*v[2]/d;
  return [u*cos(a)+w*sin(a),w*cos(a)-u*sin(a)];
}
const bound=(x,l,h)=>max(l,min(h,x));
function move(dx,dy){
  if(!dx&&!dy)return;
  let a=cam[3];
  cam[0]=bound(cam[0]+dx*cos(a)+dy*sin(a),-76,99);
  cam[1]=bound(cam[1]+dy*cos(a)-dx*sin(a),-86,83);
}
function panAt(start,x,y){
  const [u,v]=planeOffset(x,y);
  cam[0]=bound(start.u-u,-76,99);
  cam[1]=bound(start.v-v,-86,83);
}
// Pick the first terrain/water surface (or the deck) once per zoom gesture.
// Scaling both focus and eye around that point preserves its screen projection.
function zoomPivot(x,y){
  camera();
  let dx=(2*x-innerWidth)/(innerHeight*1.98),dy=(innerHeight-2*y)/(innerHeight*1.98);
  let ray=front.map((c,i)=>c+dx*right[i]+dy*up[i]);
  function point(t){return eye.map((p,i)=>p+t*ray[i])}
  function above(t){
    const [u,h,v]=point(t);
    let top=ground(u,v);
    if(sample(water,u,v)<0)top=max(top,head(u,v)+(season===1?.044:0));
    if(v>=-13&&v<=-5&&abs(u-deckX(v))<.155&&active('span'))top=max(top,deckY(v));
    return h-top
  }
  let step=max(.033,span/360);
  for(let t=.09; t<span*3+4;t+=step){
    if(above(t)>0)continue;
    if(t<.13)break;
    let a=t-step,b=t;
    for(let j=0;j<12;j++){let m=(a+b)*.5;if(above(m)>0)a=m;else b=m}
    return point((a+b)*.5)
  }
  return point(span)
}
let anchor=null;
function scaleTo(range,p){
  let d=bound(range,1.15,182),r=d/cam[2];
  cam[0]=bound(p[0]+(cam[0]-p[0])*r,-76,99);
  cam[1]=bound(p[2]+(cam[1]-p[2])*r,-86,83);
  cameraY=p[1]+(cameraY-p[1])*r;cam[2]=d;
}
function stopZoom(){anchor=null;goal=cam.slice()}
function zoomAt(x,y,factor){
  if(!anchor||anchor.x!==x||anchor.y!==y)anchor={x,y,p:zoomPivot(x,y)};
  goal[2]=bound(goal[2]*factor,1.15,182)
}
const minPitch=PI/36,maxPitch=PI/2;
function setView(v){
  cam=v.slice(0,5);cameraY=v[5]??max(head(cam[0],cam[1])+.14,ground(cam[0],cam[1]));
  stopZoom();invalid=true;lastPose='';pointers.clear();held.clear();camera();window.mapGuide?.clear();
}
function select(a,b){
  if(!sequences[a]?.[b])return;
  if(chapter!==a)changeSeason([1,0,2][a]);
  chapter=a;current=b;hideFort=false;
  const v=sequences[a][b];
  phase=v[6]||0;setView(v);
}
function overview(){
  let distance=min(182,max(154,144*innerHeight/innerWidth));
  setView([8,10,distance,0,PI/2,1]);
}
const order=[[0,1,2,5,6,7,3,4],[0,1,2,6,7,3,4,8,5],[0,1,2,3,4,5,6,7,8,9,10,12,11]];
function advance(step){
  let list=order[chapter];
  select(chapter,list[(list.indexOf(current)+list.length+step)%list.length]);
}
function changeSeason(k){
  if(k===3||season===3)dirtyShadow=true;
  season=k;invalid=true;
}
const held=new Set(),pointers=new Map();
window.addEventListener('resize',resize);
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onwheel=e=>{
  e.preventDefault();
  if(!pointers.size)zoomAt(e.clientX,e.clientY,exp(bound(e.deltaY*(e.deltaMode?.039:.00129),-.48,.48)));
};
function gesture(id,x,y,mode){
  let [u,v]=planeOffset(x,y);
  pointers.set(id,{x,y,x0:x,y0:y,u:cam[0]+u,v:cam[1]+v,a:cam[3],b:cam[4],mode,moved:false});
}
canvas.onpointerdown=e=>{
  if(e.button!==0&&e.button!==2)return;
  canvas.setPointerCapture(e.pointerId);stopZoom();held.clear();
  gesture(e.pointerId,e.clientX,e.clientY,e.button===0&&e.altKey?'pitch':e.button===2||e.shiftKey?'orbit':'pan');
};
canvas.onpointermove=e=>{
  let t=pointers.get(e.pointerId),x=e.clientX,y=e.clientY;
  if(!t)return;
  let dx=x-t.x0,dy=y-t.y0;
  t.moved||=hypot(dx,dy)>3;
  if(pointers.size>1){
    let other=[...pointers.values()].find(q=>q!==t);
    let u=other.x,v=other.y;
    scaleTo(cam[2]*hypot(t.x-u,t.y-v)/max(1,hypot(x-u,y-v)),[cam[0],cameraY,cam[1]]);
    cam[3]+=atan2(t.y-v,t.x-u)-atan2(y-v,x-u);
    t.moved=other.moved=true;
  }else if(t.mode==='pitch')cam[4]=bound(t.b-dy*PI/innerHeight,minPitch,maxPitch);
  else if(t.mode==='orbit'){cam[3]=t.a-dx*.005;cam[4]=bound(t.b+dy*.004,minPitch,maxPitch)}
  else if(t.moved)panAt(t,x,y);
  t.x=x;t.y=y;stopZoom()
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  let t=pointers.get(e.pointerId);
  if(!t)return;
  pointers.delete(e.pointerId);
  if(e.type==='pointerup'&&t.mode==='pan'&&!t.moved)window.mapGuide?.hit(e.clientX,e.clientY);
  if(pointers.size===1){
    let [[id,p]]=pointers;gesture(id,p.x,p.y,'pan');pointers.get(id).moved=true
  }
};
canvas.ondblclick=e=>{if(!e.altKey&&!e.shiftKey&&!window.mapGuide?.at(e.clientX,e.clientY))zoomAt(e.clientX,e.clientY,.56)};
window.onkeydown=e=>{
  if(e.isComposing||e.ctrlKey||e.metaKey||window.mapGuide?.open||e.target.closest?.('input,textarea,[contenteditable]'))return;
  if(e.code==='Slash'){e.preventDefault();window.mapGuide?.search();return}
  if(e.code==='KeyN'&&!e.repeat){window.mapGuide?.toggle();return}
  if(e.code==='Escape')window.mapGuide?.clear();
  if(pointers.size)return;
  if(/^Key[WASDQE]$/.test(e.code)){held.add(e.code);stopZoom()}
  if(e.repeat)return;
  if(/^Digit[1-4]$/.test(e.code))changeSeason(Number(e.code.at(-1))-1);
  if(e.code==='KeyF'){dusk=1-dusk;invalid=true;}
  if(e.code==='Space'||e.code==='ArrowRight'){e.preventDefault();advance(1)}
  if(e.code==='ArrowLeft')advance(-1);
  if(e.code==='Home'){e.preventDefault();overview()}
  if(e.code==='Digit0')select(chapter,0);
  if(e.code==='KeyO'){select(1,0);changeSeason(0);setView([8,0,154,0,1.565,1]);}
  if(e.code==='KeyV'){phase=phase?0:1;invalid=true}
  if(e.code==='KeyH'&&chapter===2){hideFort=!hideFort;invalid=true}
  let k=['KeyZ','KeyX','KeyC'].indexOf(e.code);
  if(k>=0){changeSeason([1,0,2][k]);select(k,0)}
};
window.onkeyup=e=>held.delete(e.code);
window.onblur=()=>{held.clear();pointers.clear();stopZoom()};
let last=0,paused=false,lastPose='',first=true;
function animate(ms){
  requestAnimationFrame(animate);
  if(paused||document.hidden)return;
  let dt=min(.09,(ms-last)*.001);last=ms;
  if(held.size&&!pointers.size){
    const key=k=>Number(held.has('Key'+k)),speed=dt*cam[2]*.56;
    move((key('D')-key('A'))*speed,(key('S')-key('W'))*speed);
    cam[3]+=(key('E')-key('Q'))*dt;stopZoom();
  }
  if(anchor){
    let next=mix(cam[2],goal[2],1-exp(-dt*19));
    if(abs(next-goal[2])<goal[2]*.0006)next=goal[2];
    scaleTo(next,anchor.p);if(cam[2]===goal[2])anchor=null;
  }
  const pose=cam.join(',')+','+cameraY,changed=lastPose!==''&&pose!==lastPose;
  lastPose=pose;
  if(changed)settle=ms+245;
  const moving=changed||movingView&&ms<settle&& !invalid;
  if(!changed&&!invalid&&moving===movingView&&(software||moving||ms-now*1000<32))return;
  if(moving!==movingView){movingView=moving;fast=!!software&&moving;resize()}
  now=first?.375:ms*.001;
  invalid=false;render();window.mapGuide?.draw();
  if(first){first=false;requestAnimationFrame(()=>document.getElementById('poster')?.remove())}
}
function deepLink(){
  let [a,b]=location.hash.slice(1).split(',').map(Number);
  if(sequences[a]?.[b])select(a,b);
  else{select(0,1);changeSeason(2);dusk=0}
}
window.addEventListener('hashchange',deepLink);
resize();deepLink();
requestAnimationFrame(animate);
