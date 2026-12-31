// Verify the delivered albums without external JPEGs, exercise the controls
// and decode each original image. No WebGL context required.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const zone of process.argv.slice(2)){
   const base='evidence/v36/'+zone+'/',read=name=>JSON.parse(fs.readFileSync(base+name+'.json'));
   const sums={sheets:0,views:0,images:0,keys:[],errors:[]};
   const page=await browser.newPage({offline:true});
   page.on('pageerror',e=>sums.errors.push(String(e)));
   page.on('request',r=>{if(!/^(file:.*\.html|data:)/.test(r.url()))sums.errors.push(r.url())});
   for(const album of read('gallery')){
    await page.goto(pathToFileURL(base+album.name).href);
    const rows=await page.evaluate(async()=>{
     const list=[],byId=id=>document.getElementById(id);
     for(let i=0;i<data.length;i++){
      if(pick.selectedIndex!==i)throw Error('index');
      const row=data[i];
      for(const [id,target,img,index] of [['left',100,'pre',0],['right',0,'post',1],['raw',100,'pre',2]]){
       if(index===2&&row.frames.length<3)continue;
       byId(id).click();const v=byId(img);
       await v.decode();
       if(+bar.value!==target||v.src!==row.frames[index]||v.naturalWidth!==1280||v.naturalHeight!==720)throw Error(row.k);
      }
      byId('half').click();
      if(+bar.value!==50||byId('pre').src!==row.frames[0])throw Error('restore');
      list.push([row.k,row.frames.length]);byId('next').click()
     }
     if(pick.selectedIndex!==0)throw Error('wrap');
     return list
    });
    assert.equal(rows.length,album.views.length);
    sums.sheets++;
    for(const [k,n] of rows){sums.views++;sums.images+=n;sums.keys.push(k)}
   }
   assert.deepEqual(sums.errors,[]);
   assert.deepEqual(sums.keys,Object.keys(read('shots')));
   console.log(zone,sums.sheets,sums.views,sums.images);
   fs.writeFileSync(base+'albums.json',JSON.stringify(sums,null,1));
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
