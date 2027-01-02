const fs=require('fs'),assert=require('assert');
const packed=require('./packed39.cjs')('han');
const text=packed.code.split("layer='floodFleet';").at(-1);
const fleet=JSON.parse(text.match(/ of (\[\[.*?\]\])/)[1].replace(/([,\[]-?)\./g,'$10.'));
const rows=packed.run('('+measure.toString()+')('+JSON.stringify(fleet)+')');
function measure(fleet){
 return fleet.map(([x,z,a])=>{
  let depth=1,minH=1,maxH=0;
  for(let j=-13;j<=13;j++)for(let k=-3;k<=3;k++){
   const X=x+j*.04*cos(a)-k*.047*sin(a),Z=z+j*.04*sin(a)+k*.047*cos(a);
   const h=.456*ease(-.317,.289,sample(water,X,Z))-.59*ease(-.614,.423,rainy(X,Z));
   depth=min(depth,h-ground(X,Z));minH=min(minH,h);maxH=max(maxH,h)
  }
  return {x,z,a,depth,minH,maxH}
 })
}
console.log(rows.map(t=>[t.depth,t.minH]));
assert.equal(rows.length,4);
assert(rows.every(t=>t.depth>.12&&t.minH>.434));
fs.writeFileSync(packed.dir+'draft.json',JSON.stringify({sha:packed.sha,rows},null,1));
