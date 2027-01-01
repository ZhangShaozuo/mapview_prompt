// Replay existing poses, including the hidden-environment exam. No reshuffle.
// Old captures are immutable. Save a fresh image only for a changed JPEG.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {run,plate}=require('./plates37.cjs');
const hash=buffer=>crypto.createHash('sha256').update(buffer).digest('hex');
const base='evidence/v37/',dest=base+'fast/';
run(async browser=>{
 for(const k of process.argv.slice(2)){
  const old=base+k+'/',dir=dest+k+'/',read=file=>JSON.parse(fs.readFileSync(file));
  const eq=read(old+'performance/equal.json');
  const diffs=[],poses=[],sums={};
  const compare=(rel,data)=>{
   const previous=hash(fs.readFileSync(old+rel)),current=hash(data);
   sums[rel]=current;
   if(previous!==current){
    // GPU output and JPEG compression can vary by a few levels. Preserve
    // every different pair and measure decoded luma/chroma independently.
    const img=dir+rel;
    if(!fs.existsSync(img)){
     fs.mkdirSync(require('path').dirname(img),{recursive:true});
     fs.writeFileSync(img,data)
    }
    assert.equal(hash(fs.readFileSync(img)),current);
    const decoded=execFileSync('ffmpeg',['-v','error','-i',old+rel,'-i',img,'-lavfi','psnr=stats_file=-','-f','null','-'],{encoding:'utf8'});
    const psnr=decoded.match(/psnr_avg:([.0-9]+|inf)/)[1];
    diffs.push({rel,previous,current,psnr:psnr==='inf'?'inf':Number(psnr)})
   }
  };
  for(const [folder,name] of [['','offline'],['defense/',k+'-check'],['cargo/',k+'-cargo']]){
   const ref=read(old+folder+name+'.json'),log=read(dir+folder+name+'.json');
   assert.equal(log.sha||log.sha256,eq.after);
   assert.equal(ref.sha||ref.sha256,eq.before);
   assert.deepEqual(Object.keys(ref.shots),Object.keys(log.shots));
   for(const [id,entry] of Object.entries(log.shots)){
    const rel=folder+id+'.jpg';
    if(JSON.stringify(entry.pose)!==JSON.stringify(ref.shots[id].pose))poses.push(rel);
    compare(rel,fs.readFileSync(dir+rel))
   }
  }
  for(const mode of ['detail','forms','quiet']){
   const folder=mode==='detail'?'streets/':'review/';
   const ref=read(old+folder+k+'-'+mode+'.json');
   assert.equal(ref.sha,eq.before);
   await plate(browser,k,mode,dir+'replay',async(p,shot,log)=>{
    assert.equal(log.sha,eq.after);
    for(const [id,entry] of Object.entries(ref.shots)){
     const rel=folder+id+'.jpg';
     const actual=await p.evaluate(v=>{
      setView(v);now=.375;render();
      return {pose:[...cam,cameraY],error:gl.getError(),bytes:canvas.toDataURL('image/jpeg',.92).split(',')[1]}
     },entry.pose);
     assert.equal(actual.error,0);
     if(JSON.stringify(actual.pose)!==JSON.stringify(entry.pose))poses.push(rel);
     compare(rel,Buffer.from(actual.bytes,'base64'));

    }
   })
  }
  const count=Object.keys(sums).length;
  fs.writeFileSync(dir+'frames.json',JSON.stringify({sha:eq.after,before:eq.before,count,diffs,poses,sums},null,1));
  console.log(k,count,diffs.length,poses.length,diffs.slice(0,2));
  if(diffs.some(r=>r.psnr<60)||poses.length)process.exitCode=1
 }
}).catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1})
