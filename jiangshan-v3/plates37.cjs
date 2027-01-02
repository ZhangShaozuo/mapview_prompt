// Offline comparison. The two releases run in different empty temporary folders.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),fs=require('fs'),path=require('path');
const {execFileSync}=require('child_process'),{createHash}=require('crypto'),os=require('os');
const prototypes={three:{nz:[37,2],my:[26,1],lc:[44,.2],cd:[-34,75]},south:{dian:[-32,72]},jing:{jl:[47,35.7]}};
async function plate(browser,key,mode,folder,make,old=false){
 const name='江山行-'+require('./views36.cjs')(key).name+'.html';
 const data=old?execFileSync('git',['-c','safe.directory='+path.resolve('..').replaceAll('\\','/'),'show','47af2e3:jiangshan-v3/'+name],{maxBuffer:1e7}):fs.readFileSync(process.env.STUDY39||name);
 const sha=createHash('sha256').update(data).digest('hex'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'plate-')),file=path.join(tmp,name);
 fs.writeFileSync(file,data);fs.mkdirSync(folder,{recursive:true});
 const p=await browser.newPage({viewport:{width:1280,height:720},offline:true}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,140))});
 try{
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
  await p.goto(pathToFileURL(file).href+'?plate='+mode,{timeout:160000});
  if(errors.length)throw Error(errors.join(' '));
  await p.evaluate(()=>{atlas.show(false);changeSeason(2);dusk=0});
  const log={sha,mode,size:[1280,720],season:2,dusk:0,time:.375,shots:{}};
  const shot=async(id,pose)=>{
    const {jpg,...meta}=await p.evaluate(v=>{
      setView(v);now=.375;render();
      return {clear:clearance(eye),pose:[...cam,cameraY],error:gl.getError(),jpg:canvas.toDataURL('image/jpeg',.92).split(',')[1]}
    },pose);
    if(meta.error||errors.length)throw Error(id+' '+meta.error);
    fs.writeFileSync(folder+'/'+id+'.jpg',Buffer.from(jpg,'base64'));log.shots[id]=meta
  };
  await make(p,shot,log);
  fs.writeFileSync(folder+'/'+key+'-'+mode+'.json',JSON.stringify(log,null,1));console.log(key,mode,Object.keys(log.shots).length)
 }finally{await p.close();fs.unlinkSync(file);fs.rmdirSync(tmp)}
}
async function run(fn){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});
 try{await fn(browser)}finally{await browser.close()}
}
module.exports={plate,run};
if(require.main===module)run(async browser=>{
 for(const [key,pts] of Object.entries(prototypes)){
  if(process.argv[2]&&!process.argv.slice(2).includes(key))continue;
  for(const mode of ['before','after','forms']){
   const folder='evidence/v37/prototypes/'+mode;
   await plate(browser,key,mode,folder,async(p,shot,log)=>{
    for(const [id,[x,z]] of Object.entries(pts)){
     const y=await p.evaluate(([x,z])=>ground(x,z)+.14,[x,z]);
     await shot(id,[x,z,6.3,.295,.79,y]);
     if(mode!=='forms'){
      const v=({nz:[37,1.4],my:[26,1.58],lc:[44,.14],cd:[-33,75.81],jl:[47,36.55],dian:[-32,72]})[id];
      await shot(id+'Near',[...v,1.87,-.33,.355,y+.036]);
      const [u,w,a]=({nz:[-1.24,.472,.975],my:[.39,.35,3.1],lc:[.22,-.28,-.82],cd:[.92,.46,-.89],jl:[-1.06,1.18,1.99],dian:[-.64,-.19,-1.31]})[id];
      await shot(id+'Yard',[x+u,z+w,.876,a,.26,y+.046])
     }
    }
   },mode==='before')
  }
 }
}).catch(e=>{console.error(e.stack.slice(0,610));process.exitCode=1})
