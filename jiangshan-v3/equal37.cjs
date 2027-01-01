// Compare every semantic scene buffer from the two packed HTMLs (no GL).
const assert=require('node:assert/strict'),fs=require('fs'),{bytes}=require('./profile37.cjs');
const digest=data=>require('node:crypto').createHash('sha256').update(data).digest('hex');
function scene(key,old){
 const data=bytes(key,old),script=[...data.toString().matchAll(/<script>([\s\S]*?)<\/script>/g)].map(t=>t[1]).find(a=>a.includes('const chunks='));
 const w=Function(script+';return {height,water,road,pad,maps,hydro,fields,W,S,X,Z,chunks,seed,circuits,buildings37,roads,crossings,roots,wallRecords}')();
 w.sha=digest(data);w.bytes=data.length;
 return w
}
for(const key of process.argv.slice(2)){
 const a=scene(key,true),b=scene(key,false),bad=[],sizes={};
 const report={before:a.sha,after:b.sha,bytes:[a.bytes,b.bytes],sizes,bad};
 for(const name of ['height','water','road','pad','maps','hydro','fields']){
  const u=a[name],v=b[name],stride=u.length/a.height.length;
  sizes[name]=u.length;assert.equal(u.length,v.length);
  if(digest(u)===digest(v))continue;
  let diff=0,example=[],minX=999,maxX=-999,minZ=999,maxZ=-999;
  for(let i=0;i<u.length;i++)if(!Object.is(u[i],v[i])){
   diff++;
   const j=Math.floor(i/stride),x=j%a.W/a.S-a.X,z=Math.floor(j/a.W)/a.S-a.Z;
   minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);
   if(example.length<1)example.push([x,z,i%stride,u[i],v[i]])
  }
  bad.push([name,diff,minX,maxX,minZ,maxZ,example])
 }
 for(const name of ['circuits','buildings37','roads','crossings','roots','seed']){
  if(JSON.stringify(a[name])!==JSON.stringify(b[name]))bad.push([name])
 }
 // Unused parent walls outside the strip are never drawn. Compare the
 // registered edges and the active map's triangles and contact geometry.
 const edges=w=>w.circuits.flatMap(c=>c.edges.map(i=>w.wallRecords[i]));
 if(JSON.stringify(edges(a))!==JSON.stringify(edges(b)))bad.push(['edges']);
 if(JSON.stringify([...a.chunks.keys()])!==JSON.stringify([...b.chunks.keys()]))bad.push(['order']);
 for(const name of ['v','index','far','trees']){
  const example=[];let errors=0; sizes[name]=0;
  for(const [id,c] of a.chunks){
   const src=c[name],dst=b.chunks.get(id)?.[name]||[];
   sizes[name]+=src.length;
   const view=t=>(name==='index'||name==='far')?Uint32Array.from(t):Float32Array.from(t);
   const u=view(src),v=view(dst);
   if(Buffer.from(u.buffer).equals(Buffer.from(v.buffer)))continue;
   errors++;if(example.length<3){const i=u.findIndex((x,j)=>!Object.is(x,v[j]));example.push([id,u.length,v.length,i,u[i],v[i]])}
  }
  if(errors)bad.push([name,errors,example])
 }
 console.log(key,JSON.stringify(report).slice(0,1450));
 if(bad.length)process.exitCode=1;
 else fs.writeFileSync('evidence/v37/'+key+'/performance/equal.json',JSON.stringify(report,null,1))
}
