// Time marked sections on temporary copies. For distribution timings use unmodified bytes.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const {pathToFileURL}=require('url'),hash=v=>require('crypto').createHash('sha256').update(v).digest('hex');
const version='4784e72';
function bytes(key,old){
 const file='江山行-'+require('./'+key+'.cjs').name+'.html';
 return old?execFileSync('git',['-c','safe.directory='+path.resolve('..').replaceAll('\\','/'),'show',version+':jiangshan-v3/'+file],{maxBuffer:2e7}):fs.readFileSync(file)
}
function instrument(data){
 let html=data.toString();
 const marks=[['start','const {sin,cos,abs,min,max,floor'],['parentGrid','for(let j=0;j<H;j++)for(let k=0;k<W;k++){'],['parentGrade',"checkpoint('raw',natural)"],['parentTowns','for(let {x,z,r,kind} of sites){'],['parentForest','seed=253525473;'],['postForest','const deferred37=pendingShade37;'],['borderEast','let eastRestore=eastCopy();'],['borderNorth','const {offset}=edition;'],['layout','edition.layout();'],['localGrid','edition.layout();\nfor('],['terraces','envelope=height.slice();\nfor(const r of roads)benchRoad(r);'],['life','edition.life();'],['forest','for(let j=0;j<edition.scatter;j++)'],['rocks','for(let j=0;j<13200;j++)'],['roots','const roots={checked:'],['collision','const cellKey='],['render','const canvas=document.querySelector']];
 for(const [name,anchor] of marks){
  let needle=anchor;
  if(name==='parentGrid'&&!html.includes(needle))needle=html.includes('k=(X+72)*S')?'for(let j=0;j<H;j++)for(let k=(X+72)*S;k<W;k++){':'for(let j=0;j<=(Z-28)*S;j++)for(let k=0;k<W;k++){';
  if(name==='terraces'&&!html.includes(needle))needle='envelope.set(height);';
  if(!html.includes(needle))continue;
  if(name==='localGrid')html=html.replace(needle,"edition.layout();\nmeasure37('localGrid');\nfor(");
  else html=html.replace(needle,()=> 'measure37("'+name+'");\n'+needle)
 }
 return html
}
async function run(key,old,profile=true){
 const input=bytes(key,old),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'perf-')),file=path.join(tmp,'scene.html');
 fs.writeFileSync(file,profile?instrument(input):input);
 const browser=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1920,height:1080}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  if(profile)await p.addInitScript(()=>{
    window.markLog=[];window.measure37=name=>markLog.push({name,time:performance.now(),MiB:performance.memory.usedJSHeapSize/1048576})
  });
  await p.goto(pathToFileURL(file).href,{timeout:120000});
  if(errors.length)throw Error(errors[0]);
  await p.waitForFunction('typeof atlas!=="undefined"&&!first&&!document.getElementById("poster")',null,{timeout:30000});
  const out=await p.evaluate(()=>{
   const ms=performance.now(),heap=performance.memory.usedJSHeapSize/1048576;
   if(window.markLog)measure37('ready');
   return {ms,heap,software,device:gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL),size:[canvas.width,canvas.height],marks:window.markLog}
  });
  out.version=browser.version();out.bytes=input.length;out.sha=hash(input);
  const session=await p.context().newCDPSession(p);
  await session.send('HeapProfiler.collectGarbage');
  out.postGC=await p.evaluate(()=>performance.memory.usedJSHeapSize/1048576);
  if(errors.length)throw Error(errors[0]);
  return out
 }finally{await browser.close();fs.unlinkSync(file);fs.rmdirSync(tmp)}
}
module.exports={run,bytes};
if(require.main===module)(async()=>{
 for(const key of process.argv.slice(3)){
  const mode=process.argv[2],dir='evidence/v37/'+key+'/performance/';
  fs.mkdirSync(dir,{recursive:true});
  const a=await run(key,mode==='before');
  console.log(key,a.marks.map((v,i)=>[v.name,Math.round((a.marks[i+1]?.time??v.time)-v.time),Math.round(v.MiB)]));
  fs.writeFileSync(dir+mode+'.json',JSON.stringify(a,null,1))
 }
})().catch(e=>{console.error(e.stack.slice(0,450));process.exitCode=1})
