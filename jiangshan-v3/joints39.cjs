// Static geometry from the exact page. Exercise both build states without
// modifying its executable text or forcing a campaign to change year.
const fs=require('fs'),assert=require('assert'),base='evidence/v39/';
for(const k of process.argv.slice(2)){
 const m=require('./packed39.cjs')(k);
 const build=closed=>new Function('location',m.code+'\nreturn ('+report.toString()+')()')({search:closed?'?shut':''});
 const opened=build(false),shut=build(true);
 const r={sha:m.sha,opened,shut};
 assert.deepEqual(opened.map(t=>t.name),shut.map(t=>t.name));
 for(const [i,t] of opened.entries()){
  const other=shut[i];
  assert(t.step&&other.step&&t.ports.length>=(t.pass?1:2),t.name);
  for(const [j,g] of t.ports.entries()){
   assert(!g.closed&&other.ports[j].closed,t.name);
   assert(g.clearHeight>=.286*1.15&&g.clearWidth>=.328*1.2,t.name)
  }
 }
 fs.writeFileSync(base+k+'/joints.json',JSON.stringify(r,null,1));
 const heights=opened.flatMap(t=>t.ports).map(p=>p.ratio);
 console.log(k,heights.length,Math.min(...heights),Math.max(...heights))
}
function report(){
 const cities=circuits.map(c=>({name:c.id,x:c.x,z:c.z,step:log39.stairs.find(t=>t.id===c.id),
  ports:c.ports.filter(Boolean).map(p=>{const g=log39.portals.find(t=>t.id===c.id&&t.side===p.side);return {...g,x:p.x,z:p.z}})}));
 const passes=keeps38.map(t=>({name:t.name,x:t.x,z:t.z,pass:true,step:t.step,ports:[t.gate]}));
 return cities.concat(passes)
}
