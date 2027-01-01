// Compare before precinct planting, after the forest and grading passes.
const fs=require('node:fs'),read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n'),save=(f,s)=>fs.writeFileSync(f,s);
const old=require('child_process').execFileSync('git',['-c','safe.directory='+require('path').resolve('..').replaceAll(require('path').sep,'/'),'show','47af2e3:jiangshan-v3/model.js'],{encoding:'utf8'});
function compare(s){return new Function(read('land.js')+'\n'+s.replace('scattering=true;',"console.log('tree',treeCount,seed);scattering=true;")+';return {height,trees:[...chunks.values()].flatMap(c=>c.trees.filter((n,i)=>!(i%8)).map((x,i)=>x+","+c.trees[i*8+2]))}')()}
const a=compare(old),b=compare(read('model.js')),x=new Set(a.trees),y=new Set(b.trees);
let diff=0;for(let i=0;i<a.height.length;i++)if(a.height[i]!==b.height[i])diff++;
const lost=[...x].filter(i=>!y.has(i)),added=[...y].filter(i=>!x.has(i));
console.log(diff,lost.length,added.length,lost.slice(0,5));save('evidence/v37/three/land-check.json',JSON.stringify({diff,lost:lost.slice(0,50),added:added.slice(0,50),old:x.size,now:y.size},null,1));
require('node:assert/strict').equal(diff+added.length+lost.length,0);
