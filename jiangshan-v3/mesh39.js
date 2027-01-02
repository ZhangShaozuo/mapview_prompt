// Refine just the cells occupied by the intake. Keep the coarse vertices at
// the patch perimeter as control points. Adjacent sub-edges are collinear.
function throatTile39(c,v){
 const {x,z,w,h,k}=throat39;
 const x0=c.x-4,z0=c.z-4;
 if(x0>=x+w||x0+8<=x||z0>=z+h||z0+8<=z)return null;
 const data=Array.from(v),idx=[],fine=new Map(),D=k*S;
 function vertex(i,j){
  const key=i+j*(side*k+1);
  if(fine.has(key))return fine.get(key);
  const a=x0+i/D,b=z0+j/D,y=fine39(a,b);
  const nx=(fine39(a-1/D,b)-fine39(a+1/D,b))*D*.5,nz=(fine39(a,b-1/D)-fine39(a,b+1/D))*D*.5;
  const l=hypot(nx,nz,1),p=data.length/6;
  data.push(a,y,b,nx/l,1/l,nz/l);fine.set(key,p);
  c.high=max(c.high,y);c.low=min(c.low,y);return p
 }
 for(let j=0;j<side;j++)for(let i=0;i<side;i++){
  const a=x0+i/S,b=z0+j/S;
  if(a<x||b<z||a>=x+w||b>=z+h){
   const p=i+j*(side+1),q=p+side+1;
   idx.push(p,q,p+1,p+1,q,q+1);continue
  }
  for(let t=j*k;t<(j+1)*k;t++)for(let s=i*k;s<(i+1)*k;s++){
   const p=vertex(s,t),q=vertex(s,t+1),r=vertex(s+1,t);
   idx.push(p,q,r,r,q,vertex(s+1,t+1))
  }
 }
 return mesh(data,idx,false,true)
}
