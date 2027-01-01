// Only the offset editions north and heluo run a partial parent at startup.
// Retain the procedural terrain (including roads) instead of embedding a DEM.
// Keep an extra margin for noise, approach grading and tree shadows.
function replace(s,from,to){
 if(!s.includes(from))throw Error('regional source changed: '+from);
 return s.replace(from,()=>to)
}
const treeLoop='for(let k=0;k<1120000;k++){',rockLoop='for(let j=0;j<46000;j++){';
const treeHit='let alpine=rand()<',rockHit='let r=range(.048,.25),h=';
function compileStrip(source,east){
 // The parent has one stream with data-dependent draws. Record the initial
 // state of each *accepted* stand/rock that can affect the strip, in order.
 // Replay those iterations verbatim (including companions) when offline.
 const siteSeeds=[],passSeeds=[],siteLoop='\nfor(let site of sites){';
 const anchors=east?["saddle('潼关',","train('潼关',"]:[];
 const trees=[],rocks=[],inside=east?'x>=81':'z<=-37';
 let code=replace(source,treeLoop,treeLoop+'const initialSeed=seed;');
 code=replace(code,treeHit,'if('+inside+')trees.push(initialSeed);'+treeHit);
 if(east){
  code=replace(code,rockLoop,rockLoop+'const initialSeed=seed;');
  code=replace(code,rockHit,'if('+inside+')rocks.push(initialSeed);'+rockHit)
 }
 code=replace(code,siteLoop,siteLoop+'siteSeeds.push(seed);');
 for(const tag of anchors)code=replace(code,tag,'passSeeds.push(seed);'+tag);
 const end=code.indexOf(east?'let eastRestore=eastCopy();':'seed=2853643414; connectPlains();');
 if(end<0)throw Error('missing end of parent stands');
 // preserve hoisted helpers, e.g. boat(), in the generated program
 code=code.slice(0,end)+'return;\n'+code.slice(end);
 Function('trees','rocks','siteSeeds','passSeeds',code)(trees,rocks,siteSeeds,passSeeds);
 const encode=values=>Buffer.from(new Uint32Array(values).buffer).toString('base64');
 let s=replace(source,treeLoop,`function readStand37(data){
 const binary=atob(data),buf=new Uint8Array(binary.length);
 for(let i=0;i<buf.length;i++)buf[i]=binary.charCodeAt(i);
 return new Uint32Array(buf.buffer)
}
for(const initialSeed of readStand37('${encode(trees)}')){
  seed=initialSeed;`);
 if(east)s=replace(s,rockLoop,`for(const initialSeed of readStand37('${encode(rocks)}')){
  seed=initialSeed;`);
 // Retain independent entry states for villages and Tongguan. Other
 // approaches outside the clipped DEM can reject different plots.
 s=replace(s,siteLoop,'const siteSeeds37='+JSON.stringify(siteSeeds)+';let siteIndex37=0;\n'+siteLoop+'seed=siteSeeds37[siteIndex37++];');
 anchors.forEach((tag,i)=>{s=replace(s,tag,'seed='+passSeeds[i]+';'+tag)});
 const grid='for(let j=0;j<H;j++)for(let k=0;k<W;k++){';
 s=replace(s,grid,east?'for(let j=0;j<H;j++)for(let k=(X+72)*S;k<W;k++){':'for(let j=0;j<=(Z-28)*S;j++)for(let k=0;k<W;k++){');
 // Clip raster operations only during parent generation. Keep a halo wider
 // than the maximum domain warp. Restore the full grid before regional layout.
 s=replace(s,'function area(x,z,rx,rz,fn){','let parentStrip37=true;\nfunction area(x,z,rx,rz,fn){');
 const scan='for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)fn(';
 s=replace(s,scan,'if(parentStrip37)'+(east?'x0=max(x0,(X+68)*S);':'z1=min(z1,(Z-24)*S);')+'\n  '+scan);
 s=replace(s,'edition.layout();','parentStrip37=false;\nedition.layout();');
 const quad='function quad(a,b,c,d,color,kind=1){';
 s=replace(s,quad,quad+'\n  if(parentStrip37&&('+(east?'batch.x<90||batch.x>126||!["always","pass"].includes(layer)':'batch.z> -42||layer!=="always"')+'))return;');
 // The eastern pass uses raw parent elevations. The northern art does not.
 s=replace(s,'const height=grid(),water','let height=grid(),water');
 s=replace(s,'const natural=new Float32Array(N);',east?'let natural=new Float32Array(N);':'let natural=null;');
 if(!east)s=replace(s,'if(initial)natural[i]=raw+head(x,z);','');
 // Release parent-only arrays. Once the local relief is finished, its
 // grade grid can hold the fit envelope until the last road pass.
 s=replace(s,'mount.fill(0);grade.fill(80);','mount=null;natural=null;envelope=null;grade.fill(80);');
 s=replace(s,'\nenvelope=height.slice();','\nenvelope=grade;envelope.set(height);');
 s=replace(s,'edition.life();','grade=null;envelope=null;\nedition.life();');
 return s
}
exports.compileStrip=compileStrip;

