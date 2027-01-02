'use strict';
const canvas=document.querySelector('canvas');
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});
if(!gl)throw Error('需要支持 WebGL 2 的浏览器。');
const gpuInfo=gl.getExtension('WEBGL_debug_renderer_info');
const software=gpuInfo&&/SwiftShader|llvmpipe|Basic Render/i.test(gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL));
let flood38=0,floodTarget38=0,floodStart38=0,floodTime38=-1;
const pair38=typeof edition!=='undefined'&&edition.floodPair;
let lastScene='',movingView=false,invalid=true,settle=0;
const programs={};
// x, z, range, azimuth (0 north), depression, optional focus elevation, phase.
const sequences=[
 [[35,-15,59,0,1.23,1],[33,-1.8,9.5,.29,.46,.55],[32.26,-7.37,2.15,-.51,.23,1.09],
 [32.05,-8.27,2.61,-2.39,.32,1.14],[32.05,-8.27,2.61,-2.39,.32,1.14,1],
 [32.75,-12.99,4,-2.63,.49,1.56],[35,-19,12,.4,.74,1.9],[38,-29.6,10,3.08,.49,1]],
 [[17,-43,61,1.32,.94,1],[9,-47.5,16,2.38,.61,1.32],[12,-46.2,5.4,-.18,.49,2.23],
 [12,-48.61,8.56,3.05,.434,.9],[12,-48.61,8.56,3.05,.434,.9,1],[9.4,-47.3,4.1,2.84,.47,.48,2],
 [11.24,-46.78,1.8,.21,.7,2.21],[12.59,-49.58,2.79,.08,.53,.45],[12.59,-49.58,2.79,.08,.53,.45,1]],
 [[4,29,64,3.07,.94,1],[.24,28.73,8.4,2.96,.42,1.91],[0,30,3.65,3.1,.26,2.08],
 [-.26,31.71,5.89,-.08,.64,1.87],[2.13,25.24,9.18,-.26,.99,.6],
 [-6,32,88,0,1.33,1,1],[-19,14.95,3.07,2.32,.63,2.95,1],[-18,18.6,3.26,2.26,.6,.42,1],
 [-19,25.62,7,2.71,.69,2.2,1],[-20.8,32,6.85,2.96,.56,.47,1],[-27,58,8.2,2.67,.46,.5,1],[0,30,3.65,3.1,.26,2.08,1],[-34,74,8.3,2.77,.56,.49,1]]
];
let season=2,dusk=0,current=0,cam=[],goal=[],cameraY=.35;
function shader(type,code){
  let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s;
}
const textures=['noiseTex','landTex','fieldTex','riverTex','leaves','reflection','shadeTex'];
for(let mode of ['land','tree','model','water'])for(let depth of [false,true]){
  if(mode==='water'&&depth===true)continue;

  let p=gl.createProgram();
  gl.attachShader(p,shader(gl.VERTEX_SHADER,vertex(mode,depth)));
  gl.attachShader(p,shader(gl.FRAGMENT_SHADER,fragment(mode,depth)));
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  let u={p};
  for(let key of ['eye','right','up','front','lens','mirror','season','clock','dusk','span','quick','nearDepth','mirrorScale','stage38'])u[key]=gl.getUniformLocation(p,key);
  textures.forEach((t,i)=>gl.uniform1i(gl.getUniformLocation(p,t),i));
  programs[mode+(depth?'Shadow':'')]=u;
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
  const vertex=buffer(gl.ARRAY_BUFFER,verts instanceof Float32Array?verts:new Float32Array(verts));
  for(let i=0;i<(terrain?2:3);i++){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,terrain?24:32,i*12);
    if(tree)gl.vertexAttribDivisor(i,1);
  }
  let elements=terrain&&indices===tileIndices?levels[1].buffer:indices?buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(indices)):null;
  if(terrain&&indices===tileIndices)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
  return {vao,vertex,elements,count:tree?verts.length/8:indices.length};
}
const objects=[...chunks.values()],liveObjects=new Set();
for(const c of objects){
 // The far mesh is a subset of the near mesh. Mark only the extra faces
 // using the sign of the packed colour (the collision kind is unchanged).
 if(c.layer==='floodFleet')for(let i=7;i<c.v.length;i+=8)c.v[i]+=16;
 let far=0;
 for(let i=0;i<c.index.length;i+=6){
  if(c.index[i]===c.far[far]){far+=6;continue}
  for(let j=0;j<4;j++){
    const slot=(c.index[i]+j)*8+6;
    c.v[slot]=-1-c.v[slot]
  }
 }
 c.index=Uint32Array.from(c.index);c.far=Uint32Array.from(c.far);c.trees=Float32Array.from(c.trees)
}
function mountObject(c){
  c.last=residency.frame;
  if(liveObjects.has(c))return;
  liveObjects.add(c);residency.sceneLoads++;
  residency.sceneBytes+=c.v.byteLength+c.index.byteLength+c.far.byteLength+c.trees.byteLength;
  residency.scenePeak=max(residency.scenePeak,residency.sceneBytes);
  if(c.v.length){
    c.mesh=mesh(c.v,c.index);
    // Software spends significant time transforming hidden faces. Split the
    // complete index set into conservative 2-unit cells without dropping faces.
    if(software){
      const groups=new Map(),indices=[];
      for(let i=0;i<c.index.length;i+=6){
        const v=c.v,k=c.index[i]*8,x=floor(v[k]/2)*2+1,z=floor(v[k+2]/2)*2+1,key=x+z*512;
        if(!groups.has(key))groups.set(key,{x,z,lo:Infinity,hi:-Infinity,r:0,ids:[]});
        const g=groups.get(key);
        for(let j=k;j<k+32;j+=8){
          g.lo=min(g.lo,v[j+1]);g.hi=max(g.hi,v[j+1]);g.r=max(g.r,hypot(v[j]-x,v[j+2]-z))
        }
        for(let j=0;j<6;j++)g.ids.push(c.index[i+j])
      }
      c.cells=[];
      for(let {x,z,lo,hi,r,ids} of groups.values()){
        c.cells.push({x,z,y:(lo+hi)*.5,r:hypot(r,(hi-lo)*.5),offset:indices.length*4,count:ids.length});
        for(let i of ids)indices.push(i)
      }
      gl.bindVertexArray(null);c.cellIndices=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(indices))
    }
    gl.bindVertexArray(null);
    c.proxy={vao:c.mesh.vao,elements:buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(c.far)),count:c.far.length};
  }
  if(c.trees.length){
    c.forest=mesh(c.trees,null,true);
    if(software)c.samples=Float32Array.from(c.trees);
  }
  }
