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
module.exports={adjust,gauge,detail,contact,root};
if(require.main===module){
const stage=process.argv[2]||'A';
const out=read('index.html').replace(/<title>.*?<\/title>/,'<title>江山行 · 岷江渠首地形试作</title>')
.replace('views/autumn.jpg','data:,')
.replace(/<script defer src="([a-z]+\.js)"><\/script>/g,(_,name)=>{
 let s=read(name);
 if(name==='motion.js')s=contact(s);
 if(name==='land.js')s=adjust(s);
 if(name==='shaders.js')s=gauge(s).replace('c=illuminate(base,N,P,(.39+.61*m.r)*recess,1.);','c=illuminate(vec3(.714,.702,.667),N,P,1.,1.);').replace('c*=.888+.137*m.r;','').replace('c+=.086*(f.a-.5);','');
 if(name==='detail.js')s+='\nchunks.clear();\n'+(stage==='A'?'':read('weir39.js'));
 if(name==='shaders.js'&&stage==='B')s=s.replace('vec3 base=col;', 'vec3 base=vec3(.65,.635,.59);');
 if(name==='render.js')s=detail(s).replace('if(reviewMode!=="forms"&&mirror===1&&span<18){', 'if(false){');
 if(name==='guide.js')s=`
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
fs.writeFileSync(root+(stage==='A'?'水路灰模':'水工素模')+'.html',out)
}
