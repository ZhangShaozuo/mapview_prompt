// Builder for local, static scene chunks. The packer's counts are allocation
// hints only. Different floating-point decisions may emit more or fewer faces.
// Parent chunks still need translation in Float64. Detail tiles are transient.
class FaceBuffer37 {
 constructor(Type,n){this.data=new Type(n);this.length=0}
 grow(n){
  const next=new this.data.constructor(max(96,n,this.data.length*2));
  next.set(this.data);this.data=next
 }
 push(a,b,c,d,e,f,g,h){
  const i=this.length,end=i+arguments.length;
  if(end>this.data.length)this.grow(end);
  const t=this.data;
  t[i]=a;t[i+1]=b;t[i+2]=c;t[i+3]=d;t[i+4]=e;t[i+5]=f;
  if(arguments.length===8){t[i+6]=g;t[i+7]=h}
  this.length=end
 }
 finish(){return this.data.subarray(0,this.length)}
}
function makeChunk37(id,i,j){
 const t={layer,x:i*12+6,z:j*12+6,v:[],index:[],far:[],trees:[]};
 if(!parentStrip37&&reviewMode!=='forms'&&faceSizes37[id]){
  const [q,r]=faceSizes37[id];
  t.v=new FaceBuffer37(Float32Array,q*32);
  t.index=new FaceBuffer37(Uint32Array,q*6);
  t.far=new FaceBuffer37(Uint32Array,r*6)
 }
 return t
}
function sealChunks37(){
 for(const c of chunks.values()){
  if(c.v instanceof FaceBuffer37){
   c.v=c.v.finish();c.index=c.index.finish();c.far=c.far.finish()
  }
 }
}
