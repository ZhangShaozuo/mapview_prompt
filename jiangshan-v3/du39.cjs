// Build the water study without altering any of the six release pages.
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const root='evidence/v39/dujiangyan/';
const adjust=s=>s.replace('function connectPlains(){',read('hydro39.js')+'\nfunction connectPlains(){')
 .replace("checkpoint('fan',height);","checkpoint('inheritedFan',height);const terrain39=carve39();checkpoint('fan',height);globalThis.terrain39=terrain39;");
function gauge(src){return src.replace('return 1.48*smoothstep',`return .0039*max(0.,71.-p.y)*smoothstep(38.,41.,p.y)*smoothstep(-63.,-59.,p.x)*(1.-smoothstep(-28.,-24.,p.x))+1.48*smoothstep`)}
function detail(s){
 return s.replace('function mountTile(c){',read('mesh39.js')+'\nfunction mountTile(c){')
 .replace('c.mesh=mesh(v,tileIndices,false,true);','const fine=throatTile39(c,v);c.fine=!!fine;c.mesh=fine||mesh(v,tileIndices,false,true);')
 .replace('gl.deleteBuffer(c.mesh.vertex);','gl.deleteBuffer(c.mesh.vertex);if(c.fine)gl.deleteBuffer(c.mesh.elements);')
 .replace('gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,level.buffer);','if(c.fine)level={buffer:c.mesh.elements,count:c.mesh.count};gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,level.buffer);')
}
function contact(s){
 return s.replace('function floorAt(x,z){', 'function floorAt(x,z){if(x>=-49&&x< -41&&z>=52&&z<61)return max(fine39(x,z),head(x,z)+(season===1?.044:0));')
}
function channel(s){
 return s.replace('riverTex, leaves,','riverTex, arcTex, leaves,')
  .replace('  float rut=',read('bar39.glsl')+'\n  float rut=')
  .replace('canals*.73);','canals*.73);\n'+read('flow39.glsl'))
  .replace('if(info.x>5.5)base*=', 'if(abs(info.x-5.14)<.01)base*=.657+.332*smoothstep(.0,.069,P.y-datum(P.xz)-(abs(season-1.)<.5?.044:0.));\n  if(info.x>5.5)base*=')
}
function arc(s){
 return s.replace("'shadeTex'];","'shadeTex','arcTex'];")
  .replace('texture(4,foliage());','texture(4,foliage());texture(7,arc39,168,150);')
}
const names={A:'水路灰模',B:'水工素模',C:'水色与渠田',D:'三道水工试游'};
module.exports={adjust,gauge,detail,contact,root,channel,arc,names};
if(require.main===module){
const stage=process.argv[2]||'A';
const tint=stage==='C'||stage==='D',full=stage==='D';
const out=read('index.html').replace(/<title>.*?<\/title>/,'<title>江山行 · 岷江渠首地形试作</title>')
.replace('views/autumn.jpg','data:,')
.replace(/<script defer src="([a-z]+\.js)"><\/script>/g,(_,name)=>{
 let s=read(name);
 if(name==='motion.js')s=contact(s);
 if(name==='land.js')s=adjust(s);
 if(name==='shaders.js')s=tint?channel(gauge(s)):gauge(s).replace('c=illuminate(base,N,P,(.39+.61*m.r)*recess,1.);','c=illuminate(vec3(.714,.702,.667),N,P,1.,1.);').replace('c*=.888+.137*m.r;','').replace('c+=.086*(f.a-.5);','');
 if(name==='detail.js')s+=(full?'\n':'\nchunks.clear();\n')+(stage==='A'?'':read('weir39.js'));
 if(name==='shaders.js'&&stage==='B')s=s.replace('vec3 base=col;', 'vec3 base=vec3(.65,.635,.59);');
 if(name==='render.js')s=full?arc(detail(s)):(tint?arc(detail(s)):detail(s)).replace('if(reviewMode!=="forms"&&mirror===1&&span<18){', 'if(false){');
 if(name==='guide.js'&&!full)s=`
 document.getElementById('ui').hidden=true;
 const points=${JSON.stringify(require('./baseline39.cjs').du)};
 let i=1;
 function study(){setView([...Object.values(points)[i],.142]);invalid=true}
 study();window.addEventListener('keydown',e=>{
  if(['Space','ArrowRight','ArrowLeft','Home'].includes(e.code)){
   e.stopImmediatePropagation();i=e.code==='Home'?1:(i+(e.code==='ArrowLeft'?11:1))%12;study()
  }
 },true)`;
 return '<script>\n'+s+'\n</script>'
});
fs.writeFileSync(root+names[stage]+'.html',out)
}
