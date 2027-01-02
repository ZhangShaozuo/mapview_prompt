// Replay the packed build. Insert observers only, before the original writes.
const packed=require('./packed39.cjs')('three');
const code=packed.code.replace('box(x(l),foot,u,.047','watch(mix(p[0],q[0],l)-sin(a)*u,mix(p[1],q[1],l)+cos(a)*u,foot,cap);box(x(l),foot,u,.047');
const phases={},posts=[];
const probe=new Function('heightAudit','watch',code+'\nreturn {fine39,ground,head,W,S,Z,at,stage39}')((k,v)=>{if(['inheritedFan','fan'].includes(k))phases[k]=v.slice()},(...t)=>posts.push(t));
const {fine39,ground,head,W,S,Z,at}=probe;
const {inheritedFan:a,fan:b}=phases,delta=[],piles=[];
for(let i=0;i<b.length;i++)if(a[i]!==b[i]){
 const x=(i-at(0,0))%W;
 const u=(x>W/2?x-W:x< -W/2?x+W:x)/S;
 const z=Math.round((i-at(0,0)-u*S)/W)/S;
 delta.push([u,z,b[i]-a[i]])
}
for(const [x,z,foot,cap] of posts)if(x< -26&&x> -56&&z>42&&z<94){
 piles.push({x,z,foot,cap,burial:fine39(x,z)-foot,clear:cap-head(x,z)})
}
const m=require('./evidence/v39/dujiangyan/final/measure.json');
const checks=m.banks.filter(t=>t.sides.some(s=>s.margin<.044)).map(({id,j,u,v})=>{
 const p=m.system[id],dx=p[j][0]-p[j-1][0],dz=p[j][1]-p[j-1][1],r=Math.hypot(dx,dz);
 // include the whole common pool and the next bank where arms coalesce
 const branches=[];
 for(let sign of [-1,1]){
   const line=[];let high=null;
   for(let i=0;i<=240;i++){
     const l=sign*i/40,x=u-l*dz/r,z=v+l*dx/r,h=fine39(x,z)-head(x,z);
     line.push([l,h]);if(high===null&&h>.044)high=l
   }
   branches.push({high,line})
 }
 return {id,j,u,v,branches}
});
const stat=[0,1,2].map(j=>[Math.min(...delta.map(a=>a[j])),Math.max(...delta.map(a=>a[j]))]);
const output={sha:packed.sha,stat,count:delta.length,piles,checks};
require('fs').writeFileSync('evidence/v39/dujiangyan/final/contact.json',JSON.stringify(output,null,1));
console.log(stat,delta.length,piles.length,Math.min(...piles.map(p=>p.burial)),checks.map(c=>c.branches.map(t=>t.high)));
if(!piles.length||piles.some(p=>p.burial<=0)||m.sha!==packed.sha)process.exitCode=1;
