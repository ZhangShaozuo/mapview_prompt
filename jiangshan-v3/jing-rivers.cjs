// Confirm topology directly on the final offline grid. Sandbars may split
// the current, so do not insist that the original spline remain submerged.
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('江山行-荆江.html','utf8'),dest=(process.env.RESULT_DIR||'evidence/v36/')+'jing/';
const src=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const chunks='));
const {W,H,S,water,at,sample,landings,hulls}=Function(src+';return {W,H,S,water,at,sample,landings,hulls}')();
const points={秭归:[-82,-13],峡口:[-29,8.47],洲滩北汊:[8,29.38],洲滩南汊:[8,32.3],江陵:[47,40.53],油口:[51,43],公安:[51,46],屯候:[71.3,53],下游:[119,77],沮水:[20,1],漳水:[25.3,2],合流:[23,9],当阳:[12,-11],汉津:[92.64,-4],襄樊来水:[68,-64]};
function reach([x,z],margin){
 const marked=new Uint8Array(W*H),q=new Int32Array(W*H);
 let head=0,tail=0;
 function add(i){if(!marked[i]&&water[i]<-margin){q[tail++]=i;marked[i]=1}}
 add(at(x,z));
 while(head<tail){
  const i=q[head++];
  if(i>=W)add(i-W);if(i+W<W*H)add(i+W);
  if(i%W)add(i-1);if(i%W!==W-1)add(i+1)
 }
 return {count:tail,connected:Object.keys(points).filter(k=>marked[at(...points[k])])}
}
const runs=[0,.12].map(margin=>({margin,yang:reach(points.江陵,margin),han:reach(points.汉津,margin)}));
const town={};
for(const [name,x,z,u,v] of [['江陵',47,35.7,2.2,1.67],['公安',53,45.59,1.04,.86],['麦城',22.6,1,1.06,1.54],['夷陵',-29,5.07,1.02,.77]]){
 let nearest=Infinity;
 for(let j=-10;j<=10;j++)for(let k=-10;k<=10;k++)nearest=Math.min(nearest,sample(water,x+u*j/10,z+v*k/10));
 town[name]=nearest
}
const berths=landings.map(([x,z,a])=>{
 let closest=Infinity;
 for(const h of hulls)for(let j=0;j<=20;j++)for(let k=-10;k<=10;k++){
  const u=x+j*.0475*Math.cos(a)-h.x-k*.052*h.l*Math.cos(h.a),v=z+j*.0475*Math.sin(a)-h.z-k*.052*h.l*Math.sin(h.a);
  closest=Math.min(closest,Math.hypot(u,v))
 }
 return {x,z,closest}
});
fs.writeFileSync(dest+'channels.json',JSON.stringify({S,points,runs,town,berths},null,1));
console.log(runs.map(r=>[r.yang.connected.length,r.han.connected]),town,berths.map(t=>t.closest.toFixed(2)));
for(const r of runs){
 assert.deepEqual(r.han.connected,['汉津','襄樊来水']);
 assert.deepEqual(r.yang.connected,Object.keys(points).slice(0,-2))
}
assert(Object.values(town).every(d=>d>0));
assert(berths.every(t=>t.closest>.34))
