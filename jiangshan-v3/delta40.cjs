// Allocate the Jing River edition's geometry once. No camera or
// visibility changes. Compare the generated geometry, including water.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const area='evidence/v39/speed/probe/jing/';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function inspect(scripts){
 const r=scripts[4],i=r.indexOf('const wetTiles=[],waterMesh='),j=r.indexOf('let wetRanges=',i);
 assert(i>0&&j>i);
 const water=r.slice(i,j);
 const scene=new Function(scripts[0]+'\nconst pair38=typeof edition!=="undefined"&&edition.floodPair;function mesh(v,id){return [Float32Array.from(v),Uint32Array.from(id)]}\n'+water+'\nreturn {height,road,water,hydro,maps,chunks,wetTiles,waterMesh,circuits,buildings37}')();
 const {chunks,waterMesh,...fields}=scene;
 const signature=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,sha(ArrayBuffer.isView(v)?v:JSON.stringify(v))]));
 signature.waterMesh=waterMesh.map(sha);
 const groups={};
 for(const [key,c] of chunks)groups[key]=['v','index','far','trees'].map(n=>sha((n==='v'||n==='trees'?Float32Array:Uint32Array).from(c[n])));
 signature.chunks=sha(JSON.stringify(groups));
 return {signature,chunks,waterFaces:waterMesh[1].length/6}
}
exports.pack=html=>{
 const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
 assert.equal(scripts.length,6);
 const first=inspect(scripts);
 const {src,render,motion}=require('./regional37.cjs').prepare(read,scripts[0],first.chunks,scripts[4],scripts[2]);
 scripts[0]="'use strict';const parentStrip37=false;\n"+src;
 scripts[2]=motion;
 // gl.bufferData copies synchronously. Keep one staging array for all tiles.
 // VAOs continue to reference separate GL buffers, as in the other editions.
 const allocate='const dest=new Float32Array(4*49*49),normals=new Int8Array(dest.buffer);';
 assert(render.includes(allocate)&&render.includes('function transition39(c,v){'));
 scripts[4]=render.replace(allocate,'const dest=heightSlope40,normals=slopeBytes40;')
  .replace('function transition39(c,v){','const heightSlope40=new Float32Array(4*49*49),slopeBytes40=new Int8Array(heightSlope40.buffer);\nfunction transition39(c,v){');
 for(const code of scripts)new (require('node:vm').Script)(code);
 const last=inspect(scripts);
 assert.deepEqual(first.signature,last.signature);
 let p=0;
 const next=html.replace(/<script>[\s\S]*?<\/script>/g,()=>'<script>'+scripts[p++]+'</script>');
 const check={before:sha(html),after:sha(next),count:first.chunks.size,waterFaces:first.waterFaces,identical:last.signature};
 console.log('Jing water quads',check.waterFaces,'chunks',check.count);
 fs.writeFileSync(area+'geometry.json',JSON.stringify(check,null,1));return next
};
if(require.main===module)require('./smooth40.cjs').probe('jing');
