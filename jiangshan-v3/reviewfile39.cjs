// Validate the comparison desk in a real offline browser.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('assert'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1366,height:884},offline:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL('evidence/v39/index.html').href);
  const inventory=await p.evaluate(async()=>{
   const missing=[];
   for(let i=0;i<frames.length;i++){
    list.selectedIndex=i;show(0);
    try{await Promise.all([el('a').decode(),el('b').decode()])}catch{missing.push(frames[i])}
   }
   list.selectedIndex=0;show(0);
   return {count:frames.length,missing}
  });
  assert.deepEqual(inventory.missing,[]);assert.deepEqual(errors,[]);
  await p.click('#next');await p.keyboard.press('ArrowLeft');
  assert.equal(await p.locator('#list').evaluate(e=>e.selectedIndex),0);
  await p.mouse.move(672,346);await p.mouse.down();await p.mouse.move(889,360,{steps:7});await p.mouse.up();
  assert(+await p.inputValue('#divider')>60);
  await p.screenshot({path:'evidence/v39/desk.jpg',quality:90});
  console.log(inventory);
 }finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(0,340));process.exitCode=1})