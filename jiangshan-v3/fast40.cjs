// Build-time passes for the Three Roads offline edition. Always start with
// a freshly compacted file. Preserve the original strip sample convention.
const fs=require('node:fs'),assert=require('node:assert/strict');
const out='evidence/v39/speed/';
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
function sub(s,a,b){
 const t=s.replace(a,b);
 if(t===s)throw Error('source changed: '+a);
 return t
}
function specialize(s,kind){
 const flood=kind==='river';
 const work=flood?`const sd=dist-mix(a[2],b[2],t);
     if(sd<water[i]){
      water[i]=sd;hydro[i*4+1]=127+tx*127;hydro[i*4+2]=127+tz*127;hydro[i*4+3]=silt
     }`:`road[i]=min(road[i],dist-width);
     grade[i]=min(grade[i],dist);`;
 const fn=`function ${kind}Strip40(a,b,width,margin,silt){
  const x=a[0],z=a[1],dx=b[0]-x,dz=b[1]-z,len=hypot(dx,dz),den=len*len,m=margin+width;
  const cx=x+dx*.5,cz=z+dz*.5,rx=abs(dx)*.5+m,rz=abs(dz)*.5+m;
  const x0=max(0,ix(cx-rx)),x1=min(W-1,ix(cx+rx)),z0=max(0,iz(cz-rz)),z1=min(H-1,iz(cz+rz));
  const tx=dx/len,tz=dz/len;
  for(let j=z0;j<=z1;j++){
   const v=j/S-Z-cz;
   for(let col=x0;col<=x1;col++){
    const u=col/S-X-cx,t=sat((dx*u+dz*v)/den),p=u-t*dx,q=v-t*dz;
    const dist=sqrt(p*p+q*q);
    if(dist<=m){
     const i=j*W+col;
     ${work}
    }
   }
  }
 }
`;
 s=sub(s,'const rivers=[];',fn+'const rivers=[];');
 return flood?sub(s,/strip\(a,b,max\(a\[2\],b\[2\]\),5,\(i,d,t,u,v\)=>\{[\s\S]*?\}\)\);/,'riverStrip40(a,b,max(a[2],b[2]),5,silt));'):
 sub(s,/strip\(p,q,w,2\.7,\(i,d\)=>\{[\s\S]*?\}\);/,'roadStrip40(p,q,w,2.7,0);')
}
function terrain(s){
 s=specialize(specialize(s,'road'),'river');
 s=sub(s,'function basin(cx,cz,rx,rz,bed){',`$&
    if(abs(x-cx)>=rx||abs(z-cz)>=rz)return;`);
 s=sub(s,'const f=fb(x*.7,z*.7);',`const f=((x>-5&&x<23&&z< -38&&z> -62)||(z< -3&&z> -15&&x>25&&x<39)||
    (abs(x)<18&&abs(z-30)<13)||(z>30.8&&z<36&&abs(x)<3.4))?fb(x*.7,z*.7):0;`);
 // A local function lets the JIT keep the grid loop in registers.
 s=sub(s,'for(let j=0;j<H;j++)for(let k=0;k<W;k++){\n  let i=j*W+k,x=k/S-X,z=j/S-Z;', 'function reliefGrid40(){\n$&');
 return sub(s,'// Crossfall and grade','}\nreliefGrid40();\n// Crossfall and grade')
}
function clean(s){
 s=sub(s,/function tower38\([\s\S]*?\n\}\nfunction portal\([\s\S]*?\n\}\n/,'');
 s=sub(s,/function enclosure\(site,plan\)\{[\s\S]*?\n\}\n/,'');
 s=sub(s,/(return gorge39\(name,x,z,a\);)[\s\S]*?\n\}/,'$1\n}');
 return sub(s,/(return postern39\(id,site,rise,styles,cuts\);)[\s\S]*?\n\}\nfunction county37/,'$1\n}\nfunction county37')
}
// Rejected stands never touch the scene. Store the PRNG skip count between
// accepted sites, including companions. Encode long skips as runs of 255.
function forests(s){
 const data=[];
 const probe=sub(sub(sub(s,'function rand(){','let draws40=0;function rand(){draws40++;'),
 'for(let k=0;k<1120000;k++){','$&const before40=draws40,seed40=seed;'),
 'let alpine=rand()<','save40(before40,seed40);let alpine=rand()<');
 let last,first;
 const end=new Function('save40',sub(probe,'const deferred37=pendingShade37;', 'return seed;\n$&'))((pos,initial)=>{
   if(last===undefined){last=pos;first=initial}
   let d=pos-last;
   while(d>=255){data.push(255);d-=255}
   data.push(d);last=pos
 });
 // Store first seed and advance independently of work done per accepted tree.
 assert.ok(Number.isInteger(first)&&Number.isInteger(end)&&data.length);
 s=sub(s,/for\(let k=0;k<1120000;k\+\+\)\{[\s\S]*?let alpine=rand\(\)</,`{
let state40=${first};
const jumps40=atob('${Buffer.from(data).toString('base64')}');
for(let k=0;k<jumps40.length;k++){
  const steps=jumps40.charCodeAt(k);
  for(let j=0;j<steps;j++)state40=(Math.imul(state40,1664525)+1013904223)>>>0;
  if(steps===255)continue;
  seed=state40;
  let x=range(-121,94),z=range(-89,85),i=at(x,z),y=height[i],m=4*i;
  const stand=fb(x*.43,z*.43)+.31*n(x*.13,z*.13);rand();
  let alpine=rand()<`);
 return sub(s,'const deferred37=pendingShade37;',`seed=${end};\n}\nconst deferred37=pendingShade37;`)
}
const page=out+'prior.html';
const scripts=s=>Array.from(s.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]).slice(0,7).join('\n');
function build(source){
 const input=read(source);
 const changed=terrain(clean(input));
 const code=scripts(changed);
 const reduced=forests(code);
 const html=changed.replace(/for\(let k=0;k<1120000;k\+\+\)\{[\s\S]*?const deferred37=pendingShade37;/,()=>reduced.slice(reduced.indexOf('{\nlet state40='),reduced.indexOf('const deferred37=pendingShade37;')+ 'const deferred37=pendingShade37;'.length));
 fs.mkdirSync(out,{recursive:true});
 fs.writeFileSync(out+'fast.html',html);
 return html
}
module.exports={build,clean,terrain};
if(require.main===module)build(process.argv.includes('--garrison')?out+'garrison.html':page);
