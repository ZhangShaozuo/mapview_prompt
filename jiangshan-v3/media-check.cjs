// Independent stream decode. Verify frame counts against the continuous camera exports.
const cp=require('node:child_process'),fs=require('node:fs'),assert=require('node:assert/strict');
const result=[];
for(const zone of ['three','north','south']){
 const base='evidence/'+zone+'/';
 const tracks=JSON.parse(fs.readFileSync(base+'films.json'));
 for(const [id,{frames}] of Object.entries(tracks)){
  const file=base+id+'.mp4';
  const decoded=cp.spawnSync('ffprobe',['-v','error','-threads','1','-count_frames','-show_entries',
   'stream=codec_name,width,height,r_frame_rate,duration,nb_read_frames','-of','json',file],{encoding:'utf8'});
  assert.equal(decoded.status,0);assert.equal(decoded.stderr,'');
  const {streams}=JSON.parse(decoded.stdout);
  assert.equal(streams.length,1);
  const s=streams[0];
  assert.deepEqual([s.width,s.height,s.r_frame_rate],[960,540,'24/1']);
  assert.equal(+s.nb_read_frames,frames);
  assert(Math.abs(+s.duration-frames/24)<0.001);
  result.push({file,...s});
 }
}
assert.equal(result.length,7);
console.table(result);
fs.writeFileSync('evidence/retest/video.json',JSON.stringify(result,null,2));