exports.prepare=function(read,src,chunks,render,motion){
 const sizes=Object.create(null);
 for(const [id,c] of chunks)if(c.v.length&&!id.includes(':'))sizes[id]=[c.v.length/32,c.far.length/6];
 src=replace(src,'const chunks=new Map();','const chunks=new Map();\nconst faceSizes37='+JSON.stringify(sizes)+';\n'+read('buffers37.js'));
 src=replace(src,'chunks.set(id,{layer,x:i*12+6,z:j*12+6,v:[],index:[],far:[],trees:[]});','chunks.set(id,makeChunk37(id,i,j));');
 src+='\nsealChunks37();';
 motion=replace(motion,'const v=c.v=Float32Array.from(c.v);','const v=c.v instanceof Float32Array?c.v:(c.v=Float32Array.from(c.v));');
 render=replace(render,'c.index=Uint32Array.from(c.index);c.far=Uint32Array.from(c.far);',
  'if(!(c.index instanceof Uint32Array)){c.index=Uint32Array.from(c.index);c.far=Uint32Array.from(c.far)}');
 render=replace(render,'new Uint32Array(indices)','indices instanceof Uint32Array?indices:new Uint32Array(indices)');
 render=replace(render,'new Uint32Array(c.far)','c.far');
 // Upload tile data into the GL buffer before reusing the same staging area.
 // Keep all original culling, visibility, cache eviction and draw distances.
 render=replace(render,'function reliefTile(x,z){\n  const v=new Float32Array(6*(side+1)**2);',
  'const tileScratch37=new Float32Array(6*(side+1)**2);\nfunction reliefTile(x,z){\n  const v=tileScratch37;');
 render=replace(render,'  const tile=reliefTile(x,z);',`
  const tile={x:x+4,z:z+4,high:-10,low:30};
  for(let j=0;j<=side;j++){
    const start=at(x,z)+j*W;
    for(let i=start;i<=start+side;i++){
      tile.high=max(tile.high,height[i]);tile.low=min(tile.low,height[i])
    }
  }`);
 render=replace(render,'  let verts=[];\n  for(let j=0;j<=side;j++)','  const verts=tileScratch37;let pos=0;\n  for(let j=0;j<=side;j++)');
 render=replace(render,'verts.push(u,h,v,0,1,0);','verts[pos++]=u;verts[pos++]=h;verts[pos++]=v;verts[pos++]=0;verts[pos++]=1;verts[pos++]=0;');
 // No growing JS arrays or duplicate copies for the water surface.
 render=replace(render,'  let v=[],idx=[];',`
  let count=0;
  for(let z=-Z;z<Z;z+=.5)for(let x=-X;x<X;x+=.5)if(water[at(x,z)]<=1.15)count++;
  const v=new FaceBuffer37(Float32Array,count*24),idx=new FaceBuffer37(Uint32Array,count*6);`);
 render=replace(render,'return mesh(v,idx,false,true);','return mesh(v.finish(),idx.finish(),false,true);');
 return {src,render,motion}
};
