// Cold Chrome processes. Alternating first member balances run order.
// The two sets use exactly the packed bytes without profiling hooks.
const {run}=require('./profile37.cjs'),fs=require('fs'),assert=require('node:assert/strict');
const median=rows=>Object.fromEntries(['ms','heap','postGC'].map(k=>[k,rows.map(r=>r[k]).sort((a,b)=>a-b)[rows.length>>1]]));
(async()=>{
 for(const key of process.argv.slice(2)){
  const dir='evidence/v37/'+key+'/performance/',equal=JSON.parse(fs.readFileSync(dir+'equal.json'));
  const before=[],after=[];
  for(const idx of [0,1,1,0,0,1,1,0,0,1]){
   const row=await run(key,!idx,false);
   assert.deepEqual(row.size,[1920,1080]);assert(!row.software);
   assert.equal(row.sha,idx?equal.after:equal.before);
   if(before.length){
    assert.equal(row.version,before[0].version);assert.equal(row.device,before[0].device)
   }
   (idx?after:before).push(row);
   console.log(key,idx,Math.round(row.ms),Math.round(row.heap))
  }
  const summary={before:median(before),after:median(after)};
  console.log(key,summary);
  fs.writeFileSync(dir+'paired.json',JSON.stringify({summary,before,after},null,1))
 }
})().catch(e=>{console.error(e.stack.slice(0,480));process.exitCode=1})
