// Additional matched-scale and low-angle views. No HUD or captions baked in.
const fs=require('node:fs'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const views={
 changan:[80,-30,9.6,-.43,.81,.37],
 capital:[-34,75,9.6,-.43,.81,.37],
 west:[78.37,-30,1.23,-Math.PI/2,.097,.351],
 north:[-34,73.8,1.84,Math.PI,.125,.36],
 silk:[-35.09,78.84,1.51,3.36,.328,.345],
 split:[-45.52,55.85,7.47,-.56,.89,.12],
 bar:[-46.53,54.96,3.18,-.97,.49,.19],
 canal:[-37,68,14.9,-2.53,.756,.3],
 intake:[-43.58,57.51,4.77,-1.74,.472,.14]
};
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720},offline:true});
 await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
 await page.goto(pathToFileURL('江山行-三道.html').href);
 for(const [name,v] of Object.entries(views)){
   const jpg=await page.evaluate(v=>{
     atlas.show(false);select(2,12);changeSeason(2);setView(v);now=.375;render();
     return canvas.toDataURL('image/jpeg',.91).split(',')[1]
   },v);
   fs.writeFileSync('compare/v32/'+name+'.jpg',Buffer.from(jpg,'base64'))
 }
 console.log(await page.evaluate(()=>({bridges:crossings.slice(17),clear:sequences.map((route,a)=>route.map((v,b)=>{select(a,b);return clearance(eye)}))})))
 }finally{await browser.close()}
})()
