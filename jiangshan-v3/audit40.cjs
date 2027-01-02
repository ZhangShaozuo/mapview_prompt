// Compare the renderer-only trial with its own immediate predecessor.
// The offline JPGs include deliberately retained legacy camera failures.
const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp');
const crypto=require('node:crypto');
const read=f=>JSON.parse(fs.readFileSync(f+'.json','utf8'));
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const root='evidence/v39/',out=root+'speed/probe/';
async function compare(k){
 const origin=root+k+'/',folder=out+k+'/',name=require('./'+k+'.cjs').name+'整肃试游.html';
 const a=read(origin+'offline'),b=read(folder+'offline'),summary=read(folder+'result');
 assert.equal(summary.previous,a.sha256);assert.equal(summary.sha,b.sha256);
 assert.equal(sha(folder+name),summary.sha);assert.equal(sha(origin+name),summary.previous);
 const raw=f=>sharp(f).removeAlpha().raw().toBuffer();
 const rows=[];
 for(const [id,r] of Object.entries(b.shots)){
  const prev=a.shots[id];assert.deepEqual(r.pose,prev.pose);
  assert.equal(r.clear,prev.clear);
  const old=origin+id+'.jpg',next=r.unchanged?old:folder+id+'.jpg';
  assert.equal(sha(next),r.image,id);
  const u=await raw(old),v=await raw(next);
  assert.equal(u.length,v.length);
  let d=0,j=0,peak=0;
  for(let i=0;i<u.length;i+=3){
   const l=Math.max(Math.abs(u[i]-v[i]),Math.abs(u[i+1]-v[i+1]),Math.abs(u[i+2]-v[i+2]));
   if(l>=16)j++;
   peak=Math.max(peak,l);d+=l
  }
  rows.push({id,range:r.pose[2],clear:r.clear,mean:d*3/u.length,peak,changed:j})
 }
 const initial=read(root+'speed/'+k+'/'+k+'-zoom'),current=read(folder+k+'-zoom');
 assert.equal(initial.sha,a.sha256);assert.equal(current.sha,b.sha256);
 const switches=initial.rows.map((t,i)=>{
   const s=current.rows[i];
   assert.deepEqual(t.pose,s.pose);
   return {limit:s.limit,angle:s.angle,prior:t.cross.most,next:s.cross.most,priorCount:t.cross.changed,nextCount:s.cross.changed}
 });
 const valid=rows.filter(r=>r.clear>=.043).sort((a,b)=>b.mean-a.mean);
 const issues=rows.filter(r=>r.clear<.043);
 fs.writeFileSync(folder+'comparison.json',JSON.stringify({previous:summary.previous,sha:summary.sha,switches,legacy:issues,valid},null,1));
 console.log(k,issues.map(r=>r.id),valid.slice(0,3).map(r=>[r.id,r.mean.toFixed(3),r.range]));
}
(async()=>{for(const k of process.argv.slice(2))await compare(k)})().catch(e=>{console.error(e.stack.slice(0,420));process.exitCode=1});
