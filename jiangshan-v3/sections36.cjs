// Profile budget by construction phase, in the non-uniform coordinates of the model.
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const dir=(process.env.RESULT_DIR||'evidence/v36/')+'three/';
const fromGit=f=>cp.execFileSync('git',['-c','safe.directory='+require('node:path').resolve('..').replaceAll('\\','/'),'show','09f44f0:jiangshan-v3/'+f+'.js'],{encoding:'utf8'});
const points=[['子午北坡',74.44,-29.06,.126,.992],['成都扇面',-43.41,57.45,.8,-.6],['剑阁',0,30,1,0],['潼关',103,-27.75,0,1],['傥骆道',53,-17,0,1],['白水',-7.1,13,1,0]];
const profiles=points.map(([name,x,z,dx,dz])=>({name,x,z,grid:Array.from({length:121},(_,i)=>[x+(i-60)*dx*.05,z+(i-60)*dz*.05]),samples:{}}));
function checkpoint(label,heights){
 for(const row of profiles)row.samples[label]=row.grid.map(([x,z])=>sample(heights, x, z))
}
let sample;
const build=(old)=>Function('heightAudit','setup',['land','model',...old?[]:['stories','plains','passes','detail']].map(f=>old?fromGit(f):fs.readFileSync(f+'.js','utf8')).join('\n').replace("checkpoint('raw',natural);", "checkpoint('raw',natural);const savedPad=pad.slice();pad.fill(80);const openLand=new Float32Array(N);for(let i=0;i<N;i++)openLand[i]=localRelief(i,i%W/S-X,floor(i/W)/S-Z);pad.set(savedPad);checkpoint('relief',openLand);").replace('function area(', 'setup(sample);function area(')+';heightAudit("'+(old?'v35':'final')+'",height);return typeof wallRecords==="undefined"?[]:wallRecords.map(row=>row.map(([x,z,foot,top,dx,dz])=>[ground(x,z),foot,top, ...[-1,-.5,0,.5,1].map(t=>ground(x+t*dx,z+t*dz)-foot)]))')(checkpoint,f=>{sample=f});
build(true);
const walls=build(false);
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="1130"><rect width="100%" height="100%" fill="#faf6ec"/><g font-family="sans-serif" fill="#243b36"><text x="24" y="33" font-size="21">地形横断面　绿为初始地貌，蓝虚线为 V3.5，赭为 V3.6</text>';
for(const [i,p] of profiles.entries()){
 const keys=Object.keys(p.samples).filter(k=>k!=='v35');
 p.deltas=Object.fromEntries(keys.map((k,i)=>[k,p.samples[k][60]-(i?p.samples[keys[i-1]][60]:0)]));
 p.total=p.samples.final[60]-p.samples.raw[60];
 const all=Object.values(p.samples).flat(),low=Math.min(...all),high=Math.max(...all);
 svg+='<g transform="translate(20 '+(65+175*i)+')"><text y="22" font-size="19">'+p.name+'</text><text y="54">('+p.x+', '+p.z+')</text><text y="86">累计 '+p.total.toFixed(3)+'</text><text y="113">高程 '+low.toFixed(2)+' ~ '+high.toFixed(2)+'</text><path d="M602 0v140" stroke="#aea598"/>';
 for(let [key,c] of [['raw','#33795c'],['final','#b0522f'],['v35','#345b9a']]){
  svg+='<polyline stroke="'+c+'" fill="none" stroke-width="'+(key==='v35'?1.7:3)+'" '+(key==='v35'?'stroke-dasharray="6 5"':'')+' points="'+p.samples[key].map((y,j)=>(212+j*6.5)+','+(137-128*(y-low)/(high-low)).toFixed(2)).join(' ')+'"/>'
 }
 svg+='</g>'
}
const bases=walls.flat(),minEmbed=Math.min(...bases.flatMap(p=>p.slice(3)));
assert(minEmbed>0);console.log(profiles[0].deltas,minEmbed);
fs.writeFileSync(dir+'profiles.json',JSON.stringify({wallChains:walls.length,sections:bases.length,minEmbed,profiles},(_,v)=>typeof v==='number'?+v.toFixed(6):v));
fs.writeFileSync(dir+'profiles.svg',(process.env.RESULT_DIR?svg.replace('赭为 V3.6','赭为本次施工'):svg)+'</g></svg>')
