// Read current finished pages without using the development index.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const out=process.env.RESULT_DIR||'evidence/v36/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const audit={};
 for(const key of (process.argv.length>2?process.argv.slice(2):['three','north','south'])){
  const file='江山行-'+require('./'+key+'.cjs').name+'.html';
  const p=await browser.newPage({viewport:{width:1280,height:720},offline:true});
  const errors=[];
  p.on('request',r=>{if(!/^(data|file):/.test(r.url()))errors.push(r.url())});
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
  p.setDefaultTimeout(180000);
  await p.goto(require('node:url').pathToFileURL(file).href);
  const result=await p.evaluate(key=>{
    const views=[],errors=[],names=atlas.points.map(p=>p.name);
    const checksum=()=>{let score=0;for(let i=0;i<N;i++)score+=height[i]*(17+(i%227))+water[i]*(i%29);return score};
    const before=checksum();
    const log=(v,source)=>{if(!v)errors.push(source)};
    atlas.show(false);
    for(let i=0;i<sequences.length;i++){
      select(i,1);
      for(let seasonIndex=0;seasonIndex<4;seasonIndex++){
        changeSeason(seasonIndex);
        if(key==='three'){
          log(active('gate')===!hideFort,'gate date');
          log(active('barrier')===(i===2),'door date');
          hideFort=true;log(!active('gate')&&!active('barrier'),'gate toggle');hideFort=false;
          hideArmy=true;log(!active('watch')&&!active([234,228,263][i]+''),'army toggle');hideArmy=false;
        }
        if(key==='south'){
          log(active('may')===(i===1),'may');
          log(active('settled')===(i!==1),'commandery date')
        }
        render();views.push([i,seasonIndex,gl.getError()]);
      }
    }
    if(key==='three'){
      log(!names.some(n=>n.includes('候选'))&&names.includes('街亭'),'jieting');
      log(!document.querySelector('#areaRing'),'ring');log(!names.some(n=>/[①-⑳]/.test(n)),'serial suffix')
    }
    const tests=typeof edition!=='undefined'&&edition.searchTests?edition.searchTests:key==='heluo'?['伊阙','砥柱山','弘农','陕县','函谷关','新安','洛阳','洛水','孟津','伊水','崤山','潼关']:key==='three'?['郿','槐里','汉城','乐城','祁山堡','潼关','蒲坂津','大散关','阳平关','白水关','葭萌关','兴势山','雒县','定军山','葭萌','街亭','汉中','汉水','南郑','傥骆道','子午道','陈仓道','褒斜道']:
      key==='north'?['渡仓','五原郡','九原','朔方','西河','上郡','北地','鸡鹿塞','阴山','高阙','草原','戈壁']:[ '雅砻江','朱提','泸水','五月渡泸','安上','越巂','旄牛旧道','味县','建宁','滇池县','滇池','牂牁','永昌','锦里'];
    const search={};
    for(const q of tests){
      atlas.search();const e=document.getElementById('query');e.value=q;e.oninput();
      const btn=document.querySelector('#results button');
      if(!btn){errors.push(q);document.getElementById('guide').close();continue}
      btn.click();search[q]=document.querySelector('#note h2').textContent;
      log(clearance(eye)>0,q+' eye below ground');
    }
    const after=checksum();log(before===after,'season or trip changed terrain');
    return {key,views,errors,names:names.length,search,before,after}
  },key);
  result.bytes=fs.statSync(file).size;
  result.sha256=require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  audit[key]=result;
  console.log(key,result.names,result.errors,errors);
  assert.deepEqual(errors,[]);assert(result.views.every(v=>!v[2]));
  await p.close()
 }
 for(const [k,v] of Object.entries(audit))fs.writeFileSync(out+k+'/checks.json',JSON.stringify(v,null,2));
 for(let result of Object.values(audit))assert.deepEqual(result.errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
