// Allocate to the measured number of faces. The browser still creates
// every original vertex. No off-screen culling or precision tradeoff.
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const {root,files}=require('./town39.cjs'),name=process.argv.includes('--garrison')?root+'../speed/garrison.html':process.argv.includes('--prior')?root+'../speed/prior.html':root+files.map+'.html';
const html=read(name),tags=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g));
const scripts=tags.map(m=>m[1]);
if(scripts.length!==11||!scripts[7].includes('function floorAt('))throw Error('check script order');
const {chunks,throatBed39}=new Function(scripts.slice(0,7).join('\n')+';return {chunks,throatBed39};')();
// Cache only the static sub-grid of the bottleneck, without resampling.
// Rebuild from hydro39.js every time. The parent DEM and roads remain procedural.
const packed=Buffer.from(throatBed39.buffer).toString('base64');
scripts[0]=scripts[0].replace(/ for\(let j=0;j<=V;j\+\+\)for\(let i=0;i<=U;[\s\S]*?let j=0;/,' let j=0;')
 .replace(/   const dx=\(b\[0\]-a\[0\]\)\/length,dz=[\s\S]*?   arc\+=length/,'   arc+=length')
 .replace('throatBed39=new Float32Array((U+1)*(V+1));',"throatBed39=new Float32Array(Uint8Array.from(atob('"+packed+"'),c=>c.charCodeAt(0)).buffer);");
const prepare=require('./regional37.cjs').prepare;
const {src,motion,render}=prepare(read,scripts[1],chunks,scripts[9],scripts[7]);
scripts[1]='const parentStrip37=false;\n'+src.replace('sealChunks37();','');
scripts[6]+='\nsealChunks37();';
scripts[7]=motion;scripts[9]=render;
let i=0;
const result=html.replace(/<script>[\s\S]*?<\/script>/g,()=>'<script>'+scripts[i++]+'</script>');
const verify=new Function(scripts.slice(0,7).join('\n')+';return {chunks,throatBed39};')();
const assert=require('node:assert/strict');
assert.deepEqual(verify.throatBed39,throatBed39);
for(const [id,c] of chunks){
 const other=verify.chunks.get(id);
 for(const field of ['v','index','far','trees']){
  const Type=['v','trees'].includes(field)?Float32Array:Uint32Array;
  assert.deepEqual(Type.from(c[field]),Type.from(other[field]),id+' '+field)
 }
}
console.log('identical geometry',chunks.size,throatBed39.length);
fs.writeFileSync(process.argv.includes('--apply')?name:root+'三道缓冲试验.html',result)
