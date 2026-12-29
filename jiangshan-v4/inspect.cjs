const fs=require('node:fs'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright'),sharp=require('sharp');
(async()=>{
 let [tag,...jobs]=process.argv.slice(2);
 let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
 try{
 let pg=await b.newPage({viewport:{width:+process.env.W||1440,height:+process.env.H||810}});
 pg.on('console',m=>{if(!m.text().includes('stall'))console.log(m.text().slice(0,400))});pg.on('pageerror',m=>console.log(m.stack||m));
 await pg.goto(pathToFileURL('江山行-天下.html').href,{timeout:120000});await pg.waitForFunction('window.stats||typeof ready!=="undefined"&&ready',null,{timeout:20000});
 console.log(await pg.evaluate(()=>{paused=true;return [stats,navigator.userAgent,gl.getError(),[map.width,map.height],boxes.length]}));
 for(let j of jobs){
  let [n,r,a,p,x,z,no]=j.split(',');
  let params=await pg.evaluate(([n,r,a,p,x,z,no])=>{
    if(n==='天下')home();else goTo(byName.get(n),+r||undefined);
    if(a)cam.yaw=+a;if(p)cam.tilt=+p;cam.x+=+x||0;cam.z+=+z||0;
    if(names===!!no)toggle();quick=false;sizeMap();render();labels();
    return [cam,gl.getError(),boxes.map(b=>b[4].name).slice(0,16)]
  },[n,r,a,p,x,z,no]);
  let data=await pg.screenshot({type:'jpeg',quality:90,timeout:90000});
  let filename=tag+'-'+n+(no?'-off':'');
  fs.writeFileSync(filename+'.jpg',data);await sharp(data).resize(766).toFile(filename+'.png');
  console.log(j,JSON.stringify(params))
 }
 if(process.env.COST)console.log(await pg.evaluate(()=>{
  let values={};
  for(let [n,r] of [['天下',2690],['成都',12],['剑阁',21],['江陵',30],['襄阳',17]]){
    if(n==='天下')home();else goTo(byName.get(n),r);quick=true;sizeMap();
    let start=performance.now();for(let i=0;i<8;i++){pan(14,2);render();labels();gl.readPixels(10,10,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}
    values[n]=(performance.now()-start)/8
  }
  return values
 }))
 }finally{await b.close()}
})()
