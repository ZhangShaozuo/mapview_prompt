const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const base='evidence/v39/',k=process.argv[2]||'three',dir=base+'speed/';
const name=require('./'+k+'.cjs').name+'整肃试游.html';
function inspect(file){
 const s=fs.readFileSync(file,'utf8'),code=Array.from(s.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
 const stages={};
 const world=new Function('heightAudit',code.slice(0,k==='three'?7:1).join('\n')+
 '\nreturn {height,water,road,hydro,maps,fields,pad,grade,seed,chunks,wallRecords,circuits,roads,crossings,log39'+(k==='three'?',throatBed39,natural':'')+'}')( (id,v)=>{stages[id]=sha(v)});
 const {chunks,...fields}=world;
 for(let [n,v] of Object.entries(fields))fields[n]=sha(ArrayBuffer.isView(v)?v:JSON.stringify(v));
 const list={};
 for(let [id,c] of chunks)list[id]=Object.fromEntries(['v','index','far','trees'].map(n=>[n,sha((n==='v'||n==='trees'?Float32Array:Uint32Array).from(c[n]))]));
 return {sha:sha(s),bytes:Buffer.byteLength(s),stages,fields,list}
}
const military=process.argv.includes('--garrison');
const old=inspect(military?dir+'garrison.html':k==='three'?dir+'prior.html':base+k+'/'+name),next=inspect(dir+(k==='three'?'fast':k)+'.html');
const mismatch=[];
for(const part of ['stages','fields','list']){
 for(let key of new Set([...Object.keys(old[part]),...Object.keys(next[part])])){
  if(JSON.stringify(old[part][key])!==JSON.stringify(next[part][key]))mismatch.push([part,key])
 }
}
console.log(old.bytes,next.bytes,Object.keys(next.list).length,mismatch.length,mismatch.slice(0,10));
assert.equal(mismatch.length,0);
fs.writeFileSync(dir+(military?'garrison':k)+'-geometry.json',JSON.stringify({before:old.sha,after:next.sha,bytes:[old.bytes,next.bytes],stages:next.stages,fields:next.fields,count:Object.keys(next.list).length,mesh:sha(JSON.stringify(next.list)),mismatch},null,1));
