// Preserve both slope and elevation at triangle density changes.
// Workbench output only. The six tested HTML files are left alone.
const fs=require('node:fs'),assert=require('node:assert/strict');
const root='evidence/v39/',dir=root+'speed/probe/';
function smooth(s){
 function sub(a,b){
  const t=s.replace(a,b);assert.notEqual(t===s,true,a);s=t
 }
 sub('const dest=new Float32Array(2*49*49);','const dest=new Float32Array(4*49*49),normals=new Int8Array(dest.buffer);');
 sub(/for\(let i=0,k=j;i<t.length;i\+=6,k\+=2\)dest\[k\]=[^\n]+/,`for(let i=0,k=0;i<t.length;i+=6,k+=4){
   const p=t[i],q=t[i+1],r=t[i+2],a=t[i+3],b=t[i+4],c=t[i+5];
   dest[k+j]=v[p]*a+v[q]*b+v[r]*c;
   const start=k*4+8+j*3;
   for(let n=2;n<5;n++)normals[start+n-2]=Math.round(127*(v[p+n]*a+v[q+n]*b+v[r+n]*c))
  }`);
 sub('gl.vertexAttribPointer(2,2,gl.FLOAT,false,8,0);\n gl.bindVertexArray(null)',`gl.vertexAttribPointer(2,2,gl.FLOAT,false,16,0);
 gl.enableVertexAttribArray(3);
 gl.vertexAttribPointer(3,3,gl.BYTE,true,16,8);
 gl.enableVertexAttribArray(4);
 gl.vertexAttribPointer(4,3,gl.BYTE,true,16,11);
 gl.bindVertexArray(null)`);
 sub('layout(location=2) in vec2 extra;',"${mode==='land'?'layout(location=2) in vec2 extra;layout(location=3) in vec3 nearN;layout(location=4) in vec3 farN;':'layout(location=2) in vec2 extra;'}");
 sub('P.y=mix(mix(P.y,extra.x,morph39.x),extra.y,morph39.y);',`P.y=mix(mix(P.y,extra.x,morph39.x),extra.y,morph39.y);normal=mix(mix(normal,nearN,morph39.x),farN,morph39.y);`);
 return s
}
function probe(k){
 const name=require('./'+k+'.cjs').name+'整肃试游.html';
 const input=fs.readFileSync(root+k+'/'+name,'utf8').replaceAll('\r\n','\n');
 fs.mkdirSync(dir,{recursive:true});
 const page=k==='jing'?require('./delta40.cjs').pack(smooth(input)):smooth(input);
 const pageHash=require('node:crypto').createHash('sha256').update(input).digest('hex');
 assert.equal(pageHash,require('./'+root+k+'/offline.json').sha256);
 fs.writeFileSync(dir+k+'.html',page);
 fs.mkdirSync(dir+k,{recursive:true});
 fs.writeFileSync(dir+k+'/'+name,page)
}
module.exports={smooth,probe};
if(require.main===module)for(const k of process.argv.slice(2))probe(k)
