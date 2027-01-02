globalThis.season=2;
const fs=require('fs');
module.exports=k=>{
 const dir='evidence/v39/'+k+'/',src=fs.readFileSync(dir+require('./'+k+'.cjs').name+'整肃试游.html','utf8');
 const js=Array.from(src.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
 const code=(k==='three'?js.slice(0,8):[js[0],js[2]]).join('\n');
 return {dir,code,sha:require('crypto').createHash('sha256').update(src).digest('hex'),run:exp=>new Function(code+'\nreturn ('+exp+')')()}
}