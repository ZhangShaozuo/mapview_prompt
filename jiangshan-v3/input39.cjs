// Exercise the release file in isolation through its own controls.
const fs=require('node:fs'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict');
const k=process.argv[2]||'three',file=process.env.STUDY39||'江山行-'+require('./'+k+'.cjs').name+'.html';
const home=(process.env.PROBE40?'evidence/v39/speed/probe/':'evidence/v39/')+k+'/',bytes=fs.readFileSync(file);
const sha=require('crypto').createHash('sha256').update(bytes).digest('hex');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'jsx-navigation-')),url=path.join(tmp,'地图.html');
 try{
 fs.writeFileSync(url,bytes);
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}});
 const errors=[],poses=[],search=[],status=[];
 p.on('pageerror',e=>errors.push(e.message));
 const wait=()=>p.waitForFunction('!first&&!movingView&&!anchor&&!invalid&&!document.getElementById("poster")');
 await p.goto(pathToFileURL(url).href,{timeout:120000});await wait();
 const compass=()=>p.evaluate(()=>[cam[3],cam[4],getComputedStyle(document.getElementById('needle')).transform,gl.getError(),clearance(eye)]);
 for(const [width,height] of [[1280,720],[1542,810],[896,744]]){
  await p.setViewportSize({width,height});
  for(let i=0;i<4;i++){
   await p.evaluate(i=>setView([0,0,56,.35+i*Math.PI/2,.56+.179*i,1]),i);
   await wait();const row=await compass();
   const m=row[2].match(/matrix\((.*)\)/)?.[1].split(',').map(Number);
   assert(m&&Math.abs(m[0]-Math.cos(row[0]))<.002&&Math.abs(m[1]-Math.sin(row[0]))<.002);
   await p.click('#compass');await wait();const reset=await compass();
   assert(Math.abs(reset[0])<.001);
   poses.push({width,height,row,reset})
  }
 }
 await p.setViewportSize({width:1280,height:720});
 for(const key of ['Home','n','g','g','n','1','2','3','4','f','f','F3','F3','Home']){
  await p.keyboard.press(key);await wait();
  status.push([key,...await p.evaluate(()=>[season,dusk,atlas.enabled,document.getElementById('ui').hidden,document.getElementById('metrics').hidden,cam[3],gl.getError()])])
 }
 assert(status[0][2]===status[1][2]);assert(status[0][3]!==status[1][3]);assert(status[2][4]&&!status[3][4]);
 assert.deepEqual(status.slice(5,9).map(s=>s[1]),[0,1,2,3]);assert(status[9][2]!==status[10][2]);
 assert(!status[11][5]&&status[12][5]);assert(status.every(s=>s.at(-1)===0));
 if(k==='heluo'){
  const text='东汉盛时原貌·推想复原（非211年实景）';
  const verify=async name=>{
   await wait();const era=p.locator('#luoyang-era');
   assert.equal(await era.textContent(),text);assert(await era.isVisible(),name);
   const rect=await era.boundingBox();
   assert(rect.y>0&&rect.x>=0&&rect.width<1280);
   await p.screenshot({path:home+name+'.jpg',quality:93})
  };
  await p.evaluate(()=>select(1,1));await verify('period-tour');
  await p.keyboard.press('Home');await wait();assert(!(await p.isVisible('#luoyang-era')));
  await p.evaluate(()=>setView([73,-11,11,.2,.64,.5]));await verify('period-free');
  await p.keyboard.press('Slash');await p.fill('#query','洛阳');await p.keyboard.press('Enter');
  await verify('period-card');assert((await p.textContent('#note')).includes(text));
  await p.keyboard.press('Escape');
  const aliases=await p.evaluate(()=>atlas.points.map(t=>[t.name,t.alias]));
  assert(aliases.find(([n,a])=>n==='砥柱山'&&a.includes('抵柱')));
  assert(!aliases.some(([n])=>n==='秦函谷关'))
 }
 const entries=await p.evaluate(()=>atlas.points.map(({name,alias,x,z,kind,rank,description})=>({name,alias,x,z,kind,rank,description})));
 for(const {name} of entries){
  await p.keyboard.press('Slash');await p.fill('#query',name);await p.keyboard.press('Enter');await wait();
  const card=await p.textContent('#note h2');
  const row=await p.evaluate(()=>[clearance(eye),gl.getError()]);
  search.push({name,card,row});await p.keyboard.press('Escape')
 }
 fs.writeFileSync(home+'input.json',JSON.stringify({sha,poses,search,status,errors,entries},null,1));
 console.log(k,'navigation',poses.length,'lookup',search.length,search.filter(s=>s.name!==s.card||s.row[0]<=0||s.row[1]),errors);
 assert.deepEqual(errors,[])
 }finally{await browser.close();fs.unlinkSync(url);fs.rmdirSync(tmp)}
})().catch(e=>{console.error(e.stack.slice(0,480));process.exitCode=1})
