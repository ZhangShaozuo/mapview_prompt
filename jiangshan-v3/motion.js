'use strict';
// Index substantial faces once, before render.js releases CPU mesh data.
// Keep both triangles of each face for exact roof picking and near-plane clearance.
const surfaces=new Map(), cellKey=(x,z)=>floor(x*2)+1024*floor(z*2);
for(const {v,layer} of chunks.values()){
  for(let i=0;i<v.length;i+=32){
    const kind=v[i+7];
    if(kind===1&&layer!=='gate'&&layer!=='span'&&layer!=='always')continue;
    let x=Infinity,z=x,y=x,X=-x,Y=X,Z=X;
    for(let j=i;j<i+32;j+=8){
      x=min(x,v[j]);X=max(X,v[j]);y=min(y,v[j+1]);Y=max(Y,v[j+1]);z=min(z,v[j+2]);Z=max(Z,v[j+2])
    }
    if(kind===1&&max(X-x,Y-y,Z-z)<.09)continue;
    const p=new Float32Array(12);
    for(let j=0;j<4;j++)for(let k=0;k<3;k++)p[3*j+k]=v[i+j*8+k];
    const f={layer,x,X,y,Y,z,Z,p};
    for(let u=floor(2*x);u<=floor(2*X);u++)for(let w=floor(2*z);w<=floor(2*Z);w++){
      let key=u+1024*w;
      if(!surfaces.has(key))surfaces.set(key,[]);
      surfaces.get(key).push(f)
    }
  }
}
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function faceTest(p,x,y,z,ray,limit){
  // Ray intersection for picking, squared distance for collision.
  const a=[x-p[0],y-p[1],z-p[2]],edge=i=>[p[i]-p[0],p[i+1]-p[1],p[i+2]-p[2]];
  let u=edge(3);
  for(let i of [6,9]){
    let v=edge(i),n=cross3(u,v),nn=dot3(n,n);
    if(nn>1e-16){
      let h=dot3(a,n),t=ray?-h/dot3(ray,n):0;
      if(!ray||t>0&&t<limit){
        const q=ray?a.map((r,j)=>r+ray[j]*t):a;
        let b=dot3(cross3(q,v),n),c=dot3(cross3(u,q),n);
        if(b>=0&&c>=0&&b+c<=nn)limit=min(limit,ray?t:h*h/nn);
        else if(!ray){
          for(let [j,k] of [[0,i-3],[i-3,i],[i,0]]){
            let dx=p[k]-p[j],dy=p[k+1]-p[j+1],dz=p[k+2]-p[j+2];
            let l=x-p[j],m=y-p[j+1],r=z-p[j+2];
            let f=sat((dx*l+dy*m+dz*r)/(dx*dx+dy*dy+dz*dz||1));
            limit=min(limit,(l-f*dx)**2+(m-f*dy)**2+(r-f*dz)**2)
          }
        }
      }
    }
    u=v
  }
  return limit
}
function pickFaces(ray,limit){
  let last=null;
  for(let t=0;t<=limit+.12;t+=.12){
    let key=cellKey(eye[0]+t*ray[0],eye[2]+t*ray[2]);
    if(last===key)continue;
    last=key;
    for(const f of surfaces.get(key)||[])if(active(f.layer))limit=faceTest(f.p,...eye,ray,limit);
  }
  return limit
}
// Same diagonal as the near terrain index buffer.
function floorAt(x,z){
  let u=min(W-1.001,max(0,(x+X)*S)),v=min(H-1.001,max(0,(z+Z)*S));
  const i=floor(u)+floor(v)*W;u-=floor(u);v-=floor(v);
  const h=u+v<=1?height[i]*(1-u-v)+height[i+1]*u+height[i+W]*v:
    height[i+W+1]*(u+v-1)+height[i+1]*(1-v)+height[i+W]*(1-u);
  return sample(water,x,z)<0?max(h,head(x,z)+(season===1?.044:0)):h
}
function clearance([x,y,z]){
  if(y>11)return 1;
  const r=.115;
  let gap=y-floorAt(x,z);
  for(const [u,v] of [[.04,0],[-.04,0],[0,.04],[0,-.04]])
    gap=min(gap,y-floorAt(x+u,z+v));
  if(gap<0)return gap;
  let limit=r*r;
  for(let i=floor((x-r)*2);i<=floor((x+r)*2);i++)for(let j=floor((z-r)*2);j<=floor((z+r)*2);j++){
    for(const f of surfaces.get(i+j*1024)||[]){
      if(f.x>x+r||f.X<x-r||f.y>y+r||f.Y<y-r||f.z>z+r||f.Z<z-r||!active(f.layer))continue;
      limit=faceTest(f.p,x,y,z,null,limit)
    }
  }
  return min(gap,sqrt(limit))
}
function eyeAt([x,z,l,a,b],h){
  return [x+sin(a)*cos(b)*l,h+sin(b)*l,z+cos(a)*cos(b)*l]
}
// Sweep the actual orbit arc or translation. On contact consume input, so
// reversing the mouse immediately backs away even after a very large drag.
function travel(next,h=cameraY){
  const start=cam,baseY=cameraY;
  let from=eyeAt(start,baseY),to=eyeAt(next,h);
  const arc=max(start[2],next[2])*(abs(next[3]-start[3])+abs(next[4]-start[4]));
  const length=max(arc,hypot(...from.map((v,i)=>to[i]-v)));
  if(!length)return true;
  if(min(from[1],to[1])>11){cam=next;cameraY=h;return true}
  let steps=ceil(length/.028),gap=clearance(from);
  for(let i=1;i<=steps;i++){
    let t=i/steps,v=i===steps?next:start.map((x,k)=>mix(x,next[k],t)),y=i===steps?h:mix(baseY,h,t);
    let d=clearance(eyeAt(v,y));
    if(d<gap-1e-7&&d<.074){
      const f=ease(.043,.074,gap);
      if(f<.001)return false;
      v=cam.map((x,k)=>mix(x,v[k],f));y=mix(cameraY,y,f);
      d=clearance(eyeAt(v,y));
      if(d>=.043){cam=v;cameraY=y}
      return false
    }
    gap=d;cam=v;cameraY=y
  }
  return true
}
function panBy(dx,dz){
  function shift(x,z){
    return travel([bound(cam[0]+x,-76,119),bound(cam[1]+z,-86,83),...cam.slice(2)])
  }
  const x=cam[0],z=cam[1];
  if(!shift(dx,dz)&&dx&&dz){
    shift(x+dx-cam[0],0);shift(0,z+dz-cam[1])
  }
}
function orbit(da,db){
  if(!da&&!db)return;
  let v=cam.slice();v[3]+=da;v[4]=bound(v[4]+db,minPitch,maxPitch);
  if(!travel(v)&&da&&db)travel([...cam.slice(0,4),v[4]])
}
