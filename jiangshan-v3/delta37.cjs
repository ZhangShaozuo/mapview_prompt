// Compare the two packed pages, without a GPU or source regeneration.
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const key=process.argv[2],name='江山行-'+require('./'+key+'.cjs').name+'.html';
const path=require('node:path'),dir='evidence/v37/'+key+'/';
function scene(data){
 const sha=require('node:crypto').createHash('sha256').update(data).digest('hex');
 const parts=[...data.toString().matchAll(/<script>([\s\S]*?)<\/script>/g)].map(a=>a[1]);
 const script=key==='three'?parts.slice(0,7).join('\n'):parts.find(a=>a.includes('const chunks='));
 const {height,water,road,chunks,S,W,X,Z}=Function(script+';return {height,water,road,chunks,S,W,X,Z}')();
 const trees=new Map();
 for(const chunk of chunks.values()){
  const t=chunk.trees;
  for(let j=0;j<t.length;j+=8)trees.set([t[j],t[j+2],t[j+4]].join(','),t[j+3])
 }
 return {sha,height,water,road,trees,S,W,X,Z}
}
const a=scene(execFileSync('git',['-c','safe.directory='+path.resolve('..').replaceAll('\\','/'),'show','47af2e3:jiangshan-v3/'+name],{maxBuffer:1e7}));
const b=scene(fs.readFileSync(name));
const out={base:a.sha,sha:b.sha,grid:b.height.length};
assert.equal(a.sha,require('./evidence/v37/base/'+key+'/offline.json').sha256);
for(const attr of ['height','water','road']){
 const dif={count:0,peak:0};
 assert.equal(b[attr].length,a[attr].length);
 for(let i=0;i<a[attr].length;i++){
  const delta=Math.abs(a[attr][i]-b[attr][i]);if(!delta)continue;
  const x=i%b.W/b.S-b.X,z=Math.floor(i/b.W)/b.S-b.Z;
  dif.count++;dif.peak=Math.max(dif.peak,delta);
  if(!dif.box)dif.box=[x,z,x,z];
  const c=dif.box;
  c[0]=Math.min(c[0],x);c[1]=Math.min(c[1],z);c[2]=Math.max(c[2],x);c[3]=Math.max(c[3],z)
 }
 out[attr]=dif
}
const delta=(a,b)=>Array.from(a.keys()).filter(k=>!b.has(k));
const missing=delta(a.trees,b.trees),extra=delta(b.trees,a.trees);
out.stands={before:a.trees.size,after:b.trees.size,missing:missing.length,extra:extra.length,examples:[missing.slice(0,12),extra.slice(0,12)]};
fs.writeFileSync(dir+'delta.json',JSON.stringify(out,null,1));console.log(key,out.height,out.water,out.road,out.stands.before,out.stands.after,missing.length,extra.length)
