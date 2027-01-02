const fs=require('fs'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert');
const root='evidence/v39/samples/',file=root+'门墙试作.html';
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true});
 const err=[];p.on('pageerror',e=>{err.push(e.message);console.error(e.stack.slice(0,370))});
 await p.goto(pathToFileURL(file).href,{timeout:130000});if(err.length)throw Error(err[0]);
 await p.waitForFunction('!first');
 const items=await p.evaluate(()=>window.samples39);
 const meta={sha:require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'),size:[1280,720],items,shots:{}};
 await p.locator('#bench button').nth(1).click();await p.keyboard.press('g');
 for(const s of items){
  assert(s.clearWidth>=.3936&&s.clearHeight>.319&&s.ratio<1.82);
  const n=s.id+(s.white?'-clay':'-finish')+(s.closed?'-shut':'');
  for(const [key,a,h,d,t=2,evening=0] of [['outer',.295,.234,2.18],...s.closed?[]:[['inner',2.73,.48,2.78],['whole',.69,.59,4.49]],...s.closed||s.white?[]:[['spring',.295,.234,2.18,0],['summer',.295,.234,2.18,1],['winter',.295,.234,2.18,3],['dusk',.295,.234,2.18,2,1]]]){
   const {jpg,...v}=await p.evaluate(([s,a,h,d,t,f])=>{
    window.benchLayer='bench'+(s.x*.5+s.z/8);dirtyShadow=true;changeSeason(t);dusk=f;setView([s.x,s.z,d,a,h,s.y+.32]);now=.375;render();
    return {pose:[...cam,cameraY],season,dusk,time:now,error:gl.getError(),clear:clearance(eye),jpg:canvas.toDataURL('image/jpeg',.92).split(',')[1]}
   },[s,a,h,d,t,evening]);
   assert(!v.error);meta.shots[n+'-'+key]=v;
   fs.writeFileSync(root+n+'-'+key+'.jpg',Buffer.from(jpg,'base64'))
  }
 }
 assert(!err.length);fs.writeFileSync(root+'views.json',JSON.stringify(meta,null,1));console.log(items.length,Object.keys(meta.shots).length)
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,410));process.exitCode=1})
