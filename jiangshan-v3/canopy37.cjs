// Extract only the v3.6 occupied grid cells, not building meshes.
// The sequence of random draws for the old stand sampler depends on these cells.
const {execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
for(const key of process.argv.slice(2)){
 const name='江山行-'+require('./'+key+'.cjs').name+'.html';
 const html=execFileSync('git',['-c','safe.directory='+path.resolve('..').replaceAll('\\','/'),'show','47af2e3:jiangshan-v3/'+name],{maxBuffer:1e7}).toString();
 const code=html.split('<script>')[1].split('edition.life();')[0];
 if(!code.includes('function farmstead'))throw Error(key);
 const limit=['han','jing'].includes(key)?.16:.12;
 const record=Function(code+`
 const old=pad.slice();edition.life();
 const taken=[];for(let i=0;i<N;i++)if(pad[i]<${limit}&&old[i]>=${limit})taken.push(i);
 return {seed,taken}`)();
 fs.writeFileSync('trees-'+key+'.json',JSON.stringify(record)+'\n');
 console.log(key,record.seed,record.taken.length);
}