function retireScenery(){
 for(const c of liveObjects){
  if(residency.frame-c.last<9||hypot(c.x-eye[0],c.z-eye[2])<32)continue;
  for(const m of [c.mesh,c.forest])if(m){
   gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.vertex);if(m.elements)gl.deleteBuffer(m.elements)
  }
  if(c.proxy)gl.deleteBuffer(c.proxy.elements);
  if(c.cellIndices)gl.deleteBuffer(c.cellIndices);
  c.mesh=c.forest=c.proxy=c.cells=c.cellIndices=c.samples=null;
  liveObjects.delete(c);residency.sceneDrops++;
  residency.sceneBytes-=c.v.byteLength+c.index.byteLength+c.far.byteLength+c.trees.byteLength
 }
 Object.assign(residency,{scenePages:liveObjects.size,collisionPages:surfaces.size,collisionLoads:contactStats.loads,collisionDrops:contactStats.drops})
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
  if(pair38){
    // A connected, rising sheet over the dry DEM. Its signed shore
    // distance tapers into dry land and leaves the city and dike clear.
    for(let z=6;z<26;z+=4)for(let x=60;x<88;x+=4){
      const start=idx.length,origin=v.length/6;
      for(let j=0;j<=32;j++)for(let i=0;i<=32;i++){
        const u=x+i/8,w=z+j/8,d=rainy(u,w);
        v.push(u,0,w,-1,d,0);
        const k=origin+j*33+i;
        if(i<32&&j<32&&d<1.55)idx.push(k,k+33,k+1,k+1,k+33,k+34)
      }
      if(idx.length>start)wetTiles.push({x:x+2,z:z+2,start,count:idx.length-start,flood:true})
    }
  }
  return mesh(v,idx,false,true);
})();
let wetRanges=[];
function waterVisibility(){
  wetRanges=[];
  for(const tile of wetTiles){
    if(tile.flood&&!flood38)continue;
    let x=tile.x-eye[0],y=.78-eye[1],z=tile.z-eye[2];
    const dot=v=>x*v[0]+y*v[1]+z*v[2],d=dot(front),r=6.2;
    if(d< -r||abs(dot(right))*lens[0]>d+r*hypot(1,lens[0])||abs(dot(up))*lens[1]>d+r*hypot(1,lens[1]))continue;
    const tail=wetRanges.at(-1);
    if(tail&&tail.start+tail.count===tile.start)tail.count+=tile.count;
    else wetRanges.push({...tile})
  }
}
function drawWater(){
 if(reviewMode==="forms")return;
  if(!wetRanges.length)return;
  gl.depthMask(false);bind('water',1);gl.bindVertexArray(waterMesh.vao);
  for(let r of wetRanges)gl.drawElements(gl.TRIANGLES,r.count,gl.UNSIGNED_INT,r.start*4);
  gl.depthMask(true)
}
// Keep the shared DEM. Rebuild evicted vertex buffers from it on demand.
const residency={tiles:0,loads:0,evicted:0,frame:0,sceneLoads:0,sceneDrops:0,sceneBytes:0,scenePeak:0,sunUpdates:0};
function reliefTile(x,z){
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
  return {x:x+4,z:z+4,high,low,data:v}
}
for(let z=-Z;z<Z;z+=8)for(let x=-X;x<X;x+=8){
  const tile=reliefTile(x,z);
  if(tile.high<-.1)continue;
  land.push(tile)
}
function mountTile(c){
  if(c.mesh)return;
  const v=c.data||reliefTile(c.x-4,c.z-4).data;
  c.mesh=mesh(v,tileIndices,false,true);
  c.data=null;residency.tiles++;residency.loads++
}
function retireTiles(){
  // The cached sun depth map survives eviction. Rebuild on date or snow changes.
  let budget=3;
  for(const c of land){
    if(c.ext)continue;
    let d=(eye[0]-c.x)**2+(eye[2]-c.z)**2;
    if(!c.mesh&&budget&&d<24**2){mountTile(c);budget--}
    if(!c.mesh||d<64**2||residency.frame-(c.seen??-9)<6)continue;
    gl.deleteVertexArray(c.mesh.vao);gl.deleteBuffer(c.mesh.vertex);
    c.mesh=null;residency.tiles--;residency.evicted++
  }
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
    let simple=mirror===-1||range(c)>62;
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
let nearDepth=.145,eye,right,up,front,lens,span,now=0,dirtyShadow=true;
let initialized=false;
function camera(){
  let [,,l,a,b]=cam;
  span=l;
  let dx=sin(a),dz=cos(a),t=cos(b),s=sin(b);

  eye=eyeAt(cam,cameraY);nearDepth=mix(.048,.145,ease(.075,.115,clearance(eye)));
  right=[dz,0,-dx];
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
  let u=programs[mode+(mirror===0?'Shadow':'')];
  gl.useProgram(u.p);
  gl.uniform1f(u.nearDepth,nearDepth);gl.uniform1f(u.stage38,flood38);
  if(mode==='water')gl.uniform2f(u.mirrorScale,viewWidth/canvas.width,viewHeight/canvas.height);
  gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.right,right);gl.uniform3fv(u.up,up);gl.uniform3fv(u.front,front);
  gl.uniform2fv(u.lens,lens);gl.uniform1f(u.mirror,mirror);gl.uniform1f(u.season,season);
  gl.uniform1f(u.clock,now);gl.uniform1f(u.span,span);gl.uniform1f(u.dusk,dusk);gl.uniform1f(u.quick,mirror===-1?1:0);
}
function draw(m){
  gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.elements);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);
}
// Bin coarse scenery once. Only the static shadow pass spans the full atlas.
function spatial(list){
  const bins=new Map();
  for(const item of list){
    const k=floor(item.x/16)+1024*floor(item.z/16);
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(item)
  }
  return radius=>{
    if(radius>170)return list;
    let out=[];
    for(let j=floor((eye[2]-radius)/16);j<=floor((eye[2]+radius)/16);j++)
      for(let i=floor((eye[0]-radius)/16);i<=floor((eye[0]+radius)/16);i++){
        const row=bins.get(i+1024*j);if(row)out.push(...row)
      }
    return out
  }
}
const scenery=spatial(objects),terrainBins=spatial(land);
// Fixed texel scale, moving valid rectangle. The halo includes offscreen
// casters and the sun's displacement of high ridges on the receiving plane.
let sunWindow=null;
function sunCaster(c){
 const [x,z,r]=sunWindow;
 return abs(c.x-x)<r+26&&abs(c.z-z)<r+26
}
function refreshSun(){
 const reach=ceil(1.56*(span*2.6+36))+17;
 if(!dirtyShadow&&sunWindow){
  const [x,z,r]=sunWindow;
  if(r===512||reach+max(abs(x-eye[0]),abs(z-eye[2]))<r)return
 }
 const x=eye[0],z=eye[2],r=reach>92?512:reach+24;
 sunWindow=[x,z,r];residency.sunUpdates++;
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFbo);gl.viewport(0,0,shadowSize,shadowSize);
 const px=(u,d)=>floor((u/d+.5)*shadowSize);
 gl.enable(gl.SCISSOR_TEST);
 gl.scissor(px(x-r,258),px(z-r,196),ceil(2*r*shadowSize/258)+2,ceil(2*r*shadowSize/196)+2);
 gl.clear(gl.DEPTH_BUFFER_BIT);scene(0);gl.disable(gl.SCISSOR_TEST);
 dirtyShadow=false
}
function scene(mirror){
  const reflecting=mirror===-1,shadow=mirror===0;
  let range=span*(reflecting?1.85:2.4)+17;
  const distance=c=>hypot(eye[0]-c.x,eye[2]-c.z,eye[1]);
  const blocks=(shadow?objects.filter(sunCaster):scenery(range)).filter(c=>active(c.layer)&&(shadow||visible(c,mirror)&&distance(c)<range));
  for(const c of blocks)mountObject(c);
  bind('land',mirror);
  let tiles=shadow?land.filter(c=>!c.ext&&sunCaster(c)):terrainBins(1.65*(span*2.6+54)).filter(c=>visible(c,mirror)).sort((a,b)=>distance(a)-distance(b));
  if(software&&!shadow){
    gl.enable(gl.CULL_FACE);gl.cullFace(reflecting?gl.FRONT:gl.BACK)
  }
  if(reviewMode==="forms")tiles=[];
  for(let c of tiles){
    let d=distance(c);
    let step=shadow?2:reflecting?d<38?4:6:c.ext?6:
      d<49?1:d<88?2:d<125?3:4;
    if(software&&movingView&&!shadow&&!reflecting&&d>18)step=max(step,d>36?4:2);
    let level=levels[step];
    mountTile(c);
    if(!shadow)c.seen=residency.frame;
    gl.bindVertexArray(c.mesh.vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,level.buffer);
    gl.drawElements(gl.TRIANGLES,level.count,gl.UNSIGNED_INT,0);
  }
  if(software&&!shadow)gl.disable(gl.CULL_FACE);
  bind('model',mirror);
  if(reviewMode!=="forms"&&mirror===1&&span<18){
    for(const c of prepareDetail(eye[0],eye[2]))if(visible(c,1))draw(c.m)
  }
  for(let c of blocks)if(c.mesh){
    let d=distance(c);
    if((shadow||reflecting||d>65)&&(c.layer==="always"||d>30&&!shadow)){
      if(c.proxy.count)draw(c.proxy);
    }else if(software&&!shadow&&!reflecting&&movingView){
      gl.bindVertexArray(c.mesh.vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,c.cellIndices);
      for(const cell of c.cells){
        let x=cell.x-eye[0],y=cell.y-eye[1],z=cell.z-eye[2],r=cell.r;
        const d=x*front[0]+y*front[1]+z*front[2];
        if(d< -r||abs(x*right[0]+z*right[2])*lens[0]>d+r*hypot(1,lens[0]))continue;
        if(abs(x*up[0]+y*up[1]+z*up[2])*lens[1]>d+r*hypot(1,lens[1]))continue;
        gl.drawElements(gl.TRIANGLES,cell.count,gl.UNSIGNED_INT,cell.offset)
      }
    }else draw(c.mesh);
  }
  bind('tree',mirror);

  if(reviewMode==="forms")return;
  if(software&&!shadow)return fullTrees(blocks,mirror,distance);
  let compact=reflecting;
  for(let c of blocks)if(c.forest){
    let d=distance(c);
    let simple=shadow||reflecting||d>62;
    if(simple!==compact){
      compact=simple;gl.uniform1f(programs[shadow?'treeShadow':'tree'].quick,simple?1:0);
    }
    gl.bindVertexArray(c.forest.vao);
    let count=c.forest.count;
    gl.drawArraysInstanced(gl.TRIANGLES,simple?6:0,simple?6:30,count);
  }
}
// CPU rasterizers use a preallocated motion target. Keep the canvas, shadow
// map, materials, reflection pass and every near silhouette throughout a zoom.
let viewWidth,viewHeight;
const motionTarget=software?{fbo:gl.createFramebuffer(),color:gl.createRenderbuffer(),depth:gl.createRenderbuffer()}:null;
function resize(){
  lastScene='';
  invalid=true;
  let factor=min(devicePixelRatio,1.75,(software?1520:2592)/innerWidth,(software?960:1620)/innerHeight);
  let w=max(2,2*round(innerWidth*factor/2)),h=max(2,2*round(innerHeight*factor/2));
  if(canvas.width===w&&canvas.height===h&&initialized)return;
  initialized=true;canvas.width=viewWidth=w;canvas.height=viewHeight=h;
  if(software){
    const f=min(1,536/w,324/h),t=motionTarget;
    t.w=max(2,2*round(w*f/2));t.h=max(2,2*round(h*f/2));
    gl.bindFramebuffer(gl.FRAMEBUFFER,t.fbo);
    for(const [rb,fmt,point] of [[t.color,gl.RGBA8,gl.COLOR_ATTACHMENT0],[t.depth,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
      gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
      gl.renderbufferStorage(gl.RENDERBUFFER,fmt,t.w,t.h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,point,gl.RENDERBUFFER,rb)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,mirrorTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,canvas.width/2,canvas.height/2,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.bindRenderbuffer(gl.RENDERBUFFER,depthBuffer);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,canvas.width/2,canvas.height/2);
}
// SwiftShader already pauses water animation at rest. Cache only completed,
// exact matches. Hardware keeps live reflections and never takes this path.
const sceneCache=new Map();
function frameCache(key,save){
  if(!software||movingView||paused)return false;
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
  residency.frame++;
  let state=[chapter,phase,hideFort,hideArmy,season===3,flood38>.72].join(',');
  if(state!==previous){dirtyShadow=true;previous=state}
  if(cut!==(chapter===2&&phase===1)){
    cut=!cut;
    for(let i=0;i<N;i++)if(westTrace[i])maps[i*4+1]=cut?westTrace[i]:0;
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,terrainTexture);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,maps);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  camera();
  const low=software&&movingView;
  viewWidth=low?motionTarget.w:canvas.width;viewHeight=low?motionTarget.h:canvas.height;
  let key=[state,flood38,...cam,cameraY,season,dusk,viewWidth,viewHeight].join(',');
  // A cache hit only restores color. Invalidate depth-dependent reuse.
  if(frameCache(key,false)){lastScene='';return}
  // Preserve static depth and opaque color. Only the water needs redrawing
  // while the camera is locked. Depth writes stay off during that pass.
  if(lastScene===key&&!dirtyShadow){
    if(!low)drawWater();return;
  }
  lastScene=key;waterVisibility();
  refreshSun();
  gl.clearColor(mix(.758,.745,dusk),mix(.793,.738,dusk),mix(.808,.731,dusk),1);
  if(wetRanges.length){
    gl.bindFramebuffer(gl.FRAMEBUFFER,reflectFbo);gl.viewport(0,0,viewWidth/2,viewHeight/2);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(-1);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,low?motionTarget.fbo:null);gl.viewport(0,0,viewWidth,viewHeight);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(1);retireTiles();retireScenery();
  drawWater();
  if(low){
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
    gl.blitFramebuffer(0,0,viewWidth,viewHeight,0,0,canvas.width,canvas.height,gl.COLOR_BUFFER_BIT,gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  frameCache(key,true);
}
// Constant lateral gain. Bound longitudinal gain as the horizon enters view.
const bound=(x,l,h)=>max(l,min(h,x));
function move(dx,dy){
  if(!dx&&!dy)return;
  const a=cam[3];
  panBy(dx*cos(a)+dy*sin(a),dy*cos(a)-dx*sin(a))
}
function panAt(start,x,y){
  let unit=cam[2]*2/(1.98*innerHeight);
  move((start.x-x)*unit,(start.y-y)*unit/max(.47,sin(cam[4])))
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
    return h-floorAt(u,v)
  }
  let step=max(.033,span/360);
  for(let t=.09; t<span*3+4;t+=step){
    if(above(t)>0)continue;
    if(t<.13)break;
    let a=t-step,b=t;
    for(let j=0;j<12;j++){let m=(a+b)*.5;if(above(m)>0)a=m;else b=m}
    return point(pickFaces(ray,(a+b)*.5))
  }
  return point(pickFaces(ray,span))
}
let anchor=null;
function scaleTo(range,p){
  let d=bound(range,1.15,182),r=d/cam[2];
  const x=p[0]+(cam[0]-p[0])*r,z=p[2]+(cam[1]-p[2])*r;
  if(x< -76||x>119||z< -86||z>83)return false;
  return travel([x,z,d,cam[3],cam[4]],p[1]+(cameraY-p[1])*r);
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
  if(pair38){
    const [group,low,high]=pair38;
    const preserve=chapter===group&&a===group&&((current===low&&b===high)||(current===high&&b===low));
    floodTarget38=Number(a===group&&b>=high&&b<=high+1||a===2&&b===3);
    floodStart38=flood38;
    floodTime38=performance.now();
    if(preserve){current=b;invalid=true;return}
    if(!floodTarget38)flood38=floodStart38=0
  }
  chapter=a;current=b;hideFort=false;
  const v=sequences[a][b];
  phase=v[6]||0;setView(v);
}
function overview(){
  let distance=min(182,max(154,144*innerHeight/innerWidth));
  setView([8,10,distance,0,PI/2,1]);
}
const order=[[0,1,2,5,6,7,3,4],[0,1,2,6,7,3,4,8,5],[0,1,2,3,4,5,6,7,8,9,10,12,11]];
function nextStop(step=1){
  const list=order[chapter];return list[(list.indexOf(current)+list.length+step)%list.length]
}
function advance(step){
  select(chapter,nextStop(step));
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
  pointers.set(id,{x,y,x0:x,y0:y,mode,moved:false});
}
canvas.onpointerdown=e=>{
  if(e.button!==0&&e.button!==2)return;
  canvas.setPointerCapture(e.pointerId);stopZoom();held.clear();
  gesture(e.pointerId,e.clientX,e.clientY,e.button===2||e.shiftKey?'orbit':'pan');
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
    orbit(atan2(t.y-v,t.x-u)-atan2(y-v,x-u),0);
    t.moved=other.moved=true;
  }else if(t.mode==='orbit')orbit((t.x-x)*.005,(y-t.y)*.004);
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
canvas.ondblclick=e=>{if(!e.shiftKey&&!window.mapGuide?.at(e.clientX,e.clientY))zoomAt(e.clientX,e.clientY,.56)};
window.onkeydown=e=>{
  if(e.target.closest?.('button')&&e.code==='Space'){e.preventDefault();e.target.blur()}
  if(e.isComposing||e.ctrlKey||e.metaKey||window.mapGuide?.open||e.target.closest?.('input,textarea,[contenteditable]'))return;
  if(e.code==='Slash'){e.preventDefault();window.mapGuide?.search();return}
  if(e.code==='KeyN'&&!e.repeat){window.mapGuide?.toggle();return}
  if(e.code==='Escape')window.mapGuide?.clear();
  if(pointers.size)return;
  if(/^Key[WASDQE]$/.test(e.code)){held.add(e.code);stopZoom()}
  if(e.repeat)return;
  if(/^Digit[1-4]$/.test(e.code))changeSeason(Number(e.code.at(-1))-1);
  if(e.code==='KeyF'){dusk=1-dusk;invalid=true;}
  if(e.code==='Space'||e.code==='ArrowRight'){e.preventDefault();advance(e.shiftKey?-1:1)}
  if(e.code==='ArrowLeft')advance(-1);
  if(e.code==='Home'){e.preventDefault();overview()}
  if(e.code==='Digit0')select(chapter,0);
  if(e.code==='KeyO'){select(1,0);changeSeason(0);setView([8,0,154,0,1.565,1]);}
  if(e.code==='KeyV'){phase=phase?0:1;invalid=true}
  if(e.code==='KeyT'){hideArmy=!hideArmy;invalid=true}
  if(e.code==='KeyH'){hideFort=!hideFort;invalid=true}
  let k=['KeyZ','KeyX','KeyC'].indexOf(e.code);
  if(k>=0){changeSeason([1,0,2][k]);select(k,0)}
};
window.onkeyup=e=>held.delete(e.code);
window.onblur=()=>{held.clear();pointers.clear();stopZoom()};
let last=0,paused=false,lastPose='',first=true;
function animate(ms){
  requestAnimationFrame(animate);
  if(paused||document.hidden)return;
  metrics.begin();
  let dt=min(.09,(ms-last)*.001);last=ms;
  if(flood38!==floodTarget38){
    const t=sat((ms-floodTime38)/3500);
    flood38=t===1?floodTarget38:mix(floodStart38,floodTarget38,t*t*(3-2*t));
    invalid=true
  }
  if(held.size&&!pointers.size){
    const key=k=>Number(held.has('Key'+k)),speed=dt*cam[2]*.56;
    move((key('D')-key('A'))*speed,(key('S')-key('W'))*speed);
    orbit((key('E')-key('Q'))*dt,0);stopZoom();
  }
  if(anchor){
    let next=mix(cam[2],goal[2],1-exp(-dt*19));
    if(abs(next-goal[2])<goal[2]*.0006)next=goal[2];
    if(!scaleTo(next,anchor.p)||cam[2]===goal[2])stopZoom();
  }
  const pose=cam.join(',')+','+cameraY,changed=lastPose!==''&&pose!==lastPose;
  lastPose=pose;
  if(changed)settle=ms+(software?245:50);
  const moving=changed||movingView&&ms<settle&& !invalid;
  if(!changed&&!invalid&&moving===movingView&&(software||moving||ms-now*1000<32))return metrics.end(ms,false,changed);
  movingView=moving;
  now=first?.375:ms*.001;
  invalid=false;render();window.mapGuide?.draw();
  metrics.end(ms,true,changed);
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
