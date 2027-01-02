const fs=require('fs');
function lod39(s){
 return s.replace('const land=[],side=48',fs.readFileSync('morph39.js','utf8')+'\nconst land=[],side=48')
  .replace('levels[step]={buffer:', 'levels[step]={weights:step===2||step===4?transfers39(ids):null,buffer:')
  .replace('c.data=null;residency.tiles++','if(!c.fine)transition39(c,v);c.data=null;residency.tiles++')
  .replace('c.mesh=null;residency.tiles--','if(c.morph){gl.deleteBuffer(c.morph);c.morph=null}c.mesh=null;residency.tiles--')
  .replace("'mirrorScale','stage38'","'mirrorScale','stage38','morph39'")
  .replace('r=c.ext?13:c.high===undefined?11:6.3;','r=c.ext?15:c.high===undefined?12:hypot(5.66,h*.5+max(0,-c.low));')
  .replace('let step=shadow?2:reflecting?d<38?4:6:c.ext?6:\n      d<49?1:d<88?2:d<125?3:4;',`let step=shadow?2:reflecting?4:c.ext?6:d<56?1:d<112?2:4;`)
  .replace(/    if\(software&&movingView&&!shadow&&!reflecting&&d>18\).*?;/,'')
  .replace('if(!shadow)c.seen=residency.frame;',`if(!shadow)c.seen=residency.frame;
    if(!shadow&&!reflecting)gl.uniform2f(programs.land.morph39,
       c.morph?ease(41,55,d):0,c.morph?ease(86,111,d):0);`)
  .replace('if(reviewMode==="forms")tiles=[];',`if(reviewMode==="forms")tiles=[];
  if(reflecting)gl.uniform2f(programs.land.morph39,0,0);`)
  .replace('if(reviewMode!=="forms"&&mirror===1&&span<18){','if(reviewMode!=="forms"&&mirror===1&&span<22){')
}
function blend39(s){
 return s.replace('uniform vec2 lens,mirrorScale;','uniform vec2 lens,mirrorScale,morph39;')
 .replace('P=position; normal=norm;', "P=position; normal=norm; \n  ${mode==='land'&&!depth?'P.y=mix(mix(P.y,extra.x,morph39.x),extra.y,morph39.y);':''}")
 .replace('float fade=smoothstep(4.,8.,distance(P,eye));','float fade=max(smoothstep(4.,8.,distance(P,eye)),smoothstep(14.,19.,span));')
}
module.exports={lod39,blend39};
