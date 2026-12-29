// Replay identical zoom stops against an archived or current packed file.
// FREEZE stages apply cumulatively to the V3.1 source in a temporary copy only.
const fs=require('node:fs'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const old=!!process.env.FILE, html=fs.readFileSync(process.env.FILE||'江山行-三道.html','utf8');
 const b=await chromium.launch({channel:'chrome'}),tmp='transition-'+process.pid+'.html';
 try{
 const data={};
 const page=await b.newPage({viewport:{width:1920,height:1080},offline:true});
 await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
 let source=html;
 for(const stage of old?['original','size','reflection','terrain','objects','labels']:['current']){
   if(stage==='size')source=source.replace('movingView?1410:','').replace('movingView?864:','');
   if(stage==='reflection')source=source.replace('if(!movingView){','{').replace("movingView&&mode==='water'","false");
   if(stage==='terrain')source=source.replace('else if(movingView&&!shadow&&!reflecting)','else if(false)');
   if(stage==='objects')source=source.replace('movingView?24:','').replace('movingView?27:','');
   fs.writeFileSync(tmp,source);
   await page.goto(pathToFileURL(tmp).href+'?'+stage,{timeout:150000});
   data[stage]=await page.evaluate(stage=>{
     const thumb=document.createElement('canvas');thumb.width=320;thumb.height=180;
     const ctx=thumb.getContext('2d',{willReadFrequently:true});
     const rows=[];atlas.show(stage!=='labels');
     function frame(move){
       let start=performance.now();
       movingView=move;resize();now=.375;render();atlas.draw();
       gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
       const ms=performance.now()-start;
       ctx.drawImage(canvas,0,0,320,180);
       return {ms,p:ctx.getImageData(0,0,320,180).data}
     }
     for(let [a,b] of [[2,12],[0,1],[2,1]]){
       select(a,b);changeSeason(2);frame(false);
       let initial=cam[2],point=zoomPivot(960,540);
       for(let k of [.82,.64,.82,1,1.26,1]){
         scaleTo(k*initial,point);
         let motion=frame(true),still=frame(false),sum=0,large=0;
         for(let i=0;i<still.p.length;i+=4){
           let diff=0;
           for(let j=i;j<i+3;j++)diff+=Math.abs(still.p[j]-motion.p[j])/3;
           sum+=diff;if(diff>20)large++
         }
         rows.push({a,b,k,move:motion.ms,rest:still.ms,mean:sum/57600,large:large/57600,error:gl.getError()})
       }
     }
     return rows
   },stage);
   console.log(stage,[0,6,12].map(i=>data[stage].slice(i,i+6).reduce((s,r)=>s+r.mean/6,0)));
 }
 fs.writeFileSync('compare/v32/'+(old?'before':'after')+'/transition.json',JSON.stringify(data,null,2));
 }finally{await b.close();if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
})().catch(e=>{console.error(e);process.exitCode=1})
