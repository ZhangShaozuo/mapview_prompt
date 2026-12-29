// End-to-end input test. Accepts a standalone HTML path, including a downloaded copy.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:810},offline:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!/^(file|data):/.test(r.url()))errors.push(r.url())});
 await page.goto(pathToFileURL(process.argv[2]||'江山行-天下.html').href,{timeout:90000});
 await page.waitForFunction('typeof ready!=="undefined"&&ready');
 const state=()=>page.evaluate(()=>({...cam}));
 const read=()=>page.evaluate(()=>boxes.map(b=>b[4].name));
 const settle=()=>page.waitForFunction('!dirty&&!drawn.quick&&drawn.span===cam.span&&zoomGoal===cam.span&&!drag');
 const search=async name=>{
  await page.keyboard.press('Slash');await page.fill('#query',name);await page.keyboard.press('Enter');
  await settle();assert((await page.textContent('#info h2')).includes(name));
  console.log(name,await page.textContent('#info small'),await read());
  await page.keyboard.press('Escape')
 };
 console.log('ready',await page.evaluate(()=>[stats.ready,sites.length,towns.length,crossings.length]));
 for(let s of ['洛阳','成都','建业'])assert((await read()).includes(s));
 let xy=await page.evaluate(()=>{let [a,b,c,d]=boxes.find(b=>b[4].name==='洛阳');return [(a+c)/2,(b+d)/2]});
 await page.mouse.click(...xy);assert((await page.textContent('#info h2')).includes('洛阳'));
 await page.keyboard.press('Escape');
 await search('襄阳');assert((await read()).includes('樊城'));
 let before=await state();
 await page.mouse.move(750,370);await page.mouse.down();await page.mouse.move(1010,495,{steps:10});
 await page.mouse.up();let up=await state();await page.waitForTimeout(530);await settle();
 assert.deepEqual(up,await state());assert.notEqual(up.x,before.x);
 for(let key of ['tilt','yaw','span'])assert.equal(up[key],before[key]);
 await page.keyboard.press('n');await settle();assert.equal((await read()).length,0);
 await page.click('#names');await settle();assert.deepEqual(await state(),up);
 await page.mouse.move(670,400);await page.mouse.wheel(0,-100);
 await page.waitForFunction('cam.span<9.99');await settle();assert((await state()).span<before.span);
 await page.mouse.down({button:'right'});await page.mouse.move(825,448,{steps:4});await page.mouse.up({button:'right'});
 assert.notEqual((await state()).yaw,0);
 await page.click('#north');assert.equal((await state()).yaw,0);
 await search('合肥新城');
 await page.evaluate(()=>{goTo(byName.get('合肥新城'),34);cam.x+=6;cam.z+=5});await settle();
 for(let name of ['合肥','合肥新城'])assert((await read()).includes(name));
 let report=await page.evaluate(()=>{
   const paths=['敦煌 武威 街亭 长安','长安 洛阳 邺 晋阳','幽州 辽西 襄平','青州 下邳 广陵','长安 石门 南郑 剑阁 成都','江州 三峡 江陵','宛 襄阳 樊城 夏口','寿春 合肥新城 合肥 巢湖 濡须口','建业 吴 会稽 豫章 长沙','成都 滇池 不韦','番禺 合浦 龙编 日南'];
   let visited=0,missing=[];
   for(let line of paths)for(let n of line.split(' ')){
    const s=byName.get(n);goTo(s);labels();visited++;
    if(!boxes.some(b=>b[4]===s))missing.push(n)
   }
   goTo(byName.get('襄阳'),13);let lost=[];
   for(let i=0;i<=48;i++){cam.yaw=i*PI/24;labels();if(!['襄阳','樊城'].every(n=>boxes.some(b=>b[4].name===n)))lost.push(i)}
   invalidate();return {paths:paths.length,visited,missing,lost}
 });
 console.log(report);assert.equal(report.lost.length,0);
 await page.keyboard.press('Home');await settle();assert.equal((await state()).span,2690);
 assert.equal(await page.evaluate(()=>gl.getError()),0);assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
