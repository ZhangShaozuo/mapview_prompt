const fs=require('fs'),file=process.argv[2]||'evidence/v39/speed/fast.html';
const src=Array.from(fs.readFileSync(file,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]).slice(0,8).join('\n');
globalThis.season=2;
const rows=new Function(src+'\nreturn ('+survey.toString()+')()')();
console.log(rows.filter(t=>t.gap<.017).map(t=>[t.id,t.side,t.chapter,...t.xyz.map(x=>+x.toFixed(3)),t.layer,t.gap.toFixed(3)]).slice(0,16));
if(rows.length!==14||rows.some(t=>!(t.gap>=.017)))throw Error('lane clearance');
fs.writeFileSync('evidence/v39/speed/lanes.json',JSON.stringify({sha:require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'),rows},null,1));
function survey(){
 const rows=[];
 for(const c of circuits.filter(t=>['汉城','乐城','祁山堡'].includes(t.id))){
 for(chapter=0;chapter<=2;chapter++){
  if(chapter===1&&c.id!=='祁山堡')continue;
  for(let side of [-1,1]){
   let record={id:c.id,side,chapter,gap:1};
   for(let du=0;du<=1.481;du+=.02)for(let v=-.164;v<=.165;v+=.041){
    let u=du*side,x=c.x+(c.id==='祁山堡'?v:u),z=c.z+(c.id==='祁山堡'?u:v);
    for(let h of [.08,.125,.165,.218,.25,.286]){
     const y=floorAt(x,z)+h,gap=clearance([x,y,z]);
     if(gap>=record.gap)continue;
     Object.assign(record,{gap,xyz:[x,y,z]});
     if(gap>.03)continue;
     for(let i=floor((x-.115)*2);i<=floor((x+.115)*2);i++)for(let j=floor((z-.115)*2);j<=floor((z+.115)*2);j++){
      for(const f of surfaces.get(i+j*1024)||[])if(active(f.layer)&&faceTest(f.p,x,y,z,null,.012)<=gap*gap+1e-8)record.layer=f.layer
     }
    }
   }
   rows.push(record)
  }
 }
 }
 return rows
}