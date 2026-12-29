// Optional verification and capture. Use the same WebGL programs and keyboard tour as index.html.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  page.on('pageerror',e=>{throw e});
  await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
  await page.goto(pathToFileURL(process.env.SINGLE?'江山行-三道.html':'index.html').href,{timeout:120000});
  assert.deepEqual(await page.evaluate(()=>[chapter,current,phase,season,dusk,atlas.enabled,active('228'),active('263')]),[0,1,0,2,0,true,false,false]);
  const jobs=await page.evaluate(()=>{
    let jobs=[];
    for(let a=0;a<3;a++)for(let i=0;i<order[a].length;i++){
      let b=order[a][i],name=['bao','jie','jian'][a]+'-'+String(i+1).padStart(2,'0');
      jobs.push({a,b,name,s:[1,0,2][a]});
    }
    return jobs.concat([
      {a:2,b:2,name:'breach',hide:true,s:2},
      {a:0,b:1,name:'spring',s:0},{a:0,b:1,name:'autumn',s:2},
      {a:0,b:1,name:'dusk',s:2,f:1},{a:0,b:1,name:'winter',s:3},
      {a:1,b:0,name:'region',wide:true,s:0}
    ]);
  });
  const filter=process.argv.slice(2);
  for(let job of jobs){
   if(filter.length&&!filter.includes(job.name))continue;
   let [error,photo,pitch]=await page.evaluate(({a,b,name,s,hide=false,f=0,wide=false})=>{
    select(a,b);season=s;dusk=f;hideFort=hide;
    if(wide)setView([8,0,154,0,1.565,1]);
    now=.375;render();
    return [gl.getError(),canvas.toDataURL('image/jpeg',.856).split(',')[1],Math.asin(-front[1]).toFixed(2)];
   },job);
   assert.equal(error,0);console.log(job.name,pitch);
   if(!process.env.SINGLE){
     fs.mkdirSync('compare/tour',{recursive:true});
     fs.writeFileSync('compare/tour/'+job.name+'.jpg',Buffer.from(photo,'base64'));
   }
  }
  for(const [key,expected] of [['z',[0,0,0]],['Space',[0,1,0]],['x',[1,0,0]],['v',[1,0,1]],['c',[2,0,0]],['ArrowLeft',[2,11,1]],['Home',[2,11,1]],['0',[2,0,0]]]){
    await page.keyboard.press(key);
    assert.deepEqual(await page.evaluate(()=>[chapter,current,phase]),expected);
    if(key==='Home')assert.deepEqual(await page.evaluate(()=>cam),[8,10,154,0,Math.PI/2]);
    if(key==='0')assert(await page.evaluate(()=>cam.every((x,i)=>x===sequences[2][0][i])));
  }
  await page.keyboard.press('h');await page.keyboard.press('4');await page.keyboard.press('f');
  assert.deepEqual(await page.evaluate(()=>[hideFort,season,dusk]),[true,3,1]);
  console.log('keys OK');
 }finally{await browser.close()}
})()
