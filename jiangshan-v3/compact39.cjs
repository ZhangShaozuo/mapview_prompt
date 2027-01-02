// Allocate to the measured number of faces. The browser still creates
// every original vertex. No off-screen culling or precision tradeoff.
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const {root,files}=require('./town39.cjs'),name=root+files.map+'.html';
const html=read(name),tags=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g));
const scripts=tags.map(m=>m[1]);
if(scripts.length!==11||!scripts[7].includes('function floorAt('))throw Error('check script order');
const chunks=new Function(scripts.slice(0,7).join('\n')+';return chunks;')();
const prepare=require('./regional37.cjs').prepare;
const {src,motion,render}=prepare(read,scripts[1],chunks,scripts[9],scripts[7]);
scripts[1]='const parentStrip37=false;\n'+src.replace('sealChunks37();','');
scripts[6]+='\nsealChunks37();';
scripts[7]=motion;scripts[9]=render;
let i=0;
const result=html.replace(/<script>[\s\S]*?<\/script>/g,()=>'<script>'+scripts[i++]+'</script>');
fs.writeFileSync(root+'三道缓冲试验.html',result)
