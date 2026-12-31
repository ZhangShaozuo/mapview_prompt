// Quantize neither river distances nor bed heights. A file contains the
// narrow junction only. Do not force the browser to construct the parent.
exports.extract=(read,conf)=>{
 const {parent,dx,dz,box}=conf.join;
 const p=Function(require('./editions.cjs').source(parent)+';return {S,W,at,chunks,water,height,road,maps,hydro,fields}')();
 const [x0,z0,x1,z1]=box,S=p.S,w=(x1-x0)*S+1,h=(z1-z0)*S+1;
 const buf=Buffer.alloc(w*h*24);
 let pos=0;
 for(let j=0;j<h;j++){
  const first=p.at(x0+dx,z0+dz+j/S);
  for(let k=0;k<w;k++){
   const i=first+k;
   for(const key of ['height','water','road'])pos=buf.writeFloatLE(p[key][i],pos);
   for(const key of ['maps','hydro','fields'])for(let c=0;c<4;c++)buf[pos++]=p[key][4*i+c]
  }
 }
 const trees=[];
 for(const {trees:t} of p.chunks.values())for(let i=0;i<t.length;i+=8){
  const x=t[i]-dx,z=t[i+2]-dz;
  if(x<x0||x>x1||z<z0||z>z1)continue;
  trees.push(x,t[i+1],z,...t.slice(i+3,i+8))
 }
 return {box,w,h,data:buf.toString('base64'),trees:Buffer.from(new Float64Array(trees).buffer).toString('base64')}
}
