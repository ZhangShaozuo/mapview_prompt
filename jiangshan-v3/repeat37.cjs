// Keep the original eight-track result even when an unusual stall prompts
// a re-run. Use a separate path and a fresh Chrome for each comparison.
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const {bytes}=require('./profile37.cjs');
const k=process.argv[2]||'north',folder='evidence/v37/fast/'+k+'/';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'repeat37-')),src=path.join(temp,'scene.html');
try{
 for(const label of ['previous','repeat']){
  const file=folder+label+'.json';
  if(fs.existsSync(file))throw Error('Archive the previous measurement before repeating '+label);
  fs.writeFileSync(src,bytes(k,label==='previous'));
  console.log(k,label);
  const env={...process.env,V37:'1',FILE:src};delete env.SOFTWARE;delete env.UNCAPPED;
  execFileSync(process.execPath,['bench.cjs','30',file,k],{stdio:'inherit',env})
 }
}finally{
 if(fs.existsSync(src))fs.unlinkSync(src);
 fs.rmdirSync(temp)
}
